const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const h = require('./helpers');
const BR = '2-fulfillment/08-close-ritm-when-done.br.js';

beforeEach(() => {
  rt.freshEnv();
  rt.addBusinessRule(BR, { table: 'sc_task', when: 'after', update: true });
});

function closeTask(id) {
  const t = new rt.GlideRecord('sc_task');
  t.get(id);
  t.state = '3';
  t.active = false;
  t.update();
}
const ritm = (id) => rt.db.findById('sc_req_item', id);

test('closing the only task closes the RITM and fires an event', () => {
  const r = h.makeRitm('u_jane');
  closeTask(h.makeTask(r));
  assert.equal(ritm(r).state, '3');
  assert.equal(ritm(r).active, 'false');
  assert.deepEqual(rt.state.events.map((e) => [e.name, e.parm1]), [['software.request.fulfilled', 'u_jane']]);
});

test('RITM stays open while another task is still active', () => {
  const r = h.makeRitm('u_jane');
  const t1 = h.makeTask(r);
  const t2 = h.makeTask(r);
  closeTask(t1);
  assert.equal(ritm(r).state, '1');
  assert.equal(rt.state.events.length, 0);
  closeTask(t2);
  assert.equal(ritm(r).state, '3');
});

test('other updates to a task do nothing', () => {
  const r = h.makeRitm('u_jane');
  const id = h.makeTask(r);
  const t = new rt.GlideRecord('sc_task');
  t.get(id);
  t.work_notes = 'Waiting on license key';
  t.update();
  assert.equal(ritm(r).state, '1');
});
