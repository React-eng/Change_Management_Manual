/**
 * EXERCISE 07 — Give the fulfiller a clear task title
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Business Rule)
 * TABLE         : sc_task
 * WHEN          : BEFORE insert
 *
 * GOAL
 *   Set the task's short_description to:
 *     "Install <software label> for <requested_for name>"
 *   e.g. "Install MATLAB for Jane Doe"
 *
 *   The RITM stores codes in the variable software_name. Use this label map:
 *     acrobat -> 'Adobe Acrobat', matlab -> 'MATLAB', visio -> 'Visio'
 *   If software_name is 'other', use the variable other_software instead.
 *   If the task has no RITM, leave the short_description alone.
 *
 * HINTS
 *   var ritm = current.request_item.getRefRecord();
 *   if (!ritm.isValidRecord()) return;
 *   ritm.variables.software_name, ritm.requested_for.getDisplayValue()
 *   BEFORE rule: just set the field. Do NOT call current.update().
 *
 * RUN THE TEST : npm run ex 07
 */
(function executeRule(current, previous) {
  // ---- YOUR CODE START ----
  // TODO 1: get the RITM (stop if not valid)
  // TODO 2: work out the software label
  // TODO 3: set current.short_description
  // ---- YOUR CODE END ----
})(current, previous);

/* ==== SOLUTION (try it yourself first!) ====
  var ritm = current.request_item.getRefRecord();
  if (!ritm.isValidRecord()) {
    return;
  }
  var LABELS = { acrobat: 'Adobe Acrobat', matlab: 'MATLAB', visio: 'Visio' };
  var code = ritm.variables.software_name.toString();
  var software = (code == 'other') ? ritm.variables.other_software.toString() : (LABELS[code] || code);

  current.short_description = 'Install ' + software + ' for ' + ritm.requested_for.getDisplayValue();
==== END SOLUTION ==== */
