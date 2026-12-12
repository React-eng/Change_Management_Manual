const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '4-queries/14-find-the-bugs.server.js';

beforeEach(() => {
  rt.freshEnv();
  rt.runServerScript(FILE);
});

test('A) returns every active incident number (as strings)', () => {
  const nums = rt.serverGlobal('getActiveIncidentNumbers')();
  assert.equal(nums.length, 7);
  assert.ok(nums.every((n) => typeof n === 'string'), 'push strings, not field objects');
  assert.equal(new Set(nums).size, 7, 'every number should be different');
});

test('B) counts only priority 1', () => {
  assert.equal(rt.serverGlobal('countActiveP1')(), 4);
  assert.equal(rt.db.table('incident').filter((i) => i.priority === '1').length, 5, 'records must not be changed');
});

test('C) finds the incident by number and returns a plain name', () => {
  assert.equal(rt.serverGlobal('getCallerManagerName')('INC0010002'), 'Mark Lee');
});
