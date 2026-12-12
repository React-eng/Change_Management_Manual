const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '6-integrations/16-call-to-incident.scripted-rest.js';

beforeEach(() => rt.freshEnv());

test('400 when phone is missing', () => {
  const res = rt.runScriptedRest(FILE, { body: { reason: 'help' } });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'phone is required' });
});

test('known caller (by phone): creates incident with caller and reason', () => {
  const res = rt.runScriptedRest(FILE, { body: { phone: '843-555-0100', reason: "Can't log in to the student portal" } });
  assert.equal(res.status, 201);
  assert.equal(res.body.caller, 'Jane Doe');
  const inc = rt.db.findById('incident', res.body.sys_id);
  assert.ok(inc, 'incident should exist');
  assert.equal(inc.number, res.body.number);
  assert.equal(inc.caller_id, 'u_jane');
  assert.equal(inc.contact_type, 'phone');
  assert.equal(inc.assignment_group, 'g_servicedesk');
  assert.equal(inc.short_description, "Can't log in to the student portal");
});

test('matches mobile_phone too', () => {
  const res = rt.runScriptedRest(FILE, { body: { phone: '843-555-0199' } });
  assert.equal(res.body.caller, 'Sam Student');
});

test('unknown caller: still creates the incident', () => {
  const res = rt.runScriptedRest(FILE, { body: { phone: '843-555-0000' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.caller, 'unknown');
  const inc = rt.db.findById('incident', res.body.sys_id);
  assert.equal(inc.caller_id || '', '');
  assert.equal(inc.short_description, 'Call from 843-555-0000');
});
