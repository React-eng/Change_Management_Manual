// Shared runtime state for one test: who is logged in, messages, logs, events,
// system properties, registered business rules and mocked REST endpoints.
const db = require('./db');

const state = {
  userId: 'admin',
  infoMessages: [],
  errorMessages: [],
  logs: [],
  events: [],
  properties: {},
  rules: [],
  restMocks: [],
  restCalls: [],
};

function resetState() {
  state.userId = 'admin';
  state.infoMessages = [];
  state.errorMessages = [];
  state.logs = [];
  state.events = [];
  state.properties = {
    'glide.servlet.uri': 'https://dev00000.service-now.com/',
    'x_playground.ai.endpoint': 'https://ai.example.com/summarize',
  };
  state.rules = [];
  state.restMocks = [];
  state.restCalls = [];
}

function rolesOf(userId) {
  const roles = new Set();
  const user = db.findById('sys_user', userId);
  if (!user) return roles;
  (user.roles || '').split(',').filter(Boolean).forEach((r) => roles.add(r.trim()));
  db.table('sys_user_grmember')
    .filter((m) => m.user === userId)
    .forEach((m) => {
      const g = db.findById('sys_user_group', m.group);
      if (g) (g.roles || '').split(',').filter(Boolean).forEach((r) => roles.add(r.trim()));
    });
  return roles;
}

function hasRole(userId, role) {
  const roles = rolesOf(userId);
  return roles.has('admin') || roles.has(role);
}

resetState();

module.exports = { state, resetState, rolesOf, hasRole };
