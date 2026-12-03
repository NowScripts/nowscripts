## Hands-On Lab: Business Rules (Part 1)

**Module:** Business Rules, Before Rules, After Rules · **Time:** 100–130 minutes · **Level:** Intermediate
**What you need:** A ServiceNow PDI with admin access, demo incidents, and the completed Business Rules, Before Business Rules, and After Business Rules lessons.

This lab builds the server-side core of an incident application: defaults, validation, state-transition guards, related-record creation, event queueing, and proof that the rules apply outside the form. Each scenario runs on the Incident table so you can see the lifecycle end to end.

> [!TIP]
> Create the rule **inactive**, configure it, then activate and test with a dedicated incident. Keep **Application Logs** open in a second tab. A Business Rule that is active but never fires is usually a filter, table, or operation problem, not a JavaScript problem.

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

| # | Scenario | Rule type | Time |
| --- | --- | --- | --- |
| 1 | Default the assignment group by category | Before Insert | 15 min |
| 2 | Block closure without close notes | Before Update | 15 min |
| 3 | Enforce a Resolved-before-Closed transition | Before Update | 20 min |
| 4 | Create a follow-up task for P1 incidents | After Insert | 20 min |
| 5 | Queue an event when priority becomes 1 | After Update | 20 min |
| 6 | Prove the rule applies outside the form | Before + Background Script | 20 min |

---

### Scenario 1: Default the assignment group by category

**Goal:** Set a field before the write, without a second update.

**Real-world context:** New incidents often arrive with a category but no assignment group. The service desk wants hardware and network incidents to route to Network Support, and software incidents to the Service Desk, unless a group was already chosen.

**Steps**

1. Go to **System Definition > Business Rules** and click **New**.
2. Configure:
   - **Name:** `CAD Lab - Default Assignment Group`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Insert:** checked
   - **Update:** unchecked
3. Leave the filter empty; the script will check for an existing group.
4. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.getValue('assignment_group')) {
        return; // Respect an explicitly chosen group.
    }

    var mapping = {
        hardware: 'Network Support',
        network: 'Network Support',
        software: 'Service Desk'
    };

    var groupName = mapping[current.getValue('category')];
    if (!groupName) {
        return;
    }

    var group = new GlideRecord('sys_user_group');
    if (group.get('name', groupName)) {
        current.setValue('assignment_group', group.getUniqueValue());
    }
})(current, previous);
```

5. Save and activate.
6. Create an incident with Category `Hardware` and no Assignment group.

**Expected result:** The incident is saved with Assignment group set to Network Support. No second update is needed; the group is part of the original insert.

**If it doesn't work:** Confirm the rule is **Before** and **Insert** is checked. If the group name does not exist in your PDI, pick a group from **User Administration > Groups** and update the mapping.

**Challenge:** Add a fallback to the Service Desk group when the category is not in the map, and explain why the empty-group guard matters on update paths.

---

### Scenario 2: Block closure without close notes

**Goal:** Validate a field combination and abort the database operation.

**Real-world context:** Closing an incident without resolution notes destroys the audit trail. The rule must block the write for the form, REST, and imports, not just the browser.

**Steps**

1. Create a Business Rule:
   - **Name:** `CAD Lab - Require Close Notes`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Update:** checked
   - **Filter Conditions:** `[State] [changes to] [Resolved]` OR `[State] [changes to] [Closed]`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var notes = current.getValue('close_notes');

    if (!notes || notes.trim().length < 10) {
        gs.addErrorMessage('Close notes must contain at least 10 characters.');
        current.setAbortAction(true);
    }
})(current, previous);
```

3. Save and activate.
4. Open an active incident, set State to Resolved, leave Close notes empty, and save.

**Expected result:** The save is blocked, a red error appears, and the incident remains in its previous state. Adding notes of at least 10 characters lets the save complete.

**If it doesn't work:** If the save proceeds, confirm the rule is **Before**, **Update** is checked, and the filter matches. If the error does not appear, check that the rule is active and the message is set before `setAbortAction`.

**Challenge:** Add a second condition that requires a Close code when the state is Closed, and test both failures independently.

---

### Scenario 3: Enforce a Resolved-before-Closed transition

**Goal:** Validate a state transition when `previous` is unavailable.

**Real-world context:** The service desk must not close an incident directly from New or In Progress. It must pass through Resolved first. A Before rule sees only the incoming values, so the rule must re-read the stored record to know the prior state.

**Steps**

1. Create a Business Rule:
   - **Name:** `CAD Lab - Enforce Resolved Before Closed`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Update:** checked
   - **Filter Conditions:** `[State] [changes to] [Closed]`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var stored = new GlideRecord('incident');
    if (!stored.get(current.getUniqueValue())) {
        return;
    }

    if (stored.getValue('state') !== '6') { // 6 = Resolved
        gs.addErrorMessage('An incident must be Resolved before it can be Closed.');
        current.setAbortAction(true);
    }
})(current, previous);
```

3. Save and activate.
4. Open an incident in New or In Progress and set State directly to Closed.

**Expected result:** The direct close is blocked with a clear error. Resolving the incident first, then closing it, succeeds.

**If it doesn't work:** If the rule never fires, check the filter and the state values in your instance. If every close is blocked, confirm the stored state is actually Resolved (`6`) and that another rule is not changing it first.

**Challenge:** Move the same check to an After rule using `previous` and explain the trade-off: simpler code versus the write already having happened.

---

### Scenario 4: Create a follow-up task for P1 incidents

**Goal:** Use an After Insert rule to create a related record with the parent's `sys_id`.

**Real-world context:** Every new P1 incident needs a follow-up task for the duty manager, assigned to the same group as the incident.

**Steps**

1. Create a Business Rule:
   - **Name:** `CAD Lab - P1 Follow-up Task`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `after`
   - **Insert:** checked
   - **Filter Conditions:** `[Priority] [is] [1 - Critical]`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var task = new GlideRecord('incident_task');
    task.initialize();
    task.setValue('parent', current.getUniqueValue());
    task.setValue('short_description',
        'Duty manager follow-up for ' + current.getValue('number'));
    task.setValue('assignment_group', current.getValue('assignment_group'));
    task.setValue('assigned_to', current.getValue('assigned_to'));

    var taskId = task.insert();

    if (taskId) {
        gs.info('[CAD Lab] Created follow-up task {0} for {1}',
            taskId, current.getValue('number'));
    }
})(current, previous);
```

3. Save and activate.
4. Create a P1 incident with a caller, short description, and assignment group.

**Expected result:** A new `incident_task` record appears in the incident's Incident Tasks related list, with the parent set to the incident and the same assignment group.

**If it doesn't work:** If no task is created, confirm the rule fired on insert and the filter matches. If the task exists but is not visible, check the related list and the task's parent field. If the insert fails, verify the `incident_task` table and required fields in your instance.

**Challenge:** Prevent duplicate follow-up tasks by checking for an existing open task before inserting.

---

### Scenario 5: Queue an event when priority becomes 1

**Goal:** Detect a specific field change in an After Update rule and queue an event.

**Real-world context:** When an existing incident is escalated to P1, the major incident team should be notified. The notification should not block the agent's save.

**Steps**

1. Create a Business Rule:
   - **Name:** `CAD Lab - P1 Escalation Event`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `after`
   - **Update:** checked
   - **Filter Conditions:** `[Priority] [changes to] [1 - Critical]`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    // previous is available in After rules; guard anyway.
    if (!previous) {
        return;
    }

    gs.eventQueue(
        'incident.p1.escalated',
        current,
        current.getValue('assignment_group'),
        gs.getUserName()
    );

    gs.info('[CAD Lab] Queued P1 escalation event for {0}',
        current.getValue('number'));
})(current, previous);
```

3. Save and activate.
4. Open a P3 incident and change Priority to 1.

**Expected result:** The log shows the queued event. In the `sysevent` list, a record with the name `incident.p1.escalated` and the incident's `sys_id` appears. The save completes without waiting for a notification.

**If it doesn't work:** If no event appears, confirm the event name and that the rule fired on update. `gs.eventQueue()` records the event even if no notification is registered; check `sysevent.list` rather than your inbox.

**Challenge:** Add the old priority as a parameter and explain how an event parameter differs from a data pill in Flow Designer.

---

### Scenario 6: Prove the rule applies outside the form

**Goal:** Verify that a Before rule enforces the same constraint for a server-side write.

**Real-world context:** A developer claims the close-notes rule "works" because the form shows an error. An API or background script can bypass the browser entirely. The rule must protect the database, not just the UI.

**Steps**

1. Confirm the Scenario 2 rule is active.
2. Open **System Definition > Scripts - Background**.
3. Run:

```javascript
var gr = new GlideRecord('incident');
gr.get('sys_id', 'REPLACE_WITH_A_RESOLVED_INCIDENT_SYS_ID');
gr.setValue('state', '6');
gr.setValue('close_notes', '');

var result = gr.update();
gs.info('[CAD Lab] Update result: {0}', result);
```

4. Then run the same update with valid notes.

**Expected result:** The first update is blocked by the Before rule; the log shows a failure or a null result, and the record's close notes remain unchanged. The second update succeeds.

**If it doesn't work:** If the blank update succeeds, the rule is not active, the filter does not match, or the record was not actually in a state that triggers the change. Check **Application Logs** for the error message.

> [!WARNING]
> This scenario intentionally tests an invalid update. Use a test incident, not a record you care about.

**Challenge:** Add `current.update()` to a copy of the Scenario 2 Before rule in a test instance, observe the recursion, then delete the copy. Explain why the original rule does not need `update()`.

---

### Final checklist

- [ ] I defaulted a field in a Before Insert rule without calling `update()`.
- [ ] I blocked a save with `setAbortAction(true)`.
- [ ] I enforced a state transition by re-reading the stored record.
- [ ] I created a related record in an After Insert rule.
- [ ] I queued an event from an After Update rule.
- [ ] I verified a Before rule through a Background Script.
- [ ] I can explain why `previous` is null in Before rules.
- [ ] I can explain why `current.update()` in Before causes recursion.

---

### Extra practice

1. **Order experiment.** Create two Before rules that set the same field with Order 10 and Order 20. Observe which value wins.
2. **Filter vs. script.** Move Scenario 4's priority check from the filter into an `if` in the script. Compare clarity and execution cost.
3. **Related update guard.** Add `setWorkflow(false)` to the task insert in Scenario 4 and explain what changes.
4. **Async comparison.** Convert Scenario 5 to an Async rule and observe the difference in the user's save time and the log timing.
5. **Non-admin test.** Impersonate an ITIL user and repeat Scenarios 2 and 3. Note any ACL-related differences.

---

### What to review next

Part 2 covers **Async, Display, and Data Transferring** rules. You will move slow work off the user's transaction, prepare form data with `g_scratchpad`, and connect the browser to the server with `GlideAjax`.
