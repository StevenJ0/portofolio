import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const EVIDENCE = 'test-results/phase-8-workspace';
const CANVAS = [0xf6, 0xf4, 0xef];
const video = (page: Page) => page.locator('.workspace-video');
const state = (page: Page) => video(page).evaluate((v: HTMLVideoElement) => ({ paused: v.paused, t: v.currentTime, src: v.currentSrc, error: v.error?.code ?? null }));
const waitPlaying = (page: Page) => expect.poll(async () => { const s = await state(page); return !s.paused && s.t > 0.3; }, { timeout: 15000 }).toBe(true);
const VIDEO_FILE = /living-workspace(-small)?\.(webm|mp4)/;
/** WCAG relative-luminance contrast of two CSS rgb() colours. */
function contrast(a: string, b: string) {
  const lum = (c: string) => { const [r, g, bl] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mean RGB of the outer 6 px band of the stage, measured on a real screenshot of the page. */
async function stageEdge(page: Page) {
  const box = (await page.locator('.workspace-stage').boundingBox())!;
  const shot = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
  return page.evaluate(async b64 => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; const band = 6; let n = 0; const sum = [0, 0, 0]; let max = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (x >= band && x < c.width - band && y >= band && y < c.height - band) continue;
      const i = (y * c.width + x) * 4; n++;
      for (let k = 0; k < 3; k++) { sum[k] += d[i + k]; }
    }
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (x >= band && x < c.width - band && y >= band && y < c.height - band) continue;
      const i = (y * c.width + x) * 4;
      for (let k = 0; k < 3; k++) max = Math.max(max, Math.abs(d[i + k] - [0xf6, 0xf4, 0xef][k]));
    }
    return { mean: sum.map(s => s / n), max };
  }, shot.toString('base64'));
}

for (const width of [390, 1440]) test.describe(`living workspace at ${width}px`, () => {
  test.use({ viewport: { width, height: width < 768 ? 844 : 900 } });

  test('poster first, then video; no layout shift or overflow', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver(list => { for (const e of list.getEntries()) { const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean }; if (!s.hadRecentInput) (window as unknown as { __cls: number }).__cls += s.value; } }).observe({ type: 'layout-shift', buffered: true });
    });
    const requests: string[] = [];
    page.on('request', r => { if (r.url().includes('/media/')) requests.push(r.url().split('/').pop()!); });
    await page.goto('/home-preview');
    const img = page.locator('.workspace picture img');
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('width', '1200');
    await expect(img).toHaveAttribute('height', '1000');
    await expect(img).toHaveAttribute('alt', /clay illustration of an engineer/i);
    await expect(page.locator('.workspace picture source')).toHaveAttribute('type', 'image/webp');
    await expect(page.locator('.workspace figcaption')).toHaveText('My little workspace. Code, think, coffee, repeat.');
    await expect(video(page)).toHaveAttribute('preload', 'none');
    const stage = await page.locator('.workspace-stage').boundingBox();
    const stageHeightBefore = await page.locator('.workspace').evaluate(el => el.getBoundingClientRect().height);
    expect(Math.abs(stage!.width / stage!.height - 1.2)).toBeLessThan(0.01);
    if (width >= 1024) expect(Math.round(stage!.width)).toBe(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    // the poster is requested before any video byte
    expect(requests.findIndex(r => r.startsWith('living-workspace-poster'))).toBeGreaterThanOrEqual(0);
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await waitPlaying(page);
    // phones load the 720×600 encode, larger screens the 1200×1000 one, never both
    const [want, other] = width < 768 ? [/^living-workspace-small\.(webm|mp4)$/, /^living-workspace\.(webm|mp4)$/] : [/^living-workspace\.(webm|mp4)$/, /^living-workspace-small\.(webm|mp4)$/];
    expect(requests.some(r => want.test(r))).toBe(true);
    expect(requests.some(r => other.test(r))).toBe(false);
    expect((await state(page)).src.split('/').pop()).toMatch(want);
    await expect(video(page)).toHaveAttribute('data-shown', 'true');
    await page.waitForTimeout(1500);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    console.log(`CLS ${width}px: ${cls}`);
    // The workspace reserves its 6:5 box up front: the poster-to-video swap must not resize it.
    const after = await page.locator('.workspace').evaluate(el => el.getBoundingClientRect().height);
    expect(after).toBe(stageHeightBefore);
    // Page-wide CLS includes the existing hero web-font swap (0.010 at 390px with the old component too; see artifacts/phase-8-workspace/cls-prod*.txt), so the bound is the Core Web Vitals "good" limit.
    expect(cls).toBeLessThan(0.1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test('pause and play by mouse and keyboard, with a visible focus ring', async ({ page }) => {
    await page.goto('/home-preview');
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await waitPlaying(page);
    const button = page.getByRole('button', { name: 'Pause animation' });
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(48);
    expect(box!.width).toBeGreaterThanOrEqual(48);
    // the button's outline is a non-text UI boundary: at least 3:1 against the page canvas (WCAG 1.4.11)
    const [border, canvas] = await button.evaluate(el => [getComputedStyle(el).borderTopColor, getComputedStyle(document.body).backgroundColor]);
    expect(contrast(border, canvas), `${border} on ${canvas}`).toBeGreaterThanOrEqual(3);
    // keyboard: focus, then Space pauses and Enter plays
    await button.focus();
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
    await expect(button).toHaveCSS('outline-width', '2px');
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Play animation' })).toBeFocused();
    await expect.poll(async () => (await state(page)).paused).toBe(true);
    const t = (await state(page)).t;
    await page.waitForTimeout(600);
    expect((await state(page)).t).toBe(t);
    await page.screenshot({ path: `${EVIDENCE}/paused-${width}.png`, fullPage: false });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Pause animation' })).toBeFocused();
    await waitPlaying(page);
    // mouse
    await page.getByRole('button', { name: 'Pause animation' }).click();
    await expect.poll(async () => (await state(page)).paused).toBe(true);
    await page.getByRole('button', { name: 'Play animation' }).click();
    await waitPlaying(page);
    // the control does not sit on the scene
    const stageBox = (await page.locator('.workspace-stage').boundingBox())!;
    const btnBox = (await page.getByRole('button', { name: 'Pause animation' }).boundingBox())!;
    expect(btnBox.y).toBeGreaterThanOrEqual(stageBox.y + stageBox.height - 1);
  });

  test('stops off screen and resumes when visible again', async ({ page }) => {
    await page.goto('/home-preview');
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await waitPlaying(page);
    await page.locator('.home-about').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(async () => (await state(page)).paused, { timeout: 5000 }).toBe(true);
    // off-screen pause must not change the control: the user did not pause
    await expect(page.getByRole('button', { name: 'Pause animation' })).toBeAttached();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await waitPlaying(page);
  });

  test('video edge blends into the page canvas', async ({ page }) => {
    await page.goto('/home-preview');
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' }); // dev-only Next.js indicator, not part of the page
    await page.locator('.workspace-stage').evaluate(el => el.scrollIntoView({ block: 'center' }));
    await waitPlaying(page);
    await expect(video(page)).toHaveAttribute('data-shown', 'true');
    await page.waitForTimeout(800);
    const edge = await stageEdge(page);
    console.log(`edge ${width}px: mean ${edge.mean.map(v => v.toFixed(2)).join(',')} max|d| ${edge.max} vs ${CANVAS.join(',')}`);
    expect(edge.max).toBeLessThanOrEqual(2);
    await page.locator('.home-hero').screenshot({ path: `${EVIDENCE}/hero-playing-${width}.png` });
    await page.screenshot({ path: `${EVIDENCE}/viewport-${width}.png` });
  });
});

test('the poster is frame 0 of the video', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no autoplay: the test seeks the video itself
  await page.goto('/home-preview');
  const diff = await page.evaluate(async () => {
    const W = 1200, H = 1000;
    const draw = (src: CanvasImageSource) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.drawImage(src, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    const img = document.querySelector<HTMLImageElement>('.workspace picture img')!;
    await img.decode();
    const poster = draw(img);
    const v = document.createElement('video'); // same sources, loaded off-page so the player's state is untouched
    v.muted = true; v.preload = 'auto';
    v.src = document.querySelector<HTMLSourceElement>('.workspace-video source:not([media])[type="video/webm"]')!.src;
    await new Promise<void>((ok, fail) => { v.onloadeddata = () => ok(); v.onerror = () => fail(new Error('video')); });
    v.currentTime = 0;
    await new Promise<void>(ok => { v.onseeked = () => ok(); });
    const frame = draw(v);
    let sum = 0, far = 0;
    for (let i = 0; i < frame.length; i += 4) for (let k = 0; k < 3; k++) { const d = Math.abs(frame[i + k] - poster[i + k]); sum += d; if (d > 24) far++; }
    return { mean: sum / (W * H * 3), far: far / (W * H * 3) };
  });
  console.log(`poster vs video frame 0: mean |d| ${diff.mean.toFixed(3)}, share > 24 levels ${(diff.far * 100).toFixed(3)}%`);
  // only codec loss is allowed: a stale poster (another scene or frame) differs by far more
  expect(diff.mean).toBeLessThan(1.5);
  expect(diff.far).toBeLessThan(0.002);
});

for (const [width, height] of [[320, 700], [768, 1024], [1024, 768]] as const) test(`no overflow and a 6:5 stage at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto('/home-preview');
  await page.locator('.workspace').scrollIntoViewIfNeeded();
  const stage = (await page.locator('.workspace-stage').boundingBox())!;
  expect(Math.abs(stage.width / stage.height - 1.2)).toBeLessThan(0.01);
  expect(stage.x).toBeGreaterThanOrEqual(0);
  expect(stage.x + stage.width).toBeLessThanOrEqual(width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

for (const width of [390, 1440]) test(`axe on the workspace at ${width}px, poster and playing`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/home-preview');
  const audit = async () => (await new AxeBuilder({ page }).include('.workspace').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`);
  expect(await audit()).toEqual([]);
  await page.locator('.workspace').scrollIntoViewIfNeeded();
  await waitPlaying(page);
  await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible();
  expect(await audit()).toEqual([]);
});

test.describe('prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows the poster only until the user chooses to play', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', r => { if (VIDEO_FILE.test(r.url())) requests.push(r.url()); });
    await page.goto('/home-preview');
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    expect((await state(page)).paused).toBe(true);
    expect(requests).toEqual([]);
    await expect(video(page)).toHaveAttribute('data-shown', 'false');
    await expect(page.locator('.workspace picture img')).toBeVisible();
    const button = page.getByRole('button', { name: 'Play animation' });
    await expect(button).toBeVisible();
    await page.screenshot({ path: `${EVIDENCE}/reduced-motion.png` });
    await button.click();
    await waitPlaying(page);
    await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible();
    await page.getByRole('button', { name: 'Pause animation' }).click();
    await expect.poll(async () => (await state(page)).paused).toBe(true);
  });
});

test('the poster stays when the video cannot load', async ({ page }) => {
  await page.route(VIDEO_FILE, route => route.abort());
  await page.goto('/home-preview');
  await page.locator('.workspace').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await state(page)).error !== null || (await state(page)).paused, { timeout: 8000 }).toBe(true);
  await page.waitForTimeout(500);
  await expect(video(page)).toHaveAttribute('data-shown', 'false');
  await expect(page.locator('.workspace picture img')).toBeVisible();
  // no Pause/Play control that would do nothing; its space stays, so nothing shifts
  await expect(page.locator('.workspace-toggle')).toBeHidden();
  await expect(page.getByRole('button', { name: /animation/ })).toHaveCount(0);
  expect(await page.locator('.workspace-toggle').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
});

test('a video that fails after the user pressed Play takes the control away and keeps focus in the figure', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(VIDEO_FILE, route => route.abort());
  await page.goto('/home-preview');
  await page.locator('.workspace').scrollIntoViewIfNeeded();
  const play = page.getByRole('button', { name: 'Play animation' });
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.workspace-toggle')).toBeHidden({ timeout: 8000 });
  expect(await page.evaluate(() => document.activeElement?.className)).toBe('workspace');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('shows the poster and no dead control', async ({ page }) => {
    await page.goto('/home-preview');
    await expect(page.locator('.workspace picture img')).toBeVisible();
    await expect(page.locator('.workspace-toggle')).toBeHidden();
    await expect(page.locator('.workspace figcaption')).toBeVisible();
  });
});

test('a poster that fails shows the canvas colour, not a broken-image icon, and keeps its alt text', async ({ page }) => {
  await page.route(/living-workspace-poster\.(webp|jpg)/, route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' }); // keep the video out of the way
  await page.goto('/home-preview');
  const img = page.locator('.workspace picture img');
  await expect(page.locator('.workspace-stage')).toHaveAttribute('data-poster-failed', 'true');
  await expect(img).toHaveCSS('opacity', '0');
  await expect(img).toHaveAttribute('alt', /clay illustration of an engineer/i);
  await expect(page.getByRole('img', { name: /clay illustration of an engineer/i })).toHaveCount(1);
  const [stageBg, canvas] = await page.locator('.workspace-stage').evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(document.body).backgroundColor]);
  expect(stageBg).toBe(canvas);
  await page.locator('.workspace').screenshot({ path: `${EVIDENCE}/poster-failed.png` });
});

for (const [name, conn] of [['Save-Data', { saveData: true, effectiveType: '4g' }], ['a 3G connection', { saveData: false, effectiveType: '3g' }]] as const) {
  test(`${name}: no autoplay and no video bytes until the user presses Play`, async ({ page }) => {
    await page.addInitScript(c => {
      const fake = Object.assign(new EventTarget(), c);
      Object.defineProperty(Navigator.prototype, 'connection', { get: () => fake, configurable: true });
    }, conn);
    const requests: string[] = [];
    page.on('request', r => { if (VIDEO_FILE.test(r.url())) requests.push(r.url()); });
    await page.goto('/home-preview');
    await page.locator('.workspace').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    expect((await state(page)).paused).toBe(true);
    expect(requests).toEqual([]);
    await expect(page.locator('.workspace picture img')).toBeVisible();
    await page.getByRole('button', { name: 'Play animation' }).click();
    await waitPlaying(page);
    await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible();
  });
}
