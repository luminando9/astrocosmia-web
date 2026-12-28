import { parseBody } from '../schema/body';
import earthData from './earth.json';
import marsData from './mars.json';
import moonData from './moon.json';

// Se valida al compilar: un dato incorrecto detiene la compilación.
export const bodies = {
  earth: parseBody(earthData, 'earth'),
  moon: parseBody(moonData, 'moon'),
  mars: parseBody(marsData, 'mars'),
};

export type BodyId = keyof typeof bodies;

/** Astros en el orden en que se muestran: por distancia al Sol, y las lunas tras su planeta. */
export const BODY_IDS: readonly BodyId[] = ['earth', 'moon', 'mars'];
