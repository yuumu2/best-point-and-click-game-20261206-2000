import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';
import { replay } from './game/src/puzzles.js';
import { rank, score } from './game/src/score.js';

const source = import.meta.dirname;
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const watch = replay();
const result = score(watch);

if (watch.board !== 'debrief' || watch.tide !== 12 || !watch.flags.unmasked || result.ships !== 3 ||
    watch.clues.size !== 4 || result.puzzles !== 4 || result.oil !== 6 || result.total !== 1300) {
  throw new Error('The eleven-beat replay failed to complete the watch.');
}

console.log(`Eleven beats complete. Dawn Debrief at tide ${watch.tide}/12. Score ${result.total}, rank ${rank(result.total)}, ${result.ships}/3 ships safe.`);

if (!process.argv.includes('--replay')) {
  mkdirSync(output, { recursive: true });
  cpSync(resolve(source, 'game'), resolve(output, 'game'), { recursive: true });
  const screenshots = resolve(source, 'screenshots');
  if (existsSync(screenshots)) cpSync(screenshots, resolve(output, 'screenshots'), { recursive: true });
  else mkdirSync(resolve(output, 'screenshots'), { recursive: true });
  const images = existsSync(screenshots) ? readdirSync(screenshots).filter(name => !name.startsWith('.')) : [];
  if (images.length !== 4) {
    console.error(`Hand-in requires four game captures. Found ${images.length}. Run node serve.ts --capture.`);
    process.exitCode = 1;
  } else {
    const dossier = buildDossier(output, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 256 * 1024 },
      game_max_files: 993,
      game_max_bytes: 48 * 1024 * 1024,
      game_path_max_bytes: 1000,
    });
    writeFileSync(resolve(output, 'dossier.json'), dossier);
  }
}
