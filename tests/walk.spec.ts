import { expect, test, type Page } from '@playwright/test';

/** El sitio original de la Tierra: no depende de ningún servidor de mapas. */
const SURFACE = '/earth/surface/';

// Cada prueba dibuja una escena entera.
test.describe.configure({ mode: 'serial' });

async function start(page: Page, press: (selector: string) => Promise<void>): Promise<void> {
  // Sin tarjeta gráfica, la calidad alta tarda demasiado.
  await page.addInitScript(() => localStorage.setItem('surface-quality', 'low'));
  await page.goto(SURFACE);
  await expect(page.locator('#arrival')).toBeHidden({ timeout: 20_000 });
  await expect(page.locator('#start')).toBeVisible({ timeout: 40_000 });
  await press('#start');
  await expect(page.locator('#surface')).toHaveAttribute('data-state', 'walking');
  await expect(page.locator('#menu')).toBeHidden();
}

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test.describe(`iPhone antiguo, ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test('«Caminar» responde sin pointer lock ni pointerType en el clic', async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript(() => {
        Reflect.deleteProperty(Element.prototype, 'requestPointerLock');
        const { get } = Object.getOwnPropertyDescriptor(PointerEvent.prototype, 'pointerType')!;
        Object.defineProperty(PointerEvent.prototype, 'pointerType', {
          get(this: PointerEvent) {
            return this.type === 'click' ? undefined : get!.call(this);
          },
        });
      });
      await start(page, (selector) => page.tap(selector));
      for (const control of ['#stick', '#jump', '#pause']) await expect(page.locator(control)).toBeVisible();
      await page.tap('#pause');
      await expect(page.locator('#menu')).toBeVisible();
    });
  });
}

test.describe('escritorio', () => {
  test.use({ viewport: { width: 800, height: 600 } });

  test('en el escritorio se camina aunque el navegador rechace capturar el cursor', async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => Promise.reject(new Error('denied'));
    });
    await start(page, (selector) => page.click(selector));
    await page.keyboard.press('Escape');
    await expect(page.locator('#surface')).toHaveAttribute('data-state', 'paused');
  });
});
