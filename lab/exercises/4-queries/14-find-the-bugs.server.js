/**
 * EXERCISE 14 — Find the bugs (classic code-review format)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server
 *
 * Each function below has at least one bug. Fix them so the tests pass.
 * Explain what was wrong: finding the cause matters as much as the fix.
 *
 * RUN THE TEST : npm run ex 14
 */
// ---- YOUR CODE START ----

// A) Should return the numbers of all ACTIVE incidents, e.g. ['INC0010001', ...]
function getActiveIncidentNumbers() {
  var numbers = [];
  var gr = new GlideRecord('incident');
  gr.addQuery('active', true);
  while (gr.next()) {
    numbers.push(gr.number);
  }
  return numbers;
}

// B) Should count ACTIVE incidents with priority 1
function countActiveP1() {
  var count = 0;
  var gr = new GlideRecord('incident');
  gr.addQuery('active', true);
  gr.query();
  while (gr.next()) {
    if (gr.priority = 1) {
      count++;
    }
  }
  return count;
}

// C) Given an incident NUMBER, return the caller's manager's name
function getCallerManagerName(incNumber) {
  var gr = new GlideRecord('incident');
  if (gr.get(incNumber)) {
    return gr.caller_id.manager;
  }
  return '';
}

// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
// A) Two bugs: query() was never called, and gr.number is a field OBJECT that
//    changes as the loop moves on, so every array entry ends up the same.
function getActiveIncidentNumbers() {
  var numbers = [];
  var gr = new GlideRecord('incident');
  gr.addQuery('active', true);
  gr.query();
  while (gr.next()) {
    numbers.push(gr.getValue('number'));
  }
  return numbers;
}

// B) "=" assigns instead of comparing, so every record counts (and the field
//    gets overwritten). Better still: filter in the query or use GlideAggregate.
function countActiveP1() {
  var count = 0;
  var gr = new GlideRecord('incident');
  gr.addQuery('active', true);
  gr.addQuery('priority', 1);
  gr.query();
  while (gr.next()) {
    count++;
  }
  return count;
}

// C) get() with ONE argument looks up a sys_id, not a number. Use
//    get('number', value). Also return the display name, not the field object.
function getCallerManagerName(incNumber) {
  var gr = new GlideRecord('incident');
  if (gr.get('number', incNumber)) {
    return gr.caller_id.manager.getDisplayValue();
  }
  return '';
}
==== END SOLUTION ==== */
