import fs from 'fs';
import path from 'path';

const ROOT = path.join(process.cwd(), 'src');


const REPLACEMENTS = [
  ['â€˜', '«'],
  ['â€™', '»'],
  ['â€ž', '„'],
  ['â€\u201d', '—'],
  ['â€\u201c', '–'],
  ['â€¢', '•'],
  ['âŒ', '❌'],
  ['Â©', '©'],
  ['Ã—', '×'],
  ['Ē', 'ă'],
  ['ÃŽ', 'Î'],
  ['Ã®', 'î'],
  ['Ã¢', 'â'],
  ['Ã‚', 'Â'],
  ['Ã„', 'Ä'],
  ['Ã…', 'Å'],
  ['Ã‰', 'É'],
  ['Ã«', 'ë'],
  ['ÃŒ', 'Ì'],
  ['Äƒ', 'ă'],
  ['Ä‚', 'Ă'],
  ['È›', 'ț'],
  ['Èš', 'Ț'],
  ['È™', 'ș'],
  ['È˜', 'Ș'],
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx?|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

function fixContent(content) {
  let result = content;
  for (const [from, to] of REPLACEMENTS) {
    result = result.split(from).join(to);
  }
  return result;
}

const files = walk(ROOT);
let changed = 0;
for (const file of files) {
  const original = fs.readFileSync(file, 'utf8');
  const fixed = fixContent(original);
  if (fixed !== original) {
    fs.writeFileSync(file, fixed, 'utf8');
    changed++;
    console.log('fixed:', path.relative(process.cwd(), file));
  }
}
console.log(`Done. ${changed} files updated.`);
