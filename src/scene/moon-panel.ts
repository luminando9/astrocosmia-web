import type { MoonId } from '../data';
import type { SceneControls } from './index';
import type { ScaleMode } from './scales';

/** Conecta con la escena los controles de src/components/MoonControls.astro. */
export function connectMoonPanel(panel: HTMLElement, scene: SceneControls): void {
  for (const row of panel.querySelectorAll<HTMLElement>('[data-moon]')) {
    const id = row.dataset.moon as MoonId;
    const checkbox = row.querySelector('input');
    checkbox?.addEventListener('change', () => {
      scene.setMoonVisible(id, checkbox.checked);
    });
    // Con el ratón o con el teclado, la lista también señala el satélite.
    for (const event of ['pointerenter', 'focusin']) row.addEventListener(event, () => scene.highlightMoon(id));
    row.addEventListener('focusout', () => scene.highlightMoon(null));
    row.addEventListener('pointerleave', () => scene.highlightMoon(null));
  }

  for (const radio of panel.querySelectorAll<HTMLInputElement>('[name="moon-scale"]')) {
    radio.addEventListener('change', () => {
      scene.setScale(radio.value as ScaleMode);
      for (const note of panel.querySelectorAll<HTMLElement>('[data-scale-note]')) {
        note.hidden = note.dataset.scaleNote !== radio.value;
      }
    });
  }

  const pause = panel.querySelector<HTMLButtonElement>('#moons-pause');
  const showPaused = (paused: boolean): void => {
    if (pause) pause.textContent = (paused ? pause.dataset.resume : pause.dataset.pause) ?? '';
  };
  pause?.addEventListener('click', () => {
    scene.setPaused(!scene.isPaused());
    showPaused(scene.isPaused());
  });
  showPaused(scene.isPaused());
}
