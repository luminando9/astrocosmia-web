/** Un astro visible del árbol. */
export interface TreeItem {
  level: number;
  /** null = sin flecha: no se puede plegar. */
  expanded: boolean | null;
}

export type TreeAction = { type: 'focus'; index: number } | { type: 'expand' | 'collapse' };

/** El Sol y los planetas forman la fila; los satélites cuelgan de ella. */
const ROW_LEVEL = 2;

/**
 * Lo que hace una tecla en el árbol; null si nada. `items` son los astros visibles, en orden.
 * En horizontal, el Sol y los planetas van en una fila y los satélites, en una columna bajo su planeta.
 */
export function treeAction(
  key: string,
  items: readonly TreeItem[],
  index: number,
  horizontal: boolean,
): TreeAction | null {
  const item = items[index];
  if (!item) return null;
  const focus = (target: number): TreeAction | null =>
    target !== index && target in items ? { type: 'focus', index: target } : null;
  const parent = items.findLastIndex(({ level }, i) => i < index && level < item.level);
  const open = (): TreeAction | null => {
    if (item.expanded === false) return { type: 'expand' };
    const next = items[index + 1];
    return next && next.level > item.level ? focus(index + 1) : null;
  };

  if (horizontal) {
    const inRow = ({ level }: TreeItem): boolean => level <= ROW_LEVEL;
    const next = items.findIndex((other, i) => i > index && inRow(other));
    if (key === 'ArrowRight') return focus(next);
    if (inRow(item)) {
      if (key === 'ArrowLeft') return focus(items.findLastIndex((other, i) => i < index && inRow(other)));
      if (key === 'ArrowDown') return item.expanded === null ? null : open();
      if (key === 'ArrowUp') return item.expanded ? { type: 'collapse' } : null;
      if (key === 'Home') return focus(0);
      if (key === 'End') return focus(items.findLastIndex(inRow));
      return null;
    }
    if (key === 'ArrowLeft') return focus(items.findLastIndex((other, i) => i < parent && inRow(other)));
    if (key === 'ArrowDown') return index + 1 === next ? null : focus(index + 1);
    if (key === 'ArrowUp') return focus(index - 1);
    if (key === 'Home') return focus(parent + 1);
    if (key === 'End') return focus((next === -1 ? items.length : next) - 1);
    return null;
  }

  switch (key) {
    case 'ArrowDown':
      return focus(index + 1);
    case 'ArrowUp':
      return focus(index - 1);
    case 'Home':
      return focus(0);
    case 'End':
      return focus(items.length - 1);
    case 'ArrowRight':
      return open();
    case 'ArrowLeft':
      return item.expanded ? { type: 'collapse' } : focus(parent);
    default:
      return null;
  }
}
