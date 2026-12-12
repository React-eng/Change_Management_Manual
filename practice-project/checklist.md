# Practice project — "Campus Software Request"

Build in your free Personal Developer Instance (developer.servicenow.com). Keep everything in one update set named `Software Request`.

- [ ] **1. Setup** — Claim the PDI. Create the update set and make it current. Create groups *Desktop Support* and *Software Licensing*, plus 2 test users (one with a manager).
- [ ] **2. Catalog item "Request Software"** — Variables: `software_name` (select box: Adobe Acrobat, MATLAB, Visio, Other), `other_software` (single line text), `cost` (number), `justification` (multi-line), `requested_for` (reference → sys_user, inside a variable set), `manager` (reference, read-only).
- [ ] **3. Catalog UI policy** — Show + require `other_software` only when `software_name` = Other. No code.
- [ ] **4. GlideAjax** — Script include `UserInfoAjax` + onChange client script on `requested_for` to fill `manager`. (`scripts/server/03`, `scripts/client/02`)
- [ ] **5. Flow** — Trigger: Service Catalog. Manager approval → if cost > 500, Software Licensing approval → catalog task to Desktop Support → close RITM when task closes. On rejection, notify the requester.
- [ ] **6. Business rule** — `sc_task` before insert: short description "Install <software> for <person>". (`scripts/server/05`)
- [ ] **7. ACL** — Restrict reading the justification to requester, their manager, and `itil`. (`scripts/server/06`)
- [ ] **8. Outbound REST** — Async rule on RITM insert calling a test API (e.g. https://jsonplaceholder.typicode.com/posts). Log status; write the response id to work notes; handle errors.
- [ ] **9. Inbound Scripted REST** — `POST /call/incident` with `{phone, reason}`. Test in REST API Explorer or Postman. (`scripts/integrations/01`)
- [ ] **10. Change Management** — Standard change template "Install approved software on lab PCs". Before rule blocking high-risk changes with no backout plan. (`scripts/server/04`)
- [ ] **11. AI touch** — UI action "Summarize request" calling an AI API (key in a credential record), or a mocked response. (`scripts/integrations/02`)
- [ ] **12. ATF test** — Open the item, set variables, submit, assert the RITM and approval exist.
- [ ] **13. Document** — README with screenshots + a short screen recording. Export the update set XML to this folder.

## Notes as I build

- 
