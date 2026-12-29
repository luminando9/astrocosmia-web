import { LinearSRGBColorSpace, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { heading } from '../surface/walk';
import { atBottom, explore, fall, type Falling, type Mode } from './motion';
import type { Planet } from './planets/planet';
import { createProfile, type Air, type Profile } from './profile';
import { createSky } from './sky';

export type Quality = 'low' | 'high';

/** Parte de los píxeles de la pantalla en que se calculan las nubes, que son borrosas de por sí. */
const DETAIL: Record<Quality, number> = { high: 0.6, low: 0.36 };
const FIELD_OF_VIEW = 65;
const LOOK_SPEED = 0.0022;
const MAX_PITCH = 1.5;
/** Con más de estos segundos por fotograma, primero se calculan menos píxeles y luego se avisa. */
const WARM_UP_FRAMES = 60;
const MEASURED_FRAMES = 60;
const SLOW_FRAME = 1 / 31;
const RESOLUTION_STEP = 0.85;
const LOWEST_RESOLUTION = 0.6;

export interface DescentState extends Air {
  /** Kilómetros sobre el nivel de 1 bar. */
  altitude: number;
  /** m/s, positiva hacia arriba. */
  speed: number;
  /** Segundos transcurridos en el descenso, sin las pausas. */
  elapsed: number;
}

export interface DescentEvents {
  onState: (state: DescentState) => void;
  /** Al llegar abajo, y con false al volver a subir. */
  onEnd: (ended: boolean) => void;
  onSlow: () => void;
  onFrames?: (perSecond: number) => void;
}

export interface DescentControls {
  profile: Profile;
  /** Cambia de modo y vuelve a empezar. */
  restart: (mode: Mode) => void;
  setActive: (active: boolean) => void;
  /** Modo Exploración: 1 sube, -1 baja y 0 se queda quieto. */
  setDirection: (direction: number) => void;
  /** Modo Exploración: metros por segundo. */
  setPace: (pace: number) => void;
  /** Modo Exploración: moverse de lado, de -1 a 1, a la misma velocidad. */
  setMove: (forward: number, right: number) => void;
  /** Modo Realista: cuántas veces más deprisa va el tiempo. */
  setTimeRate: (rate: number) => void;
  look: (dx: number, dy: number) => void;
  setQuality: (quality: Quality) => void;
}

/** Dibuja la atmósfera de un planeta en `container`. Falla si no hay WebGL. */
export function startDescent(
  container: HTMLElement, planet: Planet, initialQuality: Quality, { onState, onEnd, onSlow, onFrames }: DescentEvents,
): DescentControls {
  const renderer = new WebGLRenderer({ antialias: false, depth: false });
  // Los colores ya son los de la pantalla.
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const profile = createProfile(planet.profile);
  const sky = createSky(renderer, planet, profile);
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 10);
  camera.rotation.order = 'YXZ';

  let quality = initialQuality;
  let mode: Mode = 'explore';
  let body: Falling = { altitude: 0, speed: 0 };
  const side = { x: 0, z: 0, speedX: 0, speedZ: 0 };
  let [yaw, pitch] = [0, 0];
  let [direction, pace, rate, elapsed] = [0, 1000, 1, 0];
  let move = { forward: 0, right: 0 };
  let active = false;
  let ended = false;
  let resolution = 1;
  let speedTest = { frames: 0, seconds: 0 };
  let counter = { frames: 0, seconds: 0 };
  const eye = new Vector3();

  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    const ratio = Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height);
    // Con una pantalla muy fina, las nubes no necesitan más píxeles.
    sky.setSize(width, height, DETAIL[quality] * resolution * Math.min(ratio, 1.25));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const restart = (chosen: Mode): void => {
    mode = chosen;
    const { explore: from, realistic, speed } = planet.start;
    body = mode === 'explore'
      ? { altitude: profile.altitudeOf(from) * 1000, speed: 0 }
      : { altitude: profile.altitudeOf(realistic) * 1000, speed: -speed };
    Object.assign(side, { x: 0, z: 0, speedX: 0, speedZ: 0 });
    // Hacia el sol, un poco por debajo del horizonte: se ven las nubes de abajo.
    yaw = (-(planet.sun.azimuth - 60) * Math.PI) / 180;
    pitch = -0.22;
    direction = 0;
    elapsed = 0;
    ended = false;
    onEnd(false);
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
    const slow = speedTest.seconds / MEASURED_FRAMES > SLOW_FRAME;
    speedTest = { frames: slow ? 0 : WARM_UP_FRAMES, seconds: 0 };
    if (!slow) return;
    if (resolution * RESOLUTION_STEP < LOWEST_RESOLUTION) return onSlow();
    resolution *= RESOLUTION_STEP;
    resize();
  };

  let previous: number | null = null;
  const animate = (time: number): void => {
    const seconds = previous === null ? 0 : (time - previous) / 1000;
    previous = time;
    measure(seconds);
    // Tras una pausa larga no se da un salto.
    const step = Math.min(seconds, 0.1);
    if (active && mode === 'explore') {
      explore(body, direction, pace, step, profile);
      const wanted = heading(move.forward, move.right, yaw);
      const kept = Math.exp(-step / 0.35);
      side.speedX = (wanted?.[0] ?? 0) * pace * (1 - kept) + side.speedX * kept;
      side.speedZ = (wanted?.[1] ?? 0) * pace * (1 - kept) + side.speedZ * kept;
      side.x += side.speedX * step;
      side.z += side.speedZ * step;
    }
    if (active && mode === 'realistic' && !ended) {
      fall(body, planet.profile.gravity, planet.dragLoad, step * rate, profile);
      elapsed += step * rate;
    }
    const arrived = atBottom(body, profile);
    if (arrived !== ended) onEnd((ended = arrived));
    if (arrived && mode === 'realistic') body.speed = 0;
    const altitude = body.altitude / 1000;
    const air = profile.at(altitude);
    onState({ ...air, altitude, speed: body.speed, elapsed });
    camera.rotation.set(pitch, yaw, 0);
    camera.updateMatrixWorld();
    sky.render(camera, eye.set(side.x / 1000, altitude, side.z / 1000), air.pressure);
  };

  sky.setHigh(quality === 'high');
  restart('explore');
  container.append(renderer.domElement);
  new ResizeObserver(resize).observe(container);
  resize();
  const updateAnimation = (): void => {
    previous = null;
    renderer.setAnimationLoop(document.hidden ? null : animate);
  };
  document.addEventListener('visibilitychange', updateAnimation);
  updateAnimation();

  return {
    profile,
    restart,
    setActive: (value) => {
      active = value;
    },
    setDirection: (value) => {
      direction = value;
    },
    setPace: (value) => {
      pace = value;
    },
    setMove: (forward, right) => {
      move = { forward, right };
    },
    setTimeRate: (value) => {
      rate = value;
    },
    look: (dx, dy) => {
      yaw -= dx * LOOK_SPEED;
      pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, pitch - dy * LOOK_SPEED));
    },
    setQuality: (value) => {
      if (value === quality) return;
      quality = value;
      resolution = 1;
      speedTest = { frames: 0, seconds: 0 };
      sky.setHigh(value === 'high');
      resize();
    },
  };
}
