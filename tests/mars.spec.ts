import { expect, test } from '@playwright/test';

test('Mars 3D panel and satellites switch', async ({ page }) => {
  test.setTimeout(60_000);
  const pageErrors: Error[] = [];
  page.on('pageerror', error => pageErrors.push(error));

  await page.goto('/mars/');

  await expect(page.locator('#scene canvas')).toBeVisible();
  await expect(page.getByRole('status')).toBeHidden();

  const panelName = page.locator('#body-name');
  await expect(panelName).toBeVisible();
  await expect(panelName).toHaveText('Marte');
  await expect(panelName).not.toBeEmpty();

  const satellitesSwitch = page.getByRole('switch', { name: 'Mostrar satélites' });
  await expect(satellitesSwitch).toBeVisible();
  await expect(satellitesSwitch).toHaveAttribute('aria-checked', 'false');

  await satellitesSwitch.click();
  await expect(satellitesSwitch).toHaveAttribute('aria-checked', 'true');

  await satellitesSwitch.click();
  await expect(satellitesSwitch).toHaveAttribute('aria-checked', 'false');

  const interiorToggle = page.locator('#interior-toggle');
  await page.keyboard.press('Shift+Tab');
  await expect(interiorToggle).toBeFocused();
  await expect(interiorToggle).toHaveCSS('outline-style', 'solid');
  await interiorToggle.evaluate((button: HTMLButtonElement) => {
    button.disabled = true;
  });
  await expect(interiorToggle).toHaveCSS('cursor', 'not-allowed');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#navigation-toggle').click();

  const [navigation, scene, panel] = await Promise.all([
    page.locator('#navigation').boundingBox(),
    page.locator('#scene').boundingBox(),
    page.locator('main > aside').boundingBox(),
  ]);
  expect(navigation).not.toBeNull();
  expect(scene).not.toBeNull();
  expect(panel).not.toBeNull();
  if (!navigation || !scene || !panel) throw new Error('Expected the mobile layout to be visible');

  expect(navigation.y + navigation.height).toBeLessThanOrEqual(scene.y);
  expect(scene.y).toBeLessThan(844);
  expect(panel.y).toBeGreaterThanOrEqual(scene.y + scene.height);

  expect(pageErrors).toEqual([]);
});
