import type { MoonId } from '../data';
import type { Picked } from './moons';

/** Píxeles alrededor de un satélite y de una órbita que cuentan como acierto. */
const MOUSE_REACH = { moon: 14, orbit: 8 };
const TOUCH_REACH = { moon: 24, orbit: 16 };
/** Si el puntero se mueve más píxeles entre pulsar y soltar, es un giro y no un clic. */
const CLICK_TRAVEL = 6;

/**
 * Detecta el satélite o la órbita bajo el ratón o el dedo. Con el ratón, un clic en un satélite lo abre;
 * con el dedo, el primer toque lo señala y el segundo lo abre.
 */
export function enableMoonPointer(
  element: HTMLElement,
  pick: (x: number, y: number, moonReach: number, orbitReach: number) => Picked | null,
  open: (id: MoonId) => void,
) {
  let mouse: { x: number; y: number } | null = null;
  let touched: MoonId | null = null;
  let press: { id: number; x: number; y: number } | null = null;

  const pickAt = (x: number, y: number, reach: typeof MOUSE_REACH): Picked | null =>
    pick(x, y, reach.moon, reach.orbit);

  element.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    // Mientras se arrastra no se señala nada.
    mouse = event.buttons === 0 ? { x: event.offsetX, y: event.offsetY } : null;
  });
  element.addEventListener('pointerleave', () => {
    mouse = null;
  });
  element.addEventListener('pointerdown', (event) => {
    // Un segundo dedo es un pellizco, no un toque.
    press =
      event.isPrimary && event.button === 0
        ? { id: event.pointerId, x: event.offsetX, y: event.offsetY }
        : null;
  });
  element.addEventListener('pointercancel', () => {
    press = null;
  });
  element.addEventListener('pointerup', (event) => {
    const start = press;
    press = null;
    if (start?.id !== event.pointerId) return;
    if (Math.hypot(event.offsetX - start.x, event.offsetY - start.y) > CLICK_TRAVEL) return;
    const touch = event.pointerType === 'touch';
    const picked = pickAt(event.offsetX, event.offsetY, touch ? TOUCH_REACH : MOUSE_REACH);
    if (picked?.onMoon && (!touch || picked.id === touched)) open(picked.id);
    if (touch) touched = picked?.id ?? null;
  });

  return {
    /** Lo que hay que resaltar ahora: los satélites se mueven aunque el ratón esté quieto. */
    current: (): Picked | null => {
      if (mouse) return pickAt(mouse.x, mouse.y, MOUSE_REACH);
      return touched ? { id: touched, onMoon: false } : null;
    },
    reset: () => {
      touched = null;
    },
  };
}
