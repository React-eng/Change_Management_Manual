const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const h = require('./helpers');
const BR = '2-fulfillment/07-task-short-description.br.js';

beforeEach(() => {
  rt.freshEnv();
  rt.addBusinessRule(BR, { table: 'sc_task', when: 'before', insert: true });
});

const desc = (taskId) => rt.db.findById('sc_task', taskId).short_description;

test('uses the label for a known software code', () => {
  const ritm = h.makeRitm('u_jane', { software_name: 'matlab' });
  assert.equal(desc(h.makeTask(ritm)), 'Install MATLAB for Jane Doe');
});

test('uses other_software when "other" was picked', () => {
  const ritm = h.makeRitm('u_sam', { software_name: 'other', other_software: 'Blender' });
  assert.equal(desc(h.makeTask(ritm)), 'Install Blender for Sam Student');
});

test('leaves the description alone when there is no RITM', () => {
  assert.equal(desc(h.makeTask('')), 'Install software');
});
