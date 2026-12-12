/**
 * EXERCISE 16 — A phone call opens a ticket (contact center pattern)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Scripted REST API resource)
 * ENDPOINT      : POST /api/x_playground/call/incident
 * BODY          : { "phone": "843-555-0100", "reason": "Can't log in to the student portal" }
 *
 * GOAL
 *   1. If there's no body or no phone -> status 400, body { error: 'phone is required' }
 *   2. Find the caller in sys_user where phone = the number OR mobile_phone = the number.
 *   3. Create an incident:
 *        contact_type      = 'phone'
 *        assignment_group  = 'g_servicedesk'
 *        caller_id         = the user's sys_id (only if found)
 *        short_description = reason, or 'Call from <phone>' if there's no reason
 *   4. Respond 201 with:
 *        { number: 'INC...', sys_id: '...', caller: '<user name>' or 'unknown' }
 *
 * HINTS
 *   var data = request.body.data;
 *   var q = gr.addQuery('phone', data.phone); q.addOrCondition('mobile_phone', data.phone);
 *   response.setStatus(201); response.setBody({...});
 *
 * RUN THE TEST : npm run ex 16
 */
(function process(request, response) {
  // ---- YOUR CODE START ----
  // TODO 1: validate input
  // TODO 2: look up the caller
  // TODO 3: create the incident
  // TODO 4: respond
  // ---- YOUR CODE END ----
})(request, response);

/* ==== SOLUTION (try it yourself first!) ====
  var data = request.body.data;
  if (!data || !data.phone) {
    response.setStatus(400);
    response.setBody({ error: 'phone is required' });
    return;
  }

  var caller = new GlideRecord('sys_user');
  var q = caller.addQuery('phone', data.phone);
  q.addOrCondition('mobile_phone', data.phone);
  caller.query();
  var found = caller.next();

  var inc = new GlideRecord('incident');
  inc.initialize();
  inc.contact_type = 'phone';
  inc.assignment_group = 'g_servicedesk';
  inc.short_description = data.reason || ('Call from ' + data.phone);
  if (found) {
    inc.caller_id = caller.getUniqueValue();
  }
  var sysId = inc.insert();

  response.setStatus(201);
  response.setBody({
    number: inc.getValue('number'),
    sys_id: sysId,
    caller: found ? caller.getValue('name') : 'unknown'
  });
==== END SOLUTION ==== */
