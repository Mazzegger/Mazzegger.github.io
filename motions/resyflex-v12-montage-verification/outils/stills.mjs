// Rend des images fixes du film (contrôle) : node stills.mjs <secondes…>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
// à lancer depuis la racine du projet : node outils/stills.mjs 2.4 27.6 …  (COMP=Verification45 pour le 4:5)
const comp = await selectComposition({serveUrl, id: process.env.COMP || 'Verification', browserExecutable});
for (const s of times) {
  const f = Math.round(s * 30);
  await renderStill({composition: comp, serveUrl, frame: f, output: `out/st/${process.env.COMP || 'Verification'}_t${s.toFixed(2)}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, timeoutInMilliseconds: 120000});
}
console.log('ok', times.length);
