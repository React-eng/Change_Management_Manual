/**
 * EXERCISE 02 — Stop a bad submission
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Browser  (Catalog Client Script)
 * WHEN          : onSubmit
 *
 * GOAL
 *   Before the request is submitted:
 *   1. If "cost" is not a number, show a field message on "cost"
 *      (type 'error') and BLOCK the submit.
 *   2. If cost is MORE than 500 and "justification" is shorter than 20
 *      characters, show an error message at the top of the form:
 *        "Requests over $500 need a justification of at least 20 characters."
 *      and BLOCK the submit.
 *   3. Otherwise allow the submit.
 *
 * HINTS
 *   Returning false from onSubmit stops the submit. Return true to allow it.
 *   g_form.getValue() always returns a STRING. Convert with parseFloat().
 *   isNaN(x) tells you if a conversion failed.
 *   g_form.showFieldMsg(field, message, 'error')
 *   g_form.addErrorMessage(message)
 *
 * RUN THE TEST : npm run ex 02
 */
function onSubmit() {
  // ---- YOUR CODE START ----
  // TODO 1: read cost and justification
  // TODO 2: block if cost is not a number
  // TODO 3: block if cost > 500 and justification is too short
  // TODO 4: otherwise allow
  // ---- YOUR CODE END ----
}

/* ==== SOLUTION (try it yourself first!) ====
  var cost = parseFloat(g_form.getValue('cost'));
  var justification = g_form.getValue('justification');

  if (isNaN(cost)) {
    g_form.showFieldMsg('cost', 'Please enter a number', 'error');
    return false;
  }
  if (cost > 500 && justification.length < 20) {
    g_form.addErrorMessage('Requests over $500 need a justification of at least 20 characters.');
    return false;
  }
  return true;
==== END SOLUTION ==== */
