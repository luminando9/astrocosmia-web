import { earthData, type EarthData } from './earth-data';
import { paintEarth } from './earth-view';
import { cityName, loadCities, nearestCity } from './cities';
import { recreate } from './destination';
import type { Place } from './places/place';
import type { SurfacePoint } from './places/sky-position';
import type { Locale } from '../i18n';

const words = {
  es: {
    title: 'Mapa terrestre',
    dem: 'Elevación de Mapzen',
    flat: 'Sin elevación local. Terreno plano de referencia',
    partial: 'Cartografía incompleta o sin conexión.',
    empty: 'Sin edificios registrados en este recorte.',
    limit: 'Las fachadas, las alturas y la vegetación son aproximadas. El mapa puede omitir construcciones.',
    near: 'Visitar localidad cercana',
    wall: 'Edificio',
    offset: 'Inicio desplazado al exterior del edificio.',
    missing: 'No se han podido cargar todos los datos. Falta: ',
    parts: ['el relieve', 'los edificios y las calles'],
    anyway: '. Puedes caminar por el terreno disponible o recargar la página.',
  },
  en: {
    title: 'Earth map',
    dem: 'Mapzen elevation',
    flat: 'No elevation data. Flat reference surface',
    partial: 'Incomplete map coverage or offline.',
    empty: 'No buildings recorded in this area.',
    limit: 'Facades, heights and vegetation are approximate. Buildings may be missing from the map.',
    near: 'Visit nearby settlement',
    wall: 'Building',
    offset: 'Starting point moved outside the building.',
    missing: 'Some data could not be loaded. Missing: ',
    parts: ['relief', 'buildings and streets'],
    anyway: '. You can walk on the available terrain or reload the page.',
  },
  fr: {
    title: 'Carte terrestre',
    dem: 'Altitude Mapzen',
    flat: 'Altitude indisponible. Terrain plat de référence',
    partial: 'Carte incomplète ou hors ligne.',
    empty: 'Aucun bâtiment répertorié dans cette zone.',
    limit: 'Façades, hauteurs et végétation approximatives. Certains bâtiments peuvent manquer sur la carte.',
    near: 'Visiter une localité proche',
    wall: 'Bâtiment',
    offset: 'Départ déplacé à l’extérieur du bâtiment.',
    missing: 'Certaines données n’ont pas pu être chargées. Il manque : ',
    parts: ['le relief', 'les bâtiments et les rues'],
    anyway: '. Vous pouvez marcher sur le terrain disponible ou recharger la page.',
  },
};

/**
 * Luz y cielo de un día claro, ilustrativos. A mediodía el Sol está hacia el ecuador y no sube más de lo que permite la
 * latitud. La bruma es la de un aire corriente, con unos 40 km de alcance visual (40 / 3,912), no la del desierto de Arizona.
 */
export function daylight({ light, sky }: Place, { latitude }: SurfacePoint): Pick<Place, 'light' | 'sky'> {
  // `recreate` da un rumbo de 60 a 300 grados: aquí, a menos de 70 del mediodía.
  const aside = ((light.azimuth - 180) / 120) * 70;
  const azimuth = ((latitude < 0 ? 0 : 180) + aside + 360) % 360;
  const highest = 90 - Math.max(0, Math.abs(latitude) - 23.4);
  return {
    light: {
      ...light,
      azimuth,
      height: Math.max(12, Math.min(light.height, highest * 0.8)),
      colour: [255, 243, 222],
      strength: 2.7,
      fill: { sky: [205, 215, 228], ground: [150, 144, 122], strength: 1.45 },
      shadow: { blur: 3, darkness: 0.5 },
    },
    sky: sky && {
      ...sky,
      horizon: [203, 214, 222],
      middle: [152, 184, 214],
      high: [84, 128, 184],
      nearSun: [238, 238, 230],
      hazeLength: 10200,
      glow: 0.88,
      clouds: 0.5,
    },
  };
}

export function settlements(data: EarthData['data'], centre: SurfacePoint) {
  const scale = (6378137 * Math.PI) / 180;
  const found = new Map<string, { name: string; distance: number; latitude: number; longitude: number }>();
  for (const f of data) {
    if (f.layer !== 'place' || !f.name || !['town', 'city', 'village', 'hamlet'].includes(f.kind)) continue;
    const p = f.rings[0]![0]!;
    const distance = Math.hypot(p.x, p.z);
    const lat = (centre.latitude * Math.PI) / 180;
    const latitude =
      (Math.atan(Math.sinh(Math.asinh(Math.tan(lat)) - p.z / (6378137 * Math.cos(lat)))) * 180) / Math.PI;
    const longitude =
      ((centre.longitude + p.x / (scale * Math.cos((centre.latitude * Math.PI) / 180)) + 540) % 360) - 180;
    if (distance < 25000 && (!found.has(f.name) || distance < found.get(f.name)!.distance))
      found.set(f.name, { name: f.name, distance, latitude, longitude });
  }
  return [...found.values()].sort((a, b) => a.distance - b.distance);
}

export async function earthVisit(
  page: HTMLElement,
  place: Place,
  centre: SurfacePoint,
  globeColour: Promise<[number, number, number]>,
  light: boolean,
  signal: AbortSignal,
) {
  const locale = document.documentElement.lang as Locale;
  const t = words[locale];
  const loading = page.querySelector<HTMLElement>('#loading')!;
  const waiting = loading.textContent;
  const [info, colour] = await Promise.all([
    earthData(centre, signal, (done, total) => {
      loading.textContent = `${waiting} ${done}/${total}`;
    }),
    globeColour,
  ]);
  signal.throwIfAborted();
  const local = recreate(place, 'earth', centre, colour, info.height);
  const view = paintEarth(info, local.pixels, local.side, local.place, centre, colour, light);
  const towns = settlements(info.data, centre);
  const nearest = towns[0];
  const here = nearest && nearest.distance < 800 ? nearest.name : view.reserve;
  const title = here ?? t.title;
  const description = [
    info.height ? t.dem + '.' : t.flat + '.',
    info.coverage ? '' : t.partial,
    !view.buildings && info.coverage ? t.empty : '',
    t.limit,
    view.start.x || view.start.z ? t.offset : '',
  ]
    .filter(Boolean)
    .join(' ');
  const find = (selector: string) => page.querySelector<HTMLElement>(selector)!;
  find('h1').textContent = title;
  find('#position h2').textContent = title;
  find('#position').dataset.name = title;
  find('#obstacle').dataset.stone = t.wall;
  find('#view').setAttribute('aria-label', title);
  document.title = title + ' – Astrocosmia';
  find('.precision').textContent = description;
  find('.fidelity').textContent = description;
  find('#notice').replaceChildren(find('#earth-sources'));
  find('#earth-sources').hidden = false;
  const missing = t.parts.filter((_, i) => !(i === 0 ? info.height : info.coverage));
  if (missing.length) {
    const limited = document.createElement('p');
    limited.id = 'limited';
    limited.setAttribute('role', 'status');
    limited.style.color = 'var(--pending)';
    limited.textContent = t.missing + missing.join(', ') + t.anyway;
    find('#start').before(limited);
  }
  const offer = (town: Pick<(typeof towns)[number], 'name' | 'distance' | 'latitude' | 'longitude'>): void => {
    const link = document.createElement('a');
    link.href = `?lat=${town.latitude.toFixed(6)}&lon=${town.longitude.toFixed(6)}`;
    link.textContent = `${t.near} · ${town.name} (≈ ${Math.round(town.distance / 1000)} km)`;
    link.style.display = 'block';
    link.style.marginBlock = '.5rem';
    find('#stop-status').before(link);
  };
  const others = towns.filter((town) => town.distance > 800).slice(0, 3);
  others.forEach(offer);
  // En pleno desierto el mapa de alrededor no tiene pueblos: se busca en la lista de ciudades, sin esperarla.
  if (!others.length && !view.buildings) {
    loadCities(signal).then((cities) => {
      const far = nearestCity(cities, centre);
      if (far) offer({ name: cityName(far.city, locale), distance: far.distance, latitude: far.city[3], longitude: far.city[4] });
    }).catch(() => {});
  }
  local.place.terrain.start = view.start;
  local.place.photo.mapped = true;
  // El relieve lejano no tiene mapa: sigue con el color del borde.
  local.place.ground = {
    ...local.place.ground,
    tones: local.place.ground.tones.map(({ at }) => ({ at, colour: view.rim })) as unknown as Place['ground']['tones'],
  };
  Object.assign(local.place, daylight(local.place, centre));
  if (info.height) {
    const origin = info.height(0, 0);
    local.place.terrain.base += origin;
    local.place.distance.base += origin;
    local.place.location.altitude = { from: 'sea', step: 1 };
    find('.altitude + small').textContent = find('#destination').dataset.sea!;
  }
  return { ...local, earth: view, side: view.side, pixels: view.pixels };
}
