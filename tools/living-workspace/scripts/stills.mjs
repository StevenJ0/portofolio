// Render several stills with one bundle.
// usage: node scripts/stills.mjs <entry> <compositionId> <outDir> <prefix> <frame> [frame...]
//   optional env PROPS='{...}' passes input props (used by the debug close-up entry)
//   e.g. node scripts/stills.mjs src/index.ts LivingWorkspace out/tmp f 0 120 300
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const [entry, id, outDir, prefix, ...frames] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry) });
const chromiumOptions = { gl: 'angle' };
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const composition = await selectComposition({ serveUrl, id, chromiumOptions, inputProps });
for (const f of frames.map(Number)) {
  const output = path.join(outDir, `${prefix}${String(f).padStart(3, '0')}.png`);
  await renderStill({ serveUrl, composition, frame: f, output, imageFormat: 'png', chromiumOptions, overwrite: true, inputProps });
  console.log('wrote', output);
}
