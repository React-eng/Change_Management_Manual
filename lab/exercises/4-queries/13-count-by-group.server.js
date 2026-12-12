/**
 * EXERCISE 13 — Counting the right way: GlideAggregate
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server
 *
 * GOAL
 *   Write countActiveP1ByGroup() that returns an object like:
 *     { 'Network': 2, 'Service Desk': 1, '(no group)': 1 }
 *   counting ACTIVE, PRIORITY 1 incidents per assignment group.
 *   Use '(no group)' for incidents without a group. Counts must be NUMBERS.
 *
 * HINTS
 *   var ga = new GlideAggregate('incident');
 *   ga.addAggregate('COUNT'); ga.groupBy('assignment_group');
 *   ga.getAggregate('COUNT') returns a STRING -> parseInt(..., 10)
 *
 * DESIGN ANGLE
 *   "Why not loop with GlideRecord and count?" -> GlideAggregate lets the
 *   database do the counting; looping loads every record and is slow.
 *
 * RUN THE TEST : npm run ex 13
 */
function countActiveP1ByGroup() {
  // ---- YOUR CODE START ----
  // TODO
  // ---- YOUR CODE END ----
}

/* ==== SOLUTION (try it yourself first!) ====
  var counts = {};
  var ga = new GlideAggregate('incident');
  ga.addQuery('active', true);
  ga.addQuery('priority', 1);
  ga.addAggregate('COUNT');
  ga.groupBy('assignment_group');
  ga.query();
  while (ga.next()) {
    var name = ga.assignment_group.getDisplayValue() || '(no group)';
    counts[name] = parseInt(ga.getAggregate('COUNT'), 10);
  }
  return counts;
==== END SOLUTION ==== */
