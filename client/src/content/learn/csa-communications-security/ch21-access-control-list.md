## What is an Access Control List (ACL)?
Security is paramount in ServiceNow. An **Access Control List (ACL)** is a security rule that restricts who can access certain data in the platform and what they can do with it.

If a user complains, *"I can't see the HR table,"* or *"The Priority field is read-only for me, but I need to edit it,"* the reason is almost always an ACL.

---

## The Four Operations (CRUD)
ACLs control four primary database operations, commonly referred to as **CRUD**:

1. **Create:** Can the user insert a brand new record into the table?
2. **Read:** Can the user view the record or see a specific field?
3. **Update:** Can the user edit/modify an existing record or field?
4. **Delete:** Can the user delete the record from the database?

*Note: ServiceNow also has ACLs for other operations like `execute` (for scripts) and `list_edit` (for editing records directly from a list view).*

---

## Row-Level vs. Field-Level ACLs
When you build an ACL, you must apply it to an object. This is done using the **Name** drop-down on the ACL form.

### 1. Row-Level (Table-Level) ACLs
These control access to the *entire record*. 
* **Syntax:** `table_name.None` (e.g., `incident.None`)
* **Meaning:** "Can the user access the Incident table at all?" If a user fails the row-level Read ACL, the table is completely hidden from them. They can't even see that the table exists.

### 2. Field-Level ACLs
These control access to a *specific field* on the record.
* **Syntax:** `table_name.field_name` (e.g., `incident.priority`)
* **Meaning:** "Can the user access the Priority field on the Incident table?" 
* **Wildcard Syntax:** `table_name.*` (e.g., `incident.*`). This means the ACL applies to *every* field on the table that doesn't have its own specific ACL.

### The Order of Evaluation
To access a specific field, a user must pass **BOTH** the Row-Level ACL and the Field-Level ACL. 
1. The system checks the Row-Level ACL first. If the user is blocked from the table entirely, evaluation stops.
2. If they pass the Row-Level ACL, the system then checks the Field-Level ACL for the specific field they want to see/edit.

---

## The 3 Security Checks (How to Pass an ACL)
Inside an ACL rule, you can define three different types of checks. For a user to gain access, they must pass **ALL** the checks you configure. If you configure all three, they must pass all three!

### 1. Requires Role
The user must have the specific role listed (e.g., `itil` or `admin`). This is the most common way ACLs are configured.

### 2. Condition
The record must meet a specific data condition using the condition builder.
* *Example:* Only allow the user to Update the incident IF `State is not Closed`. If the incident is closed, this condition evaluates to false, and the user is blocked from editing it.

### 3. Script
A server-side JavaScript script that evaluates advanced logic and must return `true` or `answer = true`.
* *Example:* A script that checks if the currently logged-in user is the manager of the person who opened the ticket.

---

## Security_Admin Privilege
Because ACLs are extremely powerful and can lock you out of your own system if misconfigured, regular System Administrators (`admin`) cannot edit ACLs by default.

To create or edit an ACL, you must elevate your privileges to the **`security_admin`** role. 
*(You do this by clicking your profile picture in the top right corner and selecting "Elevate Roles").*
