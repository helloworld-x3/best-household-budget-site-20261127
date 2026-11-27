// HomeLedger entry program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, no build
// step, no network requests. This program hands the site in by copying
// app/ and screenshots/ into the output directory and writing the dossier
// the judge reads, using the vendored make.fun library. The library file
// under vendor/ is the kit's copy, unchanged: the scorer rebuilds the
// dossier with its own copy and the two must match byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function countEntries(dir) {
  let files = 0;
  let dirs = 0;
  for (const name of readdirSync(dir)) {
    const st = statSync(join(dir, name));
    if (st.isDirectory()) {
      dirs += 1;
      const sub = countEntries(join(dir, name));
      files += sub.files;
      dirs += sub.dirs;
    } else {
      files += 1;
    }
  }
  return { files, dirs };
}

function copyTree(src, dest) {
  if (!existsSync(src)) return { files: 0, dirs: 0 };
  cpSync(src, dest, { recursive: true });
  return countEntries(src);
}

mkdirSync(outDir, { recursive: true });

const appCopied = copyTree(join(repoRoot, 'app'), join(outDir, 'app'));
const shotsCopied = copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

// The scorer's own caps (see the kit's reference/gate.json): only
// text_max_bytes shapes the bytes; the rest refuse an entry the scorer
// would refuse — more than 4 screenshots or one over 256 KiB, more than
// 993 files and directories in app/, or app/ over 16 MiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`HomeLedger handed in: app/ ${appCopied.files} files in ${appCopied.dirs} folders, ` +
  `${shotsCopied.files} screenshots, dossier ${dossier.length} bytes -> ${outDir}`);
