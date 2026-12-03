// Last-Letter Ladder — the hand-in script (Node 22, standard library only).
//
// The game lives in game/ beside this file: plain static files a desktop
// browser loads offline (index.html plus its ES modules, no library, no
// network). This script stages it for the judge: it copies game/ and
// screenshots/ into the output directory and writes dossier.json there, the
// summary the judge reads, built with the vendored make.fun library.
//
// Run it locally with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader's container the output directory is /output, so a bare
// `node main.ts` works there too. Serve the game itself with `node serve.ts`
// and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Where this file sits is the repository root; the output directory is the
// environment's override, or the container's /output when there is none.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the game and its screenshots for the judge.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps the scorer refuses an entry over: the dossier's text, at most
// 163,840 bytes; at most 4 screenshots, each at most 256 KiB; game/ at most
// 993 files and 48 MiB in all, with no path under it over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier names the first thing it refuses; fix that and run again.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
