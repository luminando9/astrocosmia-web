import { LinearSRGBColorSpace, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { createInside } from '../journey/inside';
import { drawCutaway } from '../journey/cutaway';
import { createJourney, factorAt, nextStop, type Journey, type JourneyPoint } from '../journey/journey';
import { toSceneLayers } from '../scene/layers';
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
const WARM_UP_FRAMES = 25;
const MEASURED_FRAMES = 30;
const SLOW_FRAME = 1 / 34;
const RESOLUTION_STEP = 0.85;
const LOWEST_RESOLUTION = 0.6;

/** Kilómetros en los que las nubes dejan paso al interior. */
const CROSSING = 160;
/** Segundos que dura el fundido al saltar de capa. */
const JUMP_SECONDS = 0.9;

export interface DescentState extends Omit<Air, 'temperature' | 'density'> {
  temperature: number | null;
  density: number | null;
  /** Kilómetros sobre el nivel de 1 bar. */
  altitude: number;
  /** m/s, positiva hacia arriba. */
  speed: number;
  /** Cuántas veces más deprisa se va de lo que marca el deslizador. */
  factor: number;
  /** Más abajo de las medidas, si el planeta tiene su interior. */
  inside: JourneyPoint | null;
  /** Segundos transcurridos en el descenso, sin las pausas. */
  elapsed: number;
}

export interface DescentEvents {
  onState: (state: DescentState) => void;
  /** Al llegar abajo, y con false al volver a subir. */
  onEnd: (ended: boolean) => void;
  /** Al pasar del final de las medidas al interior, y con false al volver. */
  onDeep?: (deep: boolean) => void;
  onSlow: () => void;
  onFrames?: (perSecond: number) => void;
}

export interface DescentControls {
  profile: Profile;
  journey: Journey | null;
  /** Cambia de modo y vuelve a empezar. */
  restart: (mode: Mode, altitude?: number) => void;
  setActive: (active: boolean) => void;
  /** Modo Exploración: 1 sube, -1 baja y 0 se queda quieto. */
  setDirection: (direction: number) => void;
  /** Modo Exploración: metros por segundo. */
  setPace: (pace: number) => void;
  /** Modo Exploración: cuántas veces más deprisa se va, como mucho, en el interior. */
  setAcceleration: (factor: number) => void;
  /** Modo Exploración: salta a la capa siguiente, hacia abajo (1) o hacia arriba (-1). */
  jump: (direction: 1 | -1) => void;
  /** Dibuja el corte del planeta en ese lienzo. */
  drawCut: (canvas: HTMLCanvasElement) => void;
  /** Modo Exploración: moverse de lado, de -1 a 1, a la misma velocidad. */
  setMove: (forward: number, right: number) => void;
  /** Modo Realista: cuántas veces más deprisa va el tiempo. */
  setTimeRate: (rate: number) => void;
  look: (dx: number, dy: number) => void;
  setQuality: (quality: Quality) => void;
}

/** Dibuja la atmósfera de un planeta en `container`. Falla si no hay WebGL. */
export function startDescent(
  container: HTMLElement, planet: Planet, initialQuality: Quality, { onState, onEnd, onDeep, onSlow, onFrames }: DescentEvents,
): DescentControls {
  const renderer = new WebGLRenderer({ antialias: false, depth: false });
  // Los colores ya son los de la pantalla.
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const profile = createProfile(planet.profile);
  const sky = createSky(renderer, planet, profile);
  const { deep } = planet;
  const journey = deep ? createJourney(deep.layers, deep.table) : null;
  const inside = journey && createInside(renderer, journey, journey.layers.map(({ id }) => {
    const about = deep?.about[id];
    if (!about) throw new Error(`Falta el aspecto de la capa "${id}"`);
    return about.look;
  }));
  /** La sonda del modo Realista no pasa de las medidas. */
  const limits = (): { top: number; bottom: number } => ({ top: profile.top, bottom: journey && mode === 'explore' ? -journey.radius : profile.bottom });
  const stops = [
    profile.top, ...planet.clouds.map(({ top }) => profile.altitudeOf(top)), profile.bottom,
    ...(journey ? [...journey.layers.slice(1).map(({ top }) => -top), -journey.radius] : []),
  ];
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
  let wasDeep = false;
  let [acceleration, factor] = [1, 1];
  let jump: { seconds: number; to: number } | null = null;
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
  const restart = (chosen: Mode, altitude?: number): void => {
    mode = chosen;
    const { explore: from, realistic, speed } = planet.start;
    body = mode === 'explore'
      ? { altitude: (altitude ?? profile.altitudeOf(from)) * 1000, speed: 0 }
      : { altitude: profile.altitudeOf(realistic) * 1000, speed: -speed };
    Object.assign(side, { x: 0, z: 0, speedX: 0, speedZ: 0 });
    // Hacia el sol, un poco por debajo del horizonte: se ven las nubes de abajo.
    yaw = (-(planet.sun.azimuth - 60) * Math.PI) / 180;
    pitch = -0.22;
    direction = 0;
    jump = null;
    renderer.domElement.style.opacity = '';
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
    if (active && jump) {
      const middle = JUMP_SECONDS / 2;
      const before = jump.seconds;
      jump.seconds += step;
      if (before < middle && jump.seconds >= middle) Object.assign(body, { altitude: jump.to * 1000, speed: 0 });
      const done = jump.seconds >= JUMP_SECONDS;
      renderer.domElement.style.opacity = done ? '' : String(Math.abs(1 - jump.seconds / middle).toFixed(3));
      if (done) jump = null;
    } else if (active && mode === 'explore') {
      const below = -body.altitude / 1000;
      factor = journey ? factorAt(acceleration, pace, below + profile.bottom, journey.radius - below) : 1;
      explore(body, direction, pace * factor, step, limits());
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
    const arrived = atBottom(body, limits());
    if (arrived !== ended) onEnd((ended = arrived));
    if (arrived && mode === 'realistic') body.speed = 0;
    const altitude = body.altitude / 1000;
    const here = journey && altitude < profile.bottom - 0.001 ? journey.at(-altitude) : null;
    if ((here !== null) !== wasDeep) onDeep?.((wasDeep = here !== null));
    const air = here ? { ...here, wind: null, measured: false } : profile.at(altitude);
    onState({ ...air, altitude, speed: body.speed, factor: mode === 'explore' && here ? factor : 1, inside: here, elapsed });
    camera.rotation.set(pitch, yaw, 0);
    camera.updateMatrixWorld();
    const opacity = Math.min(1, (profile.bottom - altitude) / CROSSING);
    sky.render(camera, eye.set(side.x / 1000, altitude, side.z / 1000), air.pressure, inside && here ? {
      opacity,
      draw: (rows) => inside.render(camera, { x: eye.x, depth: -altitude, z: eye.z }, here, active ? step : 0, Math.abs(body.speed) / 1000, opacity, rows),
    } : undefined);
  };

  sky.setHigh(quality === 'high');
  inside?.setHigh(quality === 'high');
  inside?.prepare(camera);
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
    journey,
    setAcceleration: (value) => {
      acceleration = value;
    },
    jump: (towards) => {
      const to = nextStop(stops, body.altitude / 1000, towards);
      if (to === null || jump || mode !== 'explore') return;
      // Un poco más allá del límite, para estar ya dentro de la capa.
      const within = to === -(journey?.radius ?? Infinity) || to === profile.top ? 0 : 0.02;
      jump = { seconds: 0, to: to - within };
    },
    drawCut: (canvas) => {
      if (!deep) return;
      drawCutaway(renderer, toSceneLayers(deep.layers), deep.seed, canvas);
      resize();
    },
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
      inside?.setHigh(value === 'high');
      resize();
    },
  };
}
