/** Un astro visible del árbol. */
export interface TreeItem {
  level: number;
  /** null = sin flecha: no se puede plegar. */
  expanded: boolean | null;
}

export type TreeAction = { type: 'focus'; index: number } | { type: 'expand' | 'collapse' };

/** Lo que hace una tecla en el árbol; null si nada. `items` son los astros visibles, de arriba abajo. */
export function treeAction(key: string, items: readonly TreeItem[], index: number): TreeAction | null {
  const item = items[index];
  if (!item) return null;
  const focus = (target: number): TreeAction | null =>
    target !== index && target in items ? { type: 'focus', index: target } : null;

  switch (key) {
    case 'ArrowDown':
      return focus(index + 1);
    case 'ArrowUp':
      return focus(index - 1);
    case 'Home':
      return focus(0);
    case 'End':
      return focus(items.length - 1);
    case 'ArrowRight': {
      if (item.expanded === false) return { type: 'expand' };
      const next = items[index + 1];
      return next && next.level > item.level ? focus(index + 1) : null;
    }
    case 'ArrowLeft':
      if (item.expanded) return { type: 'collapse' };
      return focus(items.findLastIndex(({ level }, i) => i < index && level < item.level));
    default:
      return null;
  }
}
