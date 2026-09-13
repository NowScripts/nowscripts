## What is an Inbound Email Action?
While Email Notifications send information *out* of ServiceNow, **Inbound Email Actions** process emails coming *into* ServiceNow.

When an employee sends an email to your company's support address (e.g., `helpdesk@yourcompany.com`), ServiceNow reads that email and uses an **Inbound Email Action** to automatically perform an action, such as creating a new Incident or updating an existing one.

---

## How Inbound Actions Process Emails
When an email arrives, ServiceNow checks the email's subject line for a watermark (like `Ref:MSG1234567`). 
Based on this, ServiceNow categorizes the incoming email into one of three types:

### 1. Forward
If the email subject contains "FW:" or "FWD:", ServiceNow treats it as a forwarded email. 
* *Use Case:* A manager forwards a user's complaint to the helpdesk.

### 2. Reply
If the email contains a valid watermark or record number (e.g., `INC0010025`) and the subject starts with "RE:", ServiceNow treats it as a reply to an existing ticket.
* *Use Case:* The helpdesk asked the user for a screenshot. The user hits "Reply" and attaches the image. The Inbound Action updates the existing Incident rather than creating a new one.

### 3. New
If the email does not have a watermark, no ticket number, and does not start with RE/FW, it is treated as a brand new email.
* *Use Case:* A user emails the helpdesk saying "My laptop won't turn on." The Inbound Action reads this and creates a brand new Incident.

---

## Configuring an Inbound Email Action
To set up an Inbound Action, you define three main things:

1. **Target Table:** Which table is this acting on? (e.g., `Incident`, `Change_Request`).
2. **Conditions:** When should this specific action run? (e.g., `Subject contains "Urgent"`).
3. **Action / Script:** What should the system do? 
   * You can use the UI to set field values (e.g., `State = New`, `Priority = High`).
   * You can also use a JavaScript script to parse the email body and map specific words to fields.

### The Email Object variables
When writing scripts for Inbound Actions, ServiceNow provides special objects to grab data from the email:
* `email.subject`: Gets the subject line of the email.
* `email.body_text`: Gets the plain text body of the email.
* `email.origemail`: Gets the exact email address of the person who sent the email.

---

## Best Practices and Security
* **User Matching:** When an email comes in, ServiceNow looks at the "From" address and tries to match it to a User (`sys_user`) record in the system. If it finds a match, that user becomes the "Caller".
* **Guest Users:** If the email address doesn't match anyone in the system, ServiceNow can process it as the "Guest" user. However, for security reasons, many companies disable the creation of tickets from unrecognized email addresses to prevent spam.
* **Stop Processing:** If you have multiple Inbound Actions running on the `Incident` table, you can check the "Stop processing" box on the first one. Once that action successfully runs, ServiceNow stops checking the other actions, saving processing power and preventing duplicate updates.
