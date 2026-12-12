const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '1-catalog-intake/02-validate-on-submit.client.js';

beforeEach(() => rt.freshEnv());

test('blocks when cost is not a number and flags the field', () => {
  const form = rt.loadClientScript(FILE, { values: { cost: 'abc', justification: '' } });
  assert.equal(form.submit(), false);
  assert.ok(form.g_form.fieldMessage('cost'), 'expected a field message on cost');
  assert.equal(form.g_form.fieldMessage('cost').type, 'error');
});

test('blocks expensive requests with a short justification', () => {
  const form = rt.loadClientScript(FILE, { values: { cost: '900', justification: 'need it' } });
  assert.equal(form.submit(), false);
  assert.deepEqual(form.g_form.errorMessages, ['Requests over $500 need a justification of at least 20 characters.']);
});

test('allows expensive requests with a real justification', () => {
  const form = rt.loadClientScript(FILE, { values: { cost: '900', justification: 'Required for the CAD course this spring' } });
  assert.equal(form.submit(), true);
});

test('allows cheap requests without a justification', () => {
  const form = rt.loadClientScript(FILE, { values: { cost: '120', justification: '' } });
  assert.equal(form.submit(), true);
});
