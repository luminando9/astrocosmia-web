import { describeRecreation } from './choose';
import { localPoint, mapColour, recreate, type Recreation } from './destination';
import { loadMap } from './globe';
import type { SurfacePoint } from './places/sky-position';
import { loadPlace, type PlaceId } from './places/load';
import type { Place } from './places/place';
import { locate } from './location';
import { connectPosition } from './position-panel';
import { startSurface, type Quality, type StopView, type SurfaceControls } from './scene';
import { lockPointer, walkMode, within } from './walk-mode';

const QUALITY_KEY = 'surface-quality';
/** Por la posición de la tecla, no por su letra: en un teclado francés son Z, Q, S y D. */
const KEYS: Record<string, [forward: number, right: number]> = {
  KeyW: [1, 0],
  ArrowUp: [1, 0],
  KeyS: [-1, 0],
  ArrowDown: [-1, 0],
  KeyA: [0, -1],
  ArrowLeft: [0, -1],
  KeyD: [0, 1],
  ArrowRight: [0, 1],
};
/** Donde se vuela: subir y bajar. */
const RISE_KEYS: Record<string, number> = { Space: 1, KeyC: -1 };

/** Lo que se espera el mapa de colores del globo antes de seguir sin él. */
const COLOUR_WAIT = 6000;

/** Conecta la escena con src/pages/[...locale]/[place]/surface.astro. */
export async function connectSurface(page: HTMLElement, target: SurfacePoint | null = null): Promise<void> {
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = page.querySelector<T>(selector);
    if (!element) throw new Error(`Falta ${selector} en la página`);
    return element;
  };
  const view = find('#view');
  const start = find<HTMLButtonElement>('#start');
  const obstacle = find('#obstacle');
  const frames = page.querySelector<HTMLElement>('#frames');
  const radios = [...page.querySelectorAll<HTMLInputElement>('[name="surface-quality"]')];

  const stored = readQuality();
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  // En la Tierra, con edificios y plantas, un móvil empieza con el detalle bajo.
  const light = coarse && target !== null && page.dataset.place === 'earth' && stored !== 'high';
  const initial: Quality = stored ?? (light ? 'low' : 'high');
  let chosen = stored !== null;
  const showQuality = (quality: Quality): void => {
    for (const radio of radios) radio.checked = radio.value === quality;
  };
  showQuality(initial);

  const markers = [...page.querySelectorAll<HTMLButtonElement>('.marker')];
  /** La parada que se puede abrir desde donde se está, la más cercana. */
  let reachable: number | null = null;
  const showStops = (stops: readonly StopView[]): void => {
    reachable = null;
    stops.forEach(({ at, metres, reachable: near }, i) => {
      const marker = markers[i];
      if (!marker) return;
      marker.hidden = at === null;
      marker.toggleAttribute('data-reachable', near);
      if (near && metres < (stops[reachable ?? -1]?.metres ?? Infinity)) reachable = i;
      if (!at) return;
      marker.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -115%)`;
      const label = marker.querySelector('.metres');
      const text = String(Math.round(metres));
      if (label && label.textContent !== text) label.textContent = text;
    });
  };

  const realistic = import.meta.env.DEV && page.dataset.place === 'earth' ? connectRealistic(page, target) : null;
  let surface: SurfaceControls;
  const leaving = new AbortController();
  if (page.dataset.place === 'earth') {
    // Al salir, el navegador puede guardar la página entera: se sueltan antes las descargas y la memoria gráfica.
    window.addEventListener('pagehide', () => {
      leaving.abort();
      surface?.dispose();
    }, { once: true });
  }
  let onMove: ReturnType<typeof connectPosition> = () => {};
  try {
    const id = page.dataset.place as PlaceId;
    let place = await loadPlace(id);
    let custom: Recreation | undefined;
    if (target) {
      const start = localPoint(place, target);
      if (start) {
        place = { ...place, terrain: { ...place.terrain, start } };
      } else {
        describeRecreation(page);
        const colour = within(
          loadMap(find('#position').dataset.globe!).then(map => mapColour(map, target)),
          COLOUR_WAIT, [...place.ground.tones[2].colour] as [number, number, number],
        );
        custom = id === 'earth'
          ? await (await import('./earth.ts')).earthVisit(page, place, target, colour, light, leaving.signal)
          : recreate(place, id, target, await colour);
        place = custom.place;
      }
    }
    surface = await startSurface(view, place, initial, {
      onMove: (standing) => onMove(standing),
      onStops: showStops,
      onObstacle: (met) => {
        obstacle.textContent = met === null ? '' : (obstacle.dataset[met] ?? '');
      },
      onSlow: () => {
        // La elección manual manda sobre la automática.
        if (chosen) return;
        surface.setQuality('low');
        showQuality('low');
      },
      ...(frames && {
        onFrames: (perSecond: number) => {
          frames.textContent = `${Math.round(perSecond)} ${frames.dataset.unit}`;
        },
      }),
    }, custom, target);
    if (target) {
      const mark = find('.map .mark');
      mark.dataset.x = String(place.terrain.start.x);
      mark.dataset.z = String(place.terrain.start.z);
    }
    // Con el mapa para elegir lugar abierto, el paisaje de detrás no se ve: no hace falta dibujarlo.
    const chooser = page.querySelector<HTMLDialogElement>('#place-map');
    if (chooser) {
      new MutationObserver(() => surface.suspend(chooser.open)).observe(chooser, { attributeFilter: ['open'] });
      if (chooser.open) surface.suspend(true);
    }
    onMove = connectPosition(find('#position'), place, surface.terrain, custom?.earth?.canvas);
    if (realistic) {
      const placed = place;
      const position = onMove;
      realistic.track(placed, { ...placed.terrain.start, y: surface.terrain.heightAt(placed.terrain.start.x, placed.terrain.start.z) }, surface.suspend);
      onMove = (standing) => {
        realistic.track(placed, standing, surface.suspend);
        position(standing);
      };
    }
  } catch (error) {
    console.error(error);
    find('#loading').hidden = true;
    find('#error').hidden = false;
    return;
  }
  find('#loading').hidden = true;
  start.hidden = false;
  page.dataset.state = 'paused';

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      chosen = true;
      surface.setQuality(radio.value as Quality);
      storeQuality(radio.value as Quality);
    });
  }

  const pressed = new Set<string>();
  let running = false;
  // Con el dedo no se captura el cursor: se camina con la palanca y se mira arrastrando.
  let touching = false;
  const updateMove = (): void => {
    let [forward, right] = [0, 0];
    for (const code of pressed) {
      forward += KEYS[code]?.[0] ?? 0;
      right += KEYS[code]?.[1] ?? 0;
    }
    // Dos teclas para lo mismo, como W y la flecha, no van más rápido.
    surface.setMove(Math.sign(forward), Math.sign(right), running ? 1 : 0);
  };
  const release = (): void => {
    pressed.clear();
    running = false;
    surface.setJump(false);
    surface.setRise(0);
    updateMove();
  };
  const isLocked = (): boolean => document.pointerLockElement === view;
  const isWalking = (): boolean => page.dataset.state === 'walking';

  window.addEventListener('keydown', (event) => {
    running = event.shiftKey;
    if (isWalking() && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (event.code in KEYS) pressed.add(event.code);
      if (event.code === 'Space') surface.setJump(true);
      if (event.code in RISE_KEYS) surface.setRise(RISE_KEYS[event.code] ?? 0);
      if (event.code in KEYS || event.code in RISE_KEYS) event.preventDefault();
    }
    if (!touching || pressed.size > 0) updateMove();
    // Con el cursor capturado, Escape lo libera el navegador.
    if (touching && isWalking() && event.key === 'Escape') setWalking(false);
  });
  window.addEventListener('keyup', (event) => {
    running = event.shiftKey;
    const moved = pressed.delete(event.code);
    if (event.code === 'Space') surface.setJump(false);
    if (event.code in RISE_KEYS) surface.setRise(0);
    if (!touching || moved) updateMove();
  });
  window.addEventListener('blur', release);

  const setWalking = (walking: boolean): void => {
    page.dataset.state = walking ? 'walking' : 'paused';
    surface.setActive(walking);
    if (!walking) {
      release();
      start.focus();
    }
  };
  const setTouching = (value: boolean): void => {
    touching = value;
    page.toggleAttribute('data-touch', value);
  };
  const walkByTouch = (): void => {
    setTouching(true);
    setWalking(true);
  };
  const capture = async (): Promise<void> => {
    setTouching(false);
    // En Chrome, justo después de Escape se rechaza: también entonces se camina, sin capturarlo.
    if (!await lockPointer(view) && !viewing) walkByTouch();
  };
  let pointer: string | undefined;
  start.addEventListener('pointerdown', ({ pointerType }) => {
    pointer = pointerType;
  });
  start.addEventListener('click', (event) => {
    const type = (event as Partial<PointerEvent>).pointerType || pointer;
    pointer = undefined;
    if (walkMode(type, coarse, 'requestPointerLock' in view) === 'touch') walkByTouch();
    else void capture();
  });
  // Al abrir una foto se libera el cursor, para poder pulsar los botones y los enlaces.
  let viewing = false;
  let hasShownGestureHint = false;
  let gestureHintTimeout = 0;
  const gestureHint = find<HTMLElement>('#photo-gesture-hint');
  const isCompactViewport = () =>
    window.matchMedia('(max-width: 640px), (max-width: 900px) and (max-height: 480px)').matches;
  const hideGestureHint = (): void => {
    window.clearTimeout(gestureHintTimeout);
    gestureHint.hidden = true;
  };
  document.addEventListener('pointerlockchange', () => {
    if (viewing) return;
    // Si se captura tarde, manda el ratón.
    if (isLocked()) setTouching(false);
    setWalking(isLocked());
  });
  const status = find('#stop-status');
  const openStop = async (index: number): Promise<void> => {
    if (viewing) return;
    viewing = true;
    surface.setActive(false);
    release();
    if (document.pointerLockElement) document.exitPointerLock();
    page.dataset.state = 'paused';
    // Si se empezara a caminar mientras carga, la foto se abriría en medio del paseo.
    start.disabled = true;
    status.textContent = status.dataset.loading ?? '';
    try {
      await surface.openStop(index);
      status.textContent = '';
      page.dataset.state = 'photo';
      const compact = isCompactViewport();
      for (const section of page.querySelectorAll<HTMLElement>('.stop')) {
        const open = section.dataset.stop === String(index);
        section.toggleAttribute('data-open', open);
        if (!open) continue;
        const info = section.querySelector<HTMLButtonElement>('.photo-info')!;
        const body = section.querySelector<HTMLElement>('.stop-body')!;
        const about = body.querySelector<HTMLDetailsElement>('details');
        section.dataset.mobileInfo = 'closed';
        info.setAttribute('aria-expanded', 'false');
        info.textContent = info.dataset.openLabel ?? '';
        body.hidden = compact;
        if (compact && about) about.open = false;
      }
      if (compact && !hasShownGestureHint) {
        hasShownGestureHint = true;
        gestureHint.hidden = false;
        gestureHintTimeout = window.setTimeout(hideGestureHint, 4500);
      }
      page.querySelector<HTMLElement>('.stop[data-open] .close-stop')?.focus();
    } catch (error) {
      console.error(error);
      viewing = false;
      status.textContent = status.dataset.error ?? '';
    } finally {
      start.disabled = false;
    }
  };
  for (const button of page.querySelectorAll<HTMLButtonElement>('.photo-info')) {
    button.addEventListener('click', () => {
      const section = button.closest<HTMLElement>('.stop')!;
      const body = section.querySelector<HTMLElement>('.stop-body')!;
      const expanded = section.dataset.mobileInfo === 'open';
      section.dataset.mobileInfo = expanded ? 'closed' : 'open';
      body.hidden = expanded;
      button.setAttribute('aria-expanded', String(!expanded));
      button.textContent = expanded ? button.dataset.openLabel ?? '' : button.dataset.closeLabel ?? '';
      const about = body.querySelector<HTMLDetailsElement>('details');
      if (about) about.open = !expanded;
      if (!expanded) hideGestureHint();
    });
  }
  /** `resume`: seguir caminando; si no, se queda en pausa. */
  const closeStop = (resume: boolean): void => {
    viewing = false;
    hideGestureHint();
    surface.closeStop();
    setWalking(resume && touching);
    if (resume && !touching) void capture();
  };
  for (const button of page.querySelectorAll<HTMLElement>('.marker, .open-stop')) {
    button.addEventListener('click', () => void openStop(Number(button.dataset.stop)));
  }
  for (const button of page.querySelectorAll('.close-stop')) button.addEventListener('click', () => closeStop(true));
  document.addEventListener('mousedown', ({ button }) => {
    if (button === 0 && isLocked() && reachable !== null) void openStop(reachable);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyE' && isWalking() && reachable !== null) void openStop(reachable);
    if (page.dataset.state !== 'photo') return;
    if (event.key === 'Escape') closeStop(false);
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!arrow) return;
    event.preventDefault();
    surface.look((arrow[0] ?? 0) * 30, (arrow[1] ?? 0) * 30);
  });
  view.addEventListener('wheel', (event) => {
    if (page.dataset.state !== 'photo') return;
    event.preventDefault();
    surface.zoom(Math.exp(event.deltaY * 0.001));
  }, { passive: false });
  find('#pause').addEventListener('click', () => setWalking(false));
  connectTouch(find('#stick'), find('#jump'), page.querySelector<HTMLElement>('#descend'), surface);

  document.addEventListener('mousemove', ({ movementX, movementY }) => {
    if (isLocked()) surface.look(movementX, movementY);
  });
  // Sin capturar el cursor, como en una pantalla táctil, se mira arrastrando.
  const fingers = new Map<number, { x: number; y: number }>();
  const spread = (): number => {
    const [a, b] = [...fingers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  view.addEventListener('pointerdown', ({ pointerId, clientX, clientY }) => {
    if (isLocked()) return;
    fingers.set(pointerId, { x: clientX, y: clientY });
    view.setPointerCapture(pointerId);
  });
  view.addEventListener('pointermove', ({ pointerId, clientX, clientY }) => {
    const last = fingers.get(pointerId);
    if (!last) return;
    const before = spread();
    fingers.set(pointerId, { x: clientX, y: clientY });
    // Con dos dedos se acerca la foto. Al revés que con el ratón: se arrastra el paisaje.
    if (before > 0) surface.zoom(before / Math.max(1, spread()));
    else surface.look((last.x - clientX) * 1.5, (last.y - clientY) * 1.5);
  });
  const endDrag = ({ pointerId }: PointerEvent): void => {
    fingers.delete(pointerId);
  };
  view.addEventListener('pointerup', endDrag);
  view.addEventListener('pointercancel', endDrag);
}

/** La vista realista no depende del mapa: se puede abrir mientras carga o aunque la escena falle. */
function connectRealistic(page: HTMLElement, target: SurfacePoint | null) {
  const button = page.querySelector<HTMLButtonElement>('#realistic')!;
  const error = page.querySelector<HTMLElement>('#realistic-error')!;
  const { latitude, longitude } = page.querySelector<HTMLElement>('#arrival')!.dataset;
  let point = (): SurfacePoint => target ?? { latitude: Number(latitude), longitude: Number(longitude) };
  let altitude = (): number => 10000;
  let pause: ((value: boolean) => void) | null = null;
  let open = false;
  const suspend = (value: boolean): void => {
    open = value;
    pause?.(value);
  };
  button.onclick = async () => {
    error.textContent = '';
    button.disabled = true;
    suspend(true);
    try {
      const { openAerial } = await import('./aerial');
      await openAerial(page, point(), altitude(), suspend);
    } catch {
      suspend(false);
      error.textContent = error.dataset.network!;
    } finally {
      button.disabled = false;
    }
  };
  return {
    /** Dónde se está, para abrir la vista ahí. */
    track(place: Place, standing: { x: number; y: number; z: number }, set: (value: boolean) => void): void {
      point = () => locate(place, standing);
      if (place.location.altitude.from === 'sea') altitude = () => standing.y + 1800;
      if (pause) return;
      pause = set;
      // La escena puede terminar de cargar con la vista ya abierta.
      if (open) set(true);
    },
  };
}

/** Parte del recorrido de la palanca en la que aún no se camina, y desde la que se empieza a correr. */
const STICK_REST = 0.15;
const STICK_RUN = 0.75;

function connectTouch(stick: HTMLElement, jump: HTMLElement, descend: HTMLElement | null, surface: SurfaceControls): void {
  const knob = stick.querySelector('span');
  let finger: number | null = null;
  const follow = ({ clientX, clientY }: PointerEvent): void => {
    const { left, top, width } = stick.getBoundingClientRect();
    const radius = width / 2;
    const [x, y] = [(clientX - left) / radius - 1, (clientY - top) / radius - 1];
    const length = Math.hypot(x, y);
    const shown = Math.min(1, 1 / (length || 1)) * radius * 0.6;
    if (knob) knob.style.translate = `${x * shown}px ${y * shown}px`;
    if (length < STICK_REST) surface.setMove(0, 0, 0);
    else surface.setMove(-y, x, Math.min(1, Math.max(0, (length - STICK_RUN) / (1 - STICK_RUN))));
  };
  const rest = (): void => {
    finger = null;
    if (knob) knob.style.translate = '';
    surface.setMove(0, 0, 0);
  };
  stick.addEventListener('pointerdown', (event) => {
    finger = event.pointerId;
    stick.setPointerCapture(finger);
    follow(event);
  });
  stick.addEventListener('pointermove', (event) => {
    if (event.pointerId === finger) follow(event);
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(end, rest);
  const hold = (button: HTMLElement, act: (held: boolean) => void): void => {
    button.addEventListener('pointerdown', ({ pointerId }) => {
      button.setPointerCapture(pointerId);
      act(true);
    });
    for (const end of ['pointerup', 'pointercancel']) button.addEventListener(end, () => act(false));
  };
  hold(jump, (held) => {
    surface.setJump(held);
    surface.setRise(held ? 1 : 0);
  });
  if (descend) hold(descend, (held) => surface.setRise(held ? -1 : 0));
}

// Sin permiso para guardar datos, la elección dura lo que la página.
function readQuality(): Quality | null {
  try {
    const value = localStorage.getItem(QUALITY_KEY);
    return value === 'low' || value === 'high' ? value : null;
  } catch {
    return null;
  }
}

function storeQuality(quality: Quality): void {
  try {
    localStorage.setItem(QUALITY_KEY, quality);
  } catch {
    // No pasa nada: solo no se recordará.
  }
}
