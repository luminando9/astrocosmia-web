// Suelo de un cuerpo pequeño e irregular a partir del modelo de su forma. Fobos y Deimos se curvan tanto que el suelo
// se mide desde un plano apoyado en el sitio, no desde una esfera. Lo usa prepare-small-worlds-surface.mjs.
import { readFile } from 'node:fs/promises';
import { createGrid } from './place-files.mjs';
import { direction, dot } from './spacecraft-photo.mjs';

const RADIAN = Math.PI / 180;

/** Distancia al centro en metros, cada `degrees` grados, de los puntos de un archivo OBJ en kilómetros. */
export async function readShape(file, degrees) {
  const [width, height] = [360 / degrees, 180 / degrees];
  const [sum, count] = [new Float64Array(width * height), new Float64Array(width * height)];
  for (const [, ...text] of (await readFile(file, 'latin1')).matchAll(/^\s*v\s+(\S+)\s+(\S+)\s+(\S+)/gm)) {
    const [x, y, z] = text.map(Number);
    const distance = Math.hypot(x, y, z);
    // Cada punto cuenta para los cuatro nudos que lo rodean, según lo cerca que esté.
    const column = ((Math.atan2(y, x) / RADIAN + 360) % 360) / degrees;
    const row = (90 - Math.asin(z / distance) / RADIAN) / degrees;
    for (const i of [0, 1]) {
      for (const j of [0, 1]) {
        const [c, r] = [Math.floor(column) + i, Math.floor(row) + j];
        const share = (1 - Math.abs(column - c)) * (1 - Math.abs(row - r));
        if (r >= height || share < 1e-6) continue;
        const at = r * width + (c % width);
        sum[at] += share * distance * 1000;
        count[at] += share;
      }
    }
  }
  const values = sum.map((value, i) => value / count[i]);
  // Donde no cae ningún punto, el promedio de los vecinos.
  for (let missing = true; missing;) {
    missing = false;
    const before = Float64Array.from(values);
    before.forEach((value, i) => {
      if (!Number.isNaN(value)) return;
      const row = Math.floor(i / width) * width;
      const near = [row + ((i + 1) % width), row + ((i - row + width - 1) % width), i - width, i + width].map((k) => before[k]).filter((part) => part > 0);
      if (near.length > 0) values[i] = near.reduce((a, b) => a + b) / near.length;
      else missing = true;
    });
  }
  // Tres columnas repetidas a cada lado, para interpolar sin borde.
  const wide = createGrid(Float64Array.from({ length: (width + 6) * height }, (_, i) => values[Math.floor(i / (width + 6)) * width + (((i % (width + 6)) - 3 + width) % width)]), width + 6);
  return (latitude, longitude) => wide.cubic((((longitude % 360) + 360) % 360) / degrees + 3, (90 - latitude) / degrees);
}

const geographic = (point) => {
  const distance = Math.hypot(...point);
  return { distance, latitude: Math.asin(point[2] / distance) / RADIAN, longitude: (Math.atan2(point[1], point[0]) / RADIAN + 360) % 360 };
};

/**
 * Plano apoyado en `site`, perpendicular a la dirección media del suelo a `around` metros. Devuelve su vertical, como
 * latitud y longitud, el punto del astro que corresponde a cada (x, altura, z) y la altura del suelo.
 */
export function standOn(radiusAt, site, around) {
  const point = (latitude, longitude) => direction(latitude, longitude).map((part) => part * radiusAt(latitude, longitude));
  const step = around / radiusAt(site.latitude, site.longitude) / RADIAN;
  const wide = step / Math.cos(site.latitude * RADIAN);
  const [east, west, north, south] = [[0, wide], [0, -wide], [step, 0], [-step, 0]].map(([a, b]) => point(site.latitude + a, site.longitude + b));
  const [a, b] = [east.map((part, i) => part - west[i]), north.map((part, i) => part - south[i])];
  const normal = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const up = geographic(normal);
  const origin = point(site.latitude, site.longitude);
  const [axisX, axisY, axisZ] = [direction(0, up.longitude + 90), direction(up.latitude, up.longitude), direction(up.latitude - 90, up.longitude)];
  const toBody = (x, y, z) => geographic(origin.map((part, i) => part + x * axisX[i] + y * axisY[i] + z * axisZ[i]));
  const farthest = 1.2 * Math.max(...[east, west, north, south, origin].map((part) => Math.hypot(...part)));
  /** El suelo más alto en esa vertical, bajando desde fuera; NaN si no lo hay por encima del centro del astro. */
  const heightAt = (x, z, near = null) => {
    const outside = (y) => {
      const { distance, latitude, longitude } = toBody(x, y, z);
      return distance - radiusAt(latitude, longitude);
    };
    const bottom = -dot(origin, axisY);
    let [high, step2] = near === null ? [farthest + bottom, 100] : [near + 150, 30];
    while (high > bottom && outside(high) > 0) high -= step2;
    if (high <= bottom) return NaN;
    let [low, top] = [high, high + step2];
    for (let turn = 0; turn < 14; turn++) {
      const middle = (low + top) / 2;
      if (outside(middle) > 0) top = middle;
      else low = middle;
    }
    return (low + top) / 2;
  };
  return { up: { latitude: up.latitude, longitude: up.longitude }, toBody, heightAt };
}

/** Una función cara, calculada antes en una cuadrícula de lado `2 * half` con un punto cada `spacing` metros. */
export function sampled(at, half, spacing) {
  const points = 2 * Math.ceil(half / spacing) + 5;
  const place = (i) => (i - (points - 1) / 2) * spacing;
  const grid = createGrid(Float64Array.from({ length: points * points }, (_, i) => at(place(i % points), place(Math.floor(i / points)))), points);
  return (x, z) => grid.cubic(x / spacing + (points - 1) / 2, z / spacing + (points - 1) / 2);
}
