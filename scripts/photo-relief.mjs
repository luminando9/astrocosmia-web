// Calcula un relieve a partir del brillo y las sombras de una sola foto. Es una estimación, no una medida.
//
// Lo que mira al Sol se ve más claro, y lo que le da la espalda, más oscuro. Suponiendo que todo el suelo es del
// mismo material y refleja la luz por igual en todas direcciones, el brillo da la cuesta en la dirección del Sol.
// En una sombra, el suelo queda por debajo del último rayo. Las cuestas de lado a lado no se ven, así que se
// buscan las alturas más suaves que cumplen las otras. Si hay un relieve medido, aunque sea basto, manda en lo grande.
import { createGrid } from './place-files.mjs';

const RADIAN = Math.PI / 180;

/**
 * Relieve cuadrado con centro en (0, 0), de `points` x `points` cada `spacing` metros.
 * `toneAt(x, z)`: brillo, proporcional a la luz; NaN sin foto. `sun`: azimut y altura en grados.
 * `measuredAt(x, z)`: relieve basto, o 0. `reach`: metros a partir de los cuales manda el basto.
 * `steepest`: cuesta máxima, en grados.
 */
export function reliefFromPhoto({ toneAt, sun, points, spacing, measuredAt = () => 0, reach, steepest = 38, even = 1500 }) {
  const count = points * points;
  const place = (i) => [((i % points) - (points - 1) / 2) * spacing, (Math.floor(i / points) - (points - 1) / 2) * spacing];
  const tones = Float64Array.from({ length: count }, (_, i) => toneAt(...place(i)));
  // Brillo del suelo llano: el promedio de los alrededores, sin sombras ni manchas muy claras.
  const cell = Math.max(1, Math.round(even / spacing));
  const side = Math.ceil(points / cell);
  const buckets = Array.from({ length: side * side }, () => []);
  tones.forEach((tone, i) => tone > 0 && buckets[Math.floor(Math.floor(i / points) / cell) * side + Math.floor((i % points) / cell)].push(tone));
  const middle = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const all = middle(Array.from(tones).filter((tone) => tone > 0));
  const flat = createGrid(Float64Array.from(buckets, (values) => (values.length > cell * cell * 0.3 ? middle(values) : all)), side);
  const flatAt = (i) => {
    const limit = (value) => Math.min(side - 1.001, Math.max(0, value));
    return side < 2 ? flat.at(0, 0) : flat.linear(limit((i % points) / cell - 0.5), limit(Math.floor(i / points) / cell - 0.5));
  };
  const incidence = 90 - sun.height;
  const slope = new Float64Array(count);
  const trust = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    if (!(tones[i] > 0)) continue;
    const share = tones[i] / flatAt(i);
    const lit = incidence - Math.acos(Math.min(1, share * Math.cos(incidence * RADIAN))) / RADIAN;
    const shaded = share < 0.22;
    // Positiva cuesta arriba al alejarse del Sol.
    slope[i] = Math.tan((shaded ? -Math.min(sun.height, steepest) : Math.min(steepest, Math.max(-steepest, lit))) * RADIAN);
    trust[i] = 1;
  }
  // Mínimos cuadrados por gradiente conjugado: cuesta a lo largo de la luz, suavidad de lado y parecido al basto.
  const [awayX, awayZ] = [-Math.sin(sun.azimuth * RADIAN), Math.cos(sun.azimuth * RADIAN)];
  const measured = Float64Array.from({ length: count }, (_, i) => measuredAt(...place(i)));
  const [sideways, keep] = [0.05, (spacing / reach) ** 2];
  const apply = (z, result) => {
    result.fill(0);
    for (let row = 0; row < points - 1; row++) {
      for (let column = 0; column < points - 1; column++) {
        const i = row * points + column;
        const [dx, dz] = [z[i + 1] - z[i], z[i + points] - z[i]];
        const along = (trust[i] + 0.002) * (awayX * dx + awayZ * dz);
        const across = sideways * (awayX * dz - awayZ * dx);
        const [toX, toZ] = [awayX * along - awayZ * across, awayZ * along + awayX * across];
        result[i + 1] += toX;
        result[i + points] += toZ;
        result[i] -= toX + toZ;
      }
    }
    for (let i = 0; i < count; i++) result[i] += keep * z[i];
  };
  const target = new Float64Array(count);
  for (let row = 0; row < points - 1; row++) {
    for (let column = 0; column < points - 1; column++) {
      const i = row * points + column;
      const along = trust[i] * slope[i] * spacing;
      target[i + 1] += awayX * along;
      target[i + points] += awayZ * along;
      target[i] -= (awayX + awayZ) * along;
    }
  }
  for (let i = 0; i < count; i++) target[i] += keep * measured[i];
  const heights = Float64Array.from(measured);
  const moved = new Float64Array(count);
  apply(heights, moved);
  const rest = target.map((value, i) => value - moved[i]);
  const step = Float64Array.from(rest);
  let size = rest.reduce((sum, value) => sum + value * value, 0);
  const enough = size * 1e-8;
  for (let turn = 0; turn < 1500 && size > enough; turn++) {
    apply(step, moved);
    const far = size / step.reduce((sum, value, i) => sum + value * moved[i], 0);
    let next = 0;
    for (let i = 0; i < count; i++) {
      heights[i] += far * step[i];
      rest[i] -= far * moved[i];
      next += rest[i] * rest[i];
    }
    for (let i = 0; i < count; i++) step[i] = rest[i] + (next / size) * step[i];
    size = next;
  }
  const grid = createGrid(heights, points);
  const at = (value) => value / spacing + (points - 1) / 2;
  return (x, z) => grid.cubic(at(x), at(z));
}
