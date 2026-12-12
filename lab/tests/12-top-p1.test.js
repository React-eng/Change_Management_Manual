const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const FILE = '4-queries/12-top-p1-incidents.server.js';

beforeEach(() => {
  rt.freshEnv();
  rt.runServerScript(FILE);
});

test('returns active P1s, newest first, limited', () => {
  const result = JSON.parse(JSON.stringify(rt.serverGlobal('getTopP1Incidents')(3)));
  assert.deepEqual(result, [
    { number: 'INC0010008', short_description: 'Unassigned P1 - phones down', group: '' },
    { number: 'INC0010005', short_description: 'VPN unreachable for staff', group: 'Network' },
    { number: 'INC0010003', short_description: 'Student Portal login failing', group: 'Service Desk' },
  ]);
});

test('never includes inactive incidents', () => {
  const result = rt.serverGlobal('getTopP1Incidents')(50);
  assert.equal(result.length, 4);
  assert.ok(!result.some((r) => String(r.number) === 'INC0010006'));
});
