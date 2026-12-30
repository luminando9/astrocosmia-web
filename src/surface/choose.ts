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
  map.onclick = (event) => {
    const rect = map.getBoundingClientRect();
    select({
      latitude: 90 - (180 * (event.clientY - rect.top)) / rect.height,
      longitude: (360 * (event.clientX - rect.left)) / rect.width - 180,
    });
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
