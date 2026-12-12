/**
 * EXERCISE 03b — Call the server without reloading (client half of GlideAjax)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Browser  (Catalog Client Script)
 * WHEN          : onChange of the variable "requested_for"
 * USES          : UserInfoAjax.getUserInfo  (exercise 03a)
 *
 * GOAL
 *   When "requested_for" changes:
 *   - Call UserInfoAjax.getUserInfo with sysparm_user = the new value.
 *   - When the answer comes back, JSON.parse it, then:
 *       * set "manager" to info.manager
 *       * set "department" to info.department
 *   - If there is no manager, clear "manager" and show a field message on
 *     "requested_for": "No manager on file - approval will go to Software Licensing" (type 'info').
 *   - Skip everything while loading or when the value is empty.
 *
 * HINTS
 *   var ga = new GlideAjax('UserInfoAjax');
 *   ga.addParam('sysparm_name', 'getUserInfo');   // which method to run
 *   ga.addParam('sysparm_user', newValue);
 *   ga.getXMLAnswer(function (answer) { ... });   // async callback
 *
 * RUN THE TEST : npm run ex 03
 */
function onChange(control, oldValue, newValue, isLoading) {
  // ---- YOUR CODE START ----
  // TODO 1: guard for isLoading / empty
  // TODO 2: build the GlideAjax call
  // TODO 3: in the callback, parse and set the fields
  // ---- YOUR CODE END ----
}

/* ==== SOLUTION (try it yourself first!) ====
  if (isLoading || newValue === '') {
    return;
  }
  var ga = new GlideAjax('UserInfoAjax');
  ga.addParam('sysparm_name', 'getUserInfo');
  ga.addParam('sysparm_user', newValue);
  ga.getXMLAnswer(function (answer) {
    var info = JSON.parse(answer || '{}');
    g_form.setValue('department', info.department || '');
    if (info.manager) {
      g_form.setValue('manager', info.manager);
    } else {
      g_form.clearValue('manager');
      g_form.showFieldMsg('requested_for', 'No manager on file - approval will go to Software Licensing', 'info');
    }
  });
==== END SOLUTION ==== */
