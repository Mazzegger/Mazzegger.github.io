// Rend des images fixes du film (contrôle), depuis la racine du projet : COMP=Presentation45 node outils/stills.mjs <secondes…>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
fs.mkdirSync('out/st', {recursive: true});
const id = process.env.COMP || 'Presentation';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const inputProps = {audio: false};
const comp = await selectComposition({serveUrl, id, browserExecutable, inputProps});
for (const s of times) {
  const f = Math.min(comp.durationInFrames - 1, Math.round(s * 30));
  await renderStill({composition: comp, serveUrl, frame: f, inputProps, output: `out/st/${id}_t${s.toFixed(2)}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, timeoutInMilliseconds: 120000});
}
console.log('ok', times.length);
