const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const BR = '3-change-management/09-require-backout-plan.br.js';

beforeEach(() => {
  rt.freshEnv();
  rt.addBusinessRule(BR, { table: 'change_request', when: 'before', insert: true, update: true });
});

function newChange(fields) {
  const c = new rt.GlideRecord('change_request');
  c.initialize();
  c.short_description = 'Test change';
  for (const k of Object.keys(fields)) c.setValue(k, fields[k]);
  return c.insert();
}

test('blocks a high-risk change without a backout plan', () => {
  assert.equal(newChange({ risk: '2' }), null);
  assert.deepEqual(rt.state.errorMessages, ['High-risk changes need a backout plan.']);
});

test('blocks a very-high-risk change too', () => {
  assert.equal(newChange({ risk: '1' }), null);
});

test('allows a high-risk change that has a backout plan', () => {
  assert.ok(newChange({ risk: '2', backout_plan: 'Restore last night\'s image' }));
});

test('allows a moderate-risk change without a backout plan', () => {
  assert.ok(newChange({ risk: '3' }));
});

test('also blocks an UPDATE that raises risk without a plan', () => {
  const c = new rt.GlideRecord('change_request');
  c.get('chg_a');
  c.risk = '1';
  assert.equal(c.update(), null);
  assert.equal(rt.db.findById('change_request', 'chg_a').risk, '3');
});
