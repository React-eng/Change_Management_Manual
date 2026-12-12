// End-to-end story using YOUR exercise files:
//   intake -> approvals -> fulfillment flow -> task -> close, plus a change and a phone call.
// Usage: npm run demo                 (your code)
//        npm run demo -- --solutions  (reference solutions)
const os = require('os');
const path = require('path');

if (process.argv.includes('--solutions')) {
  const { buildSolutions } = require('./solutions');
  const out = path.join(os.tmpdir(), 'sn-playground-solutions');
  buildSolutions(path.join(__dirname, '..', 'exercises'), out);
  process.env.SN_EXERCISE_DIR = out;
}
const rt = require('../sn/runtime');

const line = () => console.log('-'.repeat(64));
function step(title, fn) {
  try {
    fn();
  } catch (e) {
    console.log('\n  !! Stopped at "' + title + '": ' + e.message);
    console.log('     Finish that exercise, then run the demo again.\n');
    process.exit(1);
  }
}
function need(value, msg) {
  if (!value) throw new Error(msg);
  return value;
}

rt.freshEnv({ user: 'u_jane' });
rt.addBusinessRule('2-fulfillment/05-create-approvals.br.js', { table: 'sc_req_item', when: 'after', insert: true });
rt.addBusinessRule('2-fulfillment/07-task-short-description.br.js', { table: 'sc_task', when: 'before', insert: true });
rt.addBusinessRule('2-fulfillment/08-close-ritm-when-done.br.js', { table: 'sc_task', when: 'after', update: true });
rt.addBusinessRule('3-change-management/09-require-backout-plan.br.js', { table: 'change_request', when: 'before', insert: true, update: true });
rt.addBusinessRule('3-change-management/10-change-type-rules.br.js', { table: 'change_request', when: 'before', insert: true });

console.log('\n  CAMPUS SOFTWARE REQUEST — end-to-end demo');
line();

let ritmNumber;
let ritm;
step('Exercise 04 (intake)', () => {
  rt.loadScriptInclude('1-catalog-intake/04-SoftwareRequestService.script-include.js');
  const Svc = rt.serverGlobal('SoftwareRequestService');
  ritmNumber = need(new Svc().submit('u_jane', {
    software_name: 'matlab', cost: '850', justification: 'Needed for the Engineering Technologies capstone',
  }), 'submit() returned nothing');
  ritm = new rt.GlideRecord('sc_req_item');
  need(ritm.get('number', ritmNumber), 'RITM not found');
  console.log('  1. Jane Doe orders MATLAB ($850)        -> ' + ritm.request.getDisplayValue() + ' / ' + ritmNumber);
});

step('Exercise 05 (approvals)', () => {
  const approvals = rt.db.table('sysapproval_approver').filter((a) => a.sysapproval === ritm.getUniqueValue());
  need(approvals.length, 'no approvals were created');
  const names = approvals.map((a) => rt.db.findById('sys_user', a.approver).name);
  console.log('  2. Approvals requested                  -> ' + names.join(', '));
  approvals.forEach((a) => { a.state = 'approved'; });
  console.log('     ...everyone approves');
});

let taskId;
step('Exercise 06 (fulfillment flow) + 07 (task title)', () => {
  rt.loadScriptInclude('2-fulfillment/06-FulfillmentFlow.script-include.js');
  const Flow = rt.serverGlobal('FulfillmentFlow');
  const result = new Flow().run(ritm.getUniqueValue());
  need(result === 'fulfilling', 'flow returned "' + result + '" instead of "fulfilling"');
  const task = rt.db.table('sc_task').find((t) => t.request_item === ritm.getUniqueValue());
  need(task, 'no catalog task was created');
  taskId = task.sys_id;
  console.log('  3. Flow creates task for Desktop Support -> ' + task.number + ': "' + task.short_description + '"');
});

step('Exercise 08 (close RITM)', () => {
  const t = new rt.GlideRecord('sc_task');
  t.get(taskId);
  t.state = '3';
  t.active = false;
  t.update();
  const r = rt.db.findById('sc_req_item', ritm.getUniqueValue());
  need(r.state === '3', 'RITM did not close');
  console.log('  4. Ravi closes the task                 -> ' + ritmNumber + ' Closed Complete, event fired: ' +
    rt.state.events.map((e) => e.name).join(', '));
});

line();
step('Exercises 09 + 10 (change rules)', () => {
  const c = new rt.GlideRecord('change_request');
  c.initialize();
  c.type = 'normal';
  c.risk = '2';
  c.cmdb_ci = 'ci_labpcs';
  c.short_description = 'Install MATLAB on lab PCs';
  const blocked = c.insert();
  need(blocked === null, 'high-risk change without backout plan was allowed');
  console.log('  5. High-risk change, no backout plan    -> BLOCKED: ' + rt.state.errorMessages.slice(-1)[0]);
  c.backout_plan = 'Uninstall via SCCM and restore image';
  const id = need(c.insert(), 'change with backout plan was blocked');
  const saved = rt.db.findById('change_request', id);
  console.log('     With a backout plan                 -> ' + saved.number + ' saved, approval=' + saved.approval +
    ', group=' + rt.db.displayOf('sys_user_group', rt.db.findById('sys_user_group', saved.assignment_group)));
});

step('Exercise 16 (phone call -> incident)', () => {
  const res = rt.runScriptedRest('6-integrations/16-call-to-incident.scripted-rest.js', {
    body: { phone: '843-555-0199', reason: 'MATLAB license error in lab 920' },
  });
  need(res.status === 201, 'expected HTTP 201, got ' + res.status);
  console.log('  6. Contact center call from Sam         -> ' + res.body.number + ' for ' + res.body.caller);
});

line();
console.log(process.argv.includes('--solutions') ? '  Done (reference solutions).\n' : '  Done. Every step above ran YOUR ServiceNow scripts.\n');
