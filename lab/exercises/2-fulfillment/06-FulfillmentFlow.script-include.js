/**
 * EXERCISE 06 — The fulfillment "flow", written as code
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Script Include)
 *
 * BACKGROUND
 *   In ServiceNow you'd draw this in Flow Designer. Here you write the same
 *   decisions in code so you can explain each step.
 *   RITM states: 1 = Pending, 2 = Work in Progress, 3 = Closed Complete, 4 = Closed Incomplete
 *
 * GOAL
 *   Write run(ritmSysId). Look at all sysapproval_approver records for the RITM:
 *
 *   a) ANY approval is 'rejected'  ->
 *        RITM: approval = 'rejected', state = '4', active = false  (save it)
 *        fire event: gs.eventQueue('software.request.rejected', ritm, <requested_for sys_id>)
 *        return 'rejected'
 *   b) ANY approval is still 'requested'  -> return 'waiting'  (change nothing)
 *   c) Otherwise (all approved, or no approvals at all)  ->
 *        RITM: approval = 'approved', state = '2'  (save it)
 *        create ONE sc_task with:
 *          request_item     = the RITM sys_id
 *          assignment_group = 'g_desktop'
 *          short_description= 'Install software'
 *        BUT don't create a second task if one already exists for this RITM.
 *        return 'fulfilling'
 *   If the RITM doesn't exist, return 'not_found'.
 *
 * HINTS
 *   Collect the approval states into an array, then use indexOf().
 *   "Don't create twice" = query sc_task for this request_item first (idempotency).
 *
 * RUN THE TEST : npm run ex 06
 */
// ---- YOUR CODE START ----
var FulfillmentFlow = Class.create();
FulfillmentFlow.prototype = {
  initialize: function () {},

  run: function (ritmSysId) {
    // TODO 1: load the RITM (return 'not_found' if missing)
    // TODO 2: collect approval states
    // TODO 3: rejected branch
    // TODO 4: waiting branch
    // TODO 5: approved branch (+ only one task)
  },

  type: 'FulfillmentFlow'
};
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var FulfillmentFlow = Class.create();
FulfillmentFlow.prototype = {
  initialize: function () {},

  run: function (ritmSysId) {
    var ritm = new GlideRecord('sc_req_item');
    if (!ritm.get(ritmSysId)) {
      return 'not_found';
    }

    var states = [];
    var appr = new GlideRecord('sysapproval_approver');
    appr.addQuery('sysapproval', ritmSysId);
    appr.query();
    while (appr.next()) {
      states.push(appr.getValue('state'));
    }

    if (states.indexOf('rejected') > -1) {
      ritm.approval = 'rejected';
      ritm.state = '4';
      ritm.active = false;
      ritm.update();
      gs.eventQueue('software.request.rejected', ritm, ritm.getValue('requested_for'));
      return 'rejected';
    }

    if (states.indexOf('requested') > -1) {
      return 'waiting';
    }

    ritm.approval = 'approved';
    ritm.state = '2';
    ritm.update();

    var existing = new GlideRecord('sc_task');
    existing.addQuery('request_item', ritmSysId);
    existing.query();
    if (!existing.hasNext()) {
      var task = new GlideRecord('sc_task');
      task.initialize();
      task.request_item = ritmSysId;
      task.assignment_group = 'g_desktop';
      task.short_description = 'Install software';
      task.insert();
    }
    return 'fulfilling';
  },

  type: 'FulfillmentFlow'
};
==== END SOLUTION ==== */
