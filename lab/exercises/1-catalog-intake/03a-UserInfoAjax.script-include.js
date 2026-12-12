/**
 * EXERCISE 03a — A client-callable Script Include (server half of GlideAjax)
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (Script Include, "Client callable" ticked)
 * CALLED FROM   : 03b-fill-manager.client.js
 *
 * GOAL
 *   Write method getUserInfo() that:
 *   - reads the parameter "sysparm_user" (a sys_user sys_id)
 *   - looks up that user
 *   - returns a JSON STRING like:
 *       {"manager":"<manager sys_id>","managerName":"Mark Lee","department":"Engineering Technologies"}
 *   - if the user isn't found, returns the string "{}"
 *
 * HINTS
 *   this.getParameter('sysparm_user')
 *   var u = new GlideRecord('sys_user'); if (u.get(id)) { ... }
 *   u.getValue('manager')                 -> sys_id string (or null)
 *   u.manager.getDisplayValue()           -> the manager's name
 *   u.department.getDisplayValue()        -> the department's name
 *   GlideAjax can only send back text, so use JSON.stringify().
 *
 * DESIGN ANGLE
 *   "Why not GlideRecord in the client script?" -> It's synchronous, slow,
 *   returns whole records, and is discouraged. GlideAjax is async and returns
 *   only what you ask for.
 *
 * RUN THE TEST : npm run ex 03
 */
// ---- YOUR CODE START ----
var UserInfoAjax = Class.create();
UserInfoAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

  getUserInfo: function () {
    // TODO 1: read sysparm_user
    // TODO 2: look up the user
    // TODO 3: return JSON.stringify({...}) or '{}'
  },

  type: 'UserInfoAjax'
});
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var UserInfoAjax = Class.create();
UserInfoAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

  getUserInfo: function () {
    var userId = this.getParameter('sysparm_user');
    var u = new GlideRecord('sys_user');
    if (!u.get(userId)) {
      return '{}';
    }
    return JSON.stringify({
      manager: u.getValue('manager') || '',
      managerName: u.manager.getDisplayValue(),
      department: u.department.getDisplayValue()
    });
  },

  type: 'UserInfoAjax'
});
==== END SOLUTION ==== */
