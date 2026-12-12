const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const SI = '1-catalog-intake/03a-UserInfoAjax.script-include.js';
const CS = '1-catalog-intake/03b-fill-manager.client.js';

beforeEach(() => {
  rt.freshEnv();
  rt.loadScriptInclude(SI);
});

test('03a: script include returns manager info as JSON', () => {
  const Cls = rt.serverGlobal('UserInfoAjax');
  const si = new Cls({ sysparm_name: 'getUserInfo', sysparm_user: 'u_jane' });
  const info = JSON.parse(si.getUserInfo());
  assert.deepEqual(info, { manager: 'u_mark', managerName: 'Mark Lee', department: 'Engineering Technologies' });
});

test('03a: unknown user returns "{}"', () => {
  const Cls = rt.serverGlobal('UserInfoAjax');
  const si = new Cls({ sysparm_name: 'getUserInfo', sysparm_user: 'nobody' });
  assert.equal(si.getUserInfo(), '{}');
});

test('03b: changing requested_for fills manager and department', async () => {
  const form = rt.loadClientScript(CS);
  form.change('requested_for', 'u_jane');
  await rt.flush();
  assert.equal(form.g_form.getValue('manager'), 'u_mark');
  assert.equal(form.g_form.getValue('department'), 'Engineering Technologies');
});

test('03b: no manager clears the field and explains why', async () => {
  const form = rt.loadClientScript(CS, { values: { manager: 'u_mark' } });
  form.change('requested_for', 'u_sam');
  await rt.flush();
  assert.equal(form.g_form.getValue('manager'), '');
  const msg = form.g_form.fieldMessage('requested_for');
  assert.ok(msg, 'expected a field message on requested_for');
  assert.match(msg.message, /No manager on file/);
});
