import { expect, test } from '@playwright/test';

test('intro shows the title and creator credit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragments of Glory');
  await expect(page.getByText('Lamia Kajal').first()).toBeVisible();
});

test('visitor can begin and move between scenes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the journey' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('The Lantern Harbor');
  await page.getByRole('button', { name: 'Next scene' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('The Hall of Columns');
});
