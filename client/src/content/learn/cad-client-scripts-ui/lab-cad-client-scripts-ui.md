## Hands-On Lab: Client Scripts, UI Actions & Scheduled Jobs

**Module:** Client Scripts, UI Actions, and Scheduled Jobs · **Time:** 120–150 minutes · **Level:** Intermediate
**What you need:** A ServiceNow PDI with admin access and the completed Client Scripts, UI Actions, and Scheduled Jobs lessons.

This lab builds the three layers of interactive automation: browser behavior with Client Scripts, user-triggered record changes with UI Actions, and unattended work with a Scheduled Job. Each scenario is independent, but together they form a small incident-handling application.

> [!TIP]
> Keep a test incident open in a second tab. After saving a Client Script or UI Action, reload the form so the new behavior is picked up. If a button or message does not appear, check **Active**, the table, and the UI type first.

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

---

### Scenario map

| # | Scenario | Tool | Time |
| --- | --- | --- | --- |
| 1 | Triage banner and hidden closure fields on load | `onLoad` Client Script | 15 min |
| 2 | Cascading category and subcategory | `onChange` Client Script | 20 min |
| 3 | Block resolution without adequate notes | `onSubmit` Client Script | 15 min |
| 4 | Validate an inline list edit | `onCellEdit` Client Script | 15 min |
| 5 | One-click "Assign to me" | Server UI Action | 20 min |
| 6 | Confirmed close with validation | Hybrid UI Action | 25 min |
| 7 | Nightly unassigned P1/P2 report | Scheduled Job | 20 min |

---

### Scenario 1: Triage banner and hidden closure fields on load

**Goal:** Prepare the form based on record state and priority without a server call.

**Real-world context:** Agents opening a new incident do not need closure fields, and agents opening an unassigned P1 need an immediate warning. The form should shape itself before the agent starts typing.

**Steps**

1. Go to **System Definition > Client Scripts** and click **New**.
2. Configure:
   - **Name:** `CAD Lab - Incident Triage on Load`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
3. Paste:

```javascript
function onLoad() {
    // New records do not need closure fields yet.
    if (g_form.isNewRecord()) {
        g_form.setDisplay('close_code', false);
        g_form.setDisplay('close_notes', false);
        g_form.setValue('contact_type', 'phone');
        return;
    }

    // Existing P1 records get a visible warning when unassigned.
    if (g_form.getValue('priority') === '1' && !g_form.getValue('assigned_to')) {
        g_form.addErrorMessage('Unassigned P1 incident: assign an owner immediately.');
        g_form.showFieldMsg(
            'assignment_group',
            'P1 incidents require an assignment group.',
            'error'
        );
    }
}
```

4. Save.
5. Open **Incident > Create New**, then open an existing P1 incident with no assignee.

**Expected result:** The new form hides Close code and Close notes and defaults Contact type to Phone. An unassigned P1 shows a red banner and an inline error on Assignment group.

**If it doesn't work:** Confirm the Client Script is active and the UI type matches your interface. If the fields still appear, check that they are not mandatory via a UI Policy; mandatory fields may remain visible.

**Challenge:** Hide the entire closure section with `setSectionDisplay()` and discover the exact section caption using `g_form.getSectionNames()` in the browser console.

---

### Scenario 2: Cascading category and subcategory

**Goal:** Rebuild a dependent choice list without duplicates.

**Real-world context:** The service desk wants a short, relevant subcategory list per category. Choosing "hardware" should offer hardware options, not the full dictionary.

**Steps**

1. Create an **onChange** Client Script:
   - **Name:** `CAD Lab - Category to Subcategory`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Category`
2. Paste:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === oldValue) {
        return;
    }

    g_form.clearOptions('subcategory');
    g_form.clearValue('subcategory');

    var options = {
        hardware: [
            ['laptop', 'Laptop'],
            ['monitor', 'Monitor'],
            ['printer', 'Printer']
        ],
        software: [
            ['email', 'Email'],
            ['office', 'Office Suite']
        ],
        network: [
            ['vpn', 'VPN'],
            ['wifi', 'Wireless']
        ]
    };

    var selected = options[newValue] || [];
    selected.forEach(function (choice) {
        g_form.addOption('subcategory', choice[0], choice[1]);
    });
}
```

3. Save.
4. Open an incident and change Category between Hardware, Software, and Network.

**Expected result:** Subcategory options are replaced each time, with no duplicates. Changing to an unmapped category leaves only an empty list.

**If it doesn't work:** If options duplicate, `clearOptions()` is missing or the script fires twice. If nothing changes, confirm the field name is exactly `Category` and the choice values match the keys in the map.

**Challenge:** Add a `-- None --` option with an empty value and make the subcategory mandatory when Category is Hardware.

---

### Scenario 3: Block resolution without adequate notes

**Goal:** Validate multiple fields at submit time and stop the save.

**Real-world context:** An incident cannot be resolved without a meaningful close code and at least 20 characters of close notes. The validation must be clear enough that the agent knows exactly what to fix.

**Steps**

1. Create an **onSubmit** Client Script:
   - **Name:** `CAD Lab - Validate Resolution`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onSubmit`
2. Paste:

```javascript
function onSubmit() {
    var state = g_form.getValue('state');
    if (state !== '6' && state !== '7') {
        return true;
    }

    var closeCode = g_form.getValue('close_code');
    var closeNotes = g_form.getValue('close_notes').trim();

    if (!closeCode) {
        g_form.addErrorMessage('Select a close code before resolving.');
        g_form.showFieldMsg('close_code', 'Close code is required.', 'error', true);
        return false;
    }

    if (closeNotes.length < 20) {
        g_form.addErrorMessage('Close notes must contain at least 20 characters.');
        g_form.showFieldMsg('close_notes', 'Explain the resolution.', 'error', true);
        g_form.flash('close_notes', '#FFCCCC', 2);
        return false;
    }

    g_form.hideAllFieldMsgs('error');
    return true;
}
```

3. Save.
4. Open an active incident, set State to Resolved, leave Close notes short, and save.
5. Fix the fields and save again.

**Expected result:** The first save is blocked with a form-level error and an inline message. The second save succeeds and the messages clear.

**If it doesn't work:** If the save proceeds, confirm `onSubmit` returns the Boolean `false` and the Client Script is active. If the messages persist after success, the `hideAllFieldMsgs` call is missing.

**Challenge:** Move the same validation into a Before Business Rule and explain which path (form, REST, import) each version protects.

---

### Scenario 4: Validate an inline list edit

**Goal:** Use the `onCellEdit` callback to accept or reject a list edit.

**Real-world context:** Agents frequently change Priority inline on a list. A blank priority should never be saved, because it breaks sorting and SLA calculations.

**Steps**

1. Create a Client Script:
   - **Name:** `CAD Lab - List Priority Guard`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onCellEdit`
   - **Field name:** `Priority`
2. Paste:

```javascript
function onCellEdit(sysIDs, table, oldValues, newValue, callback) {
    if (table !== 'incident') {
        callback(true);
        return;
    }

    if (!newValue) {
        alert('Priority cannot be blank.');
        callback(false); // Reject the edit.
        return;
    }

    callback(true); // Accept the edit.
}
```

3. Save.
4. Open **Incident > All**, double-click a Priority cell, and clear it.

**Expected result:** Clearing the cell shows an alert and the old value remains. Selecting a valid priority saves the edit.

**If it doesn't work:** If the script does not run, confirm the Client Script type is `onCellEdit`, the table is Incident, and the list allows inline editing. Remember that `onCellEdit` is a list script, not a form script.

**Challenge:** Add a rule that rejects Priority 1 unless an Assignment group is already set, and explain why the check needs a server-side backup.

---

### Scenario 5: One-click "Assign to me"

**Goal:** Build a server-side UI Action with a safe condition and a redirect.

**Real-world context:** Agents triaging a queue want to claim an incident without editing two fields. The button should only appear when it makes sense and should move a New incident to In Progress.

**Steps**

1. Go to **System Definition > UI Actions** and click **New**.
2. Configure:
   - **Name:** `CAD Lab - Assign to Me`
   - **Table:** `Incident [incident]`
   - **Action name:** `cad_assign_to_me`
   - **Form button:** checked
   - **List choice:** checked
   - **Client:** unchecked
3. **Condition:**

```javascript
current.getValue('assigned_to') !== gs.getUserID() &&
current.getValue('state') !== '7' &&
gs.hasRole('itil')
```

4. **Script:**

```javascript
current.setValue('assigned_to', gs.getUserID());

if (current.getValue('state') === '1') {
    current.setValue('state', '2'); // In Progress
}

current.update();

gs.addInfoMessage('Incident ' + current.getValue('number') + ' assigned to you.');
action.setRedirectURL(current);
```

5. Save.
6. Open an unassigned active incident as an ITIL user and click **CAD Lab - Assign to Me**.

**Expected result:** Assigned to becomes the current user, State moves from New to In Progress, a confirmation message appears, and the form refreshes. The button disappears because the record is now assigned to you.

**If it doesn't work:** If the button is missing, check the condition and the user's roles. If clicking does nothing, confirm **Client** is unchecked and the action name is unique.

**Challenge:** Add a second condition that hides the button when the record is already assigned to your assignment group but not to you, then explain the trade-off.

---

### Scenario 6: Confirmed close with validation

**Goal:** Combine client validation, a confirmation dialog, and a server update in one hybrid UI Action.

**Real-world context:** Closing an incident is destructive enough to deserve a confirmation. The agent must provide a close code and notes, confirm the action, and then land back on the list.

**Steps**

1. Create a UI Action:
   - **Name:** `CAD Lab - Verified Close`
   - **Table:** `Incident [incident]`
   - **Action name:** `cad_verified_close`
   - **Form button:** checked
   - **Client:** checked
   - **Onclick:** `promptAndClose`
2. **Condition:**

```javascript
current.getValue('state') !== '7' &&
current.isValidRecord() &&
!current.isNewRecord() &&
gs.hasRole('itil')
```

3. **Script:**

```javascript
function promptAndClose() {
    var closeCode = g_form.getValue('close_code');
    var closeNotes = g_form.getValue('close_notes');

    if (!closeCode || !closeNotes || closeNotes.trim().length < 10) {
        g_form.setMandatory('close_code', true);
        g_form.setMandatory('close_notes', true);
        g_form.addErrorMessage('Close code and at least 10 characters of close notes are required.');
        return false;
    }

    if (!confirm('Close this incident now?')) {
        return false;
    }

    gsftSubmit(null, g_form.getFormElement(), 'cad_verified_close');
}

// Server block: runs on the instance after gsftSubmit().
if (typeof window === 'undefined') {
    closeOnServer();
}

function closeOnServer() {
    current.setValue('state', '7');
    current.setValue('closed_by', gs.getUserID());
    current.setValue('closed_at', gs.nowDateTime());
    current.update();

    gs.addInfoMessage('Incident ' + current.getValue('number') + ' closed.');
    action.setRedirectURL('incident_list.do');
}
```

4. Save.
5. Open an active incident. Click the button without close fields, then with valid fields, and confirm the dialog.

**Expected result:** The first click shows the validation error and does not submit. The second click asks for confirmation; after OK, the incident closes and you are redirected to the incident list.

**If it doesn't work:** If the server block never runs, confirm **Client** is checked, **Onclick** matches the function, and the action name in `gsftSubmit()` matches exactly. If the page reloads without closing, check the server block's `typeof window` guard.

**Challenge:** Add a check that prevents closing when there are open child tasks, and return a clear error without submitting.

---

### Scenario 7: Nightly unassigned P1/P2 report

**Goal:** Schedule a bounded server-side check and log actionable output.

**Real-world context:** The service desk manager wants a nightly list of active P1/P2 incidents that have been unassigned for more than one hour, so the morning shift can pick them up.

**Steps**

1. Go to **System Definition > Scheduled Jobs** and click **New**.
2. Choose **Scheduled Script Execution** (or open an existing `sysauto_script`).
3. Configure:
   - **Name:** `CAD Lab - Nightly Unassigned P1 P2`
   - **Run:** `Daily`
   - **Time:** `06:00:00`
   - **Time zone:** `UTC`
   - **Active:** checked
4. **Script:**

```javascript
(function unassignedCriticalReport() {
    var LOG = '[CAD][unassignedP1P2]';
    var count = 0;

    var gr = new GlideRecord('incident');
    gr.addActiveQuery();
    gr.addQuery('priority', '<=', 2);
    gr.addQuery('assigned_to', '');
    gr.addQuery('sys_created_on', '<', gs.hoursAgo(1));
    gr.orderBy('priority');
    gr.setLimit(100);
    gr.query();

    gs.info('{0} Start. Run as {1}', LOG, gs.getUserName());

    while (gr.next()) {
        count++;
        gs.info('{0} {1} | P{2} | {3}',
            LOG,
            gr.getValue('number'),
            gr.getValue('priority'),
            gr.getValue('short_description'));
    }

    gs.info('{0} Complete. Unassigned critical incidents: {1}', LOG, count);
})();
```

5. Save and click **Execute Now**.

**Expected result:** The job logs a start line, one line per matching incident, and a completion count. The output is visible in the execution window and in **Application Logs**.

**If it doesn't work:** If zero records match, create a test incident with Priority 1, no assignee, and a creation time older than one hour. If the job does not run on schedule, confirm it is active and the time zone is correct.

**Challenge:** Replace the log-only report with an `eventQueue()` call that could trigger a notification, and explain why the scheduling job should not send the email directly.

---

### Final checklist

- [ ] I built an `onLoad` script that hides fields and warns about unassigned P1s.
- [ ] I rebuilt a dependent choice list without duplicates.
- [ ] I blocked a save from `onSubmit` and cleared messages on success.
- [ ] I validated a list cell edit with `callback(false)`.
- [ ] I built a server-side UI Action with a condition and redirect.
- [ ] I built a hybrid UI Action with `gsftSubmit()` and a server block.
- [ ] I scheduled a bounded server-side job.
- [ ] I tested each behavior as a non-admin user where roles apply.

---

### Extra practice

1. **Client Script vs. UI Policy.** Recreate Scenario 1's field hiding as a UI Policy. Compare the number of lines and the behavior.
2. **Message scope.** In Scenario 3, use `clearMessages()` instead of `hideAllFieldMsgs()` and observe what remains.
3. **Button ordering.** Add the "Assign to Me" and "Verified Close" actions to the same form and set their Order values. Observe the button order.
4. **List vs. form.** Try to use `g_form` in the `onCellEdit` script and explain why it is the wrong API.
5. **Scheduled job safety.** Add a `setLimit(10)` and a conditional check to Scenario 7, then run it twice in a row.

---

### What to review next

The next module goes deeper into **Business Rules**: Before, After, Async, and Display. You will build validation, related-record updates, background integrations, and form-load data using the same incident application.
