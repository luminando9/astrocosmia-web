import type { SurfacePoint } from './places/sky-position';

const DEGREE = Math.PI / 180;

/** Dónde cae un punto en un globo visto desde encima de `centre`: de -1 a 1, con +y al norte. */
export function project({ latitude, longitude }: SurfacePoint, centre: SurfacePoint): { x: number; y: number; visible: boolean } {
  const [a, b, turn] = [latitude * DEGREE, centre.latitude * DEGREE, (longitude - centre.longitude) * DEGREE];
  return {
    x: Math.cos(a) * Math.sin(turn),
    y: Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.cos(turn) * Math.sin(b),
    visible: Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(turn) * Math.cos(b) > 0,
  };
}

/** Lo contrario: el punto que se ve en ese sitio del globo. Null fuera de él. */
export function unproject(x: number, y: number, centre: SurfacePoint): SurfacePoint | null {
  const towards = 1 - x * x - y * y;
  if (towards < 0) return null;
  const [z, b] = [Math.sqrt(towards), centre.latitude * DEGREE];
  return {
    latitude: Math.asin(Math.min(1, Math.max(-1, y * Math.cos(b) + z * Math.sin(b)))) / DEGREE,
    longitude: (((centre.longitude + Math.atan2(x, z * Math.cos(b) - y * Math.sin(b)) / DEGREE) % 360) + 360) % 360,
  };
}

/** Lee los píxeles de un mapa del astro, con la longitud 0 en el centro, como los de src/scene/looks.ts. */
export async function loadMap(url: string): Promise<ImageData> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No se puede dibujar el globo');
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

/** Dibuja el globo una vez, visto desde encima de `centre`. `grid`: con paralelos y meridianos cada 30 grados. */
export function drawGlobe(canvas: HTMLCanvasElement, map: ImageData, centre: SurfacePoint, grid: boolean): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const size = canvas.width;
  const { width, height, data } = map;
  const picture = context.createImageData(size, size);
  const near = (degrees: number): number => Math.abs(degrees - Math.round(degrees / 30) * 30);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const [x, y] = [((column + 0.5) / size) * 2 - 1, 1 - ((row + 0.5) / size) * 2];
      const distance = Math.hypot(x, y);
      const seen = unproject(x, y, centre);
      if (!seen) continue;
      const u = ((((seen.longitude + 180) % 360) / 360) * width - 0.5 + width) % width;
      const v = Math.min(height - 1.001, Math.max(0, ((90 - seen.latitude) / 180) * height - 0.5));
      const [left, top] = [Math.floor(u), Math.floor(v)];
      const [s, t] = [u - left, v - top];
      const right = (left + 1) % width;
      // Un poco más oscuro hacia el borde, para que parezca una esfera.
      const shade = 0.4 + 0.6 * Math.sqrt(Math.max(0, 1 - distance * distance));
      const line = grid && (near(seen.latitude) < 90 / size
        || (Math.abs(seen.latitude) < 80 && near(seen.longitude) * Math.cos(seen.latitude * DEGREE) < 90 / size)) ? 0.35 : 0;
      const to = (row * size + column) * 4;
      for (let c = 0; c < 3; c++) {
        const at = (px: number, py: number): number => data[(py * width + px) * 4 + c] ?? 0;
        const value = (at(left, top) * (1 - s) + at(right, top) * s) * (1 - t) + (at(left, top + 1) * (1 - s) + at(right, top + 1) * s) * t;
        picture.data[to + c] = value * shade * (1 - line) + 255 * line;
      }
      picture.data[to + 3] = 255 * Math.min(1, ((1 - distance) * size) / 2);
    }
  }
  context.putImageData(picture, 0, 0);
}
