// Business Rule
// Table: sc_task | When: before | Insert
// Assumes the catalog item has variables named "requested_for" and "software_name"
(function executeRule(current, previous) {
  var ritm = current.request_item.getRefRecord();
  if (!ritm.isValidRecord()) return;

  var software = ritm.variables.software_name.getDisplayValue();
  var person = ritm.variables.requested_for.getDisplayValue();
  current.short_description = 'Install ' + software + ' for ' + person;
})(current, previous);
