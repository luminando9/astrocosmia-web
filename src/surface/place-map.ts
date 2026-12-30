import {
  AttributionControl, Map as MapView, Marker, NavigationControl, setWorkerUrl, type StyleSpecification,
} from 'maplibre-gl';
import styleUrl from 'maplibre-gl/dist/maplibre-gl.css?url';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { Locale } from '../i18n';
import type { placeMapTexts } from '../i18n/place-map';
import { cityLabel, cityName, loadCities, nearestCity, searchCities, type CityRow } from './cities';
import { settlements } from './earth';
import { nearbyMap } from './earth-data';
import { plainCoordinates } from './location';
import type { SurfacePoint } from './places/sky-position';

const STYLE = 'https://tiles.openfreemap.org/styles/bright';
const VECTOR = 'openmaptiles';
/** El país entero al abrirlo. */
const FIRST_ZOOM = 5;
const TOWN_ZOOM = 13;
/** Más cerca, en metros, ya se está en esa localidad. */
const SAME_TOWN = 800;
const PATIENCE = 15000;
/** Se espera a que el marcador se quede quieto antes de pedir los edificios. */
const SETTLE = 500;

setWorkerUrl(new URL(workerUrl, location.href).href);

/** Con un import normal, Astro enlazaría estos estilos en todas las superficies, también las de otros planetas. */
let styles: Promise<void> | null = null;
function loadStyles(): Promise<void> {
  return (styles ??= new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = styleUrl;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      styles = null;
      reject(new Error('maplibre-gl.css'));
    };
    document.head.append(link);
  }));
}

/** Nombres en el idioma de la página, y nada en 3D, que cuesta más de dibujar. */
export function adaptStyle(style: StyleSpecification, locale: Locale): StyleSpecification {
  for (const layer of style.layers) {
    if (layer.type !== 'symbol' || !layer.layout?.['text-field']) continue;
    if (!JSON.stringify(layer.layout['text-field']).includes('"name')) continue;
    layer.layout['text-field'] = [
      'coalesce', ['get', `name:${locale}`], ['get', `name_${locale}`], ['get', 'name:latin'], ['get', 'name'],
    ];
  }
  style.layers = style.layers.filter(({ type }) => type !== 'fill-extrusion');
  return style;
}

interface Session {
  /** Aborta al cerrar: también con Escape. */
  signal: AbortSignal;
  onMove: (point: SurfacePoint) => void;
  onVisit: () => void;
  onFail: (reason: unknown) => void;
}

/** Abre el mapa dentro del diálogo, que ya se ve. Se deshace entero cuando aborta la señal. */
export async function showPlaceMap(
  dialog: HTMLDialogElement, start: SurfacePoint, { signal, onMove, onVisit, onFail }: Session,
): Promise<void> {
  const locale = document.documentElement.lang as Locale;
  const words = JSON.parse(dialog.dataset.words!) as (typeof placeMapTexts)[Locale];
  const find = <T extends HTMLElement>(selector: string): T => dialog.querySelector<T>(selector)!;
  const nearby = find('.nearby');
  const nearest = find<HTMLButtonElement>('.nearest');
  const notice = find('.notice');
  const noticeToggle = find<HTMLButtonElement>('.notice-toggle');
  const noticeClose = find<HTMLButtonElement>('.notice-close');
  const closeNotice = (): void => {
    notice.dataset.open = 'false';
    noticeToggle.setAttribute('aria-expanded', 'false');
  };
  noticeToggle.onclick = () => {
    const open = noticeToggle.getAttribute('aria-expanded') !== 'true';
    notice.dataset.open = String(open);
    noticeToggle.setAttribute('aria-expanded', String(open));
  };
  noticeClose.onclick = () => {
    closeNotice();
    noticeToggle.focus();
  };

  const [response] = await Promise.all([
    fetch(STYLE, { signal: AbortSignal.any([signal, AbortSignal.timeout(PATIENCE)]) }),
    loadStyles(),
  ]);
  if (!response.ok) throw new Error(`OpenFreeMap: ${response.status}`);
  const style = adaptStyle(await response.json(), locale);
  if (signal.aborted) return;

  const map = new MapView({
    container: find('.canvas'),
    style,
    center: [start.longitude, start.latitude],
    zoom: FIRST_ZOOM,
    minZoom: 2,
    maxZoom: 19,
    pixelRatio: Math.min(devicePixelRatio, 2),
    // Siempre con el norte arriba y sin inclinar.
    dragRotate: false,
    touchPitch: false,
    pitchWithRotate: false,
    maxPitch: 0,
    attributionControl: false,
    locale: {
      'Map.Title': words.map, 'Marker.Title': words.marker,
      'NavigationControl.ZoomIn': words.zoomIn, 'NavigationControl.ZoomOut': words.zoomOut,
    },
  });
  signal.addEventListener('abort', () => map.remove(), { once: true });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(new AttributionControl({ compact: false }));

  let drawn = false;
  const patience = setTimeout(() => !drawn && onFail(new Error('timeout')), PATIENCE);
  signal.addEventListener('abort', () => clearTimeout(patience), { once: true });
  map.on('sourcedata', (event) => {
    if (drawn || event.sourceId !== VECTOR || !map.isSourceLoaded(VECTOR) || !event.tile) return;
    drawn = true;
    find('.loading').hidden = true;
  });
  map.on('error', (event) => {
    if (signal.aborted) return;
    // Una tesela suelta puede fallar; sin la primera no hay mapa.
    if (!drawn && 'sourceId' in event && event.sourceId === VECTOR) onFail(event.error);
    else if (drawn && !nearby.textContent) nearby.textContent = words.partial;
  });
  map.getCanvas().addEventListener('webglcontextlost', () => !signal.aborted && onFail(new Error('webgl')));

  const cities = loadCities(signal).catch((): CityRow[] => []);
  const marker = new Marker({ color: '#fd733b', draggable: true }).setLngLat([start.longitude, start.latitude]).addTo(map);
  let check = new AbortController();
  signal.addEventListener('abort', () => check.abort(), { once: true });

  const write = (): SurfacePoint => {
    const { lng, lat } = marker.getLngLat().wrap();
    const point = { latitude: lat, longitude: lng };
    find('.coordinates').textContent = plainCoordinates(point, 6, 'sides');
    onMove(point);
    return point;
  };
  const inspect = async (point: SurfacePoint): Promise<void> => {
    check.abort();
    const mine = (check = new AbortController());
    nearest.hidden = true;
    nearby.textContent = words.checking;
    await new Promise((resolve) => setTimeout(resolve, SETTLE));
    if (mine.signal.aborted || signal.aborted) return;
    const [{ data, coverage }, list] = await Promise.all([
      nearbyMap(point, AbortSignal.any([mine.signal, AbortSignal.timeout(8000)])), cities,
    ]);
    if (mine.signal.aborted || signal.aborted) return;
    const built = data.some(({ layer }) => layer === 'building');
    nearby.textContent = built ? '' : coverage ? words.rural : words.unknown;
    if (built) return;
    // El mapa conoce pueblos que no están en la lista, pero solo los de alrededor.
    const local = settlements(data.filter(({ kind }) => kind !== 'hamlet'), point)
      .find(({ distance }) => distance > SAME_TOWN);
    const far = nearestCity(list, point);
    const town = local && (!far || local.distance <= far.distance) ? local
      : far && { name: cityName(far.city, locale), distance: far.distance, latitude: far.city[3], longitude: far.city[4] };
    if (!town || town.distance <= SAME_TOWN) return;
    const km = (town.distance / 1000).toLocaleString(locale, { maximumFractionDigits: town.distance < 10000 ? 1 : 0 });
    nearest.textContent = `${words.nearest} ${town.name} (≈ ${km} km)`;
    nearest.onclick = () => {
      closeNotice();
      go(town);
    };
    nearest.hidden = false;
  };
  const place = (longitude: number, latitude: number): void => {
    marker.setLngLat([longitude, latitude]);
    void inspect(write());
  };
  const go = ({ latitude, longitude }: SurfacePoint): void => {
    place(longitude, latitude);
    map.flyTo({ center: [longitude, latitude], zoom: Math.max(TOWN_ZOOM, map.getZoom()), duration: 1500 });
  };
  map.on('click', ({ lngLat }) => place(lngLat.lng, lngLat.lat));
  marker.on('drag', write);
  marker.on('dragend', () => void inspect(write()));
  map.getCanvas().addEventListener('keydown', ({ key }) => {
    if (key === 'Enter') place(map.getCenter().lng, map.getCenter().lat);
  });
  find('.visit').onclick = onVisit;
  void inspect(write());

  const form = find<HTMLFormElement>('.search');
  const input = find<HTMLInputElement>('.search input');
  const results = find('.search ul');
  const none = find('.none');
  let found: CityRow[] = [];
  const close = (): void => {
    results.hidden = true;
    none.textContent = '';
  };
  const choose = (city: CityRow): void => {
    input.value = cityName(city, locale);
    close();
    go({ latitude: city[3], longitude: city[4] });
    map.getCanvas().focus();
  };
  const search = async (): Promise<void> => {
    const list = await cities;
    if (signal.aborted) return;
    found = searchCities(list, input.value);
    results.replaceChildren(...found.map((city) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = cityLabel(city, locale);
      button.onclick = () => choose(city);
      const item = document.createElement('li');
      item.append(button);
      return item;
    }));
    results.hidden = found.length === 0;
    none.textContent = found.length > 0 || !input.value.trim() ? '' : list.length > 0 ? words.none : words.noList;
  };
  input.oninput = () => void search();
  form.onsubmit = (event) => {
    event.preventDefault();
    void search().then(() => found[0] && choose(found[0]));
  };
  form.onkeydown = (event) => {
    // Escape cierra antes la lista que el mapa.
    if (event.key !== 'Escape' || (results.hidden && !none.textContent)) return;
    event.preventDefault();
    close();
  };
  map.on('mousedown', () => {
    close();
    closeNotice();
  });
  map.on('touchstart', () => {
    close();
    closeNotice();
  });
}
