import { moonPosition, type Point } from '../scene/orbits';

// JPL, tabla 1 (1800–2050), eclíptica J2000. a, e, I, L, ϖ, Ω y variaciones por siglo.
// https://ssd.jpl.nasa.gov/planets/approx_pos.html
const elements = {
  mercury: [[0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    [3.7e-7, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
  venus: [[0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418]],
  earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]],
  mars: [[1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
  jupiter: [[5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
  saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
  uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503],
    [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
  neptune: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]],
} as const;

export type Planet = keyof typeof elements;
export const planets = Object.keys(elements) as Planet[];
export const epoch = Date.UTC(2000, 0, 1, 12);
export const day = 86400000;

export function position(id: Planet, days: number): Point {
  const [base, rate] = elements[id];
  const value = (i: number) => base[i]! + rate[i]! * days / 36525;
  // La geometría de Kepler es la misma que en las lunas. Distancias en UA.
  return moonPosition({
    plane: 'planetOrbit', semiMajorAxis: value(0), eccentricity: value(1), inclination: value(2),
    longitude: value(3), periapsis: value(4), node: value(5),
    longitudeRate: 0, periapsisRate: 0, nodeRate: 0,
  }, 0);
}

// Velocidad solar aproximada de Astropy v4.0 en km/s, despreciando la pequeña
// inclinación por la altura del Sol. De ejes galácticos a ICRS y a eclípticos.
const [u, v, w] = [12.9, 245.6, 7.78] as const;
const x = -0.05487556*u + 0.49410943*v - 0.86766615*w;
const y = -0.87343709*u - 0.44482963*v - 0.19807637*w;
const z = -0.48383502*u + 0.74698224*v + 0.45598378*w;
const obliquity = 23.43928 * Math.PI / 180;
const c = Math.cos(obliquity), s = Math.sin(obliquity);
const auPerDay = 86400 / 149597870.7;
export const velocity: Point = [x*auPerDay, (y*c+z*s)*auPerDay, (z*c-y*s)*auPerDay];

// La cámara sigue al Sol actual. Cada punto pasado conserva el desplazamiento
// solar que le corresponde, salvo al elegir el marco heliocéntrico.
export function track(id: Planet | 'sun', now: number, age: number, galaxy: boolean, visual: boolean): Point {
  const p: Point = id === 'sun' ? [0, 0, 0] : position(id, now - age);
  const k = visual && id !== 'sun' ? elements[id][0][0] ** -0.55 : 1;
  const dt = galaxy ? age / (visual ? 40 : 1) : 0;
  return [p[0]*k - dt*velocity[0], p[1]*k - dt*velocity[1], p[2]*k - dt*velocity[2]];
}
