# ServiceNow Lab — practise the code, locally

A hands-on lab for learning ServiceNow development. You write real ServiceNow-style scripts (`GlideRecord`, `g_form`, `GlideAjax`, business rules, ACLs, Scripted REST, `RESTMessageV2`), and tests tell you right away whether they work. No ServiceNow instance needed, and no `npm install`.

> It runs on a small **mock** of the ServiceNow platform (`sn/`). The API names and patterns match ServiceNow, so the code you write here is the code you'd paste into a real instance. A few platform details are simplified; see "How this differs from real ServiceNow" below.

## Setup

Needs Node.js 18 or newer (`node -v`). Then, from this `lab/` folder:

```bash
npm test                # run every test (all fail until you solve them)
npm run progress        # checklist of which exercises pass
npm run ex 05           # run just exercise 05
npm run demo            # end-to-end story using YOUR code
npm run check-solutions # proves the reference solutions pass (doesn't touch your files)
```

## How to work an exercise

1. Open the exercise file. Read the header: **where it runs, when it fires, goal, hints**.
2. Write your code between `// ---- YOUR CODE START ----` and `// ---- YOUR CODE END ----`.
3. Run `npm run ex <number>` until it's green.
4. Stuck for more than 15 minutes? Scroll to the `SOLUTION` comment at the bottom of the same file. Read it, close it, and type it from memory.
5. Say out loud *why* it runs where it runs (browser vs server, before vs after). Being able to explain that matters as much as the code.

## Exercises

| # | Area | You build | Runs on |
| --- | --- | --- | --- |
| 01 | Catalog intake | Show/require "other software" when needed | Browser · onChange |
| 02 | Catalog intake | Block bad submissions (cost, justification) | Browser · onSubmit |
| 03 | Catalog intake | GlideAjax: script include + client script fill the manager | Server + browser |
| 04 | Catalog intake | Turn a submission into REQ + RITM with variables | Server · script include |
| 05 | Fulfillment | Route approvals (manager, + licensing over $500) | Server · after insert BR |
| 06 | Fulfillment | The "flow": approved → task, rejected → close + event | Server · script include |
| 07 | Fulfillment | Clear task titles: "Install MATLAB for Jane Doe" | Server · before insert BR |
| 08 | Fulfillment | Close the RITM when the last task closes | Server · after update BR |
| 09 | Change | No backout plan, no high-risk change | Server · before BR |
| 10 | Change | Standard / normal / emergency rules | Server · before insert BR |
| 11 | Change | Conflict detection on the same CI | Server · script include |
| 12 | Queries | GlideRecord: newest active P1s | Server |
| 13 | Queries | GlideAggregate: count per group | Server |
| 14 | Queries | Find the bugs (classic code-review task) | Server |
| 15 | Security | ACL: who can read the justification | Server · ACL |
| 16 | Integrations | Phone call → incident (contact center pattern) | Server · Scripted REST |
| 17 | Integrations | Call an AI API safely (RESTMessageV2) | Server · script include |

Suggested weekend plan: **Saturday** 01–08 (the whole request lifecycle), **Sunday** 09–17, then `npm run demo` and push to GitHub.

## Test data (seeded fresh for every test)

| Who | Role in the story |
| --- | --- |
| Jane Doe (`u_jane`) | Faculty requester, phone 843-555-0100, manager Mark Lee |
| Mark Lee (`u_mark`) | Jane's manager (approver) |
| Sam Student (`u_sam`) | No manager, mobile 843-555-0199 |
| Ravi Patel (`u_ravi`) | Desktop Support + Service Desk (gets `itil` from his groups) |
| Lena Cruz, Omar Hassan | Software Licensing group |
| Tina Brooks (`u_tina`) | Change manager, on the CAB |

Groups: Desktop Support `g_desktop`, Software Licensing `g_licensing`, Service Desk `g_servicedesk`, Network `g_network`, Change Advisory Board `g_cab`. CIs: Lab PCs `ci_labpcs`, Email Server `ci_email`, Student Portal `ci_portal`. Real sys_ids are 32-character hex strings; seed records use readable ids to keep things easy to follow.

## How this differs from real ServiceNow

- Only the APIs the exercises need are built. Unknown methods will throw instead of silently working.
- Business rules are registered by the tests (in a real instance you set table/when/order on the form).
- Variables are stored on the RITM directly; ServiceNow really keeps them in separate tables (`sc_item_option`).
- `getDisplayValue()` on a select-box variable returns the value here, not the label.
- Flow Designer, UI policies, notifications and update sets don't exist here. Exercise 06 writes the flow's logic in code so you can explain it; in an instance you'd build it in Flow Designer.

## Next steps

- `docs/porting-to-pdi.md` — move each exercise into your free Personal Developer Instance
- `docs/demo-script.md` — a 5-minute walkthrough of the whole lab
