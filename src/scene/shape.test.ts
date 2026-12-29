import { CircleGeometry, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import grid from '../assets/deimos/shape.json';
import phobosGrid from '../assets/phobos/shape.json';
import { bodies } from '../data';
import { createSphere, CUT_ANGLE } from './planet';
import { applyShape, createShape } from './shape';

const towards = (latitude: number, longitude: number): Vector3 => {
  const [lat, lon] = [(latitude * Math.PI) / 180, (longitude * Math.PI) / 180];
  return new Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
};

describe('forma de Deimos', () => {
  const shape = createShape(grid);

  it('pasa por los puntos del modelo', () => {
    for (const [row, column] of [[1, 0], [18, 0], [18, 36], [9, 54], [30, 71]] as const) {
      const direction = towards(90 - row * 5, column * 5);
      expect(shape.radiusAt(direction)).toBeCloseTo(grid.radii[row * grid.columns + column] ?? NaN, 5);
    }
  });

  it('apunta a Marte con su eje más largo, y sus radios son los del modelo', () => {
    // Extremos del archivo original en km: 7,54 hacia Marte y 8,35 al otro lado.
    const mean = 6.24;
    expect(shape.radiusAt(towards(0, 180)) * mean).toBeGreaterThan(shape.radiusAt(towards(0, 90)) * mean + 1);
    expect(shape.radiusAt(towards(0, 0)) * mean).toBeGreaterThan(shape.radiusAt(towards(0, 90)) * mean + 1);
    expect(shape.maxRadius * mean).toBeCloseTo(8.7, 1);
  });

  it('tiene el volumen de una esfera de radio 1, cercana al radio medio de la ficha', () => {
    let [cubes, weights] = [0, 0];
    for (let lat = -89; lat < 90; lat += 2) {
      for (let lon = 0; lon < 360; lon += 2) {
        const weight = Math.cos((lat * Math.PI) / 180);
        cubes += shape.radiusAt(towards(lat, lon)) ** 3 * weight;
        weights += weight;
      }
    }
    expect(Math.cbrt(cubes / weights)).toBeCloseTo(1, 2);
    const { value, uncertainty } = bodies.deimos.properties.meanRadius;
    expect(Math.abs(6.24 - (value ?? NaN))).toBeLessThan(uncertainty ?? 0);
  });

  it('el borde de las paredes coincide con el de la superficie', () => {
    const surface = createSphere(1, CUT_ANGLE, 2);
    const wall = new CircleGeometry(1, 128, Math.PI / 2, Math.PI);
    applyShape(surface, shape, true);
    applyShape(wall, shape, false);
    const points = (geometry: typeof surface | typeof wall): Vector3[] => {
      const position = geometry.getAttribute('position');
      return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i));
    };
    const edge = points(surface).filter(({ x, z }) => Math.abs(z) < 1e-6 && x <= 1e-6);
    for (const point of points(wall).slice(1)) {
      expect(Math.min(...edge.map((other) => other.distanceTo(point)))).toBeLessThan(1e-4);
    }
    const normal = surface.getAttribute('normal');
    points(surface).forEach((point, i) => {
      expect(new Vector3().fromBufferAttribute(normal, i).dot(point)).toBeGreaterThan(0);
    });
  });
});

describe('forma de Fobos', () => {
  const shape = createShape(phobosGrid);
  const MEAN = 11.12; // radio de la esfera del mismo volumen, en km

  it('tiene el tamaño de la ficha y apunta a Marte con su eje más largo', () => {
    // El modelo se promedia en celdas de 3°, así que se admite el doble del margen de la ficha.
    const { value, uncertainty } = bodies.phobos.properties.meanRadius;
    expect(Math.abs(MEAN - (value ?? NaN))).toBeLessThanOrEqual(2 * (uncertainty ?? 0));
    const across = (latitude: number, longitude: number): number =>
      (shape.radiusAt(towards(latitude, longitude)) + shape.radiusAt(towards(-latitude, longitude + 180))) * MEAN;
    expect(across(0, 0)).toBeGreaterThan(across(0, 90));
    expect(across(0, 90)).toBeGreaterThan(across(90, 0));
  });

  it('se hunde en el cráter Stickney, donde está en el mapa', () => {
    const floor = shape.radiusAt(towards(0, -49));
    expect(floor).toBeLessThan(shape.radiusAt(towards(0, -20)) - 0.05);
    expect(floor).toBeLessThan(shape.radiusAt(towards(0, -80)) - 0.02);
  });
});
