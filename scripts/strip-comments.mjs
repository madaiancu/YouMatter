import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

const TARGET_DIRS = [
  'src',
  path.join('backend', 'src'),
  'public',
  'scripts',
  path.join('ai-training'),
];

const ROOT_FILES = [
  'vite.config.ts',
  'eslint.config.js',
  'tailwind.config.ts',
  'postcss.config.js',
];

const SKIP_FILES = new Set([
  path.normalize('src/vite-env.d.ts'),
]);

const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.sql']);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (EXTENSIONS.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

function collectFiles() {
  const files = [];
  for (const dir of TARGET_DIRS) {
    walk(path.join(ROOT, dir), files);
  }
  for (const file of ROOT_FILES) {
    const full = path.join(ROOT, file);
    if (fs.existsSync(full)) files.push(full);
  }
  walk(path.join(ROOT, 'backend', 'database'), files);
  walk(path.join(ROOT, 'bullying-detection'), files);
  return [...new Set(files)].filter((file) => {
    const rel = path.relative(ROOT, file);
    return !SKIP_FILES.has(path.normalize(rel));
  });
}

function stripJsLike(content, ext) {
  let result = content;

  if (ext === '.css') {
    result = result.replace(/\/\*[\s\S]*?\*\//g, '');
    result = result.replace(/^\s*\n/gm, '');
    return result;
  }

  if (ext === '.sql') {
    result = result
      .split('\n')
      .map((line) => {
        if (/^\s*--/.test(line)) return '';
        return line.replace(/\s+--(?:(?!['"]).)*$/, '');
      })
      .join('\n');
    result = result.replace(/\n{3,}/g, '\n\n');
    return result;
  }

  result = result.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

  result = result
    .split('\n')
    .map((line) => {
      if (/^\s*\/\//.test(line) && !/^\s*\/\/\//.test(line)) {
        return '';
      }
      if (/^\s*\/\*/.test(line)) {
        return '';
      }
      return line.replace(/\s+\/\/(?:(?!\/).)*$/, '');
    })
    .join('\n');

  result = result.replace(/\/\*[\s\S]*?\*\//g, '');

  result = result.replace(/\n{3,}/g, '\n\n');
  return result;
}

const files = collectFiles();
let changed = 0;

for (const file of files) {
  const ext = path.extname(file);
  const original = fs.readFileSync(file, 'utf8');
  const fixed = stripJsLike(original, ext);
  if (fixed !== original) {
    fs.writeFileSync(file, fixed, 'utf8');
    changed++;
    console.log(path.relative(ROOT, file));
  }
}

console.log(`Done. ${changed} files updated.`);
