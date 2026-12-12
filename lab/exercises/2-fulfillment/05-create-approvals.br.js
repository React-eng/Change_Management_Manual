/**
 * EXERCISE 05 — Route approvals when a request item is created
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Business Rule)
 * TABLE         : sc_req_item
 * WHEN          : AFTER insert
 *
 * BACKGROUND
 *   In real projects you'd build this with Flow Designer ("Ask for Approval").
 *   Writing it in script shows you understand what the flow does underneath:
 *   it creates sysapproval_approver records.
 *
 * GOAL
 *   1. Look up the requested_for user's manager.
 *      - If there IS a manager, create one approval for them.
 *      - If there is NO manager, log a warning with gs.warn():
 *          "No manager for <user name> on <RITM number>"
 *   2. If the variable "cost" is MORE than 500, ALSO create one approval for
 *      every member of the group "Software Licensing" (sys_id 'g_licensing').
 *
 *   Each approval is a sysapproval_approver record with:
 *     approver    = the user's sys_id
 *     sysapproval = current.sys_id   (the RITM)
 *     state       = 'requested'
 *
 * HINTS
 *   current.requested_for.manager           -> dot-walk to the manager
 *   current.requested_for.manager.nil()     -> true if empty
 *   parseFloat(current.variables.cost)
 *   Group members live in sys_user_grmember (fields: user, group).
 *   Why AFTER insert? The RITM must already exist so the approvals can point to it.
 *
 * RUN THE TEST : npm run ex 05
 */
(function executeRule(current, previous /* null on insert */) {
  // ---- YOUR CODE START ----
  // TODO 1: helper to create one approval
  // TODO 2: manager approval (or warning)
  // TODO 3: licensing approvals when cost > 500
  // ---- YOUR CODE END ----
})(current, previous);

/* ==== SOLUTION (try it yourself first!) ====
  function addApproval(userId) {
    var appr = new GlideRecord('sysapproval_approver');
    appr.initialize();
    appr.approver = userId;
    appr.sysapproval = current.getUniqueValue();
    appr.state = 'requested';
    appr.insert();
  }

  if (current.requested_for.manager.nil()) {
    gs.warn('No manager for ' + current.requested_for.getDisplayValue() + ' on ' + current.getValue('number'));
  } else {
    addApproval(current.requested_for.manager.toString());
  }

  if (parseFloat(current.variables.cost) > 500) {
    var mem = new GlideRecord('sys_user_grmember');
    mem.addQuery('group', 'g_licensing');
    mem.query();
    while (mem.next()) {
      addApproval(mem.getValue('user'));
    }
  }
==== END SOLUTION ==== */
