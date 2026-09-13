## Hands-On Lab: Administration & Policies

Welcome to the Administration & Policies lab! Let's practice managing users, assigning security roles, and creating rules that dictate how the forms behave dynamically.

---

### 🛠️ Scenario 1: Creating a Group and Adding Users
**Real-World Context:** A new team called "Cloud Infrastructure" has been formed. You need to create a group for them in ServiceNow and add users to it so tickets can be routed to them.
**Step-by-Step Instructions:**
1. Navigate to **User Administration > Groups**.
2. Click **New**.
3. Set the **Name** to `Cloud Infrastructure` and the **Manager** to `Fred Luddy`.
4. Click **Submit**.
5. Find and open your new group. Scroll down to the **Group Members** related list and click **Edit**.
6. Search for `Beth Anglin` and `David Loo`, move them to the right column, and click **Save**.
7. **Verify:** You now have a functional group with two members ready to receive tickets.

---

### 🛠️ Scenario 2: Assigning Roles via Groups (Best Practice)
**Real-World Context:** The Cloud Infrastructure team is complaining that they can't edit Incident tickets. They need the `itil` role. Remember the golden rule: *Never assign roles directly to users; always assign them to groups!*
**Step-by-Step Instructions:**
1. Open the `Cloud Infrastructure` group you just created.
2. Scroll down to the **Roles** related list and click **Edit**.
3. Search for the `itil` role, move it to the right column, and click **Save**.
4. **Verify:** Go to **User Administration > Users** and open `Beth Anglin`'s profile. Scroll down to her Roles tab. You will see she now has the `itil` role, inherited automatically from the group!

---

### 🛠️ Scenario 3: Creating a UI Policy (Mandatory Fields)
**Real-World Context:** The Service Desk is resolving tickets without typing any notes. You need to force them to fill out the "Close Notes" field *only* when they change the state to Resolved.
**Step-by-Step Instructions:**
1. Open any **Incident** record.
2. Right-click the form header and select **Configure > UI Policies**.
3. Click **New**.
4. Set the **Short description** to `Make Close Notes Mandatory on Resolve`.
5. Under the **Conditions** section, set: `[State] [is] [Resolved]`.
6. Right-click the header and click **Save**.
7. Scroll down to the **UI Policy Actions** related list and click **New**.
8. Set **Field name** to `Close notes`.
9. Set **Mandatory** to `True`. Click **Submit**.
10. **Verify:** Go to an active Incident. Close Notes is optional. Change the State to Resolved, and watch Close Notes turn into a mandatory red asterisk!

---

### 🛠️ Scenario 4: Creating a UI Policy (Hiding Fields)
**Real-World Context:** The "VIP" checkbox on the incident form is confusing agents. Management wants it hidden unless the Caller actually is a VIP.
**Step-by-Step Instructions:**
1. Open any **Incident** record, right-click the header -> **Configure > UI Policies**.
2. Click **New**.
3. Set Short description: `Hide VIP flag if Caller is not VIP`.
4. Condition: `[Caller.VIP] [is] [false]`. *(You will need to use "Show Related Fields" in the dropdown to dot-walk to the Caller's VIP status).*
5. **Save** the record.
6. In **UI Policy Actions**, click **New**.
7. Set Field name to `VIP`. Set **Visible** to `False`. Click **Submit**.
8. **Verify:** Select a normal caller on an incident, the VIP field vanishes. Select a VIP caller (like Fred Luddy), and it appears!

---

### 🛠️ Scenario 5: Creating a Data Policy
**Real-World Context:** The UI Policy from Scenario 3 works great in the browser, but developers are bypassing it by closing tickets via the REST API! You need a Data Policy to enforce this rule at the database level.
**Step-by-Step Instructions:**
1. Navigate to **System Policy > Rules > Data Policies**.
2. Click **New**.
3. Set **Table** to `Incident`.
4. Set **Short description** to `Enforce Close Notes on Resolve`.
5. Set the Condition: `[State] [is] [Resolved]`.
6. **Save** the record.
7. In the **Data Policy Rules** related list, click **New**.
8. Set **Field name** to `Close notes` and **Mandatory** to `True`. Click **Submit**.
9. **Verify:** This rule is now unbreakable, regardless of whether someone uses the browser, an API, or an Import Set to resolve an incident!
