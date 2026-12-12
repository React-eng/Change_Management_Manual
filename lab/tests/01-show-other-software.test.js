const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '1-catalog-intake/01-show-other-software.client.js';

beforeEach(() => rt.freshEnv());

test('picking "other" shows other_software and makes it mandatory', () => {
  const form = rt.loadClientScript(FILE, { values: { software_name: 'matlab' } });
  form.change('software_name', 'other');
  assert.equal(form.g_form.isVisible('other_software'), true);
  assert.equal(form.g_form.isMandatory('other_software'), true);
});

test('picking anything else hides it, un-mandatories it and clears it', () => {
  const form = rt.loadClientScript(FILE, { values: { software_name: 'other', other_software: 'Blender' } });
  form.change('software_name', 'visio');
  assert.equal(form.g_form.isVisible('other_software'), false);
  assert.equal(form.g_form.isMandatory('other_software'), false);
  assert.equal(form.g_form.getValue('other_software'), '');
});

test('does nothing while the form is loading', () => {
  const form = rt.loadClientScript(FILE, { values: { other_software: 'Blender' } });
  form.ctx.onChange({}, '', 'visio', true);
  assert.equal(form.g_form.getValue('other_software'), 'Blender');
  assert.equal(form.g_form.isVisible('other_software'), true);
});
