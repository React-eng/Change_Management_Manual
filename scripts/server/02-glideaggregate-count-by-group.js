// Count active P1 incidents per assignment group
var ga = new GlideAggregate('incident');
ga.addQuery('active', true);
ga.addQuery('priority', 1);
ga.addAggregate('COUNT');
ga.groupBy('assignment_group');
ga.query();
while (ga.next()) {
  var group = ga.assignment_group.getDisplayValue() || '(no group)';
  gs.info(group + ': ' + ga.getAggregate('COUNT'));
}
