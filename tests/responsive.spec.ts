import { test, expect } from '@playwright/test';

test.describe('Responsive touch and layout behavior', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('baobabcat_analytics_consent', 'denied'));
  });

  test('navigation is touch-sized and the compact menu closes with Escape', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('button', { name: 'Menu' });
    const compact = (page.viewportSize()?.width ?? 0) <= 800;
    if (compact) {
      await expect(page.locator('.site-links')).toBeHidden();
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
    }
    const links = page.locator('.navigation a:visible');
    await expect(links).toHaveCount(6);
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    if (compact) {
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await expect(page.locator('.site-links')).toBeHidden();
      await menu.click();
      await page.locator('.site-links a').first().click();
      await expect(page.locator('h1')).toHaveText('Services');
    }
  });

  test('home artwork and CTAs fit at common widths', async ({ page }) => {
    await page.goto('/');
    const art = page.locator('.landscape');
    for (const width of [320, 390, 768, 820, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(art).toHaveJSProperty('naturalWidth', width <= 800 ? 1080 : 1881);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await expect(page.locator('.hero .btn-terminal').first()).toBeInViewport();
    }
  });

  test('article titles wrap without horizontal overflow', async ({ page }) => {
    await page.goto('/blog/what-to-clean-up-before-ai-touches-your-partial-completion-billing-rules/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('archive article taps navigate to the standalone page below desktop width', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This behavior is specific to touch-sized projects.');
    await page.goto('/blog.html');
    const href = await page.locator('.blog-entry').first().getAttribute('href');
    await page.locator('.blog-entry').first().click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test('contact fields stay visible when focused', async ({ page }) => {
    await page.goto('/contact.html');
    await page.locator('#message').focus();
    await page.locator('#message').scrollIntoViewIfNeeded();
    await expect(page.locator('#message')).toBeInViewport();
  });

  test('mobile blog prioritizes discovery controls over topic exposition', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This hierarchy is specific to touch-sized projects.');
    await page.goto('/blog.html');
    await expect(page.locator('.blog-top p')).toBeHidden();
    await expect(page.locator('#blog-search')).toBeInViewport();
    await expect(page.locator('.blog-entry').first()).toBeInViewport();
  });

  test('mobile contact prioritizes the form before alternate contact details', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This hierarchy is specific to touch-sized projects.');
    await page.goto('/contact.html');
    const formTop = await page.locator('.contact-form-wrap').evaluate((element) => element.getBoundingClientRect().top);
    const detailsTop = await page.locator('.contact-info').evaluate((element) => element.getBoundingClientRect().top);
    expect(formTop).toBeLessThan(detailsTop);
    await expect(page.locator('#name')).toBeInViewport();
  });
});
