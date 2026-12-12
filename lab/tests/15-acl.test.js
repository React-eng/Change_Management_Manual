const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const rt = require('../sn/runtime');
const h = require('./helpers');
const ACL = '5-security/15-acl-read-justification.acl.js';

let ritmId;
beforeEach(() => {
  rt.freshEnv();
  ritmId = h.makeRitm('u_jane', { justification: 'CAD course' });
});

const canRead = (user) => rt.runAcl(ACL, { table: 'sc_req_item', sysId: ritmId, user });

test('the requester can read it', () => assert.equal(canRead('u_jane'), true));
test("the requester's manager can read it", () => assert.equal(canRead('u_mark'), true));
test('itil users (via group role) can read it', () => assert.equal(canRead('u_ravi'), true));
test('admins can read it', () => assert.equal(canRead('admin'), true));
test('anyone else cannot', () => assert.equal(canRead('u_sam'), false));
