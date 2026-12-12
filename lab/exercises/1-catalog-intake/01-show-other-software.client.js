/**
 * EXERCISE 01 — Show a field only when it's needed
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Browser  (Catalog Client Script)
 * WHEN          : onChange of the variable "software_name"
 * CATALOG ITEM  : Request Software
 *
 * GOAL
 *   The "software_name" select box has these values:
 *     acrobat | matlab | visio | other
 *   - When the user picks "other": SHOW "other_software" and make it MANDATORY.
 *   - Any other value: HIDE "other_software", make it NOT mandatory, and CLEAR it.
 *   - Do nothing while the form is loading, or when the value is empty.
 *
 * HINTS
 *   g_form.setDisplay(field, true/false)
 *   g_form.setMandatory(field, true/false)
 *   g_form.clearValue(field)
 *   Order matters: un-mandatory a field BEFORE hiding it (ServiceNow won't hide
 *   a mandatory field that is empty).
 *
 * DESIGN ANGLE
 *   "Would you use a client script or a UI policy for this?"
 *   -> A Catalog UI Policy, because it needs no code. Writing it as a script here
 *      is practice for when the logic gets more complex.
 *
 * RUN THE TEST : npm run ex 01
 */
function onChange(control, oldValue, newValue, isLoading) {
  // ---- YOUR CODE START ----
  // TODO 1: stop early when loading or when newValue is empty
  // TODO 2: work out whether "other" was picked
  // TODO 3: set mandatory, then display
  // TODO 4: clear other_software when it's not needed
  // ---- YOUR CODE END ----
}

/* ==== SOLUTION (try it yourself first!) ====
  if (isLoading || newValue === '') {
    return;
  }
  var isOther = (newValue == 'other');
  g_form.setMandatory('other_software', isOther);
  g_form.setDisplay('other_software', isOther);
  if (!isOther) {
    g_form.clearValue('other_software');
  }
==== END SOLUTION ==== */
