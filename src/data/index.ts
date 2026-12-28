import { parseBody } from '../schema/body';
import earthData from './earth.json';
import jupiterData from './jupiter.json';
import marsData from './mars.json';
import mercuryData from './mercury.json';
import moonData from './moon.json';
import neptuneData from './neptune.json';
import plutoData from './pluto.json';
import saturnData from './saturn.json';
import sunData from './sun.json';
import uranusData from './uranus.json';
import venusData from './venus.json';

// Se valida al compilar: un dato incorrecto detiene la compilación.
export const bodies = {
  sun: parseBody(sunData, 'sun'),
  mercury: parseBody(mercuryData, 'mercury'),
  venus: parseBody(venusData, 'venus'),
  earth: parseBody(earthData, 'earth'),
  moon: parseBody(moonData, 'moon'),
  mars: parseBody(marsData, 'mars'),
  jupiter: parseBody(jupiterData, 'jupiter'),
  saturn: parseBody(saturnData, 'saturn'),
  uranus: parseBody(uranusData, 'uranus'),
  neptune: parseBody(neptuneData, 'neptune'),
  pluto: parseBody(plutoData, 'pluto'),
};

export type BodyId = keyof typeof bodies;

/** Astros en el orden en que se muestran: el Sol, los planetas por distancia al Sol, y las lunas tras su planeta. */
export const BODY_IDS: readonly BodyId[] = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'moon',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
];
