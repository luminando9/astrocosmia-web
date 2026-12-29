import { BODY_GROUPS, type BodyId } from '../data';

export type BodyKind = 'star' | 'planet' | 'dwarfPlanet' | 'moon';

export interface TreeNode {
  id: BodyId;
  kind: BodyKind;
  children: readonly TreeNode[];
}

const DWARF_PLANETS: readonly BodyId[] = ['pluto'];

const [sun, ...planets] = BODY_GROUPS;
if (!sun) throw new Error('Falta el Sol en BODY_GROUPS');

/** El Sol, con sus planetas, y cada planeta con sus satélites. */
export const BODY_TREE: TreeNode = {
  id: sun.id,
  kind: 'star',
  children: planets.map(({ id, moons }) => ({
    id,
    kind: DWARF_PLANETS.includes(id) ? 'dwarfPlanet' : 'planet',
    children: moons.map((moon) => ({ id: moon, kind: 'moon', children: [] })),
  })),
};
