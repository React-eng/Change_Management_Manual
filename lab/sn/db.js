// In-memory "database" that imitates a few ServiceNow tables.
// Real ServiceNow sys_ids are 32-character hex strings. Seed records here use
// readable ids (like "u_jane") so tests and debugging are easier to follow.

const crypto = require('crypto');

const TASK_REFS = {
  assignment_group: 'sys_user_group',
  assigned_to: 'sys_user',
  opened_by: 'sys_user',
  cmdb_ci: 'cmdb_ci',
};

const SCHEMA = {
  sys_user: { display: 'name', refs: { manager: 'sys_user', department: 'cmn_department' } },
  sys_user_group: { display: 'name', refs: { manager: 'sys_user' } },
  sys_user_grmember: { display: 'sys_id', refs: { user: 'sys_user', group: 'sys_user_group' } },
  cmn_department: { display: 'name', refs: {} },
  cmdb_ci: { display: 'name', refs: {} },
  sc_cat_item: { display: 'name', refs: {} },
  incident: { display: 'number', prefix: 'INC', task: true, refs: { ...TASK_REFS, caller_id: 'sys_user' } },
  change_request: { display: 'number', prefix: 'CHG', task: true, refs: { ...TASK_REFS, requested_by: 'sys_user' } },
  sc_request: { display: 'number', prefix: 'REQ', task: true, refs: { ...TASK_REFS, requested_for: 'sys_user' } },
  sc_req_item: {
    display: 'number', prefix: 'RITM', task: true,
    refs: { ...TASK_REFS, request: 'sc_request', cat_item: 'sc_cat_item', requested_for: 'sys_user' },
  },
  sc_task: { display: 'number', prefix: 'SCTASK', task: true, refs: { ...TASK_REFS, request_item: 'sc_req_item' } },
  // In real ServiceNow "sysapproval" points to any task. Here it points to sc_req_item.
  sysapproval_approver: { display: 'sys_id', refs: { approver: 'sys_user', sysapproval: 'sc_req_item' } },
};

let tables = {};
let counters = {};
let clock = 0;

function pad(n, len) {
  return String(n).padStart(len, '0');
}

// Deterministic timestamps: every insert is one minute after the previous one.
function nextTimestamp() {
  clock += 1;
  const d = new Date(Date.UTC(2026, 0, 5, 8, 0, 0) + clock * 60000);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

function newSysId() {
  return crypto.randomBytes(16).toString('hex');
}

function nextNumber(table) {
  const prefix = SCHEMA[table].prefix;
  counters[table] = (counters[table] || 10000) + 1;
  return prefix + pad(counters[table], 7);
}

function rawInsert(table, values) {
  const rec = { ...values };
  for (const k of Object.keys(rec)) {
    if (rec[k] === null || rec[k] === undefined) rec[k] = '';
    else if (k !== '_variables') rec[k] = String(rec[k]);
  }
  if (!rec.sys_id) rec.sys_id = newSysId();
  if (!rec.sys_created_on) rec.sys_created_on = nextTimestamp();
  rec.sys_updated_on = rec.sys_created_on;
  if (SCHEMA[table].prefix && !rec.number) rec.number = nextNumber(table);
  if (SCHEMA[table].task) {
    if (rec.active === undefined) rec.active = 'true';
    if (rec.state === undefined) rec.state = '1';
  }
  tables[table].push(rec);
  return rec;
}

function seed() {
  const u = (sys_id, name, extra = {}) => rawInsert('sys_user', { sys_id, name, user_name: sys_id.replace('u_', ''), roles: '', ...extra });
  rawInsert('cmn_department', { sys_id: 'd_it', name: 'Information Technology' });
  rawInsert('cmn_department', { sys_id: 'd_eng', name: 'Engineering Technologies' });

  u('admin', 'System Administrator', { roles: 'admin' });
  u('u_mark', 'Mark Lee', { department: 'd_eng', email: 'mark.lee@example.edu' });
  u('u_jane', 'Jane Doe', { manager: 'u_mark', department: 'd_eng', phone: '843-555-0100', email: 'jane.doe@example.edu' });
  u('u_sam', 'Sam Student', { mobile_phone: '843-555-0199' });
  u('u_ravi', 'Ravi Patel', { department: 'd_it', manager: 'u_tina' });
  u('u_tina', 'Tina Brooks', { department: 'd_it', roles: 'change_manager' });
  u('u_lena', 'Lena Cruz', { department: 'd_it' });
  u('u_omar', 'Omar Hassan', { department: 'd_it' });

  const g = (sys_id, name, roles, manager) => rawInsert('sys_user_group', { sys_id, name, roles, manager });
  g('g_desktop', 'Desktop Support', 'itil', 'u_tina');
  g('g_licensing', 'Software Licensing', 'itil', 'u_tina');
  g('g_servicedesk', 'Service Desk', 'itil', 'u_tina');
  g('g_network', 'Network', 'itil', 'u_tina');
  g('g_cab', 'Change Advisory Board', '', 'u_tina');

  const m = (user, group) => rawInsert('sys_user_grmember', { user, group });
  m('u_ravi', 'g_desktop');
  m('u_lena', 'g_licensing');
  m('u_omar', 'g_licensing');
  m('u_ravi', 'g_servicedesk');
  m('u_tina', 'g_cab');

  rawInsert('cmdb_ci', { sys_id: 'ci_labpcs', name: 'Lab PCs - Building 920' });
  rawInsert('cmdb_ci', { sys_id: 'ci_email', name: 'Email Server' });
  rawInsert('cmdb_ci', { sys_id: 'ci_portal', name: 'Student Portal' });

  rawInsert('sc_cat_item', { sys_id: 'cat_software', name: 'Request Software', price: '0' });

  const inc = (priority, group, desc, active = 'true') =>
    rawInsert('incident', { priority, assignment_group: group, short_description: desc, active, caller_id: 'u_jane' });
  inc('1', 'g_network', 'Campus Wi-Fi down in Building 920');
  inc('3', 'g_desktop', 'Printer jam in library');
  inc('1', 'g_servicedesk', 'Student Portal login failing');
  inc('2', 'g_desktop', 'Projector not working in room 114');
  inc('1', 'g_network', 'VPN unreachable for staff');
  inc('1', 'g_network', 'Old outage (resolved)', 'false');
  inc('4', 'g_servicedesk', 'Password reset question');
  inc('1', '', 'Unassigned P1 - phones down');

  const chg = (sys_id, ci, start, end, extra = {}) =>
    rawInsert('change_request', { sys_id, cmdb_ci: ci, start_date: start, end_date: end, type: 'normal', risk: '3', ...extra });
  chg('chg_a', 'ci_labpcs', '2026-12-12 08:00:00', '2026-12-12 10:00:00', { short_description: 'Reimage lab PCs' });
  chg('chg_b', 'ci_labpcs', '2026-12-14 08:00:00', '2026-12-14 09:00:00', { short_description: 'Patch lab PCs' });
  chg('chg_c', 'ci_email', '2026-12-12 09:00:00', '2026-12-12 11:00:00', { short_description: 'Email server upgrade' });
  chg('chg_d', 'ci_labpcs', '2026-12-12 09:30:00', '2026-12-12 09:45:00',
    { short_description: 'Cancelled lab change', state: '4', active: 'false' });
}

function reset() {
  tables = {};
  for (const t of Object.keys(SCHEMA)) tables[t] = [];
  counters = {};
  clock = 0;
  seed();
}

function table(name) {
  if (!tables[name]) throw new Error('Invalid table name: ' + name);
  return tables[name];
}

function findById(tableName, sysId) {
  return table(tableName).find((r) => r.sys_id === sysId) || null;
}

function displayOf(tableName, rec) {
  if (!rec) return '';
  return rec[SCHEMA[tableName].display] || '';
}

reset();

module.exports = { SCHEMA, reset, table, findById, displayOf, rawInsert, nextTimestamp, newSysId, nextNumber };
