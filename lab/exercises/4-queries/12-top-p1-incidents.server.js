/**
 * EXERCISE 12 — The GlideRecord query (most-asked coding skill)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Background Script / Script Include / Business Rule)
 *
 * GOAL
 *   Write getTopP1Incidents(limit) that returns an array of objects:
 *     { number: 'INC...', short_description: '...', group: '<group name or empty>' }
 *   for ACTIVE incidents with PRIORITY 1, NEWEST first (sys_created_on),
 *   at most `limit` results.
 *
 * HINTS
 *   addQuery, orderByDesc, setLimit, query, while (gr.next())
 *   Use gr.getValue('number') — NOT gr.number — when storing values.
 *   gr.assignment_group.getDisplayValue() gives the group's name.
 *
 * RUN THE TEST : npm run ex 12
 */
function getTopP1Incidents(limit) {
  // ---- YOUR CODE START ----
  // TODO
  // ---- YOUR CODE END ----
}

/* ==== SOLUTION (try it yourself first!) ====
  var results = [];
  var gr = new GlideRecord('incident');
  gr.addQuery('active', true);
  gr.addQuery('priority', 1);
  gr.orderByDesc('sys_created_on');
  gr.setLimit(limit);
  gr.query();
  while (gr.next()) {
    results.push({
      number: gr.getValue('number'),
      short_description: gr.getValue('short_description'),
      group: gr.assignment_group.getDisplayValue()
    });
  }
  return results;
==== END SOLUTION ==== */
