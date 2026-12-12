/**
 * EXERCISE 17 — Call an outside AI service (outbound REST)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Script Include, called from an async business rule
 *                 or a UI action "Summarize")
 *
 * GOAL
 *   Write summarize(incidentSysId):
 *   1. Load the incident. If missing, return null.
 *   2. POST to the URL in system property 'x_playground.ai.endpoint' with
 *      header Content-Type: application/json and body:
 *        { "text": <the incident's description> }
 *   3. Status 200 -> response body is { "summary": "..." }
 *        - write work_notes = 'AI summary (review before use): ' + summary
 *        - save the incident and return the summary
 *   4. Any other status -> gs.error('AI summary failed: HTTP <status>') and return null
 *   5. If anything throws -> gs.error('AI summary error: ' + e.message) and return null
 *
 * HINTS
 *   var r = new sn_ws.RESTMessageV2();
 *   r.setEndpoint(...); r.setHttpMethod('post'); r.setRequestHeader(...);
 *   r.setRequestBody(JSON.stringify({...})); var res = r.execute();
 *   res.getStatusCode(), JSON.parse(res.getBody())
 *   Never hard-code URLs or API keys: use system properties and credential records.
 *
 * DESIGN ANGLE
 *   Talk about privacy (FERPA for student data), sending only what's needed,
 *   timeouts, error handling, and a human reviewing the AI output.
 *
 * RUN THE TEST : npm run ex 17
 */
// ---- YOUR CODE START ----
var AiSummary = Class.create();
AiSummary.prototype = {
  initialize: function () {},

  summarize: function (incidentSysId) {
    // TODO 1: load the incident
    // TODO 2: build and send the request (inside try/catch)
    // TODO 3: handle 200 vs other statuses
  },

  type: 'AiSummary'
};
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var AiSummary = Class.create();
AiSummary.prototype = {
  initialize: function () {},

  summarize: function (incidentSysId) {
    var inc = new GlideRecord('incident');
    if (!inc.get(incidentSysId)) {
      return null;
    }
    try {
      var r = new sn_ws.RESTMessageV2();
      r.setEndpoint(gs.getProperty('x_playground.ai.endpoint'));
      r.setHttpMethod('post');
      r.setRequestHeader('Content-Type', 'application/json');
      r.setRequestBody(JSON.stringify({ text: inc.getValue('description') }));
      r.setHttpTimeout(10000);

      var res = r.execute();
      var status = res.getStatusCode();
      if (status != 200) {
        gs.error('AI summary failed: HTTP ' + status);
        return null;
      }
      var summary = JSON.parse(res.getBody()).summary;
      inc.work_notes = 'AI summary (review before use): ' + summary;
      inc.update();
      return summary;
    } catch (e) {
      gs.error('AI summary error: ' + e.message);
      return null;
    }
  },

  type: 'AiSummary'
};
==== END SOLUTION ==== */
