// main.ts — hands Twin Harbor in. It copies game/ and screenshots/
// from this repository into the output directory and writes
// dossier.json with the kit's own buildDossier, so the dossier the
// judge reads is byte for byte the one the gate rebuilds. The grader
// runs this twice and both runs must write the same bytes: copying
// committed files and building the dossier from them is deterministic
// by construction. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps this bounty holds an entry to: a 1.5 MiB dossier, at most
// 4 screenshots of 256 KiB each, and game/ within 993 entries,
// 48 MiB and 1,000-byte paths.
const CAPS = {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    const target = join(outputDir, part);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(repoRoot, part), target, { recursive: true });
  }
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Twin Harbor handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
}

handIn();
