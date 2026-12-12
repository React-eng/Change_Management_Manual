const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const BR = '3-change-management/10-change-type-rules.br.js';

beforeEach(() => {
  rt.freshEnv();
  rt.addBusinessRule(BR, { table: 'change_request', when: 'before', insert: true });
});

function newChange(fields) {
  const c = new rt.GlideRecord('change_request');
  c.initialize();
  for (const k of Object.keys(fields)) c.setValue(k, fields[k]);
  const id = c.insert();
  return id ? rt.db.findById('change_request', id) : null;
}

test('standard changes are pre-approved', () => {
  assert.equal(newChange({ type: 'standard' }).approval, 'approved');
});

test('normal changes go to CAB when no group is set', () => {
  const c = newChange({ type: 'normal' });
  assert.equal(c.approval, 'requested');
  assert.equal(c.assignment_group, 'g_cab');
});

test('normal changes keep a group that was already chosen', () => {
  assert.equal(newChange({ type: 'normal', assignment_group: 'g_network' }).assignment_group, 'g_network');
});

test('emergency without justification is blocked', () => {
  assert.equal(newChange({ type: 'emergency' }), null);
  assert.deepEqual(rt.state.errorMessages, ['Emergency changes need a justification.']);
});

test('emergency with justification is requested', () => {
  assert.equal(newChange({ type: 'emergency', justification: 'Email down campus-wide' }).approval, 'requested');
});
