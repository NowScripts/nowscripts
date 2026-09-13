## Hands-On Lab: Communications & Security

Welcome to the Communications & Security lab! Here, you will practice setting up automated emails and locking down the platform using Access Control Lists (ACLs).

---

### 🛠️ Scenario 1: Creating an Email Notification
**Real-World Context:** When a Priority 1 (Critical) incident is created, the system must immediately email the IT Director so they are aware of the outage.
**Step-by-Step Instructions:**
1. Navigate to **System Notification > Email > Notifications**.
2. Click **New**.
3. Set **Name** to `P1 Critical Alert`. Set **Table** to `Incident`.
4. Go to the **When to send** tab. Set it to `Record inserted or updated`. 
5. Add the condition: `[Priority] [changes to] [1 - Critical]`.
6. Go to the **Who will receive** tab. Check the box for `Users` and select your admin account (or a dummy IT Director account).
7. Go to the **What it will contain** tab. 
8. Set the Subject to: `CRITICAL ALERT: Incident ${number} has been opened!`
9. Set the HTML message to: `Please check the system immediately. A critical incident was opened by ${caller_id}.`
10. Click **Submit**.

---

### 🛠️ Scenario 2: Testing Email Outbound
**Real-World Context:** You built the email notification, now you need to prove the system actually tried to send it.
**Step-by-Step Instructions:**
1. Navigate to **Incident > Create New**.
2. Create an incident and set Impact and Urgency to 1 (making it a Priority 1 ticket). Save it.
3. Navigate to **System Logs > Emails**.
4. **Verify:** Look for an email at the top of the list with the subject `CRITICAL ALERT: Incident INC...`. Click into it and view the Email body to ensure the variables parsed correctly. *(Note: PDIs do not actually send emails to your real inbox unless you configure SMTP).*

---

### 🛠️ Scenario 3: Creating an Inbound Email Action
**Real-World Context:** Users want to create tickets by emailing `helpdesk@company.com`. If the subject contains "Password", the system should automatically assign it to the Service Desk.
**Step-by-Step Instructions:**
1. Navigate to **System Policy > Email > Inbound Actions**.
2. Click **New**.
3. Set **Name** to `Route Password Resets`. Set **Target table** to `Incident`. Set **Action type** to `Record Action`.
4. Go to the **When to run** tab. Set the condition: `[Subject] [contains] [Password]`.
5. Go to the **Actions** tab. Set field values: `[Assignment Group] [To] [Service Desk]`.
6. Click **Submit**.

---

### 🛠️ Scenario 4: Elevating Roles (Security Admin)
**Real-World Context:** The HR department wants to hide the `Salary` field on the custom Employee table. You try to create an ACL, but the "New" button is missing! You need to elevate your privileges.
**Step-by-Step Instructions:**
1. Click your **Profile Picture** in the top right corner of the ServiceNow banner.
2. Select **Elevate Roles**.
3. Check the box for **`security_admin`** and click **OK**.
4. **Verify:** Your session is now elevated. If you navigate to **System Security > Access Control (ACL)**, you will now see the **New** button available to create security rules!

---

### 🛠️ Scenario 5: Creating a Field-Level ACL
**Real-World Context:** You need to make sure that ONLY users with the `itil` role can edit the "Priority" field on an Incident.
**Step-by-Step Instructions:**
1. Ensure your roles are elevated (Scenario 4).
2. Navigate to **System Security > Access Control (ACL)** and click **New**.
3. Set **Type** to `record`. Set **Operation** to `write` (because we want to restrict editing).
4. In the Name drop-downs, select `Incident [incident]` in the first box, and select `Priority` in the second box.
5. Scroll down to the **Requires role** related list.
6. Double-click "Insert a new row..." and type `itil`. Click the green checkmark to save the role.
7. Click **Submit**.
8. **Verify:** Impersonate a user without the ITIL role (like a standard employee). Open an incident. The Priority field will be locked (read-only) for them!
