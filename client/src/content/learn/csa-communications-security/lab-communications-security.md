## Hands-On Lab: Communications & Security

**Module:** Communications & Security · **Time:** 80–100 minutes · **Level:** Intermediate
**What you need:** Your PDI, an admin account, and a second test user without admin rights.

Communication and security are two sides of the same job: the right people should learn about the right events, and only the right people should see or change records. In this lab you will build notifications, route inbound email, elevate roles safely, and write ACLs that you can actually test.

> [!WARNING]
> ACL changes can lock users out of records, including you. Work in your PDI. Before restricting a table, make sure you can still access it with an admin account, and never experiment on production security rules.

---

### How each scenario works

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why the configuration matters |
| **Steps** | What to click, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Send an alert for every Priority 1 incident | Notifications | 12 min |
| 2 | Verify the outbound email record | Email testing | 8 min |
| 3 | Create a ticket from inbound email | Inbound actions | 12 min |
| 4 | Elevate to the security admin role | Role elevation | 6 min |
| 5 | Restrict who can edit Priority | Field-level ACL | 15 min |
| 6 | Notify only when assignment changes | Conditional notifications | 12 min |
| 7 | Restrict read access to a custom table | Table-level ACL | 15 min |
| 8 | Debug why a user can see a record | Security debugging | 12 min |

---

### Scenario 1: Send an alert for every Priority 1 incident

**Goal:** Email the IT Director immediately when a critical incident is opened.

**Real-world context:** A Priority 1 outage can cost the company thousands of dollars per minute. The director should not learn about it from a status meeting the next morning.

**Steps**

1. Navigate to **System Notification > Email > Notifications**.
2. Click **New**.
3. Set **Name** to `P1 Critical Alert` and **Table** to `Incident`.
4. Open the **When to send** tab and choose **Record inserted or updated**.
5. Add the condition `[Priority] [changes to] [1 - Critical]`.
6. Open the **Who will receive** tab, check **Users**, and select your admin account or a test director account.
7. Open the **What it will contain** tab.
8. Set the **Subject** to `CRITICAL ALERT: Incident ${number} has been opened!`
9. Set the **HTML message** to `Please check the system immediately. A critical incident was opened by ${caller_id}.`
10. Click **Submit**.

**Expected result:** Creating or changing an incident to Priority 1 creates an email record addressed to the chosen user.

**If it doesn't work:** If no email is created, confirm the notification is active and the priority actually changes to 1. On an update, the **changes to** condition only fires when the value changes; creating a record that is already Priority 1 usually counts as a change from empty. Check the notification's weight and whether another notification suppresses it.

> [!NOTE]
> The `${...}` syntax inserts a field value when the email is generated. Use the field name, not the field label. `${number}` and `${caller_id}` are fields on the Incident table.

---

### Scenario 2: Verify the outbound email record

**Goal:** Prove the system generated the message and parsed the variables.

**Real-world context:** "The email did not arrive" is not enough information. You need to see whether ServiceNow created the message, who it addressed, and what it contained.

**Steps**

1. Create a new Incident and set **Impact** and **Urgency** to `1 - High` so Priority becomes `1 - Critical`.
2. Save the record.
3. Navigate to **System Logs > Emails**.
4. Sort by **Created** descending and open the newest message with your subject.
5. Review the **To**, **Subject**, and **Body** fields.

**Expected result:** The email record shows the correct recipient, a subject containing the incident number, and a body containing the caller name.

**If it doesn't work:** If there is no email record, check the notification condition and the Outbound Email configuration. A PDI may not send mail to the internet, but the email record should still be created. If variables appear literally as `${number}`, the field name is wrong or not available on that table.

---

### Scenario 3: Create a ticket from inbound email

**Goal:** Turn an email about a password problem into an incident assigned to the Service Desk.

**Real-world context:** Employees email `helpdesk@company.com` instead of opening the portal. The service desk wants password-related messages routed automatically.

**Steps**

1. Navigate to **System Policy > Email > Inbound Actions**.
2. Click **New**.
3. Set **Name** to `Route Password Resets`.
4. Set **Target table** to `Incident` and **Action type** to `Record Action`.
5. Open the **When to run** tab and set `[Subject] [contains] [Password]`.
6. Open the **Actions** tab and set `[Assignment group] [To] [Service Desk]`.
7. Click **Submit**.
8. Test by sending an email to your PDI's inbound address, or use the inbound email test tool if your instance provides one.

**Expected result:** An email whose subject contains "Password" creates an incident assigned to the Service Desk.

**If it doesn't work:** If no incident appears, confirm the inbound action is active and the target table allows inserts. In a PDI, inbound email may be disabled or require configuration; ask your instance owner or use the test interface. Conditions are case-insensitive in most releases, but check the exact subject.

> [!TIP]
> Inbound actions are powerful and easy to misfire. Start with a very specific condition, log the result, and add broader matching only after the narrow case works.

---

### Scenario 4: Elevate to the security admin role

**Goal:** Unlock the security tools without granting yourself permanent extra access.

**Real-world context:** You need to create an ACL, but the **New** button is missing. Your account has the role but it is not active in this session.

**Steps**

1. Click your **profile picture** in the top-right corner.
2. Select **Elevate Roles**.
3. Check `security_admin` and click **OK**.
4. Navigate to **System Security > Access Control (ACL)**.
5. Confirm the **New** button is now available.
6. When you finish this lab, return to **Elevate Roles** and clear the checkbox.

**Expected result:** Security administration is available for the current session, and the elevation ends when you clear the role or sign out.

**If it doesn't work:** If `security_admin` is not listed, your account does not have the role assigned. Ask your PDI owner or assign it through a group. If the menu is still missing, refresh the page after elevating.

> [!WARNING]
> Role elevation is temporary for a reason. Do not leave `security_admin` elevated while doing normal administration, and do not share an elevated session.

---

### Scenario 5: Restrict who can edit Priority

**Goal:** Allow only users with the `itil` role to change an incident's Priority.

**Real-world context:** Priority drives SLAs and reporting. A well-meaning employee should not be able to change it by accident.

**Steps**

1. Elevate `security_admin` as in Scenario 4.
2. Navigate to **System Security > Access Control (ACL)** and click **New**.
3. Set **Type** to `record` and **Operation** to `write`.
4. In the name fields, select `Incident [incident]` and then `Priority`.
5. In the **Requires role** related list, insert a row with `itil`.
6. Click **Submit**.
7. Impersonate a user without the `itil` role.
8. Open an incident and try to edit **Priority**.

**Expected result:** A user without `itil` sees Priority as read-only or is blocked from saving a change. A user with `itil` can still edit it.

**If it doesn't work:** If the field is still editable, confirm the ACL operation is **write** and the name points to the Priority field, not the whole table. Check for a broader ACL that grants access, because ACLs combine. If the user cannot open the incident at all, a read ACL is missing — that is a different problem from an edit restriction.

> [!NOTE]
> Field-level ACLs protect the field everywhere it is written, including lists and APIs. That is stronger than a UI Policy, which only changes the form.

---

### Scenario 6: Notify only when assignment changes

**Goal:** Send a message to the new assignee when an incident is assigned to them — and avoid duplicate emails on every save.

**Real-world context:** The team wants a heads-up when work lands in their queue, but not an email every time someone edits a typo in the description.

**Steps**

1. Return to **System Notification > Email > Notifications** and click **New**.
2. Set **Name** to `Incident Assigned to You` and **Table** to `Incident`.
3. On **When to send**, choose **Record inserted or updated**.
4. Add the condition `[Assigned to] [changes]`.
5. Add a second condition: `[Assigned to] [is not empty]`.
6. On **Who will receive**, choose **Assigned to** rather than a fixed user.
7. Set the **Subject** to `Incident ${number} has been assigned to you`.
8. In the body, include the short description and a link placeholder if your release supports it.
9. Click **Submit**.
10. Assign an incident to a test user, save, then save again without changing the assignee.

**Expected result:** The first assignment creates an email to the new assignee. Saving again without an assignment change does not create another email.

**If it doesn't work:** If no email is created, confirm the **changes** condition and that the field went from empty or another user to the test user. If duplicate emails appear, check whether another notification also matches and review notification weights.

**Challenge:** Add an event-based notification for major incidents. Explain when an event is a better trigger than a record condition.

---

### Scenario 7: Restrict read access to a custom table

**Goal:** Make a table readable only by members of a specific role.

**Real-world context:** You created a `Company Vehicle` table in an earlier lab. HR wants only the Facilities role to view it, while admins retain full access.

**Steps**

1. Confirm `security_admin` is elevated.
2. Create a role called `facilities_reader` under **User Administration > Roles**.
3. Add the role to a test user or to a test group.
4. Navigate to **System Security > Access Control (ACL)** and click **New**.
5. Set **Type** to `record`, **Operation** to `read`, and the name to `Company Vehicle [u_company_vehicle]`.
6. Add `facilities_reader` to **Requires role**.
7. Submit the ACL.
8. Impersonate a user without the role and try to open the Company Vehicle module.
9. Impersonate a user with the role and try again.

**Expected result:** A user without `facilities_reader` cannot read the table. A user with the role can open it. Admins can still access it.

**If it doesn't work:** If everyone is blocked, remember that ACLs are additive: another read ACL may be needed for the table or its parent. If everyone can still read it, check for an existing read ACL that grants a broad role such as `user` or `itil`. Use Scenario 8 to see which rules are being evaluated.

> [!WARNING]
> A denied read ACL can hide records from integrations and reports, not just from the UI. Test with a real non-admin user and document the role requirement.

---

### Scenario 8: Debug why a user can see a record

**Goal:** Read the security debug output instead of guessing which ACL allowed or denied access.

**Real-world context:** You restricted the Company Vehicle table, but a test user can still open it. You need evidence, not theories.

**Steps**

1. Impersonate the test user who should be denied.
2. Enable security debugging. Search the filter navigator for `security debugging`, or use **System Diagnostics > Session Debug > Enable Security Debugging** if your release provides it.
3. Open the Company Vehicle module or a record.
4. Scroll to the debug output at the bottom of the page, or open the security debug log.
5. Find the read ACL evaluation for `u_company_vehicle` and note which rule allowed access.
6. End impersonation and fix the broad ACL or remove the unintended role.
7. Repeat the test with the same user.

**Expected result:** The debug output names the ACL and role that granted access. After the fix, the same test shows a denial for the user without `facilities_reader`.

**If it doesn't work:** If no debug output appears, confirm debugging is enabled for the impersonated session and that your release supports in-page security debugging. Some instances restrict the debug modules to admins. Turn debugging off when you finish; it is noisy and should not stay on.

> [!TIP]
> Security debugging is a skill, not a crutch. Read the evaluation from top to bottom, identify the deciding rule, and then test the smallest possible change.

---

### Final checklist

- [ ] I created a Priority 1 notification.
- [ ] I verified the outbound email record and variables.
- [ ] I created an inbound email action.
- [ ] I elevated `security_admin` and cleared it afterward.
- [ ] I restricted editing of the Priority field.
- [ ] I notified an assignee only when assignment changed.
- [ ] I restricted read access to a custom table.
- [ ] I used security debugging to explain an access result.

---

### Extra practice

Try these without step-by-step instructions.

1. **Design a notification matrix.** List three events (created, assigned, resolved) and who should receive each. Build one of them.
2. **Test a broken variable.** Put a misspelled field name in a notification body and observe what the email record shows. Fix it and compare.
3. **Create a least-privilege role.** Build a role that can read incidents but not edit them. Assign it through a group and test with a real user.
4. **Compare UI Policy and ACL.** Hide the Priority field with a UI Policy, then try to change it through a list or API. Explain why the results differ.
5. **Write an access review.** For one table, list every role that can read it and every role that can write it. Note one change you would recommend.

---

### What to review next

In the next module, you will close the loop with **Data Management & Analytics**: update sets, reports, dashboards, and the promotion process that moves your configuration safely between instances.
