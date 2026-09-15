## Hands-On Lab: Business Rules Core (Before & After)

Welcome to the **Business Rules Core** hands-on lab. In this lab, you will master the foundational server-side mechanics tested on the ServiceNow Certified Application Developer (CAD) exam: implementing **Before Business Rules** for transactional validation and in-flight calculations, executing **After Business Rules** for parent-child record orchestration, preventing infinite recursion loops, and guarding records against unsafe deletion with `current.setAbortAction(true)`.

Follow the real-world scenarios below in your Personal Developer Instance (PDI) to build production-grade, secure server-side logic.

---

### 🛠️ Scenario 1: Before Update — Enforcing Resolution Quality and Aborting Transactions

**Real-World Context:**
Fulfillers frequently resolve incidents with placeholders or vague notes like "fixed" or "done". While client scripts can validate form input in a browser, API integrations and list edits can bypass client-side rules. You must build a server-side **Before Update** Business Rule on the `incident` table that validates that `close_notes` contains at least 15 meaningful characters when resolving an incident. If the threshold is not met, the transaction must be aborted.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the Business Rule header:
   - **Name:** `Enforce Resolution Notes Length on Resolve`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `before`
   - **Update:** Check the box
   - **Filter Conditions:** `[State] [changes to] [Resolved]`
4. In the **Advanced** tab, enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var closeNotes = current.getValue('close_notes') || '';
    
    // Validate that resolution notes contain at least 15 non-whitespace characters
    if (closeNotes.trim().length < 15) {
        gs.addErrorMessage('Validation Failure: Resolution Notes must be at least 15 characters explaining the remediation steps.');
        
        // CAD Best Practice: Abort transaction to prevent invalid database write
        current.setAbortAction(true);
        return;
    }

    gs.info('[CAD Lab] Validated resolution notes for incident ' + current.getValue('number'));

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Open any active Incident in your PDI (e.g., in state `In Progress`).
   - Change the **State** to `Resolved`.
   - Select a **Resolution code** (e.g., `Solved (Permanently)`).
   - In the **Resolution notes** field, enter `Fixed it` (8 characters) and click **Save**.
   - Confirm that a red error message displays in the banner, the incident remains `In Progress`, and the changes are not saved.
   - Now update **Resolution notes** to `Replaced malfunctioning network cable on switch port 12` and click **Save**. Confirm the record successfully resolves.

---

### 🛠️ Scenario 2: Before Insert/Update — Automatic VIP Urgency Escalation and Field Mutation

**Real-World Context:**
Executive escalations require rapid response times. When an incident is logged for a caller flagged as a VIP, business policy requires that the ticket's **Urgency** is automatically elevated to **1 - High** and an audit note is appended. Because this logic modifies the record itself, it must run in a **Before** Business Rule, directly updating `current` without calling `current.update()`.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the header:
   - **Name:** `Auto Escalate VIP Incident Urgency`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `before`
   - **Insert:** Check the box
   - **Update:** Check the box
   - **Filter Conditions:** `[Caller.VIP] [is] [true] AND [Urgency] [!=] [1 - High]`
4. In the **Advanced** tab, enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    // Elevate Urgency directly on current in-flight record
    current.setValue('urgency', '1');
    
    var callerName = current.getDisplayValue('caller_id') || 'VIP User';
    var escalationNote = 'Automated Policy: Urgency escalated to 1 - High because caller ' + 
        callerName + ' is flagged as an Executive VIP.';

    // Append entry to work notes
    current.work_notes = escalationNote;

    // CRITICAL CAD RULE: Never call current.update() in a Before Business Rule!
    // The changes to current commit automatically when this rule finishes.

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Navigate to **Incident > Create New**.
   - In the **Caller** field, select `Fred Luddy` (who is flagged as a VIP by default in ServiceNow demo data; notice the VIP badge next to his name).
   - Set **Urgency** to `3 - Low` and enter a **Short description** such as `Laptop keyboard issue`.
   - Click **Submit**.
   - Reopen the newly created incident. Notice that **Urgency** was automatically updated to `1 - High` and Priority was recalculated. Inspect the **Activities** stream to confirm the automated escalation note was recorded.

---

### 🛠️ Scenario 3: After Insert — Automated Child Incident Task Orchestration

**Real-World Context:**
When a critical **Priority 1 (P1)** incident is logged, standard operating procedures dictate that an initial diagnostic task must be immediately created for the Infrastructure Triage team. Because child records require a foreign key reference to the parent incident's `sys_id`, this logic must execute in an **After Insert** rule, guaranteeing that the parent incident record has already been committed to the database.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the header:
   - **Name:** `Create Diagnostic Task on P1 Insert`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `after`
   - **Insert:** Check the box
   - **Filter Conditions:** `[Priority] [is] [1 - Critical]`
4. In the **Advanced** tab, enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var parentSysId = current.getUniqueValue(); // 32-character sys_id of committed incident
    var parentNumber = current.getValue('number');

    var taskGr = new GlideRecord('incident_task');
    taskGr.initialize();
    taskGr.setValue('incident', parentSysId); // Link child to parent via foreign key
    taskGr.setValue('short_description', 'Initial Network & Hardware Triage for ' + parentNumber);
    taskGr.setValue('priority', '1');
    taskGr.setValue('assignment_group', current.getValue('assignment_group'));
    taskGr.setValue('description', 'Automatically created diagnostic task for critical incident: ' + 
        current.getValue('short_description'));

    var childTaskId = taskGr.insert();

    if (childTaskId) {
        gs.info('[CAD Lab] Successfully spawned child Incident Task ' + taskGr.getValue('number') + 
            ' for parent ' + parentNumber);
    }

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Navigate to **Incident > Create New**.
   - Set **Impact** to `1 - High` and **Urgency** to `1 - High` (Priority will automatically calculate to `1 - Critical`).
   - Enter a **Short description**: `Core Database Server Latency Spike`.
   - Click **Submit**.
   - Reopen the newly created incident. Scroll down to the **Incident Tasks** related list at the bottom of the form.
   - Confirm that a new child task named `Initial Network & Hardware Triage for INC...` has been generated and linked to this incident.

---

### 🛠️ Scenario 4: After Update — Cascading State Changes to Child Incident Tasks

**Real-World Context:**
When a service desk analyst resolves an incident, all open child Incident Tasks must be synchronized to `Closed Complete` with resolution notes copied from the parent. This prevents orphaned open tasks and keeps metrics accurate. Since the parent is already committed, an **After Update** rule queries the related tasks and updates them while using `setWorkflow(false)` to prevent cascading rule storms.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the header:
   - **Name:** `Sync Parent Resolution to Child Tasks`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `after`
   - **Update:** Check the box
   - **Filter Conditions:** `[State] [changes to] [Resolved]`
4. In the **Advanced** tab, enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var parentId = current.getUniqueValue();
    var parentNumber = current.getValue('number');
    var closeNotes = current.getValue('close_notes') || 'Resolved by parent ticket.';

    // Query active child tasks belonging to this incident
    var taskGr = new GlideRecord('incident_task');
    taskGr.addQuery('incident', parentId);
    taskGr.addQuery('active', true);
    taskGr.query();

    var updatedCount = 0;
    while (taskGr.next()) {
        taskGr.setValue('state', 3); // 3 = Closed Complete
        taskGr.setValue('close_notes', 'Auto-completed upon parent resolution: ' + closeNotes);
        taskGr.setValue('work_notes', 'Closed automatically via parent incident ' + parentNumber);
        
        // CAD Best Practice: Suppress child business rules to avoid unwanted recursion
        taskGr.setWorkflow(false);
        taskGr.update();
        updatedCount++;
    }

    if (updatedCount > 0) {
        gs.info('[CAD Lab] Cascade resolved ' + updatedCount + ' child tasks for ' + parentNumber);
    }

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Open the P1 incident created in Scenario 3 (which already contains a child incident task).
   - In the **Incident Tasks** related list, confirm the child task is currently in an open state (e.g., `Draft` or `Open`).
   - On the parent Incident form, set **State** to `Resolved`, select a **Resolution code**, enter a descriptive **Resolution note** (minimum 15 characters as enforced by Scenario 1), and click **Save**.
   - Inspect the **Incident Tasks** related list. Notice that the child task's state has immediately transitioned to `Closed Complete`.

---

### 🛠️ Scenario 5: Before Delete — Referential Integrity Guard on Configuration Items

**Real-World Context:**
Configuration Items (CIs) in the CMDB represent enterprise infrastructure. If an administrator accidentally deletes a CI record while active incidents are still linked to it, reporting breaks and audit trails are lost. You need a **Before Delete** Business Rule on the `cmdb_ci` table that queries for active incidents referencing the CI. If active incidents exist, the deletion must be blocked with `current.setAbortAction(true)`.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the header:
   - **Name:** `Prevent Deletion of CIs with Active Incidents`
   - **Table:** `Configuration Item [cmdb_ci]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `before`
   - **Delete:** Check the box
4. In the **Advanced** tab, enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var ciId = current.getUniqueValue();
    var ciName = current.getValue('name') || 'this CI';

    // Check for open incidents pointing to this CI
    var incGr = new GlideRecord('incident');
    incGr.addQuery('cmdb_ci', ciId);
    incGr.addQuery('active', true);
    incGr.setLimit(5); // Throttle query check
    incGr.query();

    if (incGr.hasNext()) {
        gs.addErrorMessage('Integrity Error: Cannot delete Configuration Item "' + ciName + 
            '" because active incidents are currently linked to it. Please resolve or reassign open tickets first.');
        
        gs.warn('[Security Audit] Blocked deletion attempt on CI: ' + ciName + ' (' + ciId + ') by ' + gs.getUserName());
        
        // Abort database delete operation
        current.setAbortAction(true);
    }

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Navigate to **Incident > Open** and find an incident that has a **Configuration item** populated (e.g., `SAP Financials` or `Email Server`). Note the CI's name.
   - Navigate to **Configuration > Base Items > All** or type `cmdb_ci.list` in the filter navigator.
   - Locate that CI record in the list and open its form.
   - Click the **Delete** button in the form header, then click **Delete** again in the confirmation modal.
   - Observe that the deletion is safely intercepted: a red error message states that active incidents are linked to the CI, and the CI record is preserved in the database.
