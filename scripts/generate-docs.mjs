import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSite } from './site-model.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'docs', 'generated');
const files = createSite(path => readFileSync(join(root, path), 'utf8'));

// Validate the complete site before replacing generated output.
// Only this dedicated generated directory is removed.
rmSync(output, { recursive: true, force: true });
for (const [path, content] of files) {
  const target = join(output, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, 'utf8');
}
console.log('Generated ' + files.size + ' documentation files in docs/generated.');
