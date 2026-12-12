// Scripted REST API resource
// Method: POST | Path: /call/incident
// Body example: { "phone": "843-555-0100", "reason": "Can't log in to the student portal" }
(function process(request, response) {
  var data = request.body.data;
  if (!data || !data.phone) {
    response.setStatus(400);
    response.setBody({ error: 'phone is required' });
    return;
  }

  var inc = new GlideRecord('incident');
  inc.initialize();
  inc.setValue('contact_type', 'phone');
  inc.setValue('short_description', data.reason || ('Call from ' + data.phone));

  var caller = new GlideRecord('sys_user');
  caller.addQuery('phone', data.phone).addOrCondition('mobile_phone', data.phone);
  caller.query();
  if (caller.next()) {
    inc.setValue('caller_id', caller.getUniqueValue());
  }

  var sysId = inc.insert();
  response.setStatus(201);
  response.setBody({ sys_id: sysId, number: inc.getValue('number') });
})(request, response);
