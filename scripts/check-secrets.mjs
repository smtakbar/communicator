import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const SECRET_PATTERNS = [
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{30,}/g },
  { name: 'Generic sk- API Key', regex: /\bsk-(?:ant-|proj-)?[0-9A-Za-z_-]{20,}/g },
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'GitHub Token', regex: /\b(?:ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{20,})\b/g },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
];

const filesRaw = execSync('git ls-files', { encoding: 'utf8' });
const files = filesRaw
  .split(/\r?\n/)
  .map((f) => f.trim())
  .filter(Boolean)
  .filter((f) => !f.endsWith('.png') && !f.endsWith('.jpg') && !f.endsWith('.wasm') && !f.endsWith('.bin'));

let found = 0;
for (const file of files) {
  let content = '';
  try {
    content = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const pattern of SECRET_PATTERNS) {
      pattern.regex.lastIndex = 0;
      if (pattern.regex.test(line)) {
        console.error(`[SECRET CHECK FAILED] ${pattern.name} pattern matched in ${file}:${idx + 1}`);
        found++;
      }
    }
  });
}

if (found > 0) {
  console.error(`\nFound ${found} potential secret(s). Remove them before committing.`);
  process.exit(1);
}

console.log(`Secret check passed across ${files.length} tracked files.`);
