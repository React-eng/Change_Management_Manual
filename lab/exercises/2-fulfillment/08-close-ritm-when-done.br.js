/**
 * EXERCISE 08 — Close the request item when the last task is done
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Business Rule)
 * TABLE         : sc_task
 * WHEN          : AFTER update
 *
 * GOAL
 *   Only act when this task's state CHANGES TO '3' (Closed Complete).
 *   Then check whether the same RITM has any OTHER task that is still active.
 *   - If yes: do nothing (other work is still open).
 *   - If no : set the RITM state = '3', active = false, save it, and fire
 *             gs.eventQueue('software.request.fulfilled', ritm, ritm.requested_for)
 *
 * HINTS
 *   current.state.changesTo('3')
 *   Query sc_task where request_item = this task's RITM, active = true,
 *   and sys_id != current sys_id.
 *   Why AFTER update? We're changing a DIFFERENT record (the RITM), and we want
 *   this task's change saved first.
 *
 * RUN THE TEST : npm run ex 08
 */
(function executeRule(current, previous) {
  // ---- YOUR CODE START ----
  // TODO 1: exit unless state changed to 3
  // TODO 2: look for other active tasks on the same RITM
  // TODO 3: close the RITM and fire the event
  // ---- YOUR CODE END ----
})(current, previous);

/* ==== SOLUTION (try it yourself first!) ====
  if (!current.state.changesTo('3')) {
    return;
  }

  var others = new GlideRecord('sc_task');
  others.addQuery('request_item', current.getValue('request_item'));
  others.addQuery('active', true);
  others.addQuery('sys_id', '!=', current.getUniqueValue());
  others.query();
  if (others.hasNext()) {
    return;
  }

  var ritm = current.request_item.getRefRecord();
  if (!ritm.isValidRecord()) {
    return;
  }
  ritm.state = '3';
  ritm.active = false;
  ritm.update();
  gs.eventQueue('software.request.fulfilled', ritm, ritm.getValue('requested_for'));
==== END SOLUTION ==== */
