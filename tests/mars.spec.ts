import { expect, test } from '@playwright/test';

test('Mars 3D panel and satellites switch', async ({ page }) => {
  test.setTimeout(60_000);
  const pageErrors: Error[] = [];
  page.on('pageerror', error => pageErrors.push(error));

  await page.goto('/mars/');

  await expect(page.locator('#scene canvas')).toBeVisible();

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

  expect(pageErrors).toEqual([]);
});
