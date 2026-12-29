import { drawGlobe, loadMap } from './globe';

/** Si el mapa tarda más que esto, no se espera: se pasa directamente al lugar. */
const LONGEST_WAIT = 4000;

/**
 * Al entrar, el globo del astro se acerca al lugar durante unos segundos (src/components/Arrival.astro). El globo se
 * dibuja una vez y lo mueve el CSS, así que no se para mientras se carga el terreno.
 */
export function playArrival(arrival: HTMLElement): void {
  const skip = arrival.querySelector<HTMLButtonElement>('button');
  const canvas = arrival.querySelector('canvas');
  const finish = (): void => {
    if (arrival.hidden) return;
    const focused = arrival.contains(document.activeElement);
    arrival.hidden = true;
    window.removeEventListener('keydown', onKey);
    if (focused) document.querySelector<HTMLElement>('#start:not([hidden])')?.focus();
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') finish();
  };
  window.addEventListener('keydown', onKey);
  skip?.addEventListener('click', finish);
  arrival.addEventListener('animationend', ({ target }) => {
    if (target === arrival) finish();
  });
  if (!canvas) return finish();
  skip?.focus();
  const late = window.setTimeout(finish, LONGEST_WAIT);
  loadMap(arrival.dataset.globe ?? '').then((map) => {
    window.clearTimeout(late);
    drawGlobe(canvas, map, { latitude: Number(arrival.dataset.latitude), longitude: Number(arrival.dataset.longitude) }, false);
    arrival.dataset.ready = '';
  }).catch((error: unknown) => {
    console.warn('No se ha podido dibujar el globo', error);
    finish();
  });
}
