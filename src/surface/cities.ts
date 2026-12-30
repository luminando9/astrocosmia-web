import type { Locale } from '../i18n';
import { siteUrl } from '../url';
import type { SurfacePoint } from './places/sky-position';

/** Una fila de public/earth-data/cities.json, de scripts/prepare-earth-cities.mjs. */
export type CityRow = [name: string, es: string, fr: string, latitude: number, longitude: number, country: string, region: string];

const RESULTS = 8;
const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export async function loadCities(signal: AbortSignal): Promise<CityRow[]> {
  const response = await fetch(siteUrl('/earth-data/cities.json'), { signal });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/** Primero las que empiezan por el texto; dentro de cada grupo, las más pobladas, que es el orden de la lista. */
export function searchCities(cities: readonly CityRow[], text: string): CityRow[] {
  const wanted = plain(text);
  if (!wanted) return [];
  const start: CityRow[] = [];
  const inside: CityRow[] = [];
  for (const city of cities) {
    const names = city.slice(0, 3).map((name) => plain(String(name)));
    if (names.some((name) => name.startsWith(wanted))) start.push(city);
    else if (names.some((name) => name.includes(wanted))) inside.push(city);
  }
  return [...start, ...inside].slice(0, RESULTS);
}

export function cityName([name, es, fr]: CityRow, locale: Locale): string {
  return { en: '', es, fr }[locale] || name;
}

/** Con el nombre de la fuente entre paréntesis si es otro: «Londres (London), Reino Unido». */
export function cityLabel(city: CityRow, locale: Locale): string {
  const name = cityName(city, locale);
  const [original, , , , , country, region] = city;
  const land = country.length === 2 ? new Intl.DisplayNames([locale], { type: 'region' }).of(country) : country;
  return [plain(name) === plain(original) ? name : `${name} (${original})`, region, land].filter(Boolean).join(', ');
}

const EARTH_RADIUS = 6371000;

/** En metros, sobre una esfera. */
export function distanceBetween(a: SurfacePoint, b: SurfacePoint): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2
    + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearestCity(cities: readonly CityRow[], point: SurfacePoint) {
  let nearest: { city: CityRow; distance: number } | null = null;
  for (const city of cities) {
    const distance = distanceBetween(point, { latitude: city[3], longitude: city[4] });
    if (!nearest || distance < nearest.distance) nearest = { city, distance };
  }
  return nearest;
}
