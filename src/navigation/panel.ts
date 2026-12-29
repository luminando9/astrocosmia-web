import { treeAction } from './keyboard';

/** Sitio que se deja a la derecha del icono de un planeta para que quepan sus satélites, en píxeles. */
const BRANCH_ROOM = 160;

/** Da vida al árbol de astros: una fila bajo el título o, en pantallas estrechas, un cajón con el árbol en vertical. */
export function connectBodyTree(nav: HTMLElement, toggle: HTMLElement): void {
  const root = document.documentElement;
  const tree = nav.querySelector<HTMLElement>('[role="tree"]');
  if (!tree) return;
  const items = [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')];
  const row = window.matchMedia(nav.dataset.row ?? '');
  const current = items.find((item) => item.ariaCurrent === 'page');
  /** Planeta con la rama abierta. Solo puede haber uno. */
  let opened: HTMLElement | null = null;

  const branchOf = (item: HTMLElement): HTMLElement | null =>
    item.parentElement?.querySelector<HTMLElement>(':scope > [role="group"]') ?? null;
  const planetOf = (item: HTMLElement): HTMLElement | null =>
    items.find((other) => isFoldable(other) && branchOf(other)?.contains(item)) ?? null;
  const isVisible = (item: HTMLElement): boolean => !item.parentElement?.closest('[role="group"][hidden]');
  const isFoldable = (item: HTMLElement): boolean => 'foldable' in item.dataset;

  // Solo se llega con el tabulador a un astro; a los demás, con las flechas.
  const makeReachable = (target: HTMLElement): void => {
    for (const item of items) item.tabIndex = item === target ? 0 : -1;
  };

  /** Coloca los satélites bajo su planeta. Van por encima de la página para que la fila no los recorte. */
  const place = (): void => {
    const branch = opened && branchOf(opened);
    const icon = opened?.querySelector('.icon')?.getBoundingClientRect();
    if (!row.matches || !branch || !icon) return;
    const bar = nav.getBoundingClientRect();
    const center = icon.left + icon.width / 2;
    if (center < bar.left || center > bar.right) return close();
    const left = Math.max(8, opened?.getBoundingClientRect().left ?? 0);
    branch.style.setProperty('--left', `${left}px`);
    branch.style.setProperty('--top', `${bar.bottom}px`);
    branch.style.setProperty('--trunk', `${Math.max(8, center - left)}px`);
  };

  const close = (): void => {
    const branch = opened && branchOf(opened);
    if (!opened || !branch) return;
    const planet = opened;
    opened = null;
    if (branch.contains(document.activeElement)) planet.focus();
    if (items.some((item) => item.tabIndex === 0 && branch.contains(item))) makeReachable(planet);
    planet.setAttribute('aria-expanded', 'false');
    branch.hidden = true;
  };

  const open = (planet: HTMLElement): void => {
    const branch = branchOf(planet);
    if (!branch || planet === opened) return;
    close();
    opened = planet;
    planet.setAttribute('aria-expanded', 'true');
    branch.hidden = false;
    if (!row.matches) return;
    const { left, right } = planet.getBoundingClientRect();
    const hiddenRight = Math.max(right, left + BRANCH_ROOM) - nav.getBoundingClientRect().right;
    if (hiddenRight > 0) nav.scrollLeft += hiddenRight;
    else if (left < 0) nav.scrollLeft += left;
    place();
  };

  const isDrawerOpen = (): boolean => 'navOpen' in root.dataset;
  const showDrawer = (shown: boolean): void => {
    root.toggleAttribute('data-nav-open', shown);
    toggle.setAttribute('aria-expanded', String(shown));
    // Con el árbol encima de la página, lo de debajo no se puede usar.
    for (const element of document.querySelectorAll('header, main')) element.toggleAttribute('inert', shown);
  };
  const closeDrawer = (): void => {
    if (!isDrawerOpen()) return;
    showDrawer(false);
    toggle.focus();
  };

  toggle.addEventListener('click', () => {
    showDrawer(true);
    if (!current) return;
    // El árbol se abre por la rama del astro actual.
    const planet = isFoldable(current) ? current : planetOf(current);
    if (planet) open(planet);
    makeReachable(current);
    current.focus();
  });
  nav.querySelector('#navigation-close')?.addEventListener('click', closeDrawer);
  document.querySelector('#navigation-backdrop')?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape') return;
    if (row.matches) close();
    else closeDrawer();
  });
  const closeFromOutside = ({ target }: Event): void => {
    if (row.matches && opened && !(target instanceof Node && opened.parentElement?.contains(target))) close();
  };
  document.addEventListener('pointerdown', closeFromOutside, { capture: true });
  document.addEventListener('focusin', closeFromOutside);
  nav.addEventListener('scroll', place);
  window.addEventListener('resize', place);

  const useLayout = (): void => {
    close();
    showDrawer(false);
    tree.setAttribute('aria-orientation', row.matches ? 'horizontal' : 'vertical');
    // Si la fila no cabe entera, se centra el astro actual.
    const shown = current && (isVisible(current) ? current : planetOf(current));
    if (!row.matches || !shown) return;
    const { left, width } = shown.getBoundingClientRect();
    nav.scrollLeft += left + width / 2 - nav.clientWidth / 2;
  };
  row.addEventListener('change', useLayout);
  useLayout();

  tree.addEventListener('focusin', ({ target }) => {
    if (target instanceof HTMLElement && items.includes(target)) makeReachable(target);
  });
  tree.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const planet = event.target
      .closest('.arrow')
      ?.parentElement?.querySelector<HTMLElement>(':scope > [role="treeitem"]');
    if (planet) {
      if (planet === opened) close();
      else open(planet);
      planet.focus({ preventScroll: true, focusVisible: false });
      return;
    }
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // El astro actual ya está a la vista: basta con cerrar el árbol.
    if (link === current) event.preventDefault();
    close();
    closeDrawer();
  });
  tree.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const visible = items.filter(isVisible);
    const index = visible.findIndex((item) => item === event.target);
    const item = visible[index];
    if (!item) return;
    const action = treeAction(
      event.key,
      visible.map((other) => ({
        level: Number(other.ariaLevel),
        expanded: isFoldable(other) ? other === opened : null,
      })),
      index,
      row.matches,
    );
    // Las teclas del árbol no desplazan la página, aunque no haya adónde ir.
    if (/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(event.key)) event.preventDefault();
    if (action?.type === 'focus') visible[action.index]?.focus();
    else if (action?.type === 'expand') open(item);
    else if (action) close();
  });
}
