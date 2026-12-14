import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('identifies the primary navigation and home link', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName('BaobabCat home');
    await expect(nav.getByRole('link')).toHaveCount(6);
    expect(await nav.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href'))))
      .toEqual(['/', '/services.html', '/case-studies.html', '/blog.html', '/manifesto.html', '/contact.html']);
  });

  test('shows the message, artwork and contact route immediately', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText(/Deploy AI\.\s*Stay human\./);
    await expect(page.locator('.hero p')).toContainText('repetitive work');
    await expect(page.locator('.landscape')).toHaveJSProperty('naturalWidth', 1881);
    await page.locator('.hero').getByRole('link', { name: 'Start a conversation' }).click();
    await expect(page.locator('.contact-form')).toBeVisible();
  });

  test('explore services reaches three offers and the full catalog', async ({ page }) => {
    await page.getByRole('link', { name: 'Explore services' }).click();
    await expect(page.locator('#services h2')).toBeInViewport();
    await expect(page.locator('.offer-grid a')).toHaveCount(3);
    await page.getByRole('link', { name: 'View all services' }).click();
    await expect(page.locator('.service-card')).toHaveCount(6);
  });

  test('links directly to each example and features three articles', async ({ page }) => {
    await expect(page.locator('.post-preview')).toHaveCount(3);
    const examples = page.locator('.outcome-strip__item');
    await expect(examples).toHaveCount(3);
    await examples.nth(1).click();
    await expect(page.locator('.proof-card:target')).toHaveCount(1);
  });
});
