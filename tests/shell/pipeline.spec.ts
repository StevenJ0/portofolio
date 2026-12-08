import { expect, test } from '@playwright/test';

// Pipeline arrows are each item's ::after: at any width an arrow stays on the line of the item before it,
// the last item has none, and assistive tech reads only the item names.
for (const width of [320, 360, 390, 430, 768, 1024, 1440]) test(`pipeline arrows stay with their item at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/home-fixture/in-progress');
  await page.evaluate(() => document.fonts.ready);
  const lists = await page.locator('.work-pipeline').evaluateAll(lists => lists.map(list => {
    const box = list.getBoundingClientRect();
    return [...list.children].map((item, index, all) => {
      const node = item.querySelector('.work-node')!.getBoundingClientRect();
      const li = item.getBoundingClientRect();
      const arrow = getComputedStyle(item, '::after');
      return { last: index === all.length - 1, arrow: arrow.content, arrowWidth: li.right - node.right, oneLine: Math.round(li.height) === Math.round(node.height), inside: li.left >= box.left - 0.5 && li.right <= box.right + 0.5 };
    });
  }));
  expect(lists.length).toBeGreaterThan(1);
  for (const items of lists) for (const item of items) {
    expect(item.oneLine).toBe(true);
    expect(item.inside).toBe(true);
    if (item.last) expect(item.arrow).toBe('none');
    else { expect(item.arrow).toContain('→'); expect(item.arrowWidth).toBeGreaterThan(4); }
  }
  await expect(page.getByRole('list', { name: 'WalletX pipeline' })).toMatchAriaSnapshot('- list "WalletX pipeline":\n  - listitem: Telegram\n  - listitem: Go service\n  - listitem: applied AI');
});
