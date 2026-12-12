// Runs ServiceNow-style script files inside a sandbox (Node's vm module) with the
// same global names ServiceNow gives you: GlideRecord, gs, current, previous,
// g_form, GlideAjax, sn_ws, request/response, answer, Class, AbstractAjaxProcessor.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const db = require('./db');
const { state, resetState, hasRole } = require('./state');
const { GlideRecord, GlideAggregate, gs } = require('./glide');

// Exercises live in ../exercises. `npm run check-solutions` points this at a
// copy where every TODO has been replaced by its solution.
const EXERCISE_DIR = process.env.SN_EXERCISE_DIR || path.join(__dirname, '..', 'exercises');

function exercisePath(rel) {
  return path.join(EXERCISE_DIR, rel);
}
function readExercise(rel) {
  return fs.readFileSync(exercisePath(rel), 'utf8');
}

// ---------- REST mock (sn_ws.RESTMessageV2) ----------
class RESTResponseV2 {
  constructor(status, body, error) {
    this._status = status;
    this._body = body;
    this._error = error || '';
  }
  getStatusCode() { return this._status; }
  getBody() { return this._body; }
  haveError() { return !!this._error || this._status >= 400 || this._status === 0; }
  getErrorMessage() { return this._error; }
  getHeader() { return 'application/json'; }
}
class RESTMessageV2 {
  constructor() {
    this._endpoint = '';
    this._method = 'get';
    this._headers = {};
    this._body = '';
    this._timeout = null;
  }
  setEndpoint(url) { this._endpoint = String(url); }
  setHttpMethod(m) { this._method = String(m).toLowerCase(); }
  setRequestHeader(k, v) { this._headers[k] = String(v); }
  setRequestBody(b) { this._body = String(b); }
  setHttpTimeout(ms) { this._timeout = ms; }
  setBasicAuth() {}
  setAuthenticationProfile() {}
  execute() {
    const call = { endpoint: this._endpoint, method: this._method, headers: { ...this._headers }, body: this._body };
    state.restCalls.push(call);
    const mock = state.restMocks.find((m) => m.endpoint === this._endpoint && (!m.method || m.method === this._method));
    if (!mock) return new RESTResponseV2(0, '', 'No route to host (no mock registered for ' + this._endpoint + ')');
    const res = mock.handler(call);
    if (res.throw) throw new Error(res.throw);
    const body = typeof res.body === 'string' ? res.body : JSON.stringify(res.body || {});
    return new RESTResponseV2(res.status || 200, body);
  }
  executeAsync() { return this.execute(); }
}

// ---------- Script include plumbing ----------
function AbstractAjaxProcessor(params) {
  this._params = params || {};
}
AbstractAjaxProcessor.prototype = {
  initialize: function (params) { this._params = params || {}; },
  getParameter: function (name) {
    return this._params[name] === undefined ? null : String(this._params[name]);
  },
  type: 'AbstractAjaxProcessor',
};
const Class = {
  create() {
    return function () {
      if (this.initialize) this.initialize.apply(this, arguments);
    };
  },
};

// One shared "server" sandbox per test, so script includes you load are visible
// to business rules and other scripts, just like on the platform.
let serverCtx = null;

function makeServerContext() {
  const ctx = vm.createContext({
    GlideRecord,
    GlideAggregate,
    gs,
    sn_ws: { RESTMessageV2 },
    Class,
    AbstractAjaxProcessor,
    JSON,
    Math,
    Date,
    console,
  });
  vm.runInContext(
    'Object.extendsObject = function (base, props) {' +
    '  var proto = Object.create(base.prototype);' +
    '  for (var k in props) proto[k] = props[k];' +
    '  return proto;' +
    '};',
    ctx,
  );
  return ctx;
}

function freshEnv(options = {}) {
  db.reset();
  resetState();
  serverCtx = makeServerContext();
  if (options.user) state.userId = options.user;
  return state;
}

function runServer(code, globals, filename) {
  Object.assign(serverCtx, globals || {});
  return vm.runInContext(code, serverCtx, { filename: filename || 'script.js' });
}

function loadScriptInclude(rel) {
  runServer(readExercise(rel), {}, rel);
}

function runServerScript(rel, globals) {
  return runServer(readExercise(rel), globals, rel);
}

// Register a script file as a business rule.
function addBusinessRule(rel, { table, when, insert = false, update = false, order = 100, condition }) {
  const code = readExercise(rel);
  state.rules.push({
    table, when, insert, update, order, condition,
    run: (current, previous) => runServer(code, { current, previous }, rel),
  });
}

// Register an inline JS function as a business rule (used by tests for setup).
function addRuleFn(fn, opts) {
  state.rules.push({ ...opts, run: fn });
}

function runAcl(rel, { table, sysId, user }) {
  const current = new GlideRecord(table);
  if (sysId) current.get(sysId);
  if (user) state.userId = user;
  runServer(readExercise(rel), { current, answer: false }, rel);
  return !!serverCtx.answer;
}

function runScriptedRest(rel, { body = {}, queryParams = {}, pathParams = {} } = {}) {
  const out = { status: 200, body: undefined, headers: {} };
  const request = { body: { data: body, dataString: JSON.stringify(body) }, queryParams, pathParams, getHeader: () => '' };
  const response = {
    setStatus: (s) => { out.status = Number(s); },
    setBody: (b) => { out.body = JSON.parse(JSON.stringify(b)); },
    setHeader: (k, v) => { out.headers[k] = v; },
    setContentType: (t) => { out.headers['Content-Type'] = t; },
  };
  runServer(readExercise(rel), { request, response }, rel);
  return out;
}

function mockRest(endpoint, handler, method) {
  state.restMocks.push({ endpoint, handler, method });
}

// ---------- Client side (browser) ----------
class GForm {
  constructor(values = {}) {
    this._values = {};
    this._display = {};
    this._mandatory = {};
    this._readOnly = {};
    this._fieldMsgs = {};
    this.errorMessages = [];
    this.infoMessages = [];
    for (const k of Object.keys(values)) this._values[k] = String(values[k]);
  }
  getValue(f) { return this._values[f] === undefined ? '' : this._values[f]; }
  setValue(f, v) { this._values[f] = v === null || v === undefined ? '' : String(v); }
  clearValue(f) { this._values[f] = ''; }
  setDisplay(f, b) { this._display[f] = !!b; }
  setVisible(f, b) { this._display[f] = !!b; }
  isVisible(f) { return this._display[f] !== false; }
  setMandatory(f, b) { this._mandatory[f] = !!b; }
  isMandatory(f) { return !!this._mandatory[f]; }
  setReadOnly(f, b) { this._readOnly[f] = !!b; }
  setReadonly(f, b) { this.setReadOnly(f, b); }
  isReadOnly(f) { return !!this._readOnly[f]; }
  addErrorMessage(m) { this.errorMessages.push(String(m)); }
  addInfoMessage(m) { this.infoMessages.push(String(m)); }
  clearMessages() { this.errorMessages = []; this.infoMessages = []; }
  showFieldMsg(f, m, type) { this._fieldMsgs[f] = { message: String(m), type: type || 'info' }; }
  hideFieldMsg(f) { delete this._fieldMsgs[f]; }
  fieldMessage(f) { return this._fieldMsgs[f] || null; }
  getReference(field, cb) {
    // Real getReference needs a table; here we look in sys_user, then any table.
    const id = this.getValue(field);
    const gr = new GlideRecord('sys_user');
    gr.get(id);
    setTimeout(() => cb(gr), 0);
  }
}

class GlideAjax {
  constructor(name) {
    this._name = name;
    this._params = {};
  }
  addParam(k, v) { this._params[k] = v === null || v === undefined ? '' : String(v); }
  _call() {
    const Cls = serverCtx[this._name];
    if (!Cls) throw new Error('Script include not found (did you load it?): ' + this._name);
    const obj = new Cls(this._params);
    if (!obj._params) obj._params = this._params; // in case initialize was overridden
    const method = this._params.sysparm_name;
    if (typeof obj[method] !== 'function') throw new Error(this._name + ' has no method ' + method);
    const result = obj[method]();
    return result === null || result === undefined ? '' : String(result);
  }
  getXMLAnswer(cb) {
    setTimeout(() => cb(this._call()), 0);
  }
  getXMLWait() { this._answer = this._call(); }
  getAnswer() { return this._answer; }
}

function loadClientScript(rel, { values = {}, user = 'admin' } = {}) {
  const g_form = new GForm(values);
  const g_user = {
    userID: user,
    hasRole: (r) => hasRole(user, r),
    getFullName: () => (db.findById('sys_user', user) || {}).name || '',
  };
  const ctx = vm.createContext({ g_form, g_user, GlideAjax, JSON, Math, console, alert: () => {} });
  vm.runInContext(readExercise(rel), ctx, { filename: rel });
  return {
    g_form,
    ctx,
    // Simulate the user changing a field: sets it, then calls onChange.
    change(field, newValue) {
      const oldValue = g_form.getValue(field);
      g_form.setValue(field, newValue);
      if (typeof ctx.onChange !== 'function') throw new Error('onChange() is not defined in ' + rel);
      return ctx.onChange({}, oldValue, String(newValue), false, false);
    },
    load() {
      if (typeof ctx.onLoad === 'function') ctx.onLoad();
      if (typeof ctx.onChange === 'function') ctx.onChange({}, '', '', true, false);
    },
    submit() {
      if (typeof ctx.onSubmit !== 'function') throw new Error('onSubmit() is not defined in ' + rel);
      return ctx.onSubmit();
    },
  };
}

// Wait for queued callbacks (GlideAjax / getReference) to finish.
function flush() {
  return new Promise((resolve) => setTimeout(resolve, 5));
}

module.exports = {
  freshEnv,
  state,
  db,
  GlideRecord,
  GlideAggregate,
  gs,
  loadScriptInclude,
  runServerScript,
  addBusinessRule,
  addRuleFn,
  runAcl,
  runScriptedRest,
  mockRest,
  loadClientScript,
  flush,
  serverGlobal: (name) => serverCtx[name],
  exercisePath,
};
