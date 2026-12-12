// Script Include
// Name: UserInfoAjax   |   Client callable: true
var UserInfoAjax = Class.create();
UserInfoAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

  getManager: function () {
    var userId = this.getParameter('sysparm_user');
    var user = new GlideRecord('sys_user');
    if (user.get(userId)) {
      return user.getValue('manager'); // sys_id of the manager
    }
    return '';
  },

  type: 'UserInfoAjax'
});
