/**
 * EXERCISE 10 — Standard vs normal vs emergency
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Business Rule)
 * TABLE         : change_request
 * WHEN          : BEFORE insert
 *
 * GOAL  (field "type" holds: standard | normal | emergency)
 *   standard  -> pre-approved: set approval = 'approved'
 *   normal    -> set approval = 'requested' and assignment_group = 'g_cab'
 *                (Change Advisory Board) if no group was chosen
 *   emergency -> MUST have a justification. If justification is empty:
 *                  gs.addErrorMessage('Emergency changes need a justification.')
 *                  abort the insert
 *                otherwise set approval = 'requested'
 *
 * HINTS
 *   A switch statement reads nicely here.
 *   current.assignment_group.nil()
 *
 * RUN THE TEST : npm run ex 10
 */
(function executeRule(current, previous) {
  // ---- YOUR CODE START ----
  // TODO: branch on current.type
  // ---- YOUR CODE END ----
})(current, previous);

/* ==== SOLUTION (try it yourself first!) ====
  switch (current.getValue('type')) {
    case 'standard':
      current.approval = 'approved';
      break;
    case 'normal':
      current.approval = 'requested';
      if (current.assignment_group.nil()) {
        current.assignment_group = 'g_cab';
      }
      break;
    case 'emergency':
      if (current.justification.nil()) {
        gs.addErrorMessage('Emergency changes need a justification.');
        current.setAbortAction(true);
        return;
      }
      current.approval = 'requested';
      break;
  }
==== END SOLUTION ==== */
