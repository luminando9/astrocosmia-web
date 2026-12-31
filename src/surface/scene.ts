import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three';
import { createAtmosphere, createSkyBody, towards } from './atmosphere';
import { localPoint, type Recreation } from './destination';
import type { SurfacePoint } from './places/sky-position';
import { buildDistance } from './distance';
import { createDistantMaterial, createGroundMaterial, linear } from './ground-material';
import { FAST_FLY_SPEED, fly, FLY_SPEED, move, startMotion } from './motion';
import { GROUND_KINDS, type GroundKind, type LightSettings, type Place } from './places/place';
import { createMarker, loadPanorama, MARKER_HEIGHT } from './panorama';
import { createStones, type Stones } from './stones';
import { createStonesView, type StonesView } from './stones-view';
import { buildChunk, CHUNK_CELLS, chunkIndex, createTerrain, LEVEL_STEPS, levelFor, type Terrain } from './terrain';
import { createTextureLoading } from './textures';
import { EYE_HEIGHT, heading, RUN_SPEED, WALK_SPEED, type Obstacle } from './walk';

export type Quality = 'low' | 'high';

interface Settings {
  maxPixelRatio: number;
  /** Metros a los que se pasa al segundo y al tercer nivel de detalle. */
  levels: [number, number];
}

const SETTINGS: Record<Quality, Settings> = {
  high: { maxPixelRatio: 1.5, levels: [150, 400] },
  low: { maxPixelRatio: 0.75, levels: [70, 180] },
};

/** En un móvil, el detalle bajo de la Tierra dibuja un píxel por punto: con menos, las fachadas no se distinguen. */
const LIGHT_PIXEL_RATIO = 1;

/** Las piedras dan sombra hasta estos metros, y se recalcula cada pocos pasos. */
const SHADOW_REACH = 32;
const SHADOW_STEP = 4;
/** En un lugar de la Tierra con edificios y árboles, hasta estos metros. */
const EARTH_SHADOW = { reach: 85, step: 9, height: 420 } as const;
const FIELD_OF_VIEW = 65;
/** Al mirar la foto de una parada se puede acercar y alejar entre estos grados. */
const ZOOM: readonly [number, number] = [20, 85];
/** Se puede abrir una parada si se mira hacia ella, con este margen en radianes, o si se está a estos metros. */
const AIM = 0.09;
const CLOSE = 4;
const LOOK_SPEED = 0.0022;
const MAX_PITCH = 1.45;
/**
 * Mientras se camina se mide la fluidez. Si es poca, se baja la resolución por pasos y, si no basta, se
 * avisa. Tras cada cambio se descartan unos fotogramas.
 */
const WARM_UP_FRAMES = 20;
const MEASURED_FRAMES = 45;
const SLOW_FRAME = 1 / 31;
/** En la Tierra con edificios y plantas se baja antes la resolución, para no caer de 45 por segundo. */
const EARTH_SLOW_FRAME = 1 / 45;
const RESOLUTION_STEP = 0.85;
const LOWEST_RESOLUTION = 0.6;
/** Segundos que sigue el aviso de un obstáculo cuando ya no frena, para que no parpadee. */
const OBSTACLE_SECONDS = 1.5;

export interface SurfaceControls {
  terrain: Terrain;
  setQuality: (quality: Quality) => void;
  suspend: (value: boolean) => void;
  /** Con false se deja de mover: el ratón vuelve a la página. */
  setActive: (active: boolean) => void;
  look: (dx: number, dy: number) => void;
  /** Hacia dónde se quiere ir, adelante y derecha, de -1 a 1; `speed`, de 0 a 1, entre caminar y correr. */
  setMove: (forward: number, right: number, speed: number) => void;
  /** Con true, salta en cuanto pisa el suelo. Donde se vuela, no hace nada. */
  setJump: (jump: boolean) => void;
  /** Donde se vuela: 1 sube, -1 baja y 0 deja caer. */
  setRise: (rise: number) => void;
  /** Muestra la foto de una parada, con la misma mirada que en el paseo. Falla si no se puede cargar. */
  openStop: (stop: number) => Promise<void>;
  closeStop: () => void;
  /** Deja de dibujar y suelta la memoria gráfica. Después no se puede usar. */
  dispose: () => void;
  /** Con la foto abierta, la acerca (menos de 1) o la aleja. */
  zoom: (factor: number) => void;
}

/** Dónde se ve en la pantalla el poste de una parada. */
export interface StopView {
  /** Píxeles desde la esquina superior izquierda. Null si queda detrás. */
  at: { x: number; y: number } | null;
  metres: number;
  /** Si se mira hacia ella o está al lado. */
  reachable: boolean;
}

export interface SurfaceEvents {
  /** En cada fotograma del paseo, si hay paradas. */
  onStops: (stops: readonly StopView[]) => void;
  /** Dónde se está y hacia dónde se mira, en cada fotograma. */
  onMove: (standing: { x: number; y: number; z: number; yaw: number }) => void;
  onObstacle: (obstacle: Obstacle | null) => void;
  onSlow: () => void;
  onFrames?: (perSecond: number) => void;
}

/** Carga los datos de un lugar y lo dibuja en `container`. Falla si no hay WebGL o no se pueden cargar. */
export async function startSurface(
  container: HTMLElement,
  place: Place,
  initialQuality: Quality,
  { onMove, onObstacle, onSlow, onFrames, onStops }: SurfaceEvents,
  custom?: Recreation,
  target?: SurfacePoint | null,
): Promise<SurfaceControls> {
  const renderer = new WebGLRenderer({ antialias: true });
  const scene = new Scene();
  // Lo lejano se dibuja aparte: con una sola cámara de 10 cm a 60 km, unas montañas se verían a través
  // de otras.
  const distant = new Scene();
  renderer.autoClear = false;
  const { light: lightSettings } = place;
  const towardsSun = new Vector3(...towards(lightSettings.azimuth, lightSettings.height));
  const atmosphere = createAtmosphere(towardsSun, lightSettings.sunSize, place.sky);
  distant.add(atmosphere.sky, ...createLights(towardsSun, lightSettings).all);
  const { sun, all: lights } = createLights(towardsSun, lightSettings);
  sun.shadow.mapSize.set(2048, 2048);
  const shadows = custom?.earth ? EARTH_SHADOW : { reach: SHADOW_REACH, step: SHADOW_STEP, height: 100 };
  Object.assign(sun.shadow.camera, {
    left: -shadows.reach, right: shadows.reach, top: shadows.reach, bottom: -shadows.reach, near: 1, far: 2 * shadows.height,
  });
  sun.shadow.radius = lightSettings.shadow.blur;
  sun.shadow.normalBias = custom?.earth ? 0.09 : 0.02;
  sun.shadow.bias = -0.0001;
  sun.shadow.autoUpdate = false;
  renderer.shadowMap.enabled = true;
  scene.add(...lights, sun.target);

  let quality = initialQuality;
  const { load } = createTextureLoading(renderer);
  const { kinds } = place.ground;
  const loadKinds = async (which: 'texture' | 'relief'): Promise<Record<GroundKind, Texture>> => {
    const textures = await Promise.all(GROUND_KINDS.map((kind) => load(kinds[kind][which], { repeat: true, anisotropy: 4 })));
    return Object.fromEntries(GROUND_KINDS.map((kind, i) => [kind, textures[i]])) as Record<GroundKind, Texture>;
  };
  const [heights, photo] = custom ? [custom.levels, new DataTexture(custom.pixels, custom.side, custom.side)] as const : await Promise.all([
    loadData(place.terrain.heights),
    load(place.photo.whole, { anisotropy: 8 }),
  ]);
  if (custom) {
    photo.colorSpace = SRGBColorSpace;
    photo.flipY = true;
    photo.generateMipmaps = true;
    photo.magFilter = LinearFilter;
    photo.minFilter = LinearMipmapLinearFilter;
    photo.needsUpdate = true;
  }
  const { start, walkable } = place.terrain;
  const terrain = createTerrain(place.terrain, new Uint16Array(heights));
  if (!custom && target && place.terrain.up) {
    const precise = localPoint(place, target, terrain);
    if (precise) Object.assign(start, precise);
  }
  const surface = createGroundMaterial(photo, terrain.size, atmosphere, place);
  surface.setHigh(quality === 'high');
  const setShadows = (): void => {
    sun.castShadow = quality === 'high';
    sun.shadow.needsUpdate = true;
  };
  setShadows();
  const ground = createGround(terrain, surface.material);
  scene.add(ground.object);
  const scenery = custom?.earth?.scenery(terrain, photo, atmosphere, Math.min(8, renderer.capabilities.getMaxAnisotropy())) ?? null;
  if (scenery) {
    photo.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy());
    scene.add(scenery.object);
  }

  const walker = startMotion(terrain, start);
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 1600);
  const distantCamera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 60, 110000);
  camera.rotation.order = distantCamera.rotation.order = 'YXZ';
  let stones: { all: Stones; view: StonesView } | null = null;
  const shadowAt = new Vector3(Infinity, 0, 0);
  let { yaw, pitch } = place.view;
  let wanted = { forward: 0, right: 0, speed: 0 };
  let jump = false;
  let rise = 0;
  const skyBodies: ReturnType<typeof createSkyBody>[] = [];
  let active = false;
  let obstacle: Obstacle | null = null;
  let sinceObstacle = 0;
  let speedTest = { frames: 0, seconds: 0 };
  let resolution = 1;
  let counter = { frames: 0, seconds: 0 };

  const placeCamera = (): void => {
    camera.position.set(walker.x, walker.y + EYE_HEIGHT, walker.z);
    camera.rotation.set(pitch, yaw, 0);
    distantCamera.position.copy(camera.position);
    distantCamera.rotation.copy(camera.rotation);
    for (const { follow } of skyBodies) follow(camera.position);
  };
  const updateShadow = (): void => {
    if (Math.hypot(shadowAt.x - camera.position.x, shadowAt.z - camera.position.z) < shadows.step) return;
    shadowAt.copy(camera.position);
    // Desde el aire, las sombras son las del suelo de debajo.
    shadowAt.y = Math.min(shadowAt.y, terrain.heightAt(shadowAt.x, shadowAt.z) + EYE_HEIGHT);
    sun.target.position.copy(shadowAt);
    sun.position.copy(shadowAt).addScaledVector(towardsSun, shadows.height);
    sun.shadow.needsUpdate = true;
  };
  const gl = renderer.getContext();
  // Es lo primero que se dibuja, después del mapa de sombras, que necesita el tramo completo.
  const narrowDepth = new Mesh(new BufferGeometry(), new MeshLambertMaterial());
  narrowDepth.frustumCulled = false;
  narrowDepth.renderOrder = -1;
  narrowDepth.onBeforeRender = () => gl.depthRange(0, 0.9);
  scene.add(narrowDepth);
  const render = (): void => {
    renderer.clear();
    // Cada parte tiene su tramo de profundidad: lo lejano solo se calcula donde no lo tapa lo cercano.
    // Lo cercano usa del 0 al 0,9 (ver `narrowDepth`).
    renderer.render(scene, camera);
    gl.depthRange(0.9, 1);
    renderer.render(distant, distantCamera);
    gl.depthRange(0, 1);
  };
  const markers = place.stops.map(({ x, z }) => {
    const marker = createMarker();
    marker.position.set(x, terrain.heightAt(x, z), z);
    scene.add(marker);
    return marker;
  });
  const photoCamera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 200);
  photoCamera.rotation.order = 'YXZ';
  const photos = new Map<string, Promise<Scene>>();
  let panorama: Scene | null = null;
  const locate = new Vector3();
  const showStops = (): void => {
    if (markers.length === 0) return;
    onStops(markers.map(({ position }) => {
      const metres = Math.hypot(position.x - walker.x, position.z - walker.z);
      locate.copy(position).setY(position.y + MARKER_HEIGHT);
      camera.updateMatrixWorld();
      const inView = locate.clone().applyMatrix4(camera.matrixWorldInverse);
      // Basta con mirar a cualquier altura del poste.
      const aimed = inView.z < 0 && Math.abs(Math.atan2(inView.x, -inView.z)) < AIM && Math.abs(pitch) < 0.7;
      locate.project(camera);
      return {
        at: inView.z < 0
          ? { x: ((locate.x + 1) / 2) * container.clientWidth, y: ((1 - locate.y) / 2) * container.clientHeight }
          : null,
        metres,
        reachable: aimed || metres < CLOSE,
      };
    }));
  };
  const renderPhoto = (shown: Scene): void => {
    photoCamera.rotation.set(pitch, yaw, 0);
    renderer.clear();
    renderer.render(shown, photoCamera);
  };
  const updateGround = (): void => {
    ground.update(camera.position, SETTINGS[quality].levels);
    scenery?.update(camera.position, quality === 'high');
  };
  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    const most = quality === 'low' && custom?.earth?.light ? LIGHT_PIXEL_RATIO : SETTINGS[quality].maxPixelRatio;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, most) * resolution);
    renderer.setSize(width, height);
    camera.aspect = distantCamera.aspect = photoCamera.aspect = width / height;
    camera.updateProjectionMatrix();
    distantCamera.updateProjectionMatrix();
    photoCamera.updateProjectionMatrix();
    if (panorama) renderPhoto(panorama);
    else render();
  };

  const measure = (seconds: number): void => {
    if (seconds === 0) return;
    counter.frames += 1;
    counter.seconds += seconds;
    if (counter.seconds >= 0.5) {
      onFrames?.(counter.frames / counter.seconds);
      counter = { frames: 0, seconds: 0 };
    }
    if (!active || quality !== 'high') return;
    speedTest.frames += 1;
    if (speedTest.frames <= WARM_UP_FRAMES) return;
    speedTest.seconds += seconds;
    if (speedTest.frames < WARM_UP_FRAMES + MEASURED_FRAMES) return;
    const frame = speedTest.seconds / MEASURED_FRAMES;
    const slow = frame > (scenery ? EARTH_SLOW_FRAME : SLOW_FRAME);
    // Sin cambios no hace falta descartar nada.
    speedTest = { frames: slow ? 0 : WARM_UP_FRAMES, seconds: 0 };
    if (!slow) return;
    if (resolution * RESOLUTION_STEP < LOWEST_RESOLUTION) {
      // La calidad solo se baja si de verdad va lento: una pantalla de 30 por segundo nunca llega a 45.
      if (frame > SLOW_FRAME) onSlow();
      return;
    }
    resolution *= RESOLUTION_STEP;
    resize();
  };

  const around = {
    terrain, gravity: place.gravity, bounds: walkable,
    blocker: (x: number, z: number) => custom?.earth?.blocked(x,z) ? {x,z} : stones?.all.touching(x, z) ?? null,
  };
  let previous: number | null = null;
  const animate = (time: number): void => {
    const seconds = previous === null ? 0 : (time - previous) / 1000;
    previous = time;
    measure(seconds);
    if (panorama) return renderPhoto(panorama);
    surface.update(Math.min(seconds, 0.1));
    const direction = active ? heading(wanted.forward, wanted.right, yaw) : null;
    const [slow, fast] = place.movement === 'fly' ? [FLY_SPEED, FAST_FLY_SPEED] : [WALK_SPEED, RUN_SPEED];
    const pace = slow + (fast - slow) * wanted.speed;
    const speed = direction ? [direction[0] * pace, direction[1] * pace] as const : [0, 0] as const;
    // Tras una pausa larga no se da un salto. En pausa, quien camina y está en el aire acaba de caer.
    const step = Math.min(seconds, 0.1);
    const met = place.movement === 'fly'
      ? active ? fly(walker, speed, rise, pace, step, around) : null
      : move(walker, speed, active && jump, step, around);
    sinceObstacle = met ? 0 : sinceObstacle + seconds;
    if (met !== obstacle && (met || sinceObstacle > OBSTACLE_SECONDS)) onObstacle((obstacle = met));
    placeCamera();
    updateGround();
    stones?.view.update(walker.x, walker.z);
    updateShadow();
    render();
    showStops();
    onMove({ x: walker.x, y: walker.y, z: walker.z, yaw });
  };

  // Ya se puede caminar: lo demás aparece según se carga. Si algo falla, queda la foto.
  const warn = (error: unknown): void => console.warn('No se ha podido cargar una textura del suelo', error);
  const rock = custom?.earth ? Promise.resolve(photo) : loadKinds('texture').then((textures) => {
    surface.setDetail(textures);
    return textures.rock;
  });
  rock.catch(warn);
  const far = createDistantMaterial(place, atmosphere);
  (custom ? Promise.resolve(custom.far.buffer) : loadData(place.distance.heights)).then((data) => distant.add(...createDistance(place, data, terrain.size, far.material)), warn);
  if (place.photo.far) load(place.photo.far.url, { anisotropy: 4 }).then(far.setPhoto, warn);
  for (const body of place.bodies) {
    new TextureLoader().loadAsync(body.texture).then((texture) => {
      texture.colorSpace = SRGBColorSpace;
      const seen = createSkyBody(body, texture, towardsSun);
      skyBodies.push(seen);
      distant.add(seen.mesh);
    }, warn);
  }
  let relief: Promise<Record<GroundKind, Texture>> | null = null;
  if (!custom?.earth) Promise.all([custom ? custom.rocks : loadData(place.stones.map), rock]).then(([data, texture]) => {
    const values = new Uint8Array(data);
    const points = Math.sqrt(values.length);
    const all = createStones(terrain, { values, points, spacing: terrain.size / points }, place.stones, [start, ...place.stops]);
    const view = createStonesView(all, terrain, place, atmosphere, towardsSun, {
      shadowReach: SHADOW_REACH,
      farGround: () => SETTINGS[quality].levels[0],
    });
    view.setHigh(quality === 'high');
    view.setTexture(texture);
    scene.add(view.object);
    stones = { all, view };
    relief?.then(({ rock: normal }) => view.setRelief(normal), warn);
    shadowAt.x = Infinity;
  }, warn);
  let highRequested = false;
  const loadHigh = (): void => {
    if (custom?.earth || highRequested || quality !== 'high') return;
    highRequested = true;
    if (!custom) load(place.photo.closer.url, { anisotropy: 8 }).then(surface.setCloserPhoto, warn);
    relief = loadKinds('relief');
    relief.then(surface.setRelief, warn);
    relief.then(({ rock: texture }) => stones?.view.setRelief(texture), warn);
  };
  loadHigh();

  placeCamera();
  updateGround();
  container.append(renderer.domElement);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  let suspended = false;
  const updateAnimation = (): void => {
    previous = null;
    renderer.setAnimationLoop(suspended || document.hidden ? null : animate);
  };
  document.addEventListener('visibilitychange', updateAnimation);
  updateAnimation();

  return {
    terrain,
    setQuality: (value) => {
      if (value === quality) return;
      quality = value;
      resolution = 1;
      speedTest = { frames: 0, seconds: 0 };
      resize();
      surface.setHigh(value === 'high');
      stones?.view.setHigh(value === 'high');
      setShadows();
      loadHigh();
    },
    suspend(value) {
      suspended = value;
      updateAnimation();
    },
    setActive: (value) => {
      active = value;
    },
    look: (dx, dy) => {
      // Con la foto acercada, el mismo gesto gira menos.
      const speed = LOOK_SPEED * (panorama ? photoCamera.fov / FIELD_OF_VIEW : 1);
      yaw -= dx * speed;
      pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch - dy * speed));
    },
    setMove: (forward, right, speed) => {
      wanted = { forward, right, speed };
    },
    setJump: (value) => {
      jump = value;
    },
    setRise: (value) => {
      rise = value;
    },
    openStop: async (index) => {
      const stop = place.stops[index];
      if (!stop) return;
      const key = `${index} ${quality}`;
      let loading = photos.get(key);
      if (!loading) photos.set(key, (loading = loadPanorama(stop.frame, stop.images[quality])));
      // Si falla, la próxima vez se vuelve a intentar.
      loading.catch(() => photos.delete(key));
      panorama = await loading;
    },
    closeStop: () => {
      panorama = null;
      photoCamera.fov = FIELD_OF_VIEW;
      photoCamera.updateProjectionMatrix();
    },
    dispose: () => {
      document.removeEventListener('visibilitychange', updateAnimation);
      observer.disconnect();
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
    },
    zoom: (factor) => {
      if (!panorama) return;
      photoCamera.fov = Math.min(ZOOM[1], Math.max(ZOOM[0], photoCamera.fov * factor));
      photoCamera.updateProjectionMatrix();
    },
  };
}

async function loadData(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se han podido cargar los datos del terreno: ${response.status}`);
  return response.arrayBuffer();
}

/** El sol y la luz que llega del cielo y del suelo. */
function createLights(towardsSun: Vector3, { colour, strength, fill }: LightSettings) {
  const sun = new DirectionalLight(linear(colour), strength);
  sun.position.copy(towardsSun);
  return { sun, all: [sun, new HemisphereLight(linear(fill.sky), linear(fill.ground), fill.strength)] };
}

function createDistance({ distance, radius }: Place, data: ArrayBuffer, inner: number, material: Material): Mesh[] {
  return buildDistance(distance, new Uint16Array(data), inner, radius).map(({ positions, normals, index }) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setIndex(new BufferAttribute(index, 1));
    return new Mesh(geometry, material);
  });
}

/** El terreno en bloques. Cada nivel de detalle de un bloque se crea la primera vez que hace falta. */
function createGround(terrain: Terrain, material: Material) {
  const object = new Group();
  const indices = LEVEL_STEPS.map((step) => new BufferAttribute(chunkIndex(step), 1));
  const across = (terrain.points - 1) / CHUNK_CELLS;
  const length = CHUNK_CELLS * terrain.spacing;

  const createGeometry = (chunkX: number, chunkZ: number, level: number): BufferGeometry => {
    const { positions, normals, uvs } = buildChunk(terrain, chunkX, chunkZ, LEVEL_STEPS[level] ?? 1);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setIndex(indices[level] ?? null);
    return geometry;
  };

  const chunks = Array.from({ length: across * across }, (_, i) => {
    const [chunkX, chunkZ] = [i % across, Math.floor(i / across)];
    const mesh = new Mesh(undefined, material);
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = true;
    object.add(mesh);
    return {
      mesh,
      chunkX,
      chunkZ,
      west: chunkX * length - terrain.size / 2,
      north: chunkZ * length - terrain.size / 2,
      level: undefined as number | undefined,
      geometries: [] as (BufferGeometry | undefined)[],
    };
  });

  return {
    object,
    update: ({ x, z }: Vector3, limits: readonly [number, number]): void => {
      for (const chunk of chunks) {
        const { west, north, mesh, geometries } = chunk;
        const distance = Math.hypot(
          Math.max(west - x, 0, x - west - length),
          Math.max(north - z, 0, z - north - length),
        );
        // De cerca a lejos: así no se calculan los píxeles que luego quedarían tapados.
        mesh.renderOrder = distance;
        const level = levelFor(distance, limits, chunk.level);
        if (level === chunk.level) continue;
        chunk.level = level;
        mesh.geometry = geometries[level] ??= createGeometry(chunk.chunkX, chunk.chunkZ, level);
      }
    },
  };
}
