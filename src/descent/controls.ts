import type { Certainty } from '../journey/journey';
import { FASTEST, SLOWEST, TIME_RATES, type Mode } from './motion';
import { loadDestination, type PlanetId, type CentreId } from './planets/load';
import { hasAir, layerAt } from './planets/planet';
import type { Profile } from './profile';
import { startDescent, type DescentControls, type DescentState, type Quality } from './scene';

/** La misma elección que en las superficies. */
const QUALITY_KEY = 'surface-quality';
const MOVES: Record<string, [forward: number, right: number]> = { KeyW: [1, 0], KeyS: [-1, 0], KeyA: [0, -1], KeyD: [0, 1] };
const DIRECTIONS: Record<string, number> = { Space: 1, KeyC: -1, KeyX: 0 };
/** El deslizador va de 0 a 100 por multiplicaciones: cuesta lo mismo pasar de 50 a 100 m/s que de 5000 a 10000. */
export const paceOf = (slider: number): number => {
  const pace = SLOWEST * (FASTEST / SLOWEST) ** (slider / 100);
  const unit = 10 ** Math.floor(Math.log10(pace) - 1);
  return Math.round(pace / unit) * unit;
};

/** Segundos que se ve el aviso al pasar de donde se ha llegado. */
const WARNING_SECONDS = 10;

/** Textos del interior, que la página deja en `#deep-words`. */
export interface DeepWords {
  pending: string;
  /** En el orden de las capas del viaje. */
  layers: readonly {
    name: string;
    source: { name: string; url: string };
    state: string;
    certainty: Certainty;
    debate: string;
    /** Lo que se escribe donde la tabla no los da. */
    temperature: string;
    density: string;
  }[];
  levels: Record<Certainty | 'measured', { name: string; meaning: string }>;
  /** Significado de «Hipótesis» entre las medidas de la atmósfera y el interior. */
  ownCalculation: string;
  towards: string;
  gas: string;
  coreDebate: string;
  atmosphere: { name: string; url: string };
  source: { name: string; url: string };
}

/** Conecta la escena con src/pages/[...locale]/[place]/descent.astro. */
export async function connectDescent(page: HTMLElement): Promise<void> {
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = page.querySelector<T>(selector);
    if (!element) throw new Error(`Falta ${selector} en la página`);
    return element;
  };
  const all = <T extends HTMLElement>(selector: string): T[] => [...page.querySelectorAll<T>(selector)];
  const view = find('#view');
  const start = find<HTMLButtonElement>('#start');
  const slider = find<HTMLInputElement>('#pace');
  const frames = page.querySelector<HTMLElement>('#frames');
  const qualities = all<HTMLInputElement>('[name="surface-quality"]');
  const locale = document.documentElement.lang;
  const written = (value: number, digits = 0): string =>
    value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  /** Solo se escribe lo que cambia: así la página no se recalcula en cada fotograma. */
  const write = (selector: string): ((text: string) => void) => {
    const element = find(selector);
    return (text) => {
      if (element.textContent !== text) element.textContent = text;
    };
  };
  const show = {
    depthValue: write('#depth-value'), depthNote: write('#depth-note'), depthCompact: write('#depth-compact'), pressure: write('#pressure'), temperature: write('#temperature'), speed: write('#speed'), sense: write('#sense'),
    layer: write('#layer'), note: write('#layer-note'), pace: write('#pace-value'), toCentre: write('#to-centre'), density: write('#density'), matter: write('#matter'),
    certainty: write('#certainty'), meaning: write('#certainty-meaning'), debate: write('#debate'), source: write('#certainty-source'),
  };

  const stored = readQuality();
  let chosen = stored !== null;
  const showQuality = (quality: Quality): void => {
    for (const radio of qualities) radio.checked = radio.value === quality;
  };
  showQuality(stored ?? 'high');

  const deep = JSON.parse(find('#deep-words').textContent ?? '') as DeepWords;
  const [sourceLink, cutMarker, centre, warning] = [find('#certainty-source'), find('#cut-marker'), find('#centre'), find('#warning')];
  /** Cifras significativas, con ceros a la derecha. */
  const significant = (value: number, digits: number): string => {
    const decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(value)));
    return written(Number(value.toPrecision(digits)), Math.min(5, decimals));
  };

  /** Lo que solo hay en la atmósfera de un planeta sin suelo. */
  const createAirWriter = (): ((state: DescentState, profile: Profile) => void) | null => {
    const marker = page.querySelector<HTMLElement>('#gauge-marker');
    if (!marker) return null;
    const [windRow, elapsedRow] = [find('#wind-row'), find('#elapsed-row')];
    const [showAltitude, showWind, showElapsed] = [write('#altitude'), write('#wind'), write('#elapsed')];
    return ({ altitude, wind, elapsed }, { top, bottom }) => {
      showAltitude(`${written(altitude, 1)} km`);
      windRow.hidden = wind === null;
      if (wind !== null) showWind(`${written(wind)} m/s`);
      elapsedRow.hidden = mode === 'explore';
      const minutes = Math.floor(elapsed / 60);
      showElapsed(`${minutes} min ${written(Math.floor(elapsed - minutes * 60)).padStart(2, '0')} s`);
      marker.style.top = `${((top - altitude) / (top - bottom)) * 100}%`;
    };
  };

  let descent: DescentControls;
  let mode: Mode = 'explore';
  let onState = (_: DescentState): void => {};
  let onEnd = (_: boolean): void => {};
  try {
    const body = await loadDestination(page.dataset.place as PlanetId | CentreId);
    descent = startDescent(view, body, stored ?? 'high', {
      onState: (state) => onState(state),
      onEnd: (ended) => onEnd(ended),
      onSlow: () => {
        // La elección manual manda sobre la automática.
        if (chosen) return;
        descent.setQuality('low');
        showQuality('low');
      },
      ...(frames && {
        onFrames: (perSecond: number) => {
          frames.textContent = `${Math.round(perSecond)} ${frames.dataset.unit}`;
        },
      }),
    });
    const { profile, journey } = descent;
    descent.drawCut(find<HTMLCanvasElement>('#cut canvas'));
    const words = page.dataset;
    const showAir = createAirWriter();
    const reached = body.deep.reached ?? -(profile?.bottom ?? 0);
    let [warned, wasBeyond] = [0, false];
    const depth = find('#depth').dataset;
    onState = (state) => {
      const { altitude, pressure, temperature, speed, measured, density, factor, inside } = state;
      const deeper = inside !== null;
      if (page.dataset.deep !== String(deeper)) page.dataset.deep = String(deeper);
      const beyond = -altitude > reached + 0.001;
      if (beyond !== wasBeyond) {
        wasBeyond = beyond;
        clearTimeout(warned);
        warning.hidden = !beyond;
        if (beyond) warned = window.setTimeout(() => (warning.hidden = true), WARNING_SECONDS * 1000);
      }
      const own = inside ? deep.layers[inside.layer] : undefined;
      // Cerca de la superficie, un kilómetro entero es mucho.
      const depthValue = `${written(inside ? -altitude : Math.abs(altitude), inside && altitude <= -100 ? 0 : 1)} km`;
      show.depthCompact(`${written(Math.abs(altitude), 1)} km`);
      const fullDepth = inside ? depthValue : ((altitude < 0 ? depth.below : depth.above) ?? '').replace('#', written(Math.abs(altitude), 1));
      if (!inside && altitude >= 0) {
        const colon = fullDepth.indexOf(':');
        show.depthValue(colon < 0 ? fullDepth : fullDepth.slice(0, colon).trimEnd());
        show.depthNote(colon < 0 ? '' : fullDepth.slice(colon));
      } else {
        show.depthValue(depthValue);
        show.depthNote(fullDepth.slice(depthValue.length));
      }
      // Tres cifras, sea mucha o poca presión. Lo que sale de un modelo del interior, con dos, como en la ficha.
      if (!inside) show.pressure(`${written(pressure, Math.max(0, Math.min(4, 2 - Math.floor(Math.log10(pressure)))))} bar`);
      else if (!Number.isFinite(pressure)) show.pressure(deep.pending);
      else if (pressure > 0 && pressure < 0.001) show.pressure(`${Number((pressure * 1e5).toPrecision(2))} Pa`);
      else show.pressure(pressure < 1e4 ? `${significant(pressure, 2)} bar` : `${significant(pressure / 1e4, 2)} GPa`);
      const kelvin = temperature === null || !inside ? temperature : Number(temperature.toPrecision(3));
      show.temperature(kelvin === null ? (own?.temperature ?? '') : `${written(kelvin)} K (${written(inside ? Number((kelvin - 273.15).toPrecision(3)) : kelvin - 273.15)} °C)`);
      const pace = Math.abs(speed);
      show.speed(pace < 1000 ? `${written(pace)} m/s` : `${written(pace / 1000, pace < 1e5 ? 1 : 0)} km/s`);
      const sense = (pace < 0.5 ? words.still : speed < 0 ? words.falling : words.rising) ?? '';
      show.sense(factor > 1 && pace >= 0.5 ? `×${written(factor)} · ${sense}` : sense);
      if (inside && own) {
        show.layer(own.name);
        const near = inside.neighbour === null ? undefined : deep.layers[inside.neighbour];
        show.note(near ? deep.towards.replace('#', near.name) : '');
      } else if (profile && hasAir(body)) {
        const layer = layerAt(body, profile.tropopause, pressure);
        show.layer(words[`layer${layer[0]?.toUpperCase()}${layer.slice(1)}`] ?? '');
        show.note(layer === 'stratosphere' || layer === 'troposphere' ? '' : `(${words.layerNote})`);
      }
      const share = inside ? inside.toCentre : Math.max(0, -altitude / journey.radius);
      // Hasta estar en el centro no se escribe 100 %.
      show.toCentre(`${written(share >= 1 ? 100 : Math.min(99.9, share * 100), 1)} %`);
      show.density(density === null ? (own?.density ?? '') : `${significant(density, inside ? 3 : 2)} kg/m³`);
      show.matter(own ? own.state : deep.gas);
      const disputed = inside !== null && journey.radius + altitude < (body.deep.disputedCore ?? 0);
      const level = own ? (disputed ? 'hypothesis' : own.certainty) : measured ? 'measured' : 'hypothesis';
      page.dataset.certainty = level;
      show.certainty(deep.levels[level].name);
      show.debate(own ? (disputed ? deep.coreDebate : own.debate) : '');
      // Dentro del núcleo discutido, la frase de los modelos ya dice en qué no coinciden.
      show.meaning(disputed ? '' : !own && !measured ? deep.ownCalculation : deep.levels[level].meaning);
      const { name, url } = own ? own.source : deep.atmosphere;
      show.source(name);
      if (sourceLink.getAttribute('href') !== url) sourceLink.setAttribute('href', url);
      cutMarker.style.top = `${(share * 100).toFixed(2)}%`;
      if (profile) showAir?.(state, profile);
    };
  } catch (error) {
    console.error(error);
    find('#loading').hidden = true;
    find('#error').hidden = false;
    return;
  }

  let direction = 0;
  const steer = (value: number): void => {
    direction = value;
    descent.setDirection(value);
    for (const button of all('[data-direction]')) button.setAttribute('aria-pressed', String(Number(button.dataset.direction) === value));
  };
  const setPace = (value: number): void => {
    slider.value = String(value);
    const pace = paceOf(Number(slider.value));
    descent.setPace(pace);
    const text = pace < 1000 ? `${written(pace)} m/s` : `${written(pace / 1000, 1)} km/s`;
    show.pace(text);
    slider.setAttribute('aria-valuetext', text);
  };
  const setTimeRate = (rate: number): void => {
    descent.setTimeRate(rate);
    for (const button of all('[data-rate]')) button.setAttribute('aria-pressed', String(Number(button.dataset.rate) === rate));
  };
  const setMode = (value: Mode): void => {
    mode = value;
    page.dataset.mode = value;
    descent.restart(value);
    steer(0);
    for (const button of all<HTMLButtonElement>('[data-direction]')) button.disabled = value === 'realistic';
    start.textContent = start.dataset.start ?? '';
  };
  onEnd = (ended) => {
    // El modo Exploración acaba en el centro.
    const end = page.querySelector<HTMLElement>('#end');
    centre.hidden = !ended || mode !== 'explore';
    if (end) end.hidden = !ended || mode === 'explore';
    if (ended && direction < 0) steer(0);
  };

  const pressed = new Set<string>();
  const updateMove = (): void => {
    let [forward, right] = [0, 0];
    for (const code of pressed) {
      forward += MOVES[code]?.[0] ?? 0;
      right += MOVES[code]?.[1] ?? 0;
    }
    descent.setMove(forward, right);
  };
  const setRunning = (running: boolean): void => {
    page.dataset.state = running ? 'running' : 'paused';
    descent.setActive(running);
    pressed.clear();
    updateMove();
    if (running) {
      // El botón que se acaba de pulsar desaparece: sin esto, Espacio volvería a él.
      view.focus();
      // En Exploración se empieza a bajar sin tener que pulsar nada más.
      if (start.textContent === start.dataset.start && mode === 'explore') steer(-1);
    } else {
      start.textContent = start.dataset.resume ?? '';
      start.focus();
    }
  };
  const isRunning = (): boolean => page.dataset.state === 'running';

  const mobileTriggers = [
    { button: find<HTMLButtonElement>('#mobile-more'), state: 'mobileMore' as const, dataset: 'mobileMore' as const },
    { button: find<HTMLButtonElement>('#mobile-settings'), state: 'mobileSettings' as const, dataset: 'mobileSettings' as const },
    { button: find<HTMLButtonElement>('#mobile-partial'), state: 'mobileNote' as const, dataset: 'mobileNote' as const },
  ];
  const closeMobilePanels = (): void => {
    for (const { button, dataset } of mobileTriggers) {
      page.dataset[dataset] = 'closed';
      button.setAttribute('aria-expanded', 'false');
    }
  };
  for (const { button, dataset } of mobileTriggers) {
    button.addEventListener('click', () => {
      const opening = page.dataset[dataset] !== 'open';
      closeMobilePanels();
      if (opening) {
        page.dataset[dataset] = 'open';
        button.setAttribute('aria-expanded', 'true');
        if (dataset === 'mobileSettings') {
          const firstSetting = page.dataset.mode === 'realistic' ? page.querySelector<HTMLButtonElement>('[data-rate]') : slider;
          firstSetting?.focus();
        }
      }
    });
  }
  for (const button of all<HTMLButtonElement>('[data-mobile-close]')) {
    button.addEventListener('click', () => {
      const open = mobileTriggers.find(({ dataset }) => page.dataset[dataset] === 'open');
      closeMobilePanels();
      open?.button.focus();
    });
  }
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = mobileTriggers.find(({ dataset }) => page.dataset[dataset] === 'open');
    if (!open) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    closeMobilePanels();
    open.button.focus();
  });
  page.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Element && !event.target.closest('#panel, #bar')) closeMobilePanels();
  });

  start.addEventListener('click', () => setRunning(true));
  find('#pause').addEventListener('click', () => setRunning(false));
  for (const button of all('#restart, #again')) {
    button.addEventListener('click', () => {
      setMode(mode);
      view.focus();
    });
  }
  find('#ascend').addEventListener('click', () => {
    steer(1);
    view.focus();
  });
  page.querySelector('#onward')?.addEventListener('click', () => {
    for (const radio of all<HTMLInputElement>('[name="descent-mode"]')) radio.checked = radio.value === 'explore';
    setMode('explore');
    descent.restart('explore', descent.profile?.bottom);
    steer(-1);
    view.focus();
  });
  const acceleration = find<HTMLSelectElement>('#acceleration');
  acceleration.addEventListener('change', () => descent.setAcceleration(Number(acceleration.value)));
  descent.setAcceleration(Number(acceleration.value));
  for (const button of all('[data-jump]')) button.addEventListener('click', () => descent.jump(button.dataset.jump === '1' ? 1 : -1));
  for (const radio of all<HTMLInputElement>('[name="descent-mode"]')) {
    radio.addEventListener('change', () => setMode(radio.value as Mode));
  }
  for (const radio of qualities) {
    radio.addEventListener('change', () => {
      chosen = true;
      descent.setQuality(radio.value as Quality);
      storeQuality(radio.value as Quality);
    });
  }
  for (const button of all('[data-direction]')) button.addEventListener('click', () => steer(Number(button.dataset.direction)));
  for (const button of all('[data-rate]')) button.addEventListener('click', () => setTimeRate(Number(button.dataset.rate)));
  slider.addEventListener('input', () => setPace(Number(slider.value)));

  window.addEventListener('keydown', (event) => {
    if (!isRunning() || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === 'Escape' || event.code === 'KeyP') return setRunning(false);
    // Las flechas del deslizador son suyas, y los botones se pulsan con Espacio.
    const own = event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || (event.target instanceof HTMLButtonElement && event.code === 'Space');
    if (own) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (arrow) {
      event.preventDefault();
      descent.look((arrow[0] ?? 0) * 30, (arrow[1] ?? 0) * 30);
    } else if (mode === 'realistic') {
      const rate = TIME_RATES[['Digit1', 'Digit2', 'Digit3'].indexOf(event.code)];
      if (rate) setTimeRate(rate);
    } else if (event.code in DIRECTIONS) {
      event.preventDefault();
      steer(DIRECTIONS[event.code] ?? 0);
    } else if (event.code === 'KeyN' || event.code === 'KeyB') {
      descent.jump(event.code === 'KeyN' ? 1 : -1);
    } else if (event.code in MOVES) {
      pressed.add(event.code);
      updateMove();
    } else if (event.key === '+' || event.key === '-') {
      setPace(Number(slider.value) + (event.key === '+' ? 5 : -5));
    }
  });
  window.addEventListener('keyup', ({ code }) => {
    if (pressed.delete(code)) updateMove();
  });
  window.addEventListener('blur', () => {
    pressed.clear();
    updateMove();
  });
  view.addEventListener('wheel', (event) => {
    if (!isRunning() || mode !== 'explore') return;
    event.preventDefault();
    setPace(Number(slider.value) - Math.sign(event.deltaY) * 4);
  }, { passive: false });

  let finger: { id: number; x: number; y: number } | null = null;
  view.addEventListener('pointerdown', ({ pointerId: id, clientX: x, clientY: y }) => {
    finger ??= { id, x, y };
    view.setPointerCapture(id);
  });
  view.addEventListener('pointermove', ({ pointerId: id, clientX: x, clientY: y }) => {
    if (finger?.id !== id) return;
    // Se arrastra el paisaje: al revés que con el ratón.
    descent.look((finger.x - x) * 1.5, (finger.y - y) * 1.5);
    finger = { id, x, y };
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    view.addEventListener(type, ({ pointerId }) => {
      if (finger?.id === pointerId) finger = null;
    });
  }

  setMode('explore');
  // Al volver a la página, el navegador puede recordar otro modo.
  for (const radio of all<HTMLInputElement>('[name="descent-mode"]')) radio.checked = radio.value === 'explore';
  setPace(Number(slider.value));
  setTimeRate(TIME_RATES[0]);
  find('#loading').hidden = true;
  start.hidden = false;
  page.dataset.state = 'paused';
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
