## Hands-On Lab: CAD Glide APIs (Part 1)

**Module:** Glide APIs Part 1 · **Time:** 90–120 minutes · **Level:** Intermediate
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access, plus the completed GlideRecord, GlideForm, GlideUser, GlideSystem, and GlideSession lessons.

This lab turns the five core client and server APIs into working application behavior. You will build a safe batch job, a validation script, a role-aware form, a property-driven security rule, and a server-to-client data bridge. Each scenario is small enough to finish in one sitting, but the patterns are the ones you will reuse in real applications.

> [!TIP]
> Work in your PDI, never in production. Before each scenario, confirm you are in the **Global** scope unless the steps say otherwise. If a module name differs in your release, search the filter navigator for the feature name.

---

### How each scenario works

Every scenario has the same six parts:

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why a developer would build this |
| **Steps** | What to configure, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |
| **Challenge** | A small extension to try on your own |

Do the scenarios in order. Scenario 6 reuses the form and role concepts from Scenarios 3 and 4.

---

### Scenario map

| # | Scenario | APIs practiced | Time |
| --- | --- | --- | --- |
| 1 | Auto-close stale resolved incidents | `GlideRecord`, `gs` | 20 min |
| 2 | Build a safe "my open work" query | `GlideRecord`, `gs.getUserID()` | 15 min |
| 3 | Enforce urgency justification on a form | `g_form` | 15 min |
| 4 | Protect P1 assignment groups by role | `g_user`, `g_form` | 15 min |
| 5 | Guard deletes with a system property | `gs.getProperty()`, `setAbortAction()` | 20 min |
| 6 | Pass a server flag to the form | `GlideSession`, `g_user.getClientData()` | 20 min |

---

### Scenario 1: Auto-close stale resolved incidents

**Goal:** Use `GlideRecord` to update a bounded set of records and log the result.

**Real-world context:** The IT Operations team wants resolved incidents closed automatically after five days without an update. The job must be safe: it should never run unbounded, and it must leave a clear audit trail.

**Steps**

1. Navigate to **System Definition > Scripts - Background**.
2. Set **Scope** to `global`.
3. Paste this script:

```javascript
(function autoCloseStaleIncidents() {
    var stale = new GlideRecord('incident');
    stale.addQuery('state', 6); // Resolved
    stale.addQuery('sys_updated_on', '<', gs.daysAgoStart(5));
    stale.setLimit(50);         // Bound every batch.
    stale.query();

    var closed = 0;
    while (stale.next()) {
        stale.setValue('state', 7); // Closed
        stale.setValue('close_code', 'Solved (Permanently)');
        stale.setValue('close_notes',
            'Automatically closed after 5 days in Resolved state.');
        stale.setValue('work_notes',
            'Auto-closure executed by CAD lab batch job.');
        stale.update();
        closed++;
    }

    gs.info('[CAD Lab] Auto-closed {0} stale incidents.', closed);
})();
```

4. Click **Run script**.

**Expected result:** The log shows a `[CAD Lab] Auto-closed N stale incidents.` line. In **Incident > All**, filtering for `State is Closed` and `Close notes starts with Automatically closed` returns the updated records.

**If it doesn't work:** If zero records close, check whether any incident has been Resolved for more than five days. Create test data by setting an incident to Resolved and backdating `sys_updated_on` in a test instance. If the script times out, lower `setLimit()`.

**Challenge:** Add a second query condition that skips incidents with the `u_do_not_autoclose` flag, then confirm the count changes.

---

### Scenario 2: Build a safe "my open work" query

**Goal:** Filter by the current user, store primitive values, and avoid the moving-cursor bug.

**Real-world context:** Every fulfiller wants a personal queue: active incidents assigned to them, newest first. A naive script stores `gr.number` in an array and ends up with 20 copies of the last record.

**Steps**

1. Open **System Definition > Scripts - Background**.
2. Paste this script:

```javascript
(function myOpenWork() {
    var rows = [];
    var gr = new GlideRecord('incident');
    gr.addQuery('assigned_to', gs.getUserID());
    gr.addActiveQuery();
    gr.orderByDesc('sys_created_on');
    gr.setLimit(20);
    gr.query();

    while (gr.next()) {
        // Store primitives, not GlideElement references.
        rows.push({
            sysId: gr.getUniqueValue(),
            number: gr.getValue('number'),
            shortDescription: gr.getValue('short_description'),
            priority: gr.getDisplayValue('priority')
        });
    }

    gs.info('[CAD Lab] My open incidents: {0}', rows.length);
    rows.forEach(function (row) {
        gs.info('{0} | {1} | {2}', row.number, row.priority, row.shortDescription);
    });
})();
```

3. Click **Run script**.
4. Compare the output with **Incident > All** filtered to `Assigned to is me` and `Active is true`.

**Expected result:** The count and the first few records match the list. Each log line shows a different incident number, not the same one repeated.

**If it doesn't work:** If every row prints the same number, you stored `gr.number` instead of `gr.getValue('number')`. If no rows return, confirm the current user has assigned incidents and that the incidents are active.

**Challenge:** Change the query to group by priority using `GlideAggregate`, but keep this scenario's `GlideRecord` version for comparison.

> [!NOTE]
> `GlideRecord` is server-side. The same code will not run in a Client Script. Part 2 of this lab uses `GlideAggregate`; the Client Scripts lab uses `GlideAjax` for client-to-server calls.

---

### Scenario 3: Enforce urgency justification on a form

**Goal:** React to a field change, show messages, and make another field mandatory.

**Real-world context:** When an agent sets Urgency to High, the service desk wants a visible warning and a mandatory Work Notes field before the record can be saved.

**Steps**

1. Navigate to **System Definition > Client Scripts** and click **New**.
2. Configure:
   - **Name:** `CAD Lab - High Urgency Justification`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Urgency`
3. Paste this script:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === '') {
        return;
    }

    if (newValue === '1') {
        g_form.addErrorMessage('High Urgency requires justification in Work Notes.');
        g_form.setMandatory('work_notes', true);
        g_form.showFieldMsg(
            'urgency',
            'Executive notification will be sent when this record is saved.',
            'error'
        );
    } else {
        g_form.clearMessages();
        g_form.hideFieldMsg('urgency', true);
        g_form.setMandatory('work_notes', false);
    }
}
```

4. Click **Submit**.
5. Open **Incident > Create New** and change **Urgency** from `3 - Moderate` to `1 - High`.
6. Change it back to `3 - Moderate`.

**Expected result:** Selecting High shows a red banner, an inline message under Urgency, and a mandatory asterisk on Work Notes. Selecting Moderate clears all three.

**If it doesn't work:** Confirm the Client Script is active, the table is `incident`, and the UI type matches your interface. If the script fires while the form loads, the `isLoading` guard is missing or misspelled.

**Challenge:** Add a submit-time check that blocks the save when Urgency is High and Work Notes is shorter than 25 characters. Use `onSubmit` and return `false`.

---

### Scenario 4: Protect P1 assignment groups by role

**Goal:** Use the correct role check for explicit role assignment, not an admin bypass.

**Real-world context:** Only users with the explicit `itil_admin` role may change the Assignment group on an existing Priority 1 incident. Admins should not automatically pass this particular control, because the audit requirement is about the assigned role.

> **Important nuance:** `g_user.hasRole('itil_admin', false)` does **not** exclude admins. The second parameter controls default `snc_internal`/`snc_external` roles. To require an explicit role, use `g_user.hasRoleExactly('itil_admin')`.

**Steps**

1. Create an **onLoad** Client Script:
   - **Name:** `CAD Lab - Lock P1 Assignment Group`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
2. Paste:

```javascript
function onLoad() {
    if (g_form.isNewRecord() || g_form.getValue('priority') !== '1') {
        return;
    }

    // Exact check: admin does not automatically pass.
    var canReassign = g_user.hasRoleExactly('itil_admin');

    if (!canReassign) {
        g_form.setReadOnly('assignment_group', true);
        g_form.showFieldMsg(
            'assignment_group',
            'Only users with the explicit itil_admin role can reassign a P1 incident.',
            'info'
        );
    }
}
```

3. Click **Submit**.
4. Open an existing Priority 1 incident as an admin who does not have `itil_admin` explicitly assigned.

**Expected result:** Assignment group is read-only and shows the informational message. A user with the explicit `itil_admin` role sees an editable field.

**If it doesn't work:** If admins can still edit, you used `hasRole()` instead of `hasRoleExactly()`. If nobody can edit, assign `itil_admin` to a test user and impersonate that user.

**Challenge:** Add a companion `onChange` script on Priority that re-evaluates the lock when the priority changes.

---

### Scenario 5: Guard deletes with a system property

**Goal:** Externalize a security decision and abort a delete transaction.

**Real-world context:** A governance policy says incident records may only be deleted by a role stored in configuration, not hardcoded in a script. The rule must block unauthorized deletes and log the attempt.

**Steps**

1. Go to **System Properties > System Properties** and click **New**.
2. Create:
   - **Name:** `x_cad.incident.delete_role`
   - **Type:** `string`
   - **Value:** `admin`
   - **Description:** Role allowed to delete incident records.
3. Save.
4. Go to **System Definition > Business Rules** and click **New**.
5. Configure:
   - **Name:** `CAD Lab - Incident Delete Guard`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Delete:** checked
6. In the **Advanced** tab, paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    var requiredRole = gs.getProperty('x_cad.incident.delete_role', 'admin');

    if (!gs.hasRole(requiredRole)) {
        gs.addErrorMessage('Incident deletion is restricted by policy.');
        gs.warn(
            '[CAD Lab][Security] {0} attempted to delete {1}',
            gs.getUserName(),
            current.getValue('number')
        );
        current.setAbortAction(true);
    }
})(current, previous);
```

7. Click **Submit**.
8. Impersonate a user with `itil` but not `admin` and attempt to delete a test incident.

**Expected result:** The delete is blocked, a red error message appears, and a warning is written to **System Logs > System Log > Application Logs**.

**If it doesn't work:** If the delete succeeds, confirm the Business Rule is active, the **Delete** checkbox is selected, and the property name matches exactly. If the message does not appear, verify the rule is `before`, not `after`.

**Challenge:** Change the property value to `itil_admin` and retest with a user who has that exact role. Explain why an admin without the role should or should not pass, based on `gs.hasRole()` semantics.

---

### Scenario 6: Pass a server flag to the form

**Goal:** Bridge server state to the browser without `GlideAjax`, and detect impersonation.

**Real-world context:** When a caller is a VIP, the form should show a persistent banner without an extra server call. Separately, auditors want a visible warning whenever the record is being viewed under impersonation.

**Steps**

1. Create a **Display** Business Rule on Incident:
   - **Name:** `CAD Lab - Pass Caller Flags to Form`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `display`
2. Paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    var session = gs.getSession();

    // Form-specific, small string flags.
    session.putClientData(
        'cad_caller_is_vip',
        current.caller_id.vip ? 'true' : 'false'
    );

    // Global-scope impersonation check.
    var impersonator = gs.getImpersonatingUserName();
    session.putClientData(
        'cad_is_impersonating',
        impersonator ? 'true' : 'false'
    );
})(current, previous);
```

3. Save.
4. Create an **onLoad** Client Script on Incident:
   - **Name:** `CAD Lab - Display Caller Flags`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
5. Paste:

```javascript
function onLoad() {
    if (g_user.getClientData('cad_caller_is_vip') === 'true') {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
    }

    if (g_user.getClientData('cad_is_impersonating') === 'true') {
        g_form.addErrorMessage(
            'AUDIT NOTICE: You are viewing this record under impersonation.'
        );
    }
}
```

6. Save both records.
7. Open an incident whose caller has **VIP** checked.
8. As an admin, impersonate another user and reopen the incident.

**Expected result:** The VIP banner appears for a VIP caller. The audit banner appears while impersonating and disappears after you end impersonation and reload.

**If it doesn't work:** If the client data is `null`, the Display Business Rule may not have run, the keys may be misspelled, or the form was loaded before the rule was saved. Reload the form. Remember that `putClientData()` values persist for the session; clear or overwrite keys when the context changes.

**Challenge:** Clear both keys in the Business Rule before setting them, then explain why clearing matters when an agent changes the caller on the same form.

---

### Final checklist

- [ ] I closed stale incidents with a bounded `GlideRecord` job.
- [ ] I stored primitive values in an array instead of `GlideElement` references.
- [ ] I built an `onChange` script with the `isLoading` and `isTemplate` guards.
- [ ] I used `hasRoleExactly()` where an admin bypass was not acceptable.
- [ ] I externalized a security decision in a system property.
- [ ] I aborted a delete from a Before Business Rule.
- [ ] I passed server data to the client with `putClientData()`.
- [ ] I displayed both an info message and an error message from client data.

---

### Extra practice

1. **Batch size comparison.** Run the closure job with `setLimit(5)` and then `setLimit(50)`. Record the difference in log output and runtime.
2. **Encoded query practice.** Replace the two `addQuery()` calls in Scenario 1 with one `addEncodedQuery()` and confirm the same records close.
3. **Non-admin proof.** Create a test user with only the `itil` role. Verify the P1 assignment group lock and the delete guard with that user.
4. **Message cleanup.** Add a button or Client Script that clears all form messages, then verify which message APIs remove which messages.
5. **Session hygiene.** Change the caller on an incident from a VIP to a non-VIP. Confirm the banner updates correctly after your chosen clearing strategy.

---

### What to review next

Part 2 moves to date handling and aggregation: `GlideDate`, `GlideDateTime`, and `GlideAggregate`. You will calculate contract expirations, set SLA due dates, measure resolution duration, and build grouped reports that do not load thousands of records.
