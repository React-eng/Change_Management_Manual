// Small helpers used by several tests (not part of the exercises).
const rt = require('../sn/runtime');

function makeRitm(user, vars = {}) {
  const ritm = new rt.GlideRecord('sc_req_item');
  ritm.initialize();
  ritm.requested_for = user;
  ritm.cat_item = 'cat_software';
  ritm.short_description = 'Request Software';
  for (const k of Object.keys(vars)) ritm.variables[k] = vars[k];
  return ritm.insert();
}

function makeTask(ritmId, extra = {}) {
  const t = new rt.GlideRecord('sc_task');
  t.initialize();
  t.request_item = ritmId;
  t.assignment_group = 'g_desktop';
  t.short_description = 'Install software';
  for (const k of Object.keys(extra)) t.setValue(k, extra[k]);
  return t.insert();
}

function approvalsFor(ritmId) {
  return rt.db.table('sysapproval_approver').filter((a) => a.sysapproval === ritmId);
}

function setApprovals(ritmId, state) {
  approvalsFor(ritmId).forEach((a) => { a.state = state; });
}

function addApproval(ritmId, approver, state) {
  rt.db.rawInsert('sysapproval_approver', { sysapproval: ritmId, approver, state });
}

module.exports = { makeRitm, makeTask, approvalsFor, setApprovals, addApproval };
