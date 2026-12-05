import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) test(`dialog fixture supports keyboard at ${width}`, async ({ page }, info) => {
  await page.setViewportSize({ width, height: 700 });
  await page.goto('/dialog-preview');
  for (const [name, label] of [['Synthetic internship', 'The problem'], ['Synthetic training', 'The challenge']]) {
    const trigger = page.getByRole('button', { name: new RegExp(name) });
    await trigger.focus(); await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(label, { exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    const focus = await dialog.getByRole('button', { name: 'Close' }).evaluate(e => {
      const style = getComputedStyle(e);
      return { token: style.getPropertyValue('--editorial-focus').trim(), outline: style.outlineStyle, width: style.outlineWidth, color: style.outlineColor };
    });
    expect(focus).toEqual({ token: '#4b5944', outline: 'solid', width: '2px', color: 'rgb(75, 89, 68)' });
    const locked = await page.evaluate(() => getComputedStyle(document.body).pointerEvents);
    expect(locked).toBe('none');
    expect(await page.evaluate(() => document.body.hasAttribute('data-scroll-locked'))).toBe(true);
    await page.keyboard.press('Tab');
    if (name === 'Synthetic internship') {
      const link = dialog.getByRole('link', { name: 'Synthetic related project' });
      await expect(link).toBeFocused();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await expect(link).toHaveCSS('outline-color', 'rgb(75, 89, 68)');
      await page.keyboard.press('Tab');
    }
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.screenshot({ path: info.outputPath(`${name.replaceAll(' ', '-')}-${width}.png`) });
    if (name === 'Synthetic training') expect(await dialog.evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true);
    await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  }
  if (width === 1440) {
    const trigger = page.getByRole('button', { name: /Synthetic internship/ });
    await trigger.click();
    await page.locator('.experience-overlay').click({ position: { x: 5, y: 5 } });
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});
