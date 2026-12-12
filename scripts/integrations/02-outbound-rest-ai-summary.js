// Business Rule (async) or Script Include method
// Sends the description to an external AI endpoint and saves the summary.
// Store the URL in a system property and the key in a credential record, never in code.
(function executeRule(current, previous) {
  try {
    var r = new sn_ws.RESTMessageV2();
    r.setEndpoint(gs.getProperty('x_playground.ai.endpoint'));
    r.setHttpMethod('post');
    r.setRequestHeader('Content-Type', 'application/json');
    r.setRequestBody(JSON.stringify({ text: current.getValue('description') }));
    r.setHttpTimeout(10000);

    var res = r.execute();
    var status = res.getStatusCode();
    if (status == 200) {
      var summary = JSON.parse(res.getBody()).summary;
      current.work_notes = 'AI summary (review before use): ' + summary;
      current.update(); // OK here: async rule, record already saved
    } else {
      gs.error('AI summary failed: HTTP ' + status + ' ' + res.getBody());
    }
  } catch (e) {
    gs.error('AI summary error: ' + e.message);
  }
})(current, previous);
