# ServiceNow Change Management Playground

A hands-on playground for learning ServiceNow development: Service Catalog and request fulfillment, Change Management, queries, ACLs, and REST/AI integrations.

- **`lab/`**: exercises you solve locally against a small mock of the ServiceNow platform, with automated tests. No instance and no `npm install` needed (Node 18+).
- **`scripts/`**: reference scripts (client scripts, business rules, script includes, ACLs, Scripted REST, outbound REST) to read and paste into a real instance.
- **`practice-project/`**: a step-by-step checklist to build a full "Software Request" catalog-to-fulfillment app in a free Personal Developer Instance.

## Quick start

```bash
cd lab
npm test            # run every test
npm run ex 1        # work on exercise 1
npm run progress    # see which exercises pass
npm run demo        # end-to-end demo of the finished flow
```

## How to use the scripts

The `.js` files in `scripts/` run **inside ServiceNow**, not in Node. Copy each one into the matching record in your Personal Developer Instance ([developer.servicenow.com](https://developer.servicenow.com)), for example a business rule's *Script* field, and test there.

## Suggested order

1. `lab/README.md`: work through the exercises with `npm run ex <number>`.
2. `practice-project/checklist.md`: rebuild the same app in a real instance.
3. `lab/docs/porting-to-pdi.md`: where each exercise goes in ServiceNow.
