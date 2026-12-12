const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const h = require('./helpers');
const BR = '2-fulfillment/05-create-approvals.br.js';

beforeEach(() => {
  rt.freshEnv();
  rt.addBusinessRule(BR, { table: 'sc_req_item', when: 'after', insert: true });
});

const approvers = (id) => h.approvalsFor(id).map((a) => a.approver).sort();

test('cheap request: one approval for the manager', () => {
  const id = h.makeRitm('u_jane', { cost: '200' });
  assert.deepEqual(approvers(id), ['u_mark']);
  assert.equal(h.approvalsFor(id)[0].state, 'requested');
});

test('over $500: manager + every Software Licensing member', () => {
  const id = h.makeRitm('u_jane', { cost: '900' });
  assert.deepEqual(approvers(id), ['u_lena', 'u_mark', 'u_omar']);
});

test('exactly $500 does not need licensing approval', () => {
  const id = h.makeRitm('u_jane', { cost: '500' });
  assert.deepEqual(approvers(id), ['u_mark']);
});

test('no manager: logs a warning and creates no manager approval', () => {
  const id = h.makeRitm('u_sam', { cost: '50' });
  assert.deepEqual(approvers(id), []);
  const warn = rt.state.logs.find((l) => l.level === 'warn');
  assert.ok(warn, 'expected gs.warn(...)');
  assert.match(warn.message, /No manager for Sam Student on RITM\d{7}/);
});
