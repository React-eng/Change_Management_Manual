/**
 * EXERCISE 04 — Intake: turn a form submission into REQ + RITM
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Script Include)
 *
 * BACKGROUND
 *   When someone orders from the catalog, ServiceNow creates:
 *     sc_request  (REQ)  - the "cart"
 *     sc_req_item (RITM) - one per item ordered, holding the variables
 *   The platform normally does this for you (cart API). Writing it by hand
 *   shows you understand how the records connect.
 *
 * GOAL
 *   Write submit(requestedForId, vars) where vars looks like:
 *     { software_name: 'matlab', other_software: '', cost: '300', justification: '...' }
 *   1. If requestedForId isn't a real sys_user, return null and create nothing.
 *   2. Create an sc_request with:
 *        requested_for = requestedForId
 *        short_description = 'Software request'
 *   3. Create an sc_req_item with:
 *        request          = the new REQ's sys_id
 *        cat_item         = 'cat_software'
 *        requested_for    = requestedForId
 *        short_description= 'Request Software: ' + vars.software_name
 *        variables        = software_name, other_software, cost, justification
 *   4. Return the RITM's number (e.g. "RITM0010001").
 *
 * HINTS
 *   var req = new GlideRecord('sc_request'); req.initialize(); req.field = value; var id = req.insert();
 *   Variables: ritm.variables.cost = vars.cost;
 *   After insert(), ritm.getValue('number') gives you the number.
 *
 * NOTE: exercise 05 adds a business rule that fires when this RITM is inserted.
 *
 * RUN THE TEST : npm run ex 04
 */
// ---- YOUR CODE START ----
var SoftwareRequestService = Class.create();
SoftwareRequestService.prototype = {
  initialize: function () {},

  submit: function (requestedForId, vars) {
    // TODO 1: validate the user
    // TODO 2: create the REQ
    // TODO 3: create the RITM with variables
    // TODO 4: return the RITM number
  },

  type: 'SoftwareRequestService'
};
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var SoftwareRequestService = Class.create();
SoftwareRequestService.prototype = {
  initialize: function () {},

  submit: function (requestedForId, vars) {
    var user = new GlideRecord('sys_user');
    if (!requestedForId || !user.get(requestedForId)) {
      return null;
    }

    var req = new GlideRecord('sc_request');
    req.initialize();
    req.requested_for = requestedForId;
    req.short_description = 'Software request';
    var reqId = req.insert();

    var ritm = new GlideRecord('sc_req_item');
    ritm.initialize();
    ritm.request = reqId;
    ritm.cat_item = 'cat_software';
    ritm.requested_for = requestedForId;
    ritm.short_description = 'Request Software: ' + vars.software_name;
    ritm.variables.software_name = vars.software_name;
    ritm.variables.other_software = vars.other_software || '';
    ritm.variables.cost = vars.cost;
    ritm.variables.justification = vars.justification || '';
    ritm.insert();

    return ritm.getValue('number');
  },

  type: 'SoftwareRequestService'
};
==== END SOLUTION ==== */
