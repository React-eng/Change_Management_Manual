// Shows which exercises pass right now.  Usage: npm run progress
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const testsDir = path.join(__dirname, '..', 'tests');
const files = fs.readdirSync(testsDir).filter((f) => f.endsWith('.test.js')).sort();
let done = 0;
console.log('\nServiceNow Playground — progress\n');
for (const f of files) {
  const r = spawnSync(process.execPath, ['--test', path.join(testsDir, f)], { encoding: 'utf8' });
  const ok = r.status === 0;
  if (ok) done++;
  console.log((ok ? '  [x] ' : '  [ ] ') + f.replace('.test.js', ''));
}
console.log('\n  ' + done + ' / ' + files.length + ' exercises passing\n');
