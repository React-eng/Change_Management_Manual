const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const SI = '1-catalog-intake/04-SoftwareRequestService.script-include.js';

beforeEach(() => {
  rt.freshEnv();
  rt.loadScriptInclude(SI);
});

function submit(user, vars) {
  const Svc = rt.serverGlobal('SoftwareRequestService');
  return new Svc().submit(user, vars);
}

test('creates a REQ and a linked RITM and returns the RITM number', () => {
  const number = submit('u_jane', { software_name: 'matlab', cost: '300', justification: 'Lab work' });
  assert.match(String(number), /^RITM\d{7}$/);

  const ritm = new rt.GlideRecord('sc_req_item');
  assert.ok(ritm.get('number', number), 'RITM not found');
  assert.equal(ritm.getValue('requested_for'), 'u_jane');
  assert.equal(ritm.getValue('cat_item'), 'cat_software');
  assert.equal(ritm.getValue('short_description'), 'Request Software: matlab');

  const req = ritm.request.getRefRecord();
  assert.ok(req.isValidRecord(), 'RITM.request should point to a REQ');
  assert.equal(req.getValue('requested_for'), 'u_jane');
  assert.equal(req.getValue('short_description'), 'Software request');
});

test('stores the variables on the RITM', () => {
  const number = submit('u_jane', { software_name: 'other', other_software: 'Blender', cost: '0', justification: 'Animation class' });
  const ritm = new rt.GlideRecord('sc_req_item');
  ritm.get('number', number);
  assert.equal(String(ritm.variables.software_name), 'other');
  assert.equal(String(ritm.variables.other_software), 'Blender');
  assert.equal(String(ritm.variables.cost), '0');
  assert.equal(String(ritm.variables.justification), 'Animation class');
});

test('unknown user: returns null and creates nothing', () => {
  assert.equal(submit('not_a_user', { software_name: 'visio', cost: '10' }), null);
  assert.equal(rt.db.table('sc_request').length, 0);
  assert.equal(rt.db.table('sc_req_item').length, 0);
});
