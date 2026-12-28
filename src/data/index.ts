import { parseBody } from '../schema/body';
import earthData from './earth.json';
import marsData from './mars.json';

// Se valida al compilar: un dato incorrecto detiene la compilación.
export const bodies = {
  earth: parseBody(earthData, 'earth'),
  mars: parseBody(marsData, 'mars'),
};

export type BodyId = keyof typeof bodies;

/** Astros en el orden en que se muestran, por distancia al Sol. */
export const BODY_IDS: readonly BodyId[] = ['earth', 'mars'];
