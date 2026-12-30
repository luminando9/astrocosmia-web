import {
  AmbientLight,
  DirectionalLight,
  MathUtils,
  PerspectiveCamera,
  Raycaster,
  Scene,
  type Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { BodyId, MoonId } from '../data';
import type { Quality } from './interior';
import type { SceneLayer } from './layers';
import { PLANET_LOOKS } from './looks';
import { enableMoonPointer } from './moon-pointer';
import { createMoons } from './moons';
import { daysPerSecond, daysSinceEpoch, type SceneMoon } from './orbits';
import { distanceToFit, distanceToFitPoints, spinsWestward, tiltAxis } from './orientation';
import { createPlanet, PLANET_RADIUS } from './planet';
import { enableFreeRotation } from './rotation';
import type { ScaleMode } from './scales';
import { loadShape } from './shape';
import { loadLargeSurface, loadTextures } from './textures';

const MAX_PIXEL_RATIO = 1.5;
/** Al abrir el corte se mide la fluidez para elegir la calidad: hasta estos fotogramas o estos segundos. */
const MEASURED_FRAMES = 60;
const MEASURED_SECONDS = 1.5;
/** Primeros fotogramas, que se descartan. */
const WARM_UP_FRAMES = 5;
/** Si cada fotograma tarda más de media, en segundos, se pasa a la calidad baja. */
const SLOW_FRAME = 1 / 45;
/** Ancho a partir del cual se usa la imagen más detallada de la superficie. */
const DETAILED_MIN_WIDTH = 768;
const FIELD_OF_VIEW = 35;
/** Parte de la pantalla que pueden ocupar los anillos. */
const RINGS_MARGIN = 0.92;
/** Posición inicial de la cámara para un astro sin anillos. */
const CAMERA_POSITION = new Vector3(0, 1, 4.2);
/** Cuánto más lejos empieza la cámara si el astro es irregular, para que quepan sus salientes. */
const IRREGULAR_MARGIN = 1.15;
/** Radianes por segundo. Velocidad elegida para que se vea bien, no es la real. */
const SPIN_SPEED = 0.12;
/** Parte de la pantalla que pueden ocupar las órbitas. */
const ORBITS_MARGIN = 0.9;
/** Con qué rapidez se acerca o se aleja la cámara al cambiar de vista (mayor = antes). */
const ZOOM_SPEED = 5;

export interface SceneControls {
  /** Abre o cierra el corte interior. Al abrirlo, lo orienta hacia la cámara y detiene el giro. */
  setCutaway: (open: boolean) => void;
  /** Muestra los satélites, desde donde están ahora, o los oculta. Aleja o acerca la cámara. */
  setMoons: (visible: boolean) => void;
  setMoonVisible: (id: MoonId, visible: boolean) => void;
  /** Resalta un satélite desde fuera de la escena. */
  highlightMoon: (id: MoonId | null) => void;
  /** Cambia de escala poco a poco. */
  setScale: (mode: ScaleMode) => void;
  setPaused: (paused: boolean) => void;
  isPaused: () => boolean;
  /** Corte detallado, o null si el astro aún tiene el de colores lisos. */
  interior: InteriorControls | null;
}

export interface InteriorControls {
  /** Capa del corte bajo ese punto de la escena, en píxeles, o null. */
  pick: (x: number, y: number) => number | null;
  highlight: (layer: number | null) => void;
  setQuality: (quality: Quality) => void;
  /** Desplaza el astro esos píxeles a la derecha mientras el corte está abierto. */
  setShift: (pixels: number) => void;
  /** Mide la fluidez al abrir el corte y avisa si conviene la calidad baja. */
  onSlow: (listener: () => void) => void;
  lens: {
    layer: number;
    layerAt: (height: number) => number | null;
    /** Hueco de la página sobre el que se dibuja la vista ampliada. */
    setFrame: (frame: HTMLElement) => void;
    /** Se llama en cada fotograma con el aumento y el punto ampliado, o null si no se ve. */
    onUpdate: (listener: (magnification: number, target: { x: number; y: number } | null) => void) => void;
  } | null;
}

/** Muestra un astro dentro de `container`, con el eje inclinado `axialTilt` grados. Lanza un error si no hay WebGL. */
export function startScene(
  container: HTMLElement,
  bodyId: BodyId,
  layers: readonly SceneLayer[],
  axialTilt: number,
  sceneMoons: readonly SceneMoon[],
  onReady?: () => void,
): SceneControls {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  container.append(renderer.domElement);
  // Fuera del flujo, para que la escena pueda encoger cuando aparecen los controles.
  renderer.domElement.style.position = 'absolute';

  const scene = new Scene();
  const sunlight = new DirectionalLight(0xffffff, 3);
  sunlight.position.set(-3, 2, 4);
  const look = PLANET_LOOKS[bodyId];
  let readyToRender = !look.shape;
  let firstFrameRendered = false;
  let announceReady = onReady;
  const markReady = (): void => {
    if (!readyToRender || !firstFrameRendered || !announceReady) return;
    announceReady();
    announceReady = undefined;
  };
  const tilt = tiltAxis(axialTilt, look);
  const planet = createPlanet(look, layers, sunlight.position, tilt, CAMERA_POSITION);
  const moons = createMoons(container, sceneMoons, tilt, look.rings?.outerRadius ?? PLANET_RADIUS);
  scene.add(planet.object, moons.object, sunlight, new AmbientLight(0xffffff, 0.35));

  const detailed = window.innerWidth >= DETAILED_MIN_WIDTH;
  let quality: Quality = 'high';
  /** Superficie de 2048 píxeles y la grande que la sustituye en calidad alta. */
  const surfaces: { small: Texture | null; large: Texture | null; loading: boolean } = {
    small: null,
    large: null,
    loading: false,
  };
  const updateSurface = async (): Promise<void> => {
    if (!surfaces.small) return;
    if (quality === 'low') {
      planet.setSurface(surfaces.small);
      surfaces.large?.dispose();
      surfaces.large = null;
    } else if (detailed && look.images.surfaceLarge !== look.images.surfaceSmall && !surfaces.large && !surfaces.loading) {
      surfaces.loading = true;
      try {
        surfaces.large = await loadLargeSurface(look.images.surfaceLarge, renderer);
        planet.setSurface(surfaces.large);
      } catch (error) {
        console.warn('No se ha podido cargar la superficie detallada', error);
      }
      surfaces.loading = false;
      // La calidad puede haber cambiado mientras se cargaba.
      if ((quality as Quality) === 'low') void updateSurface();
    }
  };
  loadTextures(look.images).then(
    (textures) => {
      planet.setTextures(textures);
      surfaces.small = textures.surface;
      surfaces.small.anisotropy = renderer.capabilities.getMaxAnisotropy();
      void updateSurface();
    },
    (error) => console.warn('No se han podido cargar las imágenes del planeta', error),
  );

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 50);
  let interiorReady = false;
  if (planet.interior) {
    // En segundo plano, para que la página no se congele al abrir el corte.
    const { walls } = planet.interior;
    const preparation = new Scene().add(...walls);
    renderer.compileAsync(preparation, camera).then(() => {
      planet.useInterior();
      interiorReady = true;
    }, console.warn);
  }
  // Con anillos, la cámara se aleja lo necesario para que quepan a lo ancho y a lo alto.
  const sceneRadius = look.rings?.outerRadius ?? PLANET_RADIUS;
  /** Alto de la escena sin los controles del corte ni los de los satélites, que la encogen. */
  let planetViewHeight = container.clientHeight;
  const fitPlanet = (): number => {
    if (!look.rings) return CAMERA_POSITION.length() * (look.shape ? IRREGULAR_MARGIN : 1);
    const aspect = container.clientWidth / planetViewHeight || 1;
    const narrowSide = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) * RINGS_MARGIN;
    const halfWidth = narrowSide * Math.max(aspect, 1);
    const distance = distanceToFit(tilt, sceneRadius, CAMERA_POSITION, halfWidth, halfWidth / aspect);
    return Math.max(distance, CAMERA_POSITION.length());
  };
  let planetDistance = fitPlanet();
  camera.position.copy(CAMERA_POSITION).setLength(planetDistance);

  // Solo para acercar y alejar: el giro mueve el planeta, no la cámara. Así siempre le da la luz.
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableRotate = false;
  controls.minDistance = PLANET_RADIUS * 1.6;
  if (look.shape) {
    // Hasta conocer su forma no se dibuja, para que no se vea primero una esfera.
    planet.object.visible = false;
    loadShape(look.shape)
      .then(
        (shape) => {
          planet.setShape(shape);
          controls.minDistance = shape.maxRadius + PLANET_RADIUS * 0.6;
        },
        (error) => console.warn('No se ha podido cargar la forma del astro', error),
      )
      .finally(() => {
        planet.object.visible = true;
        readyToRender = true;
        markReady();
      });
  }
  let orbitsDistance = planetDistance;
  let fittedWidth = container.clientWidth;
  let maxDistance = sceneRadius * 8;
  let moonsVisible = false;
  let scale: ScaleMode = 'visual';
  /** 0 es la escala visual y 1, la real. */
  let blend = 0;
  let days = 0;
  const speed = daysPerSecond(sceneMoons.map(({ orbit }) => orbit));
  let listed: MoonId | null = null;
  let cutawayOpen = false;
  /** Fotogramas del corte vistos y segundos que han tardado los medidos; null si ya no se mide. */
  let speedTest: { frames: number; seconds: number } | null = { frames: 0, seconds: 0 };
  let onSlow: (() => void) | null = null;
  let interiorShift = 0;
  let shift = 0;
  let lensFrame: HTMLElement | null = null;
  let onLensUpdate: Parameters<NonNullable<InteriorControls['lens']>['onUpdate']>[0] | null = null;
  /** Distancia a la que va la cámara al cambiar de vista; null si no se está moviendo. */
  let targetDistance: number | null = null;
  const cancelZoom = (): void => {
    targetDistance = null;
  };
  renderer.domElement.addEventListener('wheel', cancelZoom, { passive: true });
  renderer.domElement.addEventListener('pointerdown', cancelZoom);

  const rotation = enableFreeRotation(renderer.domElement, planet.object, camera, () =>
    // Lejos se arrastra el conjunto de las órbitas; cerca, la superficie del planeta.
    moonsVisible ? Math.max(PLANET_RADIUS, camera.position.length() / 3) : PLANET_RADIUS,
  );

  const moonPointer = enableMoonPointer(renderer.domElement, moons.pick, (id) => {
    const url = sceneMoons.find((moon) => moon.id === id)?.url;
    if (url) window.location.assign(url);
  });

  const render = (): void => {
    const distance = camera.position.length();
    // De lejos, un plano cercano mayor evita errores de profundidad.
    camera.near = Math.max(0.1, distance / 45);
    camera.far = Math.max(50, distance * 3);
    if (shift === 0) camera.clearViewOffset();
    else {
      const { clientWidth: width, clientHeight: height } = container;
      camera.setViewOffset(width, height, -shift, 0, width, height);
    }
    camera.updateProjectionMatrix();
    moons.object.quaternion.copy(planet.equator());
    moons.update(camera, container.clientWidth, container.clientHeight);
    renderer.render(scene, camera);
    firstFrameRendered = true;
    markReady();
    if (cutawayOpen) renderLens();
  };

  /** Dibuja la vista ampliada en su hueco, encima de la escena. */
  const renderLens = (): void => {
    const lens = planet.interior?.lens;
    if (!lens || !lensFrame || !interiorReady) return;
    const { clientWidth: width, clientHeight: height } = container;
    const area = container.getBoundingClientRect();
    const frame = lensFrame.getBoundingClientRect();
    const side = frame.width;
    lens.render(renderer, frame.left - area.left, area.bottom - frame.bottom, side);
    renderer.setViewport(0, 0, width, height);

    const target = planet.object.localToWorld(lens.target.clone());
    const pixelsPerUnit =
      height / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2)) / camera.position.distanceTo(target);
    const point = target.clone().project(camera);
    const screen = { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
    const visible = pickLayer(screen.x, screen.y) !== null;
    onLensUpdate?.(side / lens.size / pixelsPerUnit, visible ? screen : null);
  };

  const raycaster = new Raycaster();
  const pickLayer = (x: number, y: number): number | null => {
    if (!planet.interior || !cutawayOpen) return null;
    const { clientWidth: width, clientHeight: height } = container;
    raycaster.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const [hit] = raycaster.intersectObjects([planet.cutSurface, ...planet.interior.walls], false);
    if (!hit || hit.object === planet.cutSurface) return null;
    return planet.interior.layerAt(hit.object.worldToLocal(hit.point).length());
  };

  const fitOrbits = (): number => {
    moons.object.quaternion.copy(planet.equator());
    const halfHeight = Math.tan(MathUtils.degToRad(camera.fov / 2)) * ORBITS_MARGIN;
    return distanceToFitPoints(
      moons.orbitPoints(scale),
      camera.position,
      halfHeight * camera.aspect,
      halfHeight,
    );
  };

  /** Lleva la cámara a donde se ven todas las órbitas en la escala elegida. */
  const frameOrbits = (): void => {
    orbitsDistance = fitOrbits();
    targetDistance = orbitsDistance;
    maxDistance = orbitsDistance * 2;
  };

  /** Si cambia el ancho, los anillos y las órbitas deben seguir cabiendo. Se conserva el acercamiento elegido. */
  const refit = (): void => {
    const previous = moonsVisible ? orbitsDistance : planetDistance;
    if (!moonsVisible && !cutawayOpen) planetViewHeight = container.clientHeight;
    planetDistance = fitPlanet();
    if (moonsVisible) {
      orbitsDistance = fitOrbits();
      maxDistance = orbitsDistance * 2;
    }
    const ratio = (moonsVisible ? orbitsDistance : planetDistance) / previous;
    camera.position.multiplyScalar(ratio);
    if (targetDistance !== null) targetDistance *= ratio;
  };

  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    const maxPixelRatio = cutawayOpen && planet.interior && quality === 'low' ? 1 : MAX_PIXEL_RATIO;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = fitFieldOfView(camera.aspect);
    if (width !== fittedWidth) {
      fittedWidth = width;
      refit();
    }
    render();
  };
  new ResizeObserver(resize).observe(container);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  const westward = spinsWestward(axialTilt, look);
  const spinSpeed = westward ? -SPIN_SPEED : SPIN_SPEED;
  let previousTime: number | null = null;

  const measureSpeed = (seconds: number): void => {
    if (!speedTest || !onSlow || seconds === 0) return;
    speedTest.frames += 1;
    if (speedTest.frames <= WARM_UP_FRAMES) return;
    speedTest.seconds += seconds;
    const measured = speedTest.frames - WARM_UP_FRAMES;
    if (measured < MEASURED_FRAMES && speedTest.seconds < MEASURED_SECONDS) return;
    if (speedTest.seconds / measured > SLOW_FRAME) onSlow();
    speedTest = null;
  };

  const animate = (time: number): void => {
    const seconds = previousTime === null ? 0 : (time - previousTime) / 1000;
    previousTime = time;
    rotation.update(seconds, !reducedMotion.matches);
    if (!reducedMotion.matches && !cutawayOpen && !(moonsVisible && paused) && rotation.isIdle()) {
      planet.spin(spinSpeed * seconds);
    }
    const progress = reducedMotion.matches ? 1 : 1 - Math.exp(-ZOOM_SPEED * seconds);
    if (moonsVisible) {
      if (!paused) days += speed * seconds;
      const targetBlend = scale === 'real' ? 1 : 0;
      blend += (targetBlend - blend) * progress;
      if (Math.abs(targetBlend - blend) < 0.001) blend = targetBlend;
      moons.setBlend(blend);
      moons.setDays(days);
      const pointed = moonPointer.current();
      moons.setHighlighted(pointed?.id ?? listed);
      renderer.domElement.style.cursor = pointed?.onMoon ? 'pointer' : '';
    }
    const targetShift = cutawayOpen ? interiorShift : 0;
    shift = Math.abs(targetShift - shift) < 0.5 ? targetShift : shift + (targetShift - shift) * progress;
    if (cutawayOpen && planet.interior) {
      planet.interior.update(seconds, !reducedMotion.matches);
      if (interiorReady) measureSpeed(seconds);
    }
    if (targetDistance !== null) {
      const distance = camera.position.length();
      const next = distance * (targetDistance / distance) ** progress;
      const arrived = Math.abs(next / targetDistance - 1) < 0.002;
      camera.position.setLength(arrived ? targetDistance : next);
      if (arrived) targetDistance = null;
    }
    // Al volver de los satélites o de la escala real, la cámara puede estar aún más lejos que el límite.
    controls.maxDistance = Math.max(maxDistance, targetDistance === null ? 0 : camera.position.length());
    controls.update();
    render();
  };

  const updateAnimation = (): void => {
    // Al volver, se empieza a contar de nuevo para que el planeta no dé un salto.
    previousTime = null;
    renderer.setAnimationLoop(document.hidden ? null : animate);
  };
  document.addEventListener('visibilitychange', updateAnimation);
  updateAnimation();

  return {
    setCutaway: (open) => {
      cutawayOpen = open;
      planet.setCutaway(open);
      resize(); // La calidad y los controles del corte cambian el tamaño del dibujo.
      if (open) {
        rotation.stop();
        planet.faceCut();
      }
    },
    setMoons: (visible) => {
      if (visible === moonsVisible) return;
      moonsVisible = visible;
      moons.setVisible(visible);
      resize(); // Los controles que aparecen o desaparecen cambian el hueco de la escena.
      if (visible) {
        days = daysSinceEpoch(Date.now());
        blend = scale === 'real' ? 1 : 0;
        moons.setBlend(blend);
        moons.setDays(days);
        frameOrbits();
      } else {
        moonPointer.reset();
        renderer.domElement.style.cursor = '';
        targetDistance = planetDistance;
        maxDistance = sceneRadius * 8;
      }
    },
    setMoonVisible: moons.setMoonVisible,
    highlightMoon: (id) => {
      listed = id;
    },
    setScale: (mode) => {
      scale = mode;
      if (moonsVisible) frameOrbits();
    },
    setPaused: (value) => {
      paused = value;
    },
    isPaused: () => paused,
    interior: planet.interior && {
      pick: pickLayer,
      highlight: planet.interior.setHighlighted,
      setQuality: (value) => {
        quality = value;
        planet.interior?.setQuality(value);
        void updateSurface();
        resize();
      },
      setShift: (pixels) => {
        interiorShift = pixels;
      },
      onSlow: (listener) => {
        onSlow = listener;
      },
      lens: planet.interior.lens && {
        layer: planet.interior.lens.layer,
        layerAt: planet.interior.lens.layerAt,
        setFrame: (frame) => {
          lensFrame = frame;
        },
        onUpdate: (listener) => {
          onLensUpdate = listener;
        },
      },
    },
  };
}

/** En pantallas estrechas, abre el ángulo vertical para que la esfera no se corte a los lados. */
function fitFieldOfView(aspect: number): number {
  if (aspect >= 1) return FIELD_OF_VIEW;
  const halfAngle = MathUtils.degToRad(FIELD_OF_VIEW / 2);
  return MathUtils.radToDeg(2 * Math.atan(Math.tan(halfAngle) / aspect));
}
