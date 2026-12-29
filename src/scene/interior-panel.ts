import type { InteriorControls } from './index';
import type { Quality } from './interior';
import { shiftBeside } from './interior-room';

const QUALITY_KEY = 'interior-quality';
/** Si el puntero se mueve más píxeles entre pulsar y soltar, es un giro y no un clic. */
const CLICK_TRAVEL = 6;

/** Conecta el corte detallado con src/components/InteriorPanel.astro y con los botones de la leyenda. */
export function connectInteriorPanel(section: HTMLElement, scene: HTMLElement, interior: InteriorControls) {
  const info = section.querySelector<HTMLElement>('#layer-info');
  const articles = [...section.querySelectorAll<HTMLElement>('#layer-info article')];
  const buttons = [...section.querySelectorAll<HTMLButtonElement>('#layer-legend button')];
  const lens = section.querySelector<HTMLElement>('#lens');
  /** Los datos van junto al corte, y no debajo. */
  let beside = false;
  let shown: number | null = null;
  /** Con un clic, la capa se queda fija para poder leer y abrir las fuentes. */
  let pinned = false;

  const show = (layer: number | null, pin = false): void => {
    pinned = pin && layer !== null;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(pinned && index === layer)));
    // Debajo del corte, el panel movería la página: solo se abre con un clic.
    if (info) info.hidden = layer === null || !(pinned || beside);
    if (layer === shown) return;
    shown = layer;
    interior.highlight(layer);
    if (info) info.scrollTop = 0;
    articles.forEach((article, index) => (article.hidden = index !== layer));
  };
  const point = (layer: number | null): void => {
    if (!pinned) show(layer);
  };
  const toggle = (layer: number | null): void => {
    if (pinned && layer === shown) show(null);
    else show(layer, true);
  };

  let press: { id: number; x: number; y: number } | null = null;
  scene.addEventListener('pointermove', ({ pointerType, buttons: held, target, offsetX, offsetY }) => {
    if (pointerType === 'touch' || held !== 0 || !(target instanceof HTMLCanvasElement)) return;
    const layer = interior.pick(offsetX, offsetY);
    target.style.cursor = layer === null ? '' : 'pointer';
    point(layer);
  });
  scene.addEventListener('pointerdown', ({ isPrimary, button, pointerId, offsetX, offsetY }) => {
    press = isPrimary && button === 0 ? { id: pointerId, x: offsetX, y: offsetY } : null;
  });
  scene.addEventListener('pointerup', ({ pointerId, target, offsetX, offsetY }) => {
    const start = press;
    press = null;
    if (start?.id !== pointerId || !(target instanceof HTMLCanvasElement)) return;
    if (Math.hypot(offsetX - start.x, offsetY - start.y) > CLICK_TRAVEL) return;
    if (section.dataset.open === 'true') toggle(interior.pick(offsetX, offsetY));
  });

  buttons.forEach((button, index) => {
    button.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType !== 'touch') point(index);
    });
    button.addEventListener('pointerleave', () => point(null));
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) point(index);
    });
    button.addEventListener('blur', () => point(null));
    button.addEventListener('click', () => toggle(index));
  });
  scene.addEventListener('pointerleave', () => point(null));
  section.querySelector('#layer-close')?.addEventListener('click', () => show(null));
  section.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') show(null);
  });

  const frame = lens?.querySelector<HTMLElement>('.frame');
  if (lens && frame && interior.lens) {
    const { layerAt, setFrame, onUpdate } = interior.lens;
    setFrame(frame);
    const scaleText = lens.querySelector('#lens-scale');
    const line = lens.querySelector('line');
    const mark = lens.querySelector('rect');
    onUpdate((magnification, target) => {
      const text = `×${Number(magnification.toPrecision(2))}`;
      if (scaleText && scaleText.textContent !== text) scaleText.textContent = text;
      line?.toggleAttribute('hidden', !target);
      mark?.toggleAttribute('hidden', !target);
      if (!target) return;
      const { left, bottom } = frame.getBoundingClientRect();
      const area = lens.getBoundingClientRect();
      line?.setAttribute('x1', String(target.x + 5));
      line?.setAttribute('y1', String(target.y));
      line?.setAttribute('x2', String(left - area.left));
      line?.setAttribute('y2', String(bottom - area.top));
      mark?.setAttribute('x', String(target.x - 5));
      mark?.setAttribute('y', String(target.y - 5));
    });
    const layerUnder = ({ clientY }: MouseEvent): number | null => {
      const { top, height } = frame.getBoundingClientRect();
      return layerAt((clientY - top) / height);
    };
    frame.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch') point(layerUnder(event));
    });
    frame.addEventListener('pointerleave', () => point(null));
    frame.addEventListener('click', (event) => toggle(layerUnder(event)));
  }

  /** Decide dónde van los datos según el sitio que deja el astro. */
  const makeRoom = (): void => {
    // Se mide como si fueran al lado: debajo quitarían alto a la escena.
    section.dataset.info = 'beside';
    const shift = shiftBeside(scene.clientWidth, scene.clientHeight);
    beside = shift !== null;
    section.dataset.info = beside ? 'beside' : 'below';
    interior.setShift(shift ?? 0);
    if (info && !beside && !pinned) info.hidden = true;
  };
  new ResizeObserver(() => {
    if (section.dataset.open === 'true') makeRoom();
  }).observe(section);
  new ResizeObserver(() => {
    section.style.setProperty('--scene-height', `${scene.clientHeight}px`);
  }).observe(scene);

  const radios = [...section.querySelectorAll<HTMLInputElement>('[name="interior-quality"]')];
  const useQuality = (quality: Quality): void => {
    interior.setQuality(quality);
    for (const radio of radios) radio.checked = radio.value === quality;
  };
  const stored = readQuality();
  if (stored) useQuality(stored);
  else interior.onSlow(() => useQuality('low'));
  for (const radio of radios) {
    radio.addEventListener('change', () => {
      const quality = radio.value as Quality;
      interior.onSlow(() => {}); // La elección manual manda sobre la automática.
      useQuality(quality);
      storeQuality(quality);
    });
  }

  return {
    setOpen: (open: boolean): void => {
      section.dataset.open = String(open);
      if (open) makeRoom();
      if (lens) lens.hidden = !open;
      if (!open) show(null);
    },
  };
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
