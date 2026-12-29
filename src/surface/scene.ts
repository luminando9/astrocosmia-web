import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three';
import heightsUrl from '../assets/gale/heights.bin?url';
import closerPhotoUrl from '../assets/gale/photo-closer.ktx2?url';
import photoUrl from '../assets/gale/photo.ktx2?url';
import gravelUrl from '../assets/gale/gravel.ktx2?url';
import gravelNormalUrl from '../assets/gale/gravel-normal.ktx2?url';
import rockUrl from '../assets/gale/rock.ktx2?url';
import rockNormalUrl from '../assets/gale/rock-normal.ktx2?url';
import sandUrl from '../assets/gale/sand.ktx2?url';
import sandNormalUrl from '../assets/gale/sand-normal.ktx2?url';
import info from '../assets/gale/terrain.json';
import { createGroundMaterial, GROUND_KINDS, type GroundKind } from './ground-material';
import { buildChunk, CHUNK_CELLS, chunkIndex, createTerrain, LEVEL_STEPS, levelFor, type Terrain } from './terrain';
import { createTextureLoading } from './textures';
import { EYE_HEIGHT, heading, RUN_SPEED, walk, WALK_SPEED, type Obstacle } from './walk';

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

const COLOURS: Record<GroundKind, string> = { sand: sandUrl, gravel: gravelUrl, rock: rockUrl };
const NORMALS: Record<GroundKind, string> = { sand: sandNormalUrl, gravel: gravelNormalUrl, rock: rockNormalUrl };

/** Cielo provisional, de un color neutro: no representa el de Marte. */
const SKY = 0xb9b4ad;
/**
 * De dónde viene el sol, en grados desde el norte hacia el este: el mismo lado que en la foto, estimado
 * con el brillo de sus laderas. La altura es ilustrativa.
 */
const SUN_AZIMUTH = 299;
const SUN_HEIGHT = 45;
const FIELD_OF_VIEW = 65;
const LOOK_SPEED = 0.0022;
const MAX_PITCH = 1.45;
/** Hacia dónde se mira al empezar: una de las colinas, al suroeste. */
const START_YAW = 2.67;
const START_PITCH = -0.03;
/** Al empezar a caminar se mide la fluidez: fotogramas que se descartan y los que cuentan. */
const WARM_UP_FRAMES = 20;
const MEASURED_FRAMES = 90;
const SLOW_FRAME = 1 / 30;
/** Segundos que sigue el aviso de un obstáculo cuando ya no frena, para que no parpadee. */
const OBSTACLE_SECONDS = 1.5;

export interface SurfaceControls {
  setQuality: (quality: Quality) => void;
  /** Con false se deja de mover: el ratón vuelve a la página. */
  setActive: (active: boolean) => void;
  look: (dx: number, dy: number) => void;
  /** Teclas pulsadas: adelante y derecha, de -1 a 1. */
  setMove: (forward: number, right: number, run: boolean) => void;
}

export interface SurfaceEvents {
  onObstacle: (obstacle: Obstacle | null) => void;
  onSlow: () => void;
  onFrames?: (perSecond: number) => void;
}

/** Carga los datos de la zona y la dibuja en `container`. Falla si no hay WebGL o no se pueden cargar. */
export async function startSurface(
  container: HTMLElement,
  initialQuality: Quality,
  { onObstacle, onSlow, onFrames }: SurfaceEvents,
): Promise<SurfaceControls> {
  const renderer = new WebGLRenderer({ antialias: true });
  const scene = new Scene();
  scene.background = new Color(SKY);
  // Una bruma suave, también neutra, disimula dónde acaban los datos.
  scene.fog = new Fog(SKY, 150, 1100);
  // La foto ya tiene luces y sombras: el sol solo refuerza el relieve.
  scene.add(new HemisphereLight(0xffffff, 0xb08a72, 1.9));
  const sun = new DirectionalLight(0xffffff, 1.7);
  const [azimuth, altitude] = [(SUN_AZIMUTH * Math.PI) / 180, (SUN_HEIGHT * Math.PI) / 180];
  sun.position.set(
    Math.sin(azimuth) * Math.cos(altitude),
    Math.sin(altitude),
    -Math.cos(azimuth) * Math.cos(altitude),
  );
  scene.add(sun);

  let quality = initialQuality;
  const { load } = createTextureLoading(renderer);
  const loadKinds = async (urls: Record<GroundKind, string>): Promise<Record<GroundKind, Texture>> => {
    const textures = await Promise.all(GROUND_KINDS.map((kind) => load(urls[kind], { repeat: true, anisotropy: 4 })));
    return Object.fromEntries(GROUND_KINDS.map((kind, i) => [kind, textures[i]])) as Record<GroundKind, Texture>;
  };
  const [heights, photo] = await Promise.all([loadHeights(), load(photoUrl, { anisotropy: 8 })]);
  const terrain = createTerrain(info, heights);
  const surface = createGroundMaterial(photo, info.closerPhoto);
  surface.setHigh(quality === 'high');
  const ground = createGround(terrain, surface.material);
  scene.add(ground.object);

  const walker = { ...info.start };
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 1600);
  camera.rotation.order = 'YXZ';
  let [yaw, pitch] = [START_YAW, START_PITCH];
  let move = { forward: 0, right: 0, run: false };
  let active = false;
  let obstacle: Obstacle | null = null;
  let sinceObstacle = 0;
  let speedTest: { frames: number; seconds: number } | null = { frames: 0, seconds: 0 };
  let counter = { frames: 0, seconds: 0 };

  const placeCamera = (): void => {
    camera.position.set(walker.x, terrain.heightAt(walker.x, walker.z) + EYE_HEIGHT, walker.z);
    camera.rotation.set(pitch, yaw, 0);
  };
  const updateGround = (): void => ground.update(camera.position, SETTINGS[quality].levels);
  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, SETTINGS[quality].maxPixelRatio));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const measure = (seconds: number): void => {
    if (seconds === 0) return;
    counter.frames += 1;
    counter.seconds += seconds;
    if (counter.seconds >= 0.5) {
      onFrames?.(counter.frames / counter.seconds);
      counter = { frames: 0, seconds: 0 };
    }
    if (!active || !speedTest) return;
    speedTest.frames += 1;
    if (speedTest.frames <= WARM_UP_FRAMES) return;
    speedTest.seconds += seconds;
    if (speedTest.frames < WARM_UP_FRAMES + MEASURED_FRAMES) return;
    if (speedTest.seconds / MEASURED_FRAMES > SLOW_FRAME && quality === 'high') onSlow();
    speedTest = null;
  };

  let previous: number | null = null;
  const animate = (time: number): void => {
    const seconds = previous === null ? 0 : (time - previous) / 1000;
    previous = time;
    measure(seconds);
    surface.update(Math.min(seconds, 0.1));
    const direction = active ? heading(move.forward, move.right, yaw) : null;
    let met: Obstacle | null = null;
    if (direction) {
      // Tras una pausa larga no se da un salto.
      const distance = Math.min(seconds, 0.1) * (move.run ? RUN_SPEED : WALK_SPEED);
      met = walk(terrain, walker, direction, distance, info.walkable);
    }
    sinceObstacle = met ? 0 : sinceObstacle + seconds;
    if (met !== obstacle && (met || sinceObstacle > OBSTACLE_SECONDS)) onObstacle((obstacle = met));
    placeCamera();
    updateGround();
    renderer.render(scene, camera);
  };

  // Ya se puede caminar: lo demás aparece según se carga. Si algo falla, queda la foto.
  const warn = (error: unknown): void => console.warn('No se ha podido cargar una textura del suelo', error);
  loadKinds(COLOURS).then(surface.setDetail, warn);
  let highRequested = false;
  const loadHigh = (): void => {
    if (highRequested || quality !== 'high') return;
    highRequested = true;
    load(closerPhotoUrl, { anisotropy: 8 }).then(surface.setCloserPhoto, warn);
    loadKinds(NORMALS).then(surface.setRelief, warn);
  };
  loadHigh();

  placeCamera();
  updateGround();
  container.append(renderer.domElement);
  new ResizeObserver(resize).observe(container);
  const updateAnimation = (): void => {
    previous = null;
    renderer.setAnimationLoop(document.hidden ? null : animate);
  };
  document.addEventListener('visibilitychange', updateAnimation);
  updateAnimation();

  return {
    setQuality: (value) => {
      if (value === quality) return;
      quality = value;
      resize();
      surface.setHigh(value === 'high');
      loadHigh();
    },
    setActive: (value) => {
      active = value;
    },
    look: (dx, dy) => {
      yaw -= dx * LOOK_SPEED;
      pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch - dy * LOOK_SPEED));
    },
    setMove: (forward, right, run) => {
      move = { forward, right, run };
    },
  };
}

async function loadHeights(): Promise<Uint16Array> {
  const response = await fetch(heightsUrl);
  if (!response.ok) throw new Error(`No se han podido cargar las alturas: ${response.status}`);
  return new Uint16Array(await response.arrayBuffer());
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
