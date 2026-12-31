/**
 * Cómo se camina: `lock`, con el cursor capturado; `touch`, con la palanca, el teclado si lo hay y arrastrando para
 * mirar. Solo con ratón se intenta capturar el cursor, y donde el navegador no puede, se camina igualmente.
 *
 * `pointer` es el `pointerType` del último toque del botón. No basta con el del clic: hasta Safari 18.2 el clic no lo
 * trae, y en iOS no existe `requestPointerLock`.
 */
export type WalkMode = 'touch' | 'lock';

export function walkMode(pointer: string | undefined, coarse: boolean, canLock: boolean): WalkMode {
  if (!canLock || pointer === 'touch') return 'touch';
  if (pointer === 'mouse') return 'lock';
  return coarse ? 'touch' : 'lock';
}

/** Si el navegador no contesta a la petición de capturar el cursor en este tiempo, no se espera más. */
const LOCK_WAIT = 1000;

/** Captura el cursor. Devuelve false si no se puede, sin fallar: los navegadores avisan de tres formas distintas. */
export function lockPointer(view: HTMLElement): Promise<boolean> {
  const { ownerDocument: page } = view;
  return new Promise((resolve) => {
    const finish = (): void => {
      clearTimeout(timer);
      page.removeEventListener('pointerlockchange', finish);
      page.removeEventListener('pointerlockerror', finish);
      resolve(page.pointerLockElement === view);
    };
    const timer = setTimeout(finish, LOCK_WAIT);
    page.addEventListener('pointerlockchange', finish);
    page.addEventListener('pointerlockerror', finish);
    try {
      // Los navegadores antiguos no devuelven una promesa.
      void Promise.resolve(view.requestPointerLock()).catch(finish);
    } catch {
      finish();
    }
  });
}

/** Lo que tarde menos: el resultado, o `fallback` si falla o pasa el tiempo. */
export async function within<T>(work: Promise<T>, milliseconds: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), milliseconds);
  });
  try {
    return await Promise.race([work, late]);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
