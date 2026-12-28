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
import type { BodyId } from '../data';
import type { SceneLayer } from './layers';
import { PLANET_LOOKS } from './looks';
import { createPlanet, PLANET_RADIUS } from './planet';
import { enableFreeRotation } from './rotation';
import { loadTextures } from './textures';

const MAX_PIXEL_RATIO = 1.5;
/** Ancho a partir del cual se usa la imagen más detallada de la superficie. */
const DETAILED_MIN_WIDTH = 768;
const FIELD_OF_VIEW = 35;
/** Posición inicial de la cámara para un astro sin anillos. */
const CAMERA_POSITION = new Vector3(0, 1, 4.2);
/** Radianes por segundo. Velocidad elegida para que se vea bien, no es la real. */
const SPIN_SPEED = 0.12;

export interface SceneControls {
  /** Abre o cierra el corte interior. Al abrirlo, lo orienta hacia la cámara y detiene el giro. */
  setCutaway: (open: boolean) => void;
}

/** Muestra un astro dentro de `container`. Lanza un error si no hay WebGL. */
export function startScene(
  container: HTMLElement,
  bodyId: BodyId,
  layers: readonly SceneLayer[],
): SceneControls {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  container.append(renderer.domElement);

  const scene = new Scene();
  const sunlight = new DirectionalLight(0xffffff, 3);
  sunlight.position.set(-3, 2, 4);
  const look = PLANET_LOOKS[bodyId];
  const planet = createPlanet(look, layers, sunlight.position);
  scene.add(planet.object, sunlight, new AmbientLight(0xffffff, 0.35));

  const detailed = window.innerWidth >= DETAILED_MIN_WIDTH;
  loadTextures(look.images, detailed).then(planet.setTextures, (error) => {
    console.warn('No se han podido cargar las imágenes del planeta', error);
  });

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 50);
  // Con anillos, la cámara se aleja lo necesario para que quepan a lo ancho.
  const sceneRadius = look.rings?.outerRadius ?? PLANET_RADIUS;
  const widescreen = Math.max(container.clientWidth / container.clientHeight, 1) || 1;
  camera.position.copy(CAMERA_POSITION).multiplyScalar(Math.max(sceneRadius / widescreen, 1));

  // Solo para acercar y alejar: el giro mueve el planeta, no la cámara. Así siempre le da la luz.
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableRotate = false;
  controls.minDistance = PLANET_RADIUS * 1.6;
  controls.maxDistance = sceneRadius * 8;

  const rotation = enableFreeRotation(renderer.domElement, planet.object, camera, PLANET_RADIUS);

  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = fitFieldOfView(camera.aspect);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(container);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cutawayOpen = false;
  let previousTime: number | null = null;

  const animate = (time: number): void => {
    const seconds = previousTime === null ? 0 : (time - previousTime) / 1000;
    previousTime = time;
    rotation.update(seconds, !reducedMotion.matches);
    if (!reducedMotion.matches && !cutawayOpen && rotation.isIdle()) {
      planet.spin((look.retrograde ? -SPIN_SPEED : SPIN_SPEED) * seconds);
    }
    controls.update();
    renderer.render(scene, camera);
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
      if (open) {
        rotation.stop();
        planet.faceCut();
      }
    },
  };
}

/** En pantallas estrechas, abre el ángulo vertical para que la esfera no se corte a los lados. */
function fitFieldOfView(aspect: number): number {
  if (aspect >= 1) return FIELD_OF_VIEW;
  const halfAngle = MathUtils.degToRad(FIELD_OF_VIEW / 2);
  return MathUtils.radToDeg(2 * Math.atan(Math.tan(halfAngle) / aspect));
}
