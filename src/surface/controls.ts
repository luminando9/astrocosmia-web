import { startSurface, type Quality, type SurfaceControls } from './scene';

const QUALITY_KEY = 'surface-quality';
/** Por la posición de la tecla, no por su letra: en un teclado francés son Z, Q, S y D. */
const KEYS: Record<string, [forward: number, right: number]> = {
  KeyW: [1, 0],
  ArrowUp: [1, 0],
  KeyS: [-1, 0],
  ArrowDown: [-1, 0],
  KeyA: [0, -1],
  ArrowLeft: [0, -1],
  KeyD: [0, 1],
  ArrowRight: [0, 1],
};

/** Conecta la escena con src/pages/[...locale]/mars/surface.astro. */
export async function connectSurface(page: HTMLElement): Promise<void> {
  const find = <T extends HTMLElement>(selector: string): T => {
    const element = page.querySelector<T>(selector);
    if (!element) throw new Error(`Falta ${selector} en la página`);
    return element;
  };
  const view = find('#view');
  const start = find<HTMLButtonElement>('#start');
  const obstacle = find('#obstacle');
  const frames = page.querySelector<HTMLElement>('#frames');
  const radios = [...page.querySelectorAll<HTMLInputElement>('[name="surface-quality"]')];

  const stored = readQuality();
  let chosen = stored !== null;
  const showQuality = (quality: Quality): void => {
    for (const radio of radios) radio.checked = radio.value === quality;
  };
  showQuality(stored ?? 'high');

  let surface: SurfaceControls;
  try {
    surface = await startSurface(view, stored ?? 'high', {
      onObstacle: (met) => {
        obstacle.textContent = met === null ? '' : (obstacle.dataset[met] ?? '');
      },
      onSlow: () => {
        // La elección manual manda sobre la automática.
        if (chosen) return;
        surface.setQuality('low');
        showQuality('low');
      },
      ...(frames && {
        onFrames: (perSecond: number) => {
          frames.textContent = `${Math.round(perSecond)} ${frames.dataset.unit}`;
        },
      }),
    });
  } catch (error) {
    console.error(error);
    find('#loading').hidden = true;
    find('#error').hidden = false;
    return;
  }
  find('#loading').hidden = true;
  start.hidden = false;
  page.dataset.state = 'paused';

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      chosen = true;
      surface.setQuality(radio.value as Quality);
      storeQuality(radio.value as Quality);
    });
  }

  const pressed = new Set<string>();
  let running = false;
  const updateMove = (): void => {
    let [forward, right] = [0, 0];
    for (const code of pressed) {
      forward += KEYS[code]?.[0] ?? 0;
      right += KEYS[code]?.[1] ?? 0;
    }
    // Dos teclas para lo mismo, como W y la flecha, no van más rápido.
    surface.setMove(Math.sign(forward), Math.sign(right), running);
  };
  const release = (): void => {
    pressed.clear();
    running = false;
    updateMove();
  };
  const isWalking = (): boolean => document.pointerLockElement === view;

  window.addEventListener('keydown', (event) => {
    running = event.shiftKey;
    if (isWalking() && event.code in KEYS && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      pressed.add(event.code);
    }
    updateMove();
  });
  window.addEventListener('keyup', (event) => {
    running = event.shiftKey;
    pressed.delete(event.code);
    updateMove();
  });
  window.addEventListener('blur', release);

  const capture = async (): Promise<void> => {
    try {
      // En Chrome, justo después de Escape se rechaza: basta con volver a pulsar.
      await view.requestPointerLock();
    } catch (error) {
      console.warn('El navegador no ha dejado capturar el cursor', error);
    }
  };
  start.addEventListener('click', () => void capture());
  document.addEventListener('pointerlockchange', () => {
    const walking = isWalking();
    page.dataset.state = walking ? 'walking' : 'paused';
    surface.setActive(walking);
    if (!walking) {
      release();
      start.focus();
    }
  });

  document.addEventListener('mousemove', ({ movementX, movementY }) => {
    if (isWalking()) surface.look(movementX, movementY);
  });
  // Sin capturar el cursor, como en una pantalla táctil, se mira arrastrando.
  let drag: { id: number; x: number; y: number } | null = null;
  view.addEventListener('pointerdown', ({ pointerId, clientX, clientY }) => {
    if (isWalking()) return;
    drag = { id: pointerId, x: clientX, y: clientY };
    view.setPointerCapture(pointerId);
  });
  view.addEventListener('pointermove', ({ pointerId, clientX, clientY }) => {
    if (drag?.id !== pointerId) return;
    // Al revés que con el ratón: se arrastra el paisaje.
    surface.look((drag.x - clientX) * 1.5, (drag.y - clientY) * 1.5);
    drag = { id: pointerId, x: clientX, y: clientY };
  });
  const endDrag = (): void => {
    drag = null;
  };
  view.addEventListener('pointerup', endDrag);
  view.addEventListener('pointercancel', endDrag);
}

// Sin permiso para guardar datos, la elección dura lo que la página.
function readQuality(): Quality | null {
  try {
    const value = localStorage.getItem(QUALITY_KEY);
    return value === 'low' || value === 'high' ? value : null;
  } catch {
    return null;
  }
}

function storeQuality(quality: Quality): void {
  try {
    localStorage.setItem(QUALITY_KEY, quality);
  } catch {
    // No pasa nada: solo no se recordará.
  }
}
