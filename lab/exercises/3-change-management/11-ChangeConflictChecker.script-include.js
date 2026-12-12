/**
 * EXERCISE 11 — Find scheduling conflicts on the same CI
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Script Include)
 *
 * BACKGROUND
 *   Two changes on the same configuration item (cmdb_ci) at the same time is
 *   risky. ServiceNow has built-in conflict detection; this is the core idea.
 *
 * GOAL
 *   Write findConflicts(changeSysId). Return an ARRAY of change NUMBERS that:
 *     - are a different record than changeSysId
 *     - are active
 *     - have the same cmdb_ci
 *     - have a time window that OVERLAPS this change's window
 *   Return [] if the change doesn't exist or has no CI.
 *
 *   Two windows overlap when:  other.start < this.end  AND  other.end > this.start
 *   Dates look like '2026-12-12 08:00:00', so comparing them works with the
 *   query operators '<' and '>'.
 *
 * HINTS
 *   gr.addQuery('start_date', '<', thisEnd);
 *   gr.addQuery('end_date', '>', thisStart);
 *   gr.addQuery('sys_id', '!=', changeSysId);
 *
 * RUN THE TEST : npm run ex 11
 */
// ---- YOUR CODE START ----
var ChangeConflictChecker = Class.create();
ChangeConflictChecker.prototype = {
  initialize: function () {},

  findConflicts: function (changeSysId) {
    // TODO 1: load this change (return [] if missing or no CI)
    // TODO 2: query other active changes on the same CI that overlap
    // TODO 3: return their numbers
  },

  type: 'ChangeConflictChecker'
};
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var ChangeConflictChecker = Class.create();
ChangeConflictChecker.prototype = {
  initialize: function () {},

  findConflicts: function (changeSysId) {
    var chg = new GlideRecord('change_request');
    if (!chg.get(changeSysId) || chg.cmdb_ci.nil()) {
      return [];
    }

    var others = new GlideRecord('change_request');
    others.addQuery('sys_id', '!=', changeSysId);
    others.addQuery('active', true);
    others.addQuery('cmdb_ci', chg.getValue('cmdb_ci'));
    others.addQuery('start_date', '<', chg.getValue('end_date'));
    others.addQuery('end_date', '>', chg.getValue('start_date'));
    others.query();

    var numbers = [];
    while (others.next()) {
      numbers.push(others.getValue('number'));
    }
    return numbers;
  },

  type: 'ChangeConflictChecker'
};
==== END SOLUTION ==== */
