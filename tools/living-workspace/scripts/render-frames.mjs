// Render a PNG sequence (element-000.png …) of one composition, for encode-final.sh.
// usage: node scripts/render-frames.mjs <compositionId> <outDir> [from-to] [concurrency]
//   e.g. node scripts/render-frames.mjs LivingWorkspace2x out/seq-2x            (all 720 frames)
//        node scripts/render-frames.mjs LivingWorkspace2x out/seq-2x 0-179 4     (one chunk; rerun for the next)
import { bundle } from '@remotion/bundler';
import { renderFrames, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const [id, outDir, range, conc] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const chromiumOptions = { gl: 'angle' };
const composition = await selectComposition({ serveUrl, id, chromiumOptions });
const frameRange = range ? range.split('-').map(Number) : null;
const t0 = Date.now();
await renderFrames({
  serveUrl, composition, chromiumOptions, outputDir: outDir, imageFormat: 'png', inputProps: {},
  frameRange, concurrency: conc ? Number(conc) : 1,
  onStart: ({ frameCount }) => console.log(`rendering ${frameCount} frames of ${id}`),
  onFrameUpdate: (done) => { if (done % 60 === 0) console.log(`${done} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`); },
});
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
