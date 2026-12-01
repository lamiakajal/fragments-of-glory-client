import { expect, test } from '@playwright/test';

const TITLES = [
  'The River City',
  'The Court of Hammurabi',
  'Scribes Beneath the Stars',
  'The City Reborn',
  'The Ishtar Gate',
  'The Royal Gardens',
  'The City Under Pressure',
];

test('intro shows the title and creator credit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragments of Glory');
  await expect(page.getByText('Lamia Kajal').first()).toBeVisible();
});

test('visitor can walk through all seven scenes and every image loads', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the journey' }).click();

  for (let index = 0; index < TITLES.length; index += 1) {
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      TITLES[index] as string,
    );
    // The image must have really loaded, not just exist in the page.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const img = document.querySelector('img.artwork') as HTMLImageElement | null;
          return Boolean(img && img.complete && img.naturalWidth > 0);
        }),
      )
      .toBe(true);
    if (index < TITLES.length - 1) {
      await page.getByRole('button', { name: 'Next scene' }).click();
    }
  }
});

test('pending chapters are disabled', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the journey' }).click();
  await expect(
    page.getByRole('button', { name: /Chapter Eight.*pending/ }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: /Chapter Nine.*pending/ }),
  ).toBeDisabled();
});

test('a hotspot opens its detail panel and Escape closes it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the journey' }).click();
  // On narrow screens the same buttons also appear in the points-of-interest list.
  await page.getByRole('button', { name: 'The skyline tower' }).first().click();
  await expect(page.getByRole('region', { name: 'Scene detail' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('region', { name: 'Scene detail' })).toHaveCount(0);
});

test('the guided tour moves the camera by itself and stops when the visitor acts', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the journey' }).click();
  await page.getByRole('button', { name: /Guided tour/ }).click();
  // After a short pause the tour opens the first point of interest on its own.
  await expect(page.getByRole('region', { name: 'Scene detail' })).toBeVisible({
    timeout: 15_000,
  });
  // Pressing a key hands control back to the visitor.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'The Court of Hammurabi',
  );
  await expect(page.getByRole('button', { name: /Guided tour/ })).toBeVisible();
});
