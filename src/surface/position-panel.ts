import type { PositionWords } from '../i18n/position';
import { drawGlobe, loadMap, project } from './globe';
import {
  bearingTo, decimalsOf, headingOf, locate, plainCoordinates, pointOf, wholeDegrees, writtenLatitude, writtenLongitude,
} from './location';
import { drawMinimap, MAP_MARGIN, onMap } from './minimap';
import type { Place } from './places/place';
import type { Terrain } from './terrain';

/** Milisegundos entre dos cambios del panel: hacerlo en cada fotograma costaba unos 5 por segundo. */
const REFRESH = 100;

export interface Standing {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

/** Conecta el panel de src/components/PositionPanel.astro. Devuelve la función que lo pone al día. */
export function connectPosition(panel: HTMLElement, place: Place, terrain: Terrain, streets?: HTMLCanvasElement): (standing: Standing) => void {
  const words = JSON.parse(panel.dataset.words ?? '{}') as PositionWords;
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = panel.querySelector<T>(selector);
    if (!element) throw new Error(`Falta ${selector} en el panel`);
    return element;
  };
  const write = (selector: string): ((text: string) => void) => {
    const element = find(selector);
    return (text) => {
      if (element.textContent !== text) element.textContent = text;
    };
  };
  const show = {
    latitude: write('.latitude'), longitude: write('.longitude'), altitude: write('.altitude'), heading: write('.heading'),
    start: write('.from-start'), brief: write('.brief'),
  };
  const [here, dial] = [find('.here'), find('.dial')];
  const { start, walkable, centre } = place.terrain;
  const style = panel.dataset.place === 'earth' ? 'sides' : 'east360';
  const decimals = decimalsOf(place);
  const locale = document.documentElement.lang;
  const number = (value: number, digits = 0): string =>
    value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const angle = ({ value, side }: ReturnType<typeof writtenLatitude>): string => `${number(value, decimals)}°${side ? ` ${words.sides[side]}` : ''}`;
  const { from, step } = place.location.altitude;
  const ground = from === 'start' ? terrain.heightAt(start.x, start.z) : 0;

  const mapCanvas=find<HTMLCanvasElement>('.map canvas');
  drawMinimap(mapCanvas, terrain, walkable, place.ground.tones[2].colour);
  if (streets) {
    const ctx=mapCanvas.getContext('2d')!;
    ctx.globalAlpha=.82;
    const w=walkable.maxX-walkable.minX+2*MAP_MARGIN;
    ctx.drawImage(streets,(streets.width-w)/2,(streets.height-w)/2,w,w,0,0,mapCanvas.width,mapCanvas.height);
    ctx.globalAlpha=1;
  }
  for (const mark of panel.querySelectorAll<HTMLElement>('.mark')) {
    const { left, top } = onMap(walkable, { x: Number(mark.dataset.x), z: Number(mark.dataset.z) });
    mark.style.left = `${left * 100}%`;
    mark.style.top = `${top * 100}%`;
  }
  const globe = find('.globe');
  const seenFrom = { latitude: centre.latitude / 2, longitude: centre.longitude };
  loadMap(panel.dataset.globe ?? '').then((map) => {
    drawGlobe(find<HTMLCanvasElement>('.globe canvas'), map, seenFrom, true);
    const { x, y } = project(centre, seenFrom);
    const dot = find('.globe .dot');
    dot.style.left = `${50 + x * 50}%`;
    dot.style.top = `${50 - y * 50}%`;
    dot.hidden = false;
  }).catch((error: unknown) => {
    console.warn('No se ha podido dibujar el globo', error);
    globe.hidden = true;
  });

  let current: Standing = { ...start, y: terrain.heightAt(start.x, start.z), yaw: place.view.yaw };
  let written = -Infinity;
  const writeAll = (): void => {
    const { latitude, longitude } = locate(place, current);
    const [a, b] = [angle(writtenLatitude(latitude, decimals)), angle(writtenLongitude(longitude, decimals, style))];
    show.latitude(a);
    show.longitude(b);
    const height = Math.round((current.y - ground) / step) * step;
    // Sin el -0 del redondeo.
    show.altitude(`${from === 'start' && height > 0 ? '+' : ''}${number(height || 0)} m`);
    const heading = headingOf(current.yaw);
    const bearing = `${wholeDegrees(heading)}° ${words.points[pointOf(heading)]}`;
    show.heading(bearing);
    const metres = Math.round(Math.hypot(current.x - start.x, current.z - start.z));
    show.start(metres === 0 ? words.atStart : `${number(metres)} m, ${words.towards[pointOf(bearingTo(start, current))]}`);
    show.brief(`${a}, ${b} · ${bearing}`);
  };

  const [toggle, body, status] = [find<HTMLButtonElement>('.toggle'), find('.body'), find('.copy-status')];
  const fold = (folded: boolean): void => {
    panel.toggleAttribute('data-folded', folded);
    body.hidden = folded;
    toggle.setAttribute('aria-expanded', String(!folded));
    toggle.setAttribute('aria-label', folded ? words.unfold : words.fold);
  };
  toggle.addEventListener('click', () => fold(!panel.hasAttribute('data-folded')));
  // En un móvil taparía el paisaje: empieza plegado.
  fold(window.matchMedia('(max-width: 48rem), (max-height: 34rem)').matches);
  let clearing = 0;
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(`${plainCoordinates(locate(place, current), decimals, style)} (${panel.dataset.name ?? ''})`);
      status.textContent = words.copied;
    } catch (error) {
      console.warn('No se han podido copiar las coordenadas', error);
      status.textContent = words.copyError;
    }
    window.clearTimeout(clearing);
    clearing = window.setTimeout(() => (status.textContent = ''), 2500);
  };
  find('.copy').addEventListener('click', () => void copy());
  // Mientras se camina el cursor está capturado: los botones también tienen tecla.
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || panel.hidden) return;
    const key = event.key.toLowerCase();
    if (key === 'm') fold(!panel.hasAttribute('data-folded'));
    if (key === 'k') void copy();
  });

  writeAll();
  panel.hidden = false;
  return (standing) => {
    current = standing;
    const now = performance.now();
    if (now - written < REFRESH) return;
    written = now;
    writeAll();
    if (!body.hidden) {
      const { left, top } = onMap(walkable, standing);
      const heading = headingOf(standing.yaw);
      here.style.transform = `translate(${(left * 100).toFixed(2)}%, ${(top * 100).toFixed(2)}%)`;
      (here.firstElementChild as HTMLElement).style.transform = `rotate(${heading.toFixed(1)}deg)`;
      dial.style.transform = `rotate(${(-heading).toFixed(1)}deg)`;
    }
  };
}
