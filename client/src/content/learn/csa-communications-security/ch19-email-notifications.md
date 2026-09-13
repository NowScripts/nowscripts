## What is an Email Notification?
Communication is a critical part of IT Service Management. In ServiceNow, **Email Notifications** are automated messages sent to users, groups, or administrators when specific events occur in the system.

For example, when an Incident is assigned to a technician, they receive an email notifying them. When the Incident is resolved, the end-user receives an email letting them know it's fixed.

---

## The Three Pillars of a Notification
When creating or modifying an Email Notification in ServiceNow, you must configure three primary tabs:

### 1. When to send
This defines the trigger for the email. An email can be sent when:
* **Record is Inserted or Updated:** The system monitors a table (like `Incident`). If a record is created or updated and meets your specific conditions (e.g., `Priority changes to 1 - Critical`), the email triggers.
* **Event is Fired:** Sometimes, the logic is too complex for simple conditions. Developers can use Business Rules or workflows to generate an "Event". The notification listens for this event and fires when it happens.

### 2. Who will receive
This defines the recipients of the email. You can send the email to:
* **Specific Users or Groups:** Hardcoded individuals or teams (e.g., the Network Team).
* **Users/Groups in fields:** Dynamic recipients based on the record itself. (e.g., selecting the `Caller` field or the `Assigned to` field on the Incident).
* **Event Parms:** If the notification is triggered by an event, the event can pass dynamic email addresses in "Parameter 1" or "Parameter 2".

### 3. What it will contain
This defines the content of the email itself.
* **Subject line:** The title of the email.
* **Message HTML:** The body of the email. You can use HTML formatting.
* **Variables (Dynamic Content):** You can inject data from the record directly into the email using the `${field_name}` syntax. 
  * *Example:* "Dear `${caller_id.first_name}`, your ticket `${number}` has been resolved."

---

## Notification Subscriptions (User Preferences)
Even if you configure a notification to send, the user might not actually receive it! Why? Because ServiceNow allows users to manage their own notification preferences.

Users can go to their **Profile > Preferences > Notifications** and choose to opt out of certain emails, or redirect them to different channels (like SMS or the ServiceNow Mobile App). 

* **Mandatory Notifications:** System Administrators can mark certain critical notifications as "Mandatory", preventing users from opting out of them.

---

## Email Templates
If your company has a standard header, footer, or color scheme for all emails, you shouldn't rebuild it on every single notification. 

Instead, you create an **Email Template**. The template holds the standard layout, and multiple Email Notifications can reuse the same template. If the company logo changes, you only update the template once, and all notifications automatically reflect the new logo.
