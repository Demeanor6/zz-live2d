#!/usr/bin/env node
/**
 * Prunes unused built-in characters and unused static folders from dist/
 * so standalone 朝朝798 (zz798) deployments stay compact (~69 MB instead of ~428 MB).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const KEEP_CHAR = 'zz798';

function rmIfExists(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function scrubAppleMetadata(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === '.DS_Store' || entry.name.startsWith('._')) {
      fs.rmSync(full, { recursive: true, force: true });
    } else if (entry.isDirectory()) {
      scrubAppleMetadata(full);
    }
  }
}

function main() {
  const charsDir = path.join(DIST_DIR, 'characters');
  if (fs.existsSync(charsDir)) {
    for (const entry of fs.readdirSync(charsDir)) {
      if (entry !== KEEP_CHAR) {
        rmIfExists(path.join(charsDir, entry));
      }
    }
  }
  for (const unused of ['model', 'sar-cards', 'sar-card', 'accessories']) {
    rmIfExists(path.join(DIST_DIR, unused));
  }
  scrubAppleMetadata(DIST_DIR);
  console.log(`OK: pruned dist/ to standalone ${KEEP_CHAR} bundle.`);
}

main();
