// Catalog Client Script
// Type: onChange | Variable: requested_for
// Calls the UserInfoAjax script include (scripts/server/03-...)
function onChange(control, oldValue, newValue, isLoading) {
  if (isLoading || newValue === '') {
    return;
  }
  var ga = new GlideAjax('UserInfoAjax');
  ga.addParam('sysparm_name', 'getManager');
  ga.addParam('sysparm_user', newValue);
  ga.getXMLAnswer(function (answer) {
    g_form.setValue('manager', answer);
  });
}
