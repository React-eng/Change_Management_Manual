const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '4-queries/13-count-by-group.server.js';

beforeEach(() => {
  rt.freshEnv();
  rt.runServerScript(FILE);
});

test('counts active P1 incidents per group', () => {
  const counts = JSON.parse(JSON.stringify(rt.serverGlobal('countActiveP1ByGroup')()));
  assert.deepEqual(counts, { 'Network': 2, 'Service Desk': 1, '(no group)': 1 });
});
