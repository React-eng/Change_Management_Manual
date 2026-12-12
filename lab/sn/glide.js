// A small imitation of ServiceNow's server-side APIs:
// GlideRecord, GlideElement (fields), GlideAggregate, gs, and business rules.
// It covers what the exercises need. It is NOT the real platform: behaviour is
// close enough to practise with, and differences are noted in comments.

const db = require('./db');
const { state, hasRole, rolesOf } = require('./state');

const NOW = '2026-12-10 12:00:00';

// Variables that hold references (so getDisplayValue() can show a name).
const VARIABLE_REFS = { requested_for: 'sys_user', manager: 'sys_user' };

// ---------- helpers ----------
function isNum(v) {
  return v !== '' && v !== null && v !== undefined && !isNaN(Number(v));
}
function normalize(v) {
  if (v === true) return 'true';
  if (v === false) return 'false';
  if (v === null || v === undefined) return '';
  if (typeof v === 'object' && v.__isElement) return v.toString();
  if (typeof v === 'object' && v.__isGlideRecord) return v.getUniqueValue() || '';
  return String(v);
}
function compare(a, b) {
  if (isNum(a) && isNum(b)) return Number(a) - Number(b);
  a = normalize(a);
  b = normalize(b);
  return a < b ? -1 : a > b ? 1 : 0;
}
function resolvePath(tableName, rec, path) {
  const parts = path.split('.');
  let t = tableName;
  let r = rec;
  for (let i = 0; i < parts.length; i++) {
    if (!r) return '';
    const f = parts[i];
    if (i === parts.length - 1) return r[f] === undefined ? '' : r[f];
    const refTable = db.SCHEMA[t].refs[f];
    if (!refTable) return '';
    r = db.findById(refTable, r[f]);
    t = refTable;
  }
  return '';
}
function matches(actual, op, expected) {
  const a = actual === undefined || actual === null ? '' : String(actual);
  switch (op) {
    case '=':
      return a === normalize(expected) || (isNum(a) && isNum(expected) && Number(a) === Number(expected));
    case '!=':
      return !matches(a, '=', expected);
    case '>':
      return a !== '' && compare(a, expected) > 0;
    case '>=':
      return a !== '' && compare(a, expected) >= 0;
    case '<':
      return a !== '' && compare(a, expected) < 0;
    case '<=':
      return a !== '' && compare(a, expected) <= 0;
    case 'IN':
    case 'NOT IN': {
      const list = Array.isArray(expected) ? expected.map(normalize) : normalize(expected).split(',');
      const found = list.includes(a);
      return op === 'IN' ? found : !found;
    }
    case 'CONTAINS':
    case 'LIKE':
      return a.toLowerCase().includes(normalize(expected).toLowerCase());
    case 'DOES NOT CONTAIN':
      return !a.toLowerCase().includes(normalize(expected).toLowerCase());
    case 'STARTSWITH':
      return a.toLowerCase().startsWith(normalize(expected).toLowerCase());
    case 'ISEMPTY':
      return a === '';
    case 'ISNOTEMPTY':
      return a !== '';
    default:
      throw new Error('Operator not supported in this playground: ' + op);
  }
}
function fmt(args) {
  let msg = String(args[0]);
  args.slice(1).forEach((v, i) => {
    msg = msg.split('{' + i + '}').join(normalize(v));
  });
  return msg;
}
function copyRec(r) {
  if (!r) return null;
  const c = { ...r };
  if (r._variables) c._variables = { ...r._variables };
  return c;
}

// ---------- GlideElement (a field on a record) ----------
function makeElement(getRec, getPrev, tableName, field, owner) {
  const refTable = db.SCHEMA[tableName] ? db.SCHEMA[tableName].refs[field] : undefined;
  const value = () => {
    const r = getRec();
    return r && r[field] !== undefined ? String(r[field]) : '';
  };
  const el = {
    __isElement: true,
    toString: () => value(),
    valueOf: () => value(),
    toJSON: () => value(),
    [Symbol.toPrimitive]: () => value(),
    getName: () => field,
    getTableName: () => tableName,
    nil: () => value() === '',
    getDisplayValue: () => {
      if (refTable) return db.displayOf(refTable, db.findById(refTable, value()));
      return value();
    },
    getRefRecord: () => {
      const gr = new GlideRecord(refTable || tableName);
      if (refTable && value()) gr.get(value());
      return gr;
    },
    changes: () => {
      const prev = getPrev();
      if (!prev) return value() !== '';
      return normalize(prev[field]) !== value();
    },
    changesTo: (v) => el.changes() && value() === normalize(v),
    changesFrom: (v) => {
      const prev = getPrev();
      return el.changes() && !!prev && normalize(prev[field]) === normalize(v);
    },
    setValue: (v) => {
      if (owner) owner.setValue(field, v);
    },
    setDisplayValue: (v) => {
      if (!owner) return;
      if (refTable) {
        const disp = db.SCHEMA[refTable].display;
        const hit = db.table(refTable).find((r) => r[disp] === String(v));
        owner.setValue(field, hit ? hit.sys_id : '');
      } else owner.setValue(field, v);
    },
  };
  return new Proxy(el, {
    get(target, prop) {
      if (typeof prop === 'symbol' || prop in target) return target[prop];
      if (prop === 'then') return undefined;
      // Dot-walking: current.caller_id.manager
      if (!refTable) return undefined;
      const ref = db.findById(refTable, value());
      return makeElement(() => ref, () => ref, refTable, prop, null);
    },
  });
}

function makeVariables(gr) {
  const vars = () => {
    if (!gr._rec) return {};
    if (!gr._rec._variables) gr._rec._variables = {};
    return gr._rec._variables;
  };
  return new Proxy({}, {
    get(_t, name) {
      if (typeof name === 'symbol' || name === 'then' || name === 'toJSON') return undefined;
      const refTable = VARIABLE_REFS[name];
      const val = () => (vars()[name] === undefined ? '' : String(vars()[name]));
      const el = {
        __isElement: true,
        toString: val,
        valueOf: val,
        toJSON: val,
        [Symbol.toPrimitive]: val,
        nil: () => val() === '',
        getDisplayValue: () => (refTable ? db.displayOf(refTable, db.findById(refTable, val())) : val()),
        setValue: (v) => { vars()[name] = normalize(v); },
      };
      return el;
    },
    set(_t, name, v) {
      vars()[name] = normalize(v);
      return true;
    },
  });
}

// ---------- business rules ----------
function runRules(tableName, when, op, current, previous) {
  const list = state.rules
    .filter((r) => r.table === tableName && r.when === when && r[op])
    .sort((a, b) => (a.order || 100) - (b.order || 100));
  for (const rule of list) {
    if (rule.condition && !rule.condition(current, previous)) continue;
    rule.run(current, previous);
  }
}

// ---------- GlideRecord ----------
class GlideRecord {
  constructor(tableName) {
    if (!db.SCHEMA[tableName]) throw new Error('Invalid table name: ' + tableName);
    this.__isGlideRecord = true;
    this._table = tableName;
    this._conds = [];
    this._order = [];
    this._limit = null;
    this._rows = null;
    this._idx = -1;
    this._rec = null;
    this._prev = null;
    this._isNew = false;
    this._abort = false;
    this._workflow = true;
    this._op = null;
    const proxy = new Proxy(this, {
      get(target, prop) {
        if (typeof prop === 'symbol' || prop in target) return target[prop];
        if (prop === 'then' || prop === 'inspect') return undefined;
        if (prop === 'variables') return makeVariables(target);
        return makeElement(() => target._rec, () => target._prev, target._table, prop, proxy);
      },
      set(target, prop, value) {
        if (typeof prop === 'symbol' || prop.startsWith('_') || prop in target) {
          target[prop] = value;
        } else if (prop !== 'variables') {
          target.setValue(prop, value);
        }
        return true;
      },
    });
    this._proxy = proxy;
    return proxy;
  }

  // --- building a query ---
  addQuery(field, op, value) {
    if (arguments.length === 1) return this.addEncodedQuery(field);
    if (arguments.length === 2) {
      value = op;
      op = '=';
    }
    const cond = [{ field, op: String(op).toUpperCase(), value }];
    this._conds.push(cond);
    return {
      addOrCondition(f, o, v) {
        if (arguments.length === 2) {
          v = o;
          o = '=';
        }
        cond.push({ field: f, op: String(o).toUpperCase(), value: v });
        return this;
      },
    };
  }
  addEncodedQuery(q) {
    const re = /^([a-z0-9_.]+?)(ISNOTEMPTY|ISEMPTY|!=|>=|<=|=|>|<|LIKE|STARTSWITH|NOT IN|IN)(.*)$/;
    String(q).split('^').filter(Boolean).forEach((token) => {
      let isOr = false;
      if (token.startsWith('ORDERBYDESC')) return this.orderByDesc(token.slice(11));
      if (token.startsWith('ORDERBY')) return this.orderBy(token.slice(7));
      if (token.startsWith('OR')) {
        isOr = true;
        token = token.slice(2);
      }
      const m = token.match(re);
      if (!m) throw new Error('Could not read encoded query part: ' + token);
      const p = { field: m[1], op: m[2] === 'LIKE' ? 'CONTAINS' : m[2], value: m[3] };
      if (isOr && this._conds.length) this._conds[this._conds.length - 1].push(p);
      else this._conds.push([p]);
    });
  }
  addNullQuery(f) { this.addQuery(f, 'ISEMPTY', ''); }
  addNotNullQuery(f) { this.addQuery(f, 'ISNOTEMPTY', ''); }
  addActiveQuery() { this.addQuery('active', true); }
  orderBy(f) { this._order.push({ f, desc: false }); }
  orderByDesc(f) { this._order.push({ f, desc: true }); }
  setLimit(n) { this._limit = Number(n); }

  _filter() {
    return db.table(this._table).filter((r) =>
      this._conds.every((c) => c.some((p) => matches(resolvePath(this._table, r, p.field), p.op, p.value))));
  }
  query() {
    let rows = this._filter();
    if (this._order.length) {
      rows = rows.slice().sort((a, b) => {
        for (const o of this._order) {
          const c = compare(resolvePath(this._table, a, o.f), resolvePath(this._table, b, o.f));
          if (c !== 0) return o.desc ? -c : c;
        }
        return 0;
      });
    }
    if (this._limit !== null) rows = rows.slice(0, this._limit);
    this._rows = rows;
    this._idx = -1;
    this._rec = null;
  }
  hasNext() { return !!this._rows && this._idx + 1 < this._rows.length; }
  next() {
    if (!this.hasNext()) return false;
    this._idx += 1;
    this._load(this._rows[this._idx]);
    return true;
  }
  _load(r) {
    this._rec = copyRec(r);
    this._prev = copyRec(r);
    this._isNew = false;
  }
  get(a, b) {
    const r = b === undefined
      ? db.findById(this._table, normalize(a))
      : db.table(this._table).find((x) => (x[a] === undefined ? '' : x[a]) === normalize(b));
    if (!r) {
      this._rec = null;
      return false;
    }
    this._load(r);
    return true;
  }
  getRowCount() { return this._rows ? this._rows.length : 0; }

  // --- reading and writing fields ---
  initialize() {
    this._rec = {};
    this._prev = null;
    this._isNew = true;
  }
  newRecord() { this.initialize(); }
  isNewRecord() { return this._isNew; }
  isValidRecord() { return !!this._rec && !this._isNew && !!db.findById(this._table, this._rec.sys_id); }
  getValue(f) {
    if (!this._rec) return null;
    const v = f.includes('.') ? resolvePath(this._table, this._rec, f) : this._rec[f];
    return v === undefined || v === '' ? null : String(v);
  }
  setValue(f, v) {
    if (!this._rec) this.initialize();
    this._rec[f] = normalize(v);
  }
  getDisplayValue(f) {
    if (!this._rec) return '';
    if (!f) return db.displayOf(this._table, this._rec);
    return this._proxy[f].getDisplayValue();
  }
  getUniqueValue() { return this._rec ? this._rec.sys_id || null : null; }
  getTableName() { return this._table; }
  getRecordClassName() { return this._table; }
  setAbortAction(b) { this._abort = !!b; }
  setWorkflow(b) { this._workflow = !!b; }
  autoSysFields() {}
  operation() { return this._op; }

  // --- saving ---
  insert() {
    if (!this._rec) this.initialize();
    const schema = db.SCHEMA[this._table];
    const rec = this._rec;
    this._op = 'insert';
    this._abort = false;
    if (!rec.sys_id) rec.sys_id = db.newSysId();
    if (schema.prefix && !rec.number) rec.number = db.nextNumber(this._table);
    if (schema.task) {
      if (rec.active === undefined) rec.active = 'true';
      if (rec.state === undefined) rec.state = '1';
    }
    if (!rec.opened_by && schema.task) rec.opened_by = state.userId;
    rec.sys_created_on = rec.sys_created_on || db.nextTimestamp();
    rec.sys_updated_on = rec.sys_created_on;
    this._isNew = true;
    if (this._workflow) runRules(this._table, 'before', 'insert', this._proxy, null);
    if (this._abort) {
      if (!state.errorMessages.length) state.errorMessages.push('Invalid insert');
      return null;
    }
    const stored = copyRec(rec);
    db.table(this._table).push(stored);
    this._isNew = false;
    if (this._workflow) runRules(this._table, 'after', 'insert', this._proxy, null);
    this._prev = copyRec(db.findById(this._table, rec.sys_id));
    return rec.sys_id;
  }
  update() {
    if (!this._rec) return null;
    if (this._isNew) return this.insert();
    this._op = 'update';
    this._abort = false;
    const previous = snapshot(this._table, this._prev);
    if (this._workflow) runRules(this._table, 'before', 'update', this._proxy, previous);
    if (this._abort) {
      if (!state.errorMessages.length) state.errorMessages.push('Invalid update');
      return null;
    }
    this._rec.sys_updated_on = db.nextTimestamp();
    const rows = db.table(this._table);
    const i = rows.findIndex((r) => r.sys_id === this._rec.sys_id);
    if (i === -1) return null;
    rows[i] = copyRec(this._rec);
    if (this._workflow) runRules(this._table, 'after', 'update', this._proxy, previous);
    this._prev = copyRec(rows[i]);
    return this._rec.sys_id;
  }
  deleteRecord() {
    if (!this._rec) return false;
    const rows = db.table(this._table);
    const i = rows.findIndex((r) => r.sys_id === this._rec.sys_id);
    if (i === -1) return false;
    rows.splice(i, 1);
    return true;
  }
  deleteMultiple() {
    const ids = new Set(this._filter().map((r) => r.sys_id));
    const rows = db.table(this._table);
    for (let i = rows.length - 1; i >= 0; i--) if (ids.has(rows[i].sys_id)) rows.splice(i, 1);
  }
}

// A read-only copy used as "previous" in business rules.
function snapshot(tableName, rec) {
  const gr = new GlideRecord(tableName);
  gr._rec = copyRec(rec);
  gr._prev = copyRec(rec);
  return gr;
}

// ---------- GlideAggregate ----------
class GlideAggregate extends GlideRecord {
  constructor(tableName) {
    super(tableName);
    this._aggs = [];
    this._groups = [];
  }
  addAggregate(type, field) { this._aggs.push({ type: String(type).toUpperCase(), field: field || null }); }
  groupBy(f) { this._groups.push(f); }
  query() {
    const rows = this._filter();
    const groups = new Map();
    if (!this._groups.length) groups.set('all', { rec: {}, rows });
    else {
      for (const r of rows) {
        const key = this._groups.map((g) => resolvePath(this._table, r, g)).join('|');
        if (!groups.has(key)) {
          const rec = {};
          this._groups.forEach((g) => { rec[g] = resolvePath(this._table, r, g); });
          groups.set(key, { rec, rows: [] });
        }
        groups.get(key).rows.push(r);
      }
    }
    const out = [];
    for (const { rec, rows: grp } of groups.values()) {
      const agg = {};
      for (const a of this._aggs) {
        const key = a.field ? a.type + ':' + a.field : a.type;
        const nums = a.field ? grp.map((r) => Number(r[a.field] || 0)) : [];
        if (a.type === 'COUNT') agg[key] = grp.length;
        else if (a.type === 'SUM') agg[key] = nums.reduce((s, n) => s + n, 0);
        else if (a.type === 'MIN') agg[key] = nums.length ? Math.min(...nums) : '';
        else if (a.type === 'MAX') agg[key] = nums.length ? Math.max(...nums) : '';
        else if (a.type === 'AVG') agg[key] = nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : '';
      }
      out.push({ ...rec, _agg: agg });
    }
    this._rows = out;
    this._idx = -1;
    this._rec = null;
  }
  _load(r) {
    this._rec = r;
    this._prev = r;
    this._isNew = false;
  }
  getAggregate(type, field) {
    if (!this._rec) return null;
    const key = field ? String(type).toUpperCase() + ':' + field : String(type).toUpperCase();
    const v = this._rec._agg[key];
    return v === undefined ? null : String(v);
  }
}

// ---------- gs ----------
function userRecord() {
  return db.findById('sys_user', state.userId);
}
const gs = {
  info: (...a) => { state.logs.push({ level: 'info', message: fmt(a) }); },
  warn: (...a) => { state.logs.push({ level: 'warn', message: fmt(a) }); },
  error: (...a) => { state.logs.push({ level: 'error', message: fmt(a) }); },
  debug: (...a) => { state.logs.push({ level: 'debug', message: fmt(a) }); },
  log: (msg) => { state.logs.push({ level: 'info', message: normalize(msg) }); },
  print: (msg) => { state.logs.push({ level: 'info', message: normalize(msg) }); },
  getUserID: () => state.userId,
  getUserName: () => (userRecord() || {}).user_name || '',
  getUserDisplayName: () => (userRecord() || {}).name || '',
  hasRole: (role) => hasRole(state.userId, role),
  getUser: () => ({
    getID: () => state.userId,
    getName: () => (userRecord() || {}).user_name || '',
    getDisplayName: () => (userRecord() || {}).name || '',
    getManagerID: () => (userRecord() || {}).manager || '',
    hasRole: (role) => hasRole(state.userId, role),
    getRoles: () => [...rolesOf(state.userId)],
    isMemberOf: (group) => db.table('sys_user_grmember').some((m) => {
      if (m.user !== state.userId) return false;
      const g = db.findById('sys_user_group', m.group);
      return m.group === group || (g && g.name === group);
    }),
  }),
  getProperty: (name, def) => (state.properties[name] !== undefined ? state.properties[name] : def === undefined ? null : def),
  setProperty: (name, value) => { state.properties[name] = normalize(value); },
  addInfoMessage: (m) => { state.infoMessages.push(normalize(m)); },
  addErrorMessage: (m) => { state.errorMessages.push(normalize(m)); },
  eventQueue: (name, gr, parm1, parm2) => {
    state.events.push({
      name,
      table: gr ? gr.getTableName() : '',
      sys_id: gr ? gr.getUniqueValue() : '',
      parm1: normalize(parm1),
      parm2: normalize(parm2),
    });
  },
  nowDateTime: () => NOW,
  nil: (v) => v === null || v === undefined || normalize(v) === '',
  getMessage: (m) => m,
};

module.exports = { GlideRecord, GlideAggregate, gs, NOW };
