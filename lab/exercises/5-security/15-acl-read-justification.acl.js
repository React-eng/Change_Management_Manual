/**
 * EXERCISE 15 — Who can read the justification?
 * ------------------------------------------------------------------
 * WHERE IT RUNS : Server  (ACL script)
 * ACL           : type record, operation READ, name sc_req_item.justification
 *
 * GOAL
 *   Set `answer` to true only for:
 *     - the person the item was requested for, OR
 *     - that person's manager, OR
 *     - anyone with the role 'itil' (fulfillers)
 *   Everyone else: answer = false.
 *
 * HINTS
 *   gs.getUserID()                     -> logged-in user's sys_id
 *   current.requested_for              -> compare with ==
 *   current.requested_for.manager      -> dot-walk
 *   gs.hasRole('itil')                 -> admins always pass hasRole
 *
 * DESIGN ANGLE
 *   "Is hiding the field with a UI policy enough?" -> No. That's only cosmetic;
 *   the data is still reachable through lists, reports and the API. ACLs are
 *   real security. Debug them with Session Debug -> Security while impersonating.
 *
 * RUN THE TEST : npm run ex 15
 */
// ---- YOUR CODE START ----
answer = false; // TODO: replace with the real check
// ---- YOUR CODE END ----

/* ==== SOLUTION (try it yourself first!) ====
var me = gs.getUserID();
var isRequester = (current.requested_for == me);
var isManager = (current.requested_for.manager == me);
answer = isRequester || isManager || gs.hasRole('itil');
==== END SOLUTION ==== */
