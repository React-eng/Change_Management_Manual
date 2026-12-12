const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const h = require('./helpers');
const SI = '2-fulfillment/06-FulfillmentFlow.script-include.js';

let flow;
beforeEach(() => {
  rt.freshEnv();
  rt.loadScriptInclude(SI);
  const Flow = rt.serverGlobal('FulfillmentFlow');
  flow = new Flow();
});

const ritm = (id) => rt.db.findById('sc_req_item', id);
const tasks = (id) => rt.db.table('sc_task').filter((t) => t.request_item === id);

test('waiting while any approval is still requested', () => {
  const id = h.makeRitm('u_jane');
  h.addApproval(id, 'u_mark', 'approved');
  h.addApproval(id, 'u_lena', 'requested');
  assert.equal(flow.run(id), 'waiting');
  assert.equal(tasks(id).length, 0);
  assert.equal(ritm(id).state, '1');
});

test('rejected: closes the RITM incomplete and fires an event', () => {
  const id = h.makeRitm('u_jane');
  h.addApproval(id, 'u_mark', 'rejected');
  h.addApproval(id, 'u_lena', 'requested');
  assert.equal(flow.run(id), 'rejected');
  assert.equal(ritm(id).state, '4');
  assert.equal(ritm(id).active, 'false');
  assert.equal(ritm(id).approval, 'rejected');
  assert.deepEqual(rt.state.events.map((e) => [e.name, e.parm1]), [['software.request.rejected', 'u_jane']]);
  assert.equal(tasks(id).length, 0);
});

test('all approved: work in progress + one Desktop Support task', () => {
  const id = h.makeRitm('u_jane');
  h.addApproval(id, 'u_mark', 'approved');
  assert.equal(flow.run(id), 'fulfilling');
  assert.equal(ritm(id).state, '2');
  assert.equal(ritm(id).approval, 'approved');
  assert.equal(tasks(id).length, 1);
  assert.equal(tasks(id)[0].assignment_group, 'g_desktop');
});

test('running twice does not create a duplicate task', () => {
  const id = h.makeRitm('u_jane');
  h.addApproval(id, 'u_mark', 'approved');
  flow.run(id);
  flow.run(id);
  assert.equal(tasks(id).length, 1);
});

test('no approvals at all counts as approved', () => {
  const id = h.makeRitm('u_sam');
  assert.equal(flow.run(id), 'fulfilling');
});

test('unknown RITM returns not_found', () => {
  assert.equal(flow.run('missing'), 'not_found');
});
