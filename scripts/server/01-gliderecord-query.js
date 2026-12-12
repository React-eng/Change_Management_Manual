// Background script / server-side
// The 10 newest active P1 incidents
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.addQuery('priority', 1);
gr.orderByDesc('sys_created_on');
gr.setLimit(10);
gr.query();
while (gr.next()) {
  gs.info(gr.getValue('number') + ' - ' + gr.getValue('short_description'));
}
