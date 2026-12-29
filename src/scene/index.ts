import {
  AmbientLight,
  DirectionalLight,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { BodyId, MoonId } from '../data';
import type { SceneLayer } from './layers';
import { PLANET_LOOKS } from './looks';
import { enableMoonPointer } from './moon-pointer';
import { createMoons } from './moons';
import { daysPerSecond, daysSinceEpoch, type SceneMoon } from './orbits';
import { distanceToFit, distanceToFitPoints, spinsWestward, tiltAxis } from './orientation';
import { createPlanet, PLANET_RADIUS } from './planet';
import { enableFreeRotation } from './rotation';
import type { ScaleMode } from './scales';
import { loadTextures } from './textures';

const MAX_PIXEL_RATIO = 1.5;
/** Ancho a partir del cual se usa la imagen más detallada de la superficie. */
const DETAILED_MIN_WIDTH = 768;
const FIELD_OF_VIEW = 35;
/** Parte de la pantalla que pueden ocupar los anillos. */
const RINGS_MARGIN = 0.92;
/** Posición inicial de la cámara para un astro sin anillos. */
const CAMERA_POSITION = new Vector3(0, 1, 4.2);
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
}

/** Muestra un astro dentro de `container`, con el eje inclinado `axialTilt` grados. Lanza un error si no hay WebGL. */
export function startScene(
  container: HTMLElement,
  bodyId: BodyId,
  layers: readonly SceneLayer[],
  axialTilt: number,
  sceneMoons: readonly SceneMoon[],
): SceneControls {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  container.append(renderer.domElement);
  // Fuera del flujo, para que la escena pueda encoger cuando aparecen los controles.
  renderer.domElement.style.position = 'absolute';

  const scene = new Scene();
  const sunlight = new DirectionalLight(0xffffff, 3);
  sunlight.position.set(-3, 2, 4);
  const look = PLANET_LOOKS[bodyId];
  const tilt = tiltAxis(axialTilt, look.northIsSpinPole);
  const planet = createPlanet(look, layers, sunlight.position, tilt, CAMERA_POSITION);
  const moons = createMoons(container, sceneMoons, tilt, look.rings?.outerRadius ?? PLANET_RADIUS);
  scene.add(planet.object, moons.object, sunlight, new AmbientLight(0xffffff, 0.35));

  const detailed = window.innerWidth >= DETAILED_MIN_WIDTH;
  loadTextures(look.images, detailed).then(planet.setTextures, (error) => {
    console.warn('No se han podido cargar las imágenes del planeta', error);
  });

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 50);
  // Con anillos, la cámara se aleja lo necesario para que quepan a lo ancho y a lo alto.
  const sceneRadius = look.rings?.outerRadius ?? PLANET_RADIUS;
  camera.position.copy(CAMERA_POSITION);
  const aspect = container.clientWidth / container.clientHeight || 1;
  if (look.rings) {
    const narrowSide = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) * RINGS_MARGIN;
    const halfWidth = narrowSide * Math.max(aspect, 1);
    const distance = distanceToFit(tilt, sceneRadius, camera.position, halfWidth, halfWidth / aspect);
    camera.position.setLength(Math.max(distance, camera.position.length()));
  }

  // Solo para acercar y alejar: el giro mueve el planeta, no la cámara. Así siempre le da la luz.
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableRotate = false;
  controls.minDistance = PLANET_RADIUS * 1.6;
  const planetDistance = camera.position.length();
  let maxDistance = sceneRadius * 8;
  let moonsVisible = false;
  let scale: ScaleMode = 'visual';
  /** 0 es la escala visual y 1, la real. */
  let blend = 0;
  let days = 0;
  const speed = daysPerSecond(sceneMoons.map(({ orbit }) => orbit));
  let listed: MoonId | null = null;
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
    camera.updateProjectionMatrix();
    moons.object.quaternion.copy(planet.equator());
    moons.update(camera, container.clientWidth, container.clientHeight);
    renderer.render(scene, camera);
  };

  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = fitFieldOfView(camera.aspect);
    render();
  };
  new ResizeObserver(resize).observe(container);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  const westward = spinsWestward(axialTilt, look.northIsSpinPole, look.retrogradeOrbit);
  const spinSpeed = westward ? -SPIN_SPEED : SPIN_SPEED;
  let cutawayOpen = false;
  let previousTime: number | null = null;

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
      const opens = pointed?.onMoon && sceneMoons.some(({ id, url }) => id === pointed.id && url);
      renderer.domElement.style.cursor = opens ? 'pointer' : '';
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

  /** Lleva la cámara a donde se ven todas las órbitas en la escala elegida. */
  const frameOrbits = (): void => {
    moons.object.quaternion.copy(planet.equator());
    const halfHeight = Math.tan(MathUtils.degToRad(camera.fov / 2)) * ORBITS_MARGIN;
    targetDistance = distanceToFitPoints(
      moons.orbitPoints(scale),
      camera.position,
      halfHeight * camera.aspect,
      halfHeight,
    );
    maxDistance = targetDistance * 2;
  };

  return {
    setCutaway: (open) => {
      cutawayOpen = open;
      planet.setCutaway(open);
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
  };
}

/** En pantallas estrechas, abre el ángulo vertical para que la esfera no se corte a los lados. */
function fitFieldOfView(aspect: number): number {
  if (aspect >= 1) return FIELD_OF_VIEW;
  const halfAngle = MathUtils.degToRad(FIELD_OF_VIEW / 2);
  return MathUtils.radToDeg(2 * Math.atan(Math.tan(halfAngle) / aspect));
}
