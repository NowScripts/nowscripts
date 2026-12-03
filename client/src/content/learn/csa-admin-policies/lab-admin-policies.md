## Hands-On Lab: Administration & Policies

**Module:** Administration & Policies · **Time:** 80–100 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and the Company Vehicle table from the previous lab (optional for the challenges).

This lab is about control without code. You will create users and groups, assign roles the right way, and use UI Policies and Data Policies to make forms behave consistently.

> [!NOTE]
> **UI Policies** run in the browser and shape what users see. **Data Policies** run on the server and enforce rules even when records are created by APIs or imports. Good administrators know which one to use.

---

### How each scenario works

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why the rule matters |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Create a group and add users | Group management | 8 min |
| 2 | Assign roles through a group | Role inheritance | 8 min |
| 3 | Make a field mandatory with a UI Policy | Dynamic forms | 12 min |
| 4 | Hide a field with a UI Policy | Conditional visibility | 12 min |
| 5 | Enforce a rule with a Data Policy | Server-side validation | 12 min |
| 6 | Create a user and add them to a group | User administration | 10 min |
| 7 | Make a field read-only after resolution | Workflow guardrails | 10 min |
| 8 | Clear a field when a condition becomes false | Clean form behavior | 10 min |

---

### Scenario 1: Create a group and add users

**Goal:** Create a support group that can receive assigned work.

**Real-world context:** A new team called **Cloud Infrastructure** has formed. You need a group so incidents can be routed to the team.

**Steps**

1. Navigate to **User Administration > Groups**.
2. Click **New**.
3. Set **Name** to `Cloud Infrastructure`.
4. Set **Manager** to `Fred Luddy` (or another user in your PDI).
5. Click **Submit**.
6. Open the new group and find the **Group Members** related list.
7. Click **Edit**, add `Beth Anglin` and `David Loo`, and click **Save**.

**Expected result:** The group exists with two members and a manager. It can now be selected as an assignment group on tasks.

**If it doesn't work:** If the users are missing, confirm they exist in **User Administration > Users**. If you cannot edit the related list, check that you have the admin role and that the list is not read-only.

---

### Scenario 2: Assign roles through a group

**Goal:** Give a team access by assigning a role to the group, not to each person.

**Real-world context:** The Cloud Infrastructure team cannot edit Incident records. They need the `itil` role. The golden rule is: assign roles to groups, and put users in groups.

**Steps**

1. Open the `Cloud Infrastructure` group.
2. Find the **Roles** related list and click **Edit**.
3. Add the `itil` role and click **Save**.
4. Open **User Administration > Users** and select `Beth Anglin`.
5. Open her **Roles** related list.

**Expected result:** Beth has the `itil` role through the group. If she leaves the group, the role is removed automatically.

**If it doesn't work:** If the role does not appear on Beth's record, refresh her user form. Role inheritance can take a moment. Confirm she is still a group member and that the role was saved on the group.

> [!TIP]
> Direct user role assignments are hard to audit. Group-based roles are easier to review, easier to remove, and closer to how real organizations manage access.

---

### Scenario 3: Make a field mandatory with a UI Policy

**Goal:** Require a field only when a specific condition is true.

**Real-world context:** The service desk keeps resolving incidents without notes. You want **Close notes** to become mandatory only when **State** changes to **Resolved**.

**Steps**

1. Open any **Incident** record.
2. Right-click the form header and choose **Configure > UI Policies**.
3. Click **New**.
4. Set **Short description** to `Make Close Notes Mandatory on Resolve`.
5. In **Conditions**, set `[State] [is] [Resolved]`.
6. Save the UI Policy.
7. In the **UI Policy Actions** related list, click **New**.
8. Set **Field name** to `Close notes` and **Mandatory** to `true`.
9. Click **Submit**.
10. Open an active Incident and change **State** to **Resolved**.

**Expected result:** **Close notes** is optional before resolution and becomes mandatory when the state is Resolved.

**If it doesn't work:** If the field does not change, check that the UI Policy is active, the condition matches, and the action points to the correct field. Clear the form cache or refresh the page. Remember that UI Policies apply to forms, not to API writes.

---

### Scenario 4: Hide a field with a UI Policy

**Goal:** Show a field only when it is relevant.

**Real-world context:** The **VIP** checkbox confuses agents on normal incidents. Management wants it hidden unless the caller is actually a VIP.

**Steps**

1. Open an **Incident** record and choose **Configure > UI Policies**.
2. Click **New**.
3. Set **Short description** to `Hide VIP flag if Caller is not VIP`.
4. Set the condition to `[Caller.VIP] [is] [false]`. Use **Show Related Fields** in the condition builder to dot-walk from Caller to VIP.
5. Save the policy.
6. In **UI Policy Actions**, click **New**.
7. Set **Field name** to `VIP` and **Visible** to `false`.
8. Click **Submit**.
9. Test with a normal caller and with a VIP caller such as Fred Luddy.

**Expected result:** The VIP field disappears for non-VIP callers and appears for VIP callers.

**If it doesn't work:** If dot-walking is unavailable, first add the **Caller** field to the form and confirm the caller records have a VIP value. If the field is always hidden, check the condition direction: you want to hide when VIP is false.

---

### Scenario 5: Enforce a rule with a Data Policy

**Goal:** Enforce a rule that cannot be bypassed by an API or import.

**Real-world context:** The UI Policy from Scenario 3 works in the browser, but developers can still resolve incidents through REST without filling in Close notes. You need a server-side rule.

**Steps**

1. Navigate to **System Policy > Rules > Data Policies**.
2. Click **New**.
3. Set **Table** to `Incident`.
4. Set **Short description** to `Enforce Close Notes on Resolve`.
5. Set the condition `[State] [is] [Resolved]`.
6. Save the record.
7. In the **Data Policy Rules** related list, click **New**.
8. Set **Field name** to `Close notes` and **Mandatory** to `true`.
9. Click **Submit**.
10. Try to resolve an incident through the form without filling in Close notes.

**Expected result:** The resolution is blocked until Close notes is filled in, regardless of whether the record is changed through the form, an API, or an import.

**If it doesn't work:** If the form still saves, confirm the Data Policy is active and the rule points to the correct field. Data Policies apply to server-side writes; check the system log for a policy error message.

> [!WARNING]
> Data Policies can block integrations and imports. Test them in a sub-production instance and communicate the change to any team that writes to the table.

---

### Scenario 6: Create a user and add them to a group

**Goal:** Create a new user account and grant access through group membership.

**Real-world context:** A new cloud engineer starts next week. You need to create her account and give her the same access as the rest of the team.

**Steps**

1. Navigate to **User Administration > Users**.
2. Click **New**.
3. Enter a **User ID**, **First name**, **Last name**, and **Email**.
4. Set **Active** to `true`.
5. Click **Submit**.
6. Open the new user and find the **Groups** related list.
7. Click **Edit**, add `Cloud Infrastructure`, and click **Save**.

**Expected result:** The user can log in and inherits the roles assigned to the Cloud Infrastructure group.

**If it doesn't work:** If the user cannot log in, check that the account is active and has a valid email. In a PDI, you may not be able to send invitations; use the admin tools to set a password or impersonate the user for testing.

---

### Scenario 7: Make a field read-only after resolution

**Goal:** Protect completed records from accidental edits.

**Real-world context:** Once an incident is closed, agents should not keep changing the short description. The record is a historical account of what happened.

**Steps**

1. Open an Incident and choose **Configure > UI Policies**.
2. Click **New**.
3. Set **Short description** to `Lock Short Description After Closure`.
4. Set the condition `[State] [is] [Closed]`.
5. Save the policy.
6. Add a **UI Policy Action** for the `Short description` field with **Read only** set to `true`.
7. Test with an incident in New, then move it to Closed.

**Expected result:** **Short description** is editable while the incident is active and read-only after it is closed.

**If it doesn't work:** If the field remains editable, check that the state value matches exactly and that the policy is active. Remember that UI Policies are client-side; use a Data Policy or ACL if the field must be protected from API changes too.

---

### Scenario 8: Clear a field when a condition becomes false

**Goal:** Prevent stale data from staying on a form after it is no longer relevant.

**Real-world context:** When an incident is resolved, agents sometimes fill in Close notes, then reopen the incident. The old close notes should not remain and confuse the next agent.

**Steps**

1. Create a UI Policy on Incident with the condition `[State] [is not] [Resolved]`.
2. Save the policy.
3. Add a **UI Policy Action** for `Close notes`.
4. Set **Visible** to `false` and **Clear the field** to `true`.
5. Test by resolving an incident with close notes, then changing the state back to In Progress.

**Expected result:** When the incident is no longer Resolved, the Close notes field is hidden and cleared, so stale resolution notes do not carry over.

**If it doesn't work:** If the value remains, confirm **Clear the field** is checked on the action, not just **Visible**. Some fields are protected by other policies or ACLs; check for conflicting rules.

---

### Final checklist

- [ ] I created a group with a manager and members.
- [ ] I assigned a role through the group.
- [ ] I made a field mandatory with a UI Policy.
- [ ] I hid a field based on a dot-walked condition.
- [ ] I enforced a rule with a Data Policy.
- [ ] I created a user and added them to a group.
- [ ] I made a field read-only after closure.
- [ ] I cleared a field when its condition became false.

---

### Extra practice

Try these without step-by-step instructions.

1. **Build a VIP onboarding rule.** When a caller is a VIP, show a `VIP Support Notes` field and make it mandatory. Hide it for everyone else.
2. **Protect a closed record.** Create a Data Policy that prevents changes to `Short description` when State is Closed. Test it through the form and through an import.
3. **Audit group access.** Pick a group and list its roles. Then pick a member and confirm the same roles appear through inheritance.
4. **Create a least-privilege group.** Make a group with only the roles needed to read incidents, add a test user, and verify what they can and cannot do.
5. **Compare UI and Data Policies.** Write a short table showing which policy type you would use for each of these: hiding a field, requiring a value on an API write, making a field read-only in the browser, blocking an import.

---

### What to review next

In the next module, you will practice **Task Management**: assignment rules, related lists, metrics, and SLAs. The group and role skills from this lab will make routing and ownership much easier to understand.
