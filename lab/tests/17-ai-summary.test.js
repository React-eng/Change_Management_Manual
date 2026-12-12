const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const SI = '6-integrations/17-AiSummary.script-include.js';
const URL = 'https://ai.example.com/summarize';

let ai;
let incId;
beforeEach(() => {
  rt.freshEnv();
  rt.loadScriptInclude(SI);
  ai = new (rt.serverGlobal('AiSummary'))();
  incId = rt.db.rawInsert('incident', {
    short_description: 'Lab printer offline',
    description: 'The printer in lab 920 shows offline for every student since the Windows update.',
  }).sys_id;
});

test('200: sends the description, saves work notes, returns the summary', () => {
  rt.mockRest(URL, () => ({ status: 200, body: { summary: 'Printer offline after update' } }));
  assert.equal(ai.summarize(incId), 'Printer offline after update');

  const call = rt.state.restCalls[0];
  assert.equal(call.method, 'post');
  assert.equal(call.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(call.body), { text: 'The printer in lab 920 shows offline for every student since the Windows update.' });
  assert.equal(rt.db.findById('incident', incId).work_notes, 'AI summary (review before use): Printer offline after update');
});

test('non-200: logs an error and returns null', () => {
  rt.mockRest(URL, () => ({ status: 500, body: 'oops' }));
  assert.equal(ai.summarize(incId), null);
  assert.ok(rt.state.logs.some((l) => l.level === 'error' && l.message === 'AI summary failed: HTTP 500'));
  assert.equal(rt.db.findById('incident', incId).work_notes || '', '');
});

test('exception: logs and returns null instead of crashing', () => {
  rt.mockRest(URL, () => ({ throw: 'Connection timed out' }));
  assert.equal(ai.summarize(incId), null);
  assert.ok(rt.state.logs.some((l) => l.level === 'error' && l.message === 'AI summary error: Connection timed out'));
});

test('missing incident returns null without calling the API', () => {
  assert.equal(ai.summarize('nope'), null);
  assert.equal(rt.state.restCalls.length, 0);
});
