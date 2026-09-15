## Hands-On Lab: CAD Glide APIs (Part 1)

Welcome to the **Glide APIs Part 1** hands-on lab. In this lab, you will apply the core client and server APIs tested on the ServiceNow Certified Application Developer (CAD) exam: **GlideRecord**, **GlideForm (`g_form`)**, **GlideUser (`g_user`)**, **GlideSystem (`gs`)**, and **GlideSession**.

Follow the real-world scenarios below in your Personal Developer Instance (PDI) to master script-based application logic.

---

### 🛠️ Scenario 1: Automated Bulk Ticket Closure with `GlideRecord`

**Real-World Context:**
The IT Operations team requires a recurring background script to clean up resolved incidents. Any incident in the **Resolved** state with no updates in over 5 days must be automatically closed with standardized close notes and audit-friendly work notes.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Scheduled Script Executions** (or **System Definition > Scripts - Background** for immediate testing).
2. Click **New** (if creating a Scheduled Script Execution).
3. Set the following values:
   - **Name:** `CAD Lab - Auto Close Stale Resolved Incidents`
   - **Run:** `Daily`
   - **Time:** `01:00:00`
4. In the **Run this script** field, enter the following code:


```javascript
// Query Resolved incidents (State = 6) updated more than 5 days ago
var staleInc = new GlideRecord('incident');
staleInc.addQuery('state', 6); // 6 represents 'Resolved'
staleInc.addQuery('sys_updated_on', '<', gs.daysAgo(5));
staleInc.setLimit(50); // CAD Best Practice: Throttle batch sizes to avoid memory overflow
staleInc.query();

var closedCount = 0;
while (staleInc.next()) {
    staleInc.setValue('state', 7); // 7 represents 'Closed'
    staleInc.setValue('close_code', 'Solved (Permanently)');
    staleInc.setValue('close_notes', 'Automatically closed by system maintenance job after 5 days in Resolved state.');
    staleInc.setValue('work_notes', 'Auto-closure executed via GlideRecord script.');
    staleInc.update();
    closedCount++;
}

gs.info('[CAD Lab] Successfully auto-closed ' + closedCount + ' stale incidents.');
```

5. Click **Submit** or **Execute Now**.
6. **Verify:**
   - Navigate to **System Logs > System Log > Application Logs**.
   - Search for `[CAD Lab]` in the message column to confirm the execution count.
   - Go to **Incident > All** and filter by `State is Closed` and `Close notes starts with Automatically closed` to verify the updated records.

---

### 🛠️ Scenario 2: Dynamic Form Validation with `GlideForm (g_form)`

**Real-World Context:**
When an incident is classified with **High Urgency**, agents often neglect to explain the operational business impact. You need to enforce a rule where setting **Urgency** to **1 - High** dynamically displays a prominent form banner, requires the agent to enter detailed notes, and places an inline warning beneath the Urgency field.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Client Scripts**.
2. Click **New**.
3. Configure the script header:
   - **Name:** `CAD Lab - Enforce High Urgency Justification`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All` (or `Desktop`)
   - **Type:** `onChange`
   - **Field name:** `Urgency`
4. In the **Script** editor, replace the template with the following code:


```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Check if Urgency is set to 1 (High)
    if (newValue === '1') {
        g_form.addErrorMessage('High Urgency requires justification in Work Notes prior to submission.');
        g_form.setMandatory('work_notes', true);
        g_form.showFieldMsg('urgency', 'Executive notification will be sent upon save.', 'error');
    } else {
        // Clear alerts and reset mandatory requirement if downgraded
        g_form.clearMessages();
        g_form.hideFieldMsg('urgency', true);
        g_form.setMandatory('work_notes', false);
    }
}
```

5. Click **Submit**.
6. **Verify:**
   - Navigate to **Incident > Create New**.
   - Change **Urgency** from `3 - Low` to `1 - High`.
   - Observe the immediate red error message at the top of the form, the inline field message directly under the Urgency selector, and the red mandatory asterisk appearing on `Work notes`.
   - Change **Urgency** back to `3 - Low` and observe the messages and mandatory status clear dynamically.

---

### 🛠️ Scenario 3: Role-Based Field Protection with `GlideUser (g_user)`

**Real-World Context:**
To prevent unauthorized queue reassignments on critical issues, only users with the **`itil_admin`** role should be allowed to change the **Assignment group** on existing incidents with **Priority 1 (Critical)**. For all other fulfillers, the field must be locked as read-only with a guidance message.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Client Scripts**.
2. Click **New**.
3. Configure the script header:
   - **Name:** `CAD Lab - Restrict Group Reassignment on P1`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
4. In the **Script** editor, enter:


```javascript
function onLoad() {
    // Only apply logic on existing records, not new ones
    if (g_form.isNewRecord()) {
        return;
    }

    var priority = g_form.getValue('priority');
    
    // Check if the incident is Priority 1
    if (priority === '1') {
        // CAD Best Practice: Pass false as second argument to check for the explicit role
        var isItilAdmin = g_user.hasRole('itil_admin', false);

        if (!isItilAdmin) {
            g_form.setReadOnly('assignment_group', true);
            g_form.showFieldMsg('assignment_group', 'P1 assignment groups can only be modified by ITIL Admins.', 'info');
        }
    }
}
```

5. Click **Submit**.
6. **Verify:**
   - Open an existing incident with **Priority 1**.
   - As an admin without explicit `itil_admin` role or when testing as a standard `itil` fulfiller (e.g., impersonating Beth Anglin), observe that `Assignment group` is grayed out and shows the informational field note.

---

### 🛠️ Scenario 4: Externalized Governance using `GlideSystem (gs)` & System Properties

**Real-World Context:**
Your enterprise mandates that sensitive incident records cannot be permanently deleted from the system without specific authorization. Instead of hardcoding role names in a script, you must define a custom **System Property** storing the authorized role and build a **Before Delete** Business Rule using `gs.getProperty()` and `gs.addErrorMessage()` to abort unauthorized deletions.

**Step-by-Step Instructions:**
1. **Create the System Property:**
   - Navigate to **System Properties > System Properties** or type `sys_properties.list` in the filter navigator and press Enter.
   - Click **New**.
   - **Name:** `x_cad.incident.delete_authorized_role`
   - **Description:** `Role required to delete incident records.`
   - **Type:** `string`
   - **Value:** `admin`
   - Click **Submit**.
2. **Create the Business Rule:**
   - Navigate to **System Definition > Business Rules**.
   - Click **New**.
   - **Name:** `CAD Lab - Enforce Incident Deletion Security`
   - **Table:** `Incident [incident]`
   - Check **Advanced**.
   - Under **When to run**:
     - **When:** `before`
     - Check **Delete**.
3. In the **Advanced** tab script editor, enter:


```javascript
(function executeRule(current, previous /*null when async*/) {
    // Retrieve authorized role dynamically from System Property
    var requiredRole = gs.getProperty('x_cad.incident.delete_authorized_role', 'admin');
    
    // Verify user authorization using GlideSystem
    if (!gs.hasRole(requiredRole)) {
        gs.addErrorMessage('Security Violation: Deletion of incident records is restricted. Contact your administrator.');
        gs.warn('[Security Audit] Unauthorized incident deletion attempted by user: ' + gs.getUserName() + ' on record ' + current.getValue('number'));
        current.setAbortAction(true); // Abort database transaction
    }
})(current, previous);
```

4. Click **Submit**.
5. **Verify:**
   - Impersonate a user without the `admin` role who has the `itil` role (e.g., `Beth Anglin` or `ITIL User`).
   - Open any test incident and attempt to click **Delete**.
   - Confirm that the deletion is aborted, the red security error message appears, and an entry is logged in the System Log.

---

### 🛠️ Scenario 5: End-to-End Session Data Exchange with `GlideSession` and `g_user`

**Real-World Context:**
To satisfy IT audit controls, security teams require visual indicators when an administrative user is reviewing records under **User Impersonation**. You will use a server-side **Display Business Rule** to detect impersonation via `gs.getSession().isImpersonating()` and store a flag via `session.putClientData()`. Then, an **onLoad Client Script** will read that session data with `g_user.getClientData()` and display a persistent alert banner.

**Step-by-Step Instructions:**
1. **Create the Display Business Rule:**
   - Navigate to **System Definition > Business Rules**.
   - Click **New**.
   - **Name:** `CAD Lab - Flag Impersonated Session`
   - **Table:** `Incident [incident]`
   - Check **Advanced**.
   - Under **When to run**:
     - **When:** `display`
   - In the **Advanced** tab script editor, enter:


```javascript
(function executeRule(current, previous /*null when async*/) {
    var session = gs.getSession();
    
    // Check if the current transaction is occurring within an impersonation
    if (session.isImpersonating()) {
        session.putClientData('is_impersonating_session', 'true');
    } else {
        session.putClientData('is_impersonating_session', 'false');
    }
})(current, previous);
```

   - Click **Submit**.
2. **Create the Client Script:**
   - Navigate to **System Definition > Client Scripts**.
   - Click **New**.
   - **Name:** `CAD Lab - Display Impersonation Warning Banner`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
   - In the **Script** editor, enter:


```javascript
function onLoad() {
    // Read session-level client data passed by Display Business Rule
    var isImpersonating = g_user.getClientData('is_impersonating_session');
    
    if (isImpersonating === 'true') {
        g_form.addErrorMessage('AUDIT NOTICE: You are viewing this record under user impersonation. All actions are logged.');
    }
}
```

   - Click **Submit**.
3. **Verify:**
   - While logged in as `System Administrator`, impersonate another user (e.g., `David Loo`).
   - Open any Incident record.
   - Confirm that the red audit banner appears immediately at the top of the form.
   - End impersonation to return to your admin account and reload the incident; confirm that the banner no longer appears.
