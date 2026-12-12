// Builds a copy of the exercises with every "YOUR CODE" block replaced by the
// commented solution at the bottom of the same file.
const fs = require('fs');
const path = require('path');

const START = '// ---- YOUR CODE START ----';
const END = '// ---- YOUR CODE END ----';
const SOL_START = '/* ==== SOLUTION (try it yourself first!) ====';
const SOL_END = '==== END SOLUTION ==== */';

function applySolution(src, file) {
  const s = src.indexOf(START);
  const e = src.indexOf(END);
  const ss = src.indexOf(SOL_START);
  const se = src.indexOf(SOL_END);
  if (s < 0 || e < 0 || ss < 0 || se < 0) throw new Error('Markers missing in ' + file);
  const solution = src.slice(ss + SOL_START.length, se);
  return src.slice(0, s) + solution + src.slice(e + END.length, ss);
}

function buildSolutions(fromDir, toDir) {
  fs.rmSync(toDir, { recursive: true, force: true });
  for (const folder of fs.readdirSync(fromDir)) {
    const src = path.join(fromDir, folder);
    if (!fs.statSync(src).isDirectory()) continue;
    fs.mkdirSync(path.join(toDir, folder), { recursive: true });
    for (const f of fs.readdirSync(src)) {
      const code = fs.readFileSync(path.join(src, f), 'utf8');
      fs.writeFileSync(path.join(toDir, folder, f), applySolution(code, f));
    }
  }
}

module.exports = { buildSolutions };
