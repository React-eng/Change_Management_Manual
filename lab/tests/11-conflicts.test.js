const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const SI = '3-change-management/11-ChangeConflictChecker.script-include.js';

let checker;
beforeEach(() => {
  rt.freshEnv();
  rt.loadScriptInclude(SI);
  checker = new (rt.serverGlobal('ChangeConflictChecker'))();
});

const num = (id) => rt.db.findById('change_request', id).number;
function plan(ci, start, end) {
  return rt.db.rawInsert('change_request', { cmdb_ci: ci, start_date: start, end_date: end, type: 'normal' }).sys_id;
}

test('finds an overlapping active change on the same CI', () => {
  const id = plan('ci_labpcs', '2026-12-12 09:00:00', '2026-12-12 09:30:00');
  assert.deepEqual([...checker.findConflicts(id)], [num('chg_a')]);
});

test('ignores cancelled/inactive changes and other CIs', () => {
  // chg_d (inactive) and chg_c (email server) overlap in time but must not count
  const id = plan('ci_labpcs', '2026-12-12 09:00:00', '2026-12-12 09:30:00');
  const found = [...checker.findConflicts(id)];
  assert.ok(!found.includes(num('chg_d')));
  assert.ok(!found.includes(num('chg_c')));
});

test('back-to-back windows do not conflict', () => {
  const id = plan('ci_labpcs', '2026-12-12 10:00:00', '2026-12-12 11:00:00');
  assert.deepEqual([...checker.findConflicts(id)], []);
});

test('a change never conflicts with itself', () => {
  assert.deepEqual([...checker.findConflicts('chg_b')], []);
});

test('missing change or no CI returns []', () => {
  assert.deepEqual([...checker.findConflicts('nope')], []);
  const id = plan('', '2026-12-12 09:00:00', '2026-12-12 09:30:00');
  assert.deepEqual([...checker.findConflicts(id)], []);
});
