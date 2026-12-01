// Sprout & Seasons — the hand-in program (Node 22, standard library only).
//
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library,
// no network request). This program copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json, the summary
// the judge reads, using the vendored make.fun library.
//
// Play it locally first with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// File layout (every file here is the entry's own work except the vendored
// library, which the kit ships unchanged):
//   main.ts            this program
//   serve.ts           a tiny static server for local play
//   game/index.html    the page a browser opens
//   game/src/*.js      the game: rules, world, rendering, shots, sound
//   screenshots/*.jpg  four real renders of the game's own code
//   vendor/makefun-game.ts  the kit's dossier library, unchanged

import { closeSync, cpSync, existsSync, mkdirSync, openSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces: at most 4 screenshots of 256 KiB each, a
// game/ tree of at most 993 entries and 48 MiB, and a dossier text of
// 160 KiB. An entry that breaks one is refused here, with the reasons,
// before the grader ever sees it.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = findProblems(outDir, caps);
  const lines = problems.length > 0 ? problems : [`buildDossier refused the entry: ${err.message}`];
  console.error(['main.ts: no dossier.json written:', ...lines.map((l) => `  ${l}`)].join('\n'));
  process.exitCode = 1;
}

// Walk a tree the way buildDossier walks it and return one line per
// problem: a cap overrun, a missing index.html, a bad screenshot, or a
// file that is not a plain file. Reading only listings and the first
// 8 bytes of each screenshot.
function findProblems(root: string, limits: DossierCaps): string[] {
  const problems: string[] = [];
  const pretty = (v: number): string => v.toLocaleString('en-US');

  const gameRoot = join(root, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const st = statSync(path);
      entries += 1;
      if (!st.isFile() && !st.isDirectory()) {
        problems.push(`${path}: not a plain file or directory`);
        continue;
      }
      if (st.isDirectory()) { walk(path); continue; }
      bytes += st.size;
      if (path === join(gameRoot, 'index.html')) indexBytes = st.size;
      const rel = path.slice(gameRoot.length + 1);
      if (Buffer.byteLength(rel, 'utf8') > GAME_PATH_MAX_BYTES) {
        problems.push(`game/${rel}: path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
    }
  };
  if (!existsSync(gameRoot)) {
    problems.push('game/ is missing');
  } else {
    walk(gameRoot);
  }
  if (indexBytes === -1) problems.push('game/index.html is missing');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is ${pretty(indexBytes)} bytes (cap ${pretty(INDEX_HTML_MAX_BYTES)})`);
  }
  if (entries > limits.game_max_files) {
    problems.push(`game/ has ${entries} entries (cap ${limits.game_max_files})`);
  }
  if (bytes > limits.game_max_bytes) {
    problems.push(`game/ is ${pretty(bytes)} bytes (cap ${pretty(limits.game_max_bytes)})`);
  }

  const shotsRoot = join(root, 'screenshots');
  if (!existsSync(shotsRoot)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsRoot).filter((n) => !n.startsWith('.'));
    if (shots.length < 3 || shots.length > limits.screenshots.max) {
      problems.push(`screenshots/ holds ${shots.length} images (need 3-${limits.screenshots.max})`);
    }
    for (const name of shots) {
      const path = join(shotsRoot, name);
      const st = statSync(path);
      if (!st.isFile()) { problems.push(`screenshots/${name}: not a file`); continue; }
      if (st.size > limits.screenshots.max_bytes) {
        problems.push(`screenshots/${name} is ${pretty(st.size)} bytes (cap ${pretty(limits.screenshots.max_bytes)})`);
      }
      const fd = openSync(path, 'r');
      const head = Buffer.alloc(8);
      const read = readSync(fd, head, 0, 8, 0);
      closeSync(fd);
      const isPng = read >= 8 && head[0] === 0x89 && head[1] === 0x50;
      const isJpg = read >= 2 && head[0] === 0xff && head[1] === 0xd8;
      if (!isPng && !isJpg) problems.push(`screenshots/${name}: not a PNG or JPEG`);
    }
  }

  return problems;
}
