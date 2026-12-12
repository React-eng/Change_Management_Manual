// Business Rule
// Table: change_request | When: before | Insert + Update
// Risk values: 1 = Very High, 2 = High, 3 = Moderate, 4 = Low (check your instance's choice list)
(function executeRule(current, previous) {
  var isHighRisk = (current.getValue('risk') == '1' || current.getValue('risk') == '2');
  if (isHighRisk && current.backout_plan.nil()) {
    gs.addErrorMessage('High-risk changes need a backout plan before saving.');
    current.setAbortAction(true);
  }
})(current, previous);
