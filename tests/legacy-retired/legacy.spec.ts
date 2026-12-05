import { expect, test, type Page } from '@playwright/test';

async function switchLanguage(page: Page, language: 'EN' | 'ID', mobile: boolean) {
  if (mobile) await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('group', { name: 'Language switcher' }).getByRole('button', { name: language }).filter({ visible: true }).click();
  if (mobile) await page.getByRole('button', { name: 'Toggle menu' }).click();
}

test('root, locale, navigation, modal and local fonts', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => {
    if (response.url().startsWith('http://127.0.0.1:3201/') && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('locale-test-seeded')) {
      localStorage.setItem('locale', 'en');
      sessionStorage.setItem('locale-test-seeded', 'yes');
    }
  });
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Steven');
  await expect(page.locator('h1')).toBeVisible();
  const mobile = info.project.name === 'mobile';
  await switchLanguage(page, 'ID', mobile);
  await expect(page.getByText('Hubungi Saya', { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('locale'))).toBe('id');
  await expect(page.getByText('Hubungi Saya', { exact: true }).first()).toBeVisible();
  await switchLanguage(page, 'EN', mobile);
  if (mobile) await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('button', { name: 'Projects', exact: true }).filter({ visible: true }).first().click();
  await expect(page.locator('#projects')).toBeInViewport();
  await page.locator('#projects').getByRole('button', { name: 'View Details' }).first().click();
  const overlay = page.locator('[class*="z-[100]"]');
  await expect(overlay).toBeVisible();
  await overlay.click({ position: { x: 80, y: 4 } });
  await expect(overlay).toHaveCount(0);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    const styles = getComputedStyle(document.documentElement);
    const families = ['--font-manrope', '--font-instrument', '--font-plex-mono'].map(name => styles.getPropertyValue(name).trim());
    const checks = [
      ...[400, 500, 600, 700].map(weight => `${weight} 16px ${families[0]}`),
      `400 16px ${families[1]}`, `500 16px ${families[1]}`, `italic 500 16px ${families[1]}`,
      `400 16px ${families[2]}`, `500 16px ${families[2]}`,
    ];
    const loaded = await Promise.all(checks.map(font => document.fonts.load(font)));
    return loaded.map(faces => faces.some(face => face.status === 'loaded'));
  });
  expect(fonts.every(Boolean)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('user selection wins over delayed locale detection', async ({ page }, info) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/locale', async route => {
    await pending;
    await route.fulfill({ json: { locale: 'id' } });
  });
  await page.goto('/');
  await switchLanguage(page, 'EN', info.project.name === 'mobile');
  const response = page.waitForResponse('**/api/locale');
  release();
  await response;
  await expect.poll(() => page.evaluate(() => localStorage.getItem('locale'))).toBe('en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Steven');
  await page.reload();
  await expect(page.getByText('Contact Me', { exact: true }).first()).toBeVisible();
});
