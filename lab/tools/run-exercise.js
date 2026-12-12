// Usage: npm run ex 05      -> runs the test(s) for exercise 05
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const n = (process.argv[2] || '').padStart(2, '0');
if (!/^\d{2}$/.test(n)) {
  console.log('Usage: npm run ex <number>   e.g. npm run ex 05');
  process.exit(1);
}
const testsDir = path.join(__dirname, '..', 'tests');
const files = fs.readdirSync(testsDir).filter((f) => f.startsWith(n + '-') && f.endsWith('.test.js'));
if (!files.length) {
  console.log('No test found for exercise ' + n);
  process.exit(1);
}
const r = spawnSync(process.execPath, ['--test', ...files.map((f) => path.join(testsDir, f))], {
  stdio: 'inherit',
  env: process.env,
});
process.exit(r.status === null ? 1 : r.status);
