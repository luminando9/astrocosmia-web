import { destination } from './destination';
import type { SurfacePoint } from './places/sky-position';
import { plainCoordinates } from './location';

export function connectDestination(page: HTMLElement): SurfacePoint | null {
  const dialog = page.querySelector<HTMLDialogElement>('#destination')!;
  const map = dialog.querySelector<HTMLElement>('.world')!;
  const marker = dialog.querySelector<HTMLElement>('.pin')!;
  const lat = dialog.querySelector<HTMLInputElement>('[name=lat]')!;
  const lon = dialog.querySelector<HTMLInputElement>('[name=lon]')!;
  const params = new URLSearchParams(location.search);
  const target = destination(params);
  const original = { latitude: Number(dialog.dataset.lat), longitude: Number(dialog.dataset.lon) };
  function update() {
    marker.hidden = !lat.validity.valid || !lon.validity.valid;
    if (marker.hidden) return;
    const longitude = lon.valueAsNumber;
    marker.style.left = `${((longitude > 180 ? longitude - 360 : longitude) + 180) / 3.6}%`;
    marker.style.top = `${(90 - lat.valueAsNumber) / 1.8}%`;
  }
  function select(point: SurfacePoint) {
    lat.value = String(Number(point.latitude.toFixed(6)));
    lon.value = String(Number(point.longitude.toFixed(6)));
    update();
  }
  const detailed = connectPlaceMap(page, dialog, () => {
    if (!lat.validity.valid || !lon.validity.valid) return null;
    const longitude = lon.valueAsNumber;
    return { latitude: lat.valueAsNumber, longitude: longitude > 180 ? longitude - 360 : longitude };
  }, select);
  map.onclick = (event) => {
    const rect = map.getBoundingClientRect();
    select({
      latitude: 90 - (180 * (event.clientY - rect.top)) / rect.height,
      longitude: (360 * (event.clientX - rect.left)) / rect.width - 180,
    });
    detailed?.();
  };
  lat.oninput = lon.oninput = update;
  const open = () => {
    select(target ?? original);
    dialog.showModal();
  };
  page.querySelector<HTMLButtonElement>('#choose')!.onclick = open;
  dialog.querySelector<HTMLButtonElement>('#dismiss')!.onclick = () => dialog.close();
  if (params.has('choose')) open();
  if (target) {
    const arrival = page.querySelector<HTMLElement>('#arrival')!;
    arrival.dataset.latitude = String(target.latitude);
    arrival.dataset.longitude = String(target.longitude);
    arrival.querySelector('strong')!.textContent = plainCoordinates(
      target,
      5,
      page.dataset.place === 'earth' ? 'sides' : 'east360',
    );
    for (const link of page.querySelectorAll<HTMLAnchorElement>('.languages a')) {
      link.search = new URLSearchParams({ lat: String(target.latitude), lon: String(target.longitude) }).toString();
    }
  }
  return target;
}

/** Límite de la proyección Mercator, con algo de margen. */
const MAP_LIMIT = 85;

/** Solo en la Tierra: el mapa con zoom que afina el punto elegido en el globo. Si no carga, se elige como siempre. */
function connectPlaceMap(
  page: HTMLElement,
  dialog: HTMLDialogElement,
  chosen: () => SurfacePoint | null,
  select: (point: SurfacePoint) => void,
): (() => void) | null {
  const view = page.querySelector<HTMLDialogElement>('#place-map');
  if (!view) return null;
  const error = dialog.querySelector<HTMLElement>('#map-error')!;
  const loading = view.querySelector<HTMLElement>('.loading')!;
  let session = new AbortController();
  view.addEventListener('close', () => session.abort());
  // El mapa suelta su memoria al salir, así que al volver atrás hay que empezar de nuevo (ver también `connectSurface`).
  window.addEventListener('pagehide', () => session.abort());
  window.addEventListener('pageshow', ({ persisted }) => persisted && location.reload());
  view.querySelector<HTMLButtonElement>('.return')!.onclick = () => view.close();
  const open = async (): Promise<void> => {
    const point = chosen();
    if (!point || view.open) return;
    error.textContent = '';
    if (Math.abs(point.latitude) > MAP_LIMIT) {
      error.textContent = error.dataset.poles!;
      return;
    }
    const { signal } = (session = new AbortController());
    const fail = (reason: unknown): void => {
      if (signal.aborted) return;
      console.warn('No se ha podido abrir el mapa', reason);
      session.abort();
      view.close();
      error.textContent = error.dataset.failed!;
      error.scrollIntoView({ block: 'nearest' });
    };
    loading.hidden = false;
    view.showModal();
    try {
      const { showPlaceMap } = await import('./place-map');
      if (signal.aborted) return;
      await showPlaceMap(view, point, {
        signal,
        onMove: select,
        onVisit: () => dialog.querySelector('form')!.requestSubmit(),
        onFail: fail,
      });
    } catch (reason) {
      fail(reason);
    }
  };
  dialog.querySelector<HTMLButtonElement>('#open-map')!.onclick = () => void open();
  return () => void open();
}

// Evitar que el sitio original, sus misiones o su referencia vertical se atribuyan al terreno generado.
export function describeRecreation(page: HTMLElement) {
  const { body, title, note, reference } = page.querySelector<HTMLElement>('#destination')!.dataset;
  const name = `${body} · ${title}`;
  document.title = name + ' – Astrocosmia';
  page.querySelector('h1')!.textContent = name;
  page.querySelector('#view')!.setAttribute('aria-label', name);
  page.querySelector('#notice')!.textContent = name;
  page.querySelector('.fidelity')!.textContent = note!;
  const panel = page.querySelector<HTMLElement>('#position')!;
  panel.dataset.name = name;
  panel.querySelector('h2')!.textContent = name;
  panel.querySelector('.precision')!.textContent = note!;
  panel.querySelector('.altitude + small')!.textContent = reference!;
  panel.querySelectorAll('.site-row, .mark:not(:first-of-type)').forEach((element) => element.remove());
  page.querySelectorAll('.open-stop, .marker, .stop, #menu > details').forEach((element) => element.remove());
}
