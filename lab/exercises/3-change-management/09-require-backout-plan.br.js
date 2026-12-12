/**
 * EXERCISE 09 — No backout plan, no high-risk change
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Business Rule)
 * TABLE         : change_request
 * WHEN          : BEFORE insert and update
 *
 * GOAL
 *   Risk values: 1 = Very High, 2 = High, 3 = Moderate, 4 = Low
 *   If risk is 1 or 2 AND backout_plan is empty:
 *     - show: "High-risk changes need a backout plan."  (gs.addErrorMessage)
 *     - stop the save (current.setAbortAction(true))
 *   Otherwise let it save.
 *
 * HINTS
 *   current.getValue('risk') returns a string like '2'
 *   current.backout_plan.nil()
 *
 * DESIGN ANGLE
 *   "Could you do this without code?" -> A UI policy can make the field mandatory
 *   when risk is high, but it only works on the form. A business rule (or a data
 *   policy) also protects imports, APIs and scripts.
 *
 * RUN THE TEST : npm run ex 09
 */
(function executeRule(current, previous) {
  // ---- YOUR CODE START ----
  // TODO: check risk + backout_plan, then message + abort
  // ---- YOUR CODE END ----
})(current, previous);

/* ==== SOLUTION (try it yourself first!) ====
  var risk = current.getValue('risk');
  var isHighRisk = (risk == '1' || risk == '2');
  if (isHighRisk && current.backout_plan.nil()) {
    gs.addErrorMessage('High-risk changes need a backout plan.');
    current.setAbortAction(true);
  }
==== END SOLUTION ==== */
