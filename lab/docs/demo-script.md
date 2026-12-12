# 5-minute demo script

**Opening (20 sec).** "Since the role centres on the service catalog, change management and integrations, I built a small lab that walks through the full request lifecycle in ServiceNow script, with tests for each piece."

**1. Show progress (20 sec).** `npm run progress` — all exercises passing.

**2. Run the story (60 sec).** `npm run demo`. Narrate each line:
- Intake creates REQ + RITM with variables (exercise 04).
- An after-insert business rule routes approvals: manager, plus licensing over $500 (05).
- The fulfillment logic creates one Desktop Support task, with an idempotency check so it never duplicates (06), and a before-insert rule gives it a readable title (07).
- Closing the last task closes the RITM and fires an event for the notification (08).
- Change rules block a high-risk change with no backout plan, and send normal changes to CAB (09, 10).
- A Scripted REST endpoint turns a contact-center call into an incident with the caller matched by phone (16).

**3. Open one file (90 sec).** Pick 05 or 16. Explain: *where it runs, when it fires, why before vs after,* and what you'd build in Flow Designer instead.

**4. Talk about judgment (60 sec).**
- "I'd use a UI policy for 01 in a real instance: no code, easier for staff to maintain."
- "Approvals and fulfillment belong in Flow Designer. I scripted them here to show I understand what the flow does."
- "For AI (17): system properties and credential records, timeouts, logging, FERPA, and a human reviewing the output."

**5. Close (20 sec).** "I've also started moving these into a developer instance, captured in an update set." (Only say this once you've done it.)
