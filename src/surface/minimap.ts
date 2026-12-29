import type { Colour } from './places/place';
import type { Terrain } from './terrain';
import type { Bounds } from './walk';

/** Metros que se ven alrededor de la zona transitable. */
export const MAP_MARGIN = 40;

/** Dónde cae un punto de la escena en el minimapa: de 0 a 1 desde la esquina noroeste. */
export function onMap({ minX, maxX, minZ, maxZ }: Bounds, { x, z }: { x: number; z: number }): { left: number; top: number } {
  return {
    left: (x - minX + MAP_MARGIN) / (maxX - minX + 2 * MAP_MARGIN),
    top: (z - minZ + MAP_MARGIN) / (maxZ - minZ + 2 * MAP_MARGIN),
  };
}

/** Dibuja una vez el relieve visto desde arriba, con el norte arriba y luz del noroeste, y los límites de la zona. */
export function drawMinimap(canvas: HTMLCanvasElement, terrain: Terrain, bounds: Bounds, tone: Colour): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const size = canvas.width;
  const metres = (bounds.maxX - bounds.minX + 2 * MAP_MARGIN) / size;
  const slopes = new Float32Array(size * size);
  let sum = 0;
  for (let i = 0; i < slopes.length; i++) {
    const x = bounds.minX - MAP_MARGIN + ((i % size) + 0.5) * metres;
    const z = bounds.minZ - MAP_MARGIN + (Math.floor(i / size) + 0.5) * metres;
    const [east, south] = terrain.gradientAt(x, z);
    // Lo que baja hacia el noroeste está iluminado.
    const lit = east + south;
    slopes[i] = lit;
    sum += lit * lit;
  }
  // Cada zona con su contraste: unas son casi llanas y otras tienen paredes.
  const usual = Math.sqrt(sum / slopes.length) || 1;
  const picture = context.createImageData(size, size);
  slopes.forEach((lit, i) => {
    const light = 0.75 + 0.5 * Math.tanh(lit / usual / 1.5);
    for (let c = 0; c < 3; c++) picture.data[i * 4 + c] = (60 + (tone[c] ?? 0) * 0.65) * light;
    picture.data[i * 4 + 3] = 255;
  });
  context.putImageData(picture, 0, 0);
  const [from, to] = [onMap(bounds, { x: bounds.minX, z: bounds.minZ }), onMap(bounds, { x: bounds.maxX, z: bounds.maxZ })];
  const area = [from.left * size, from.top * size, (to.left - from.left) * size, (to.top - from.top) * size] as const;
  // Fuera de los límites, más oscuro.
  context.fillStyle = 'rgb(8 12 20 / 0.6)';
  context.beginPath();
  context.rect(0, 0, size, size);
  context.rect(...area);
  context.fill('evenodd');
  context.strokeStyle = '#eef2f8';
  context.lineWidth = size / 130;
  context.setLineDash([size / 32, size / 45]);
  context.strokeRect(...area);
}
