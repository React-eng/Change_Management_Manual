// Catalog Client Script
// Type: onChange | Variable: item_type
function onChange(control, oldValue, newValue, isLoading) {
  if (isLoading || newValue === '') {
    return;
  }
  var isLaptop = (newValue == 'laptop');
  g_form.setDisplay('justification', isLaptop);
  g_form.setMandatory('justification', isLaptop);
  if (!isLaptop) {
    g_form.clearValue('justification');
  }
}
