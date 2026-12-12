// Proves the reference solutions pass all tests, without touching your work.
// Usage: npm run check-solutions
const { spawnSync } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { buildSolutions } = require('./solutions');

const root = path.join(__dirname, '..');
const out = path.join(os.tmpdir(), 'sn-playground-solutions');
buildSolutions(path.join(root, 'exercises'), out);
console.log('Running all tests against the reference solutions...\n');
const testsDir = path.join(root, 'tests');
const files = fs.readdirSync(testsDir).filter((f) => f.endsWith('.test.js')).sort().map((f) => path.join(testsDir, f));
const r = spawnSync(process.execPath, ['--test', ...files], {
  stdio: 'inherit',
  env: { ...process.env, SN_EXERCISE_DIR: out },
});
process.exit(r.status === null ? 1 : r.status);
