// ACL
// Type: record | Operation: read | Name: sc_req_item.<justification field>
// (For a catalog variable, protect it with the variable's read roles instead.)
var isRequester = current.requested_for == gs.getUserID();
var isManager = current.requested_for.manager == gs.getUserID();
answer = isRequester || isManager || gs.hasRole('itil');
