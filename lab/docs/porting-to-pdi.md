# Moving the exercises into a real ServiceNow instance

Get a free Personal Developer Instance (PDI) at developer.servicenow.com. Create an update set called `Software Request` and make it current, so everything you build is captured and can be exported to XML.

| Exercise | Where to create it in the instance | Settings |
| --- | --- | --- |
| 01 | Catalog item *Request Software* → Catalog Client Scripts | Type onChange, variable `software_name`. Then rebuild it as a **Catalog UI Policy** (no code) and compare. |
| 02 | Same item → Catalog Client Scripts | Type onSubmit |
| 03a | System Definition → Script Includes | Name `UserInfoAjax`, **Client callable** ticked |
| 03b | Catalog Client Scripts | onChange, variable `requested_for` |
| 04 | Script Includes | Name `SoftwareRequestService`. Test from Scripts - Background. (In practice the platform's cart creates REQ/RITM when a user orders.) |
| 05 | Business Rules | Table `sc_req_item`, When **after**, Insert ✔, Advanced ✔. Then build the same thing in **Flow Designer** with "Ask for Approval". |
| 06 | Flow Designer | Trigger: Service Catalog. Actions: Ask for Approval → If approved → Create Catalog Task (Desktop Support) → Wait for task to complete → Update RITM. |
| 07 | Business Rules | Table `sc_task`, **before**, Insert ✔ |
| 08 | Business Rules | Table `sc_task`, **after**, Update ✔ |
| 09 | Business Rules | Table `change_request`, **before**, Insert ✔ Update ✔ |
| 10 | Business Rules | Table `change_request`, **before**, Insert ✔ |
| 11 | Script Includes | `ChangeConflictChecker`. Compare with the platform's own conflict detection on a change form. |
| 12–14 | System Definition → Scripts - Background | Paste the function, call it, and `gs.info()` the result |
| 15 | System Security → Access Control (ACL) | Elevate to `security_admin`. Type record, Operation read, Name `sc_req_item.<field>`, Advanced ✔ |
| 16 | System Web Services → Scripted REST APIs | New API, resource `POST /call/incident`. Test in REST API Explorer or Postman. |
| 17 | Script Includes + an async BR or UI action | Put the endpoint in a **System Property**, the key in a **Credential** record. Use a mock endpoint if you don't want a paid AI key. |

Before you start, create the test data from the lab README: users, groups and group members, CIs, and the *Request Software* item with variables `software_name` (select box: acrobat, matlab, visio, other), `other_software`, `cost`, `justification`, `requested_for`, `manager`, `department`.

When you're done: Retrieved/Local Update Sets → your set → **Complete** → **Export to XML**. Save the XML into `../servicenow-export/` so it lives in your GitHub repo.

Bonus: write one **ATF** test that orders the item and checks that the RITM and approval exist.
