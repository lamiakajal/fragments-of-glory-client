import { expect, test } from '@playwright/test';

test('home page shows the project title and creator credit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragments of Glory');
  await expect(page.getByText('Lamia Kajal').first()).toBeVisible();
});
