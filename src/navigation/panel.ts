import { treeAction } from './keyboard';

/** Da vida al árbol de astros. El estado inicial lo pone el script de BodyTree.astro, antes de dibujar la página. */
export function connectBodyTree(panel: HTMLElement, toggle: HTMLElement): void {
  const root = document.documentElement;
  const tree = panel.querySelector<HTMLElement>('[role="tree"]');
  if (!tree) return;
  const items = [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')];
  const wide = window.matchMedia(panel.dataset.wide ?? '');
  const branchOf = (item: HTMLElement): HTMLElement | null =>
    item.parentElement?.querySelector<HTMLElement>(':scope > [role="group"]') ?? null;
  const isVisible = (item: HTMLElement): boolean => !item.parentElement?.closest('[role="group"][hidden]');
  const isFoldable = (item: HTMLElement): boolean => 'foldable' in item.dataset;

  // Solo se llega con el tabulador a un astro; a los demás, con las flechas.
  const makeReachable = (target: HTMLElement): void => {
    for (const item of items) item.tabIndex = item === target ? 0 : -1;
  };

  const setExpanded = (item: HTMLElement, expanded: boolean): void => {
    const branch = branchOf(item);
    if (!branch) return;
    const reachable = items.find(({ tabIndex }) => tabIndex === 0);
    if (!expanded && reachable && branch.contains(reachable)) {
      const hadFocus = reachable === document.activeElement;
      makeReachable(item);
      if (hadFocus) item.focus();
    }
    item.setAttribute('aria-expanded', String(expanded));
    branch.hidden = !expanded;
    const open = items.filter((other) => isFoldable(other) && other.ariaExpanded === 'true');
    store('open-branches', JSON.stringify(open.map(({ dataset }) => dataset.body)));
  };

  const isShown = (): boolean => (wide.matches ? !('navHidden' in root.dataset) : 'navOpen' in root.dataset);

  const show = (shown: boolean): void => {
    if (wide.matches) {
      root.toggleAttribute('data-nav-hidden', !shown);
      store('navigation-hidden', String(!shown));
    } else {
      root.toggleAttribute('data-nav-open', shown);
    }
    update();
  };

  const update = (): void => {
    toggle.setAttribute('aria-expanded', String(isShown()));
    // Con el árbol encima de la página, lo de debajo no se puede usar.
    const covered = !wide.matches && isShown();
    for (const element of document.querySelectorAll('header, main')) element.toggleAttribute('inert', covered);
  };

  const closeDrawer = (): void => {
    if (wide.matches || !isShown()) return;
    show(false);
    toggle.focus();
  };

  toggle.addEventListener('click', () => {
    show(!isShown());
    if (!wide.matches) items.find(({ tabIndex }) => tabIndex === 0)?.focus();
  });
  panel.querySelector('#navigation-close')?.addEventListener('click', closeDrawer);
  document.querySelector('#navigation-backdrop')?.addEventListener('click', closeDrawer);
  panel.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') closeDrawer();
  });
  wide.addEventListener('change', () => {
    root.removeAttribute('data-nav-open');
    update();
  });

  tree.addEventListener('focusin', ({ target }) => {
    if (target instanceof HTMLElement && items.includes(target)) makeReachable(target);
  });
  tree.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest('.arrow');
    if (arrow) {
      const item = arrow.parentElement?.querySelector<HTMLElement>(':scope > [role="treeitem"]');
      if (item) setExpanded(item, item.ariaExpanded !== 'true');
      return;
    }
    const link = event.target.closest('a');
    if (!link || wide.matches || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // El astro actual ya está a la vista: basta con cerrar el árbol.
    if (link.ariaCurrent === 'page') event.preventDefault();
    closeDrawer();
  });
  tree.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const visible = items.filter(isVisible);
    const index = visible.findIndex((item) => item === event.target);
    const action = treeAction(
      event.key,
      visible.map((item) => ({
        level: Number(item.ariaLevel),
        expanded: isFoldable(item) ? item.ariaExpanded === 'true' : null,
      })),
      index,
    );
    const item = visible[index];
    if (!item) return;
    // Las teclas del árbol no desplazan la página, aunque no haya adónde ir.
    if (/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(event.key)) event.preventDefault();
    if (action?.type === 'focus') visible[action.index]?.focus();
    else if (action) setExpanded(item, action.type === 'expand');
  });
}

// Sin permiso para guardar datos, el estado dura lo que la página.
function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // No pasa nada: solo no se recordará.
  }
}
