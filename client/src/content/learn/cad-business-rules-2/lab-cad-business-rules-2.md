## Hands-On Lab: Advanced Business Rules & Server-Client Data Transfer

Welcome to the Advanced Business Rules lab! In this lab, you will build production-grade asynchronous business rules, implement display business rules using `g_scratchpad`, configure client-callable Script Includes with `GlideAjax`, and safeguard parent-child rollups against infinite recursion loops.

---

### 🛠️ Scenario 1: Asynchronous Cascade Resolution of Child Incidents
**Real-World Context:** When a major incident is resolved, service desk leads manually resolve the parent incident. To prevent browser timeouts and UI freezing caused by resolving dozens of child incidents synchronously, an Async Business Rule processes all linked child tickets in the background.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the Business Rule header:
   - **Name:** `Async Cascade Resolve Child Incidents`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
3. Under the **When to run** tab:
   - **When:** `async`
   - **Update:** Check the box
   - **Filter Conditions:** `[State] [changes to] [Resolved] AND [Active] [is] [true]`
4. Click the **Advanced** tab and enter the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var childIncGr = new GlideRecord('incident');
    childIncGr.addQuery('parent_incident', current.getUniqueValue());
    childIncGr.addQuery('active', true);
    childIncGr.query();

    while (childIncGr.next()) {
        childIncGr.setValue('state', 6); // Resolved
        childIncGr.setValue('close_code', current.getValue('close_code'));
        childIncGr.setValue('close_notes', 'Automatically resolved via Parent Incident: ' + current.getValue('number'));
        childIncGr.update();
    }

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Create two test incidents (e.g., INC001 and INC002).
   - In INC002, set the **Parent Incident** field to INC001 and save.
   - Open INC001, change **State** to `Resolved`, select a **Resolution Code** (e.g., `Solved (Permanently)`), type a **Resolution Note**, and click **Save**.
   - Notice the form saves immediately without delay. Refresh INC002 to confirm it has automatically moved to `Resolved` with resolution notes populated.

---

### 🛠️ Scenario 2: Display Business Rule with `g_scratchpad` for High-Priority Alerts
**Real-World Context:** Service Desk agents need immediate visibility if a caller currently has multiple open high-priority tickets. Running client-side queries on form load degrades performance. You will use a Display Business Rule to ferry aggregate counts to the client via `g_scratchpad`.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the Display Business Rule:
   - **Name:** `Pass Caller Priority Count to Scratchpad`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
   - **When to run:** Set **When** to `display`
3. In the **Advanced** tab, paste the following script:

```javascript
(function executeRule(current, previous /*null when display*/) {

    g_scratchpad.activeCriticalCount = 0;
    g_scratchpad.callerName = '';

    if (!current.caller_id.nil()) {
        g_scratchpad.callerName = current.getDisplayValue('caller_id');

        var agg = new GlideAggregate('incident');
        agg.addQuery('caller_id', current.getValue('caller_id'));
        agg.addQuery('priority', 'IN', '1,2');
        agg.addQuery('active', true);
        agg.addAggregate('COUNT');
        agg.query();

        if (agg.next()) {
            g_scratchpad.activeCriticalCount = parseInt(agg.getAggregate('COUNT'), 10);
        }
    }

})(current, previous);
```

4. Click **Submit**.
5. Navigate to **System Definition > Client Scripts** and click **New**.
6. Configure the Client Script:
   - **Name:** `Display Priority Alert from Scratchpad`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
   - **Script:**

```javascript
function onLoad() {
    if (g_scratchpad.activeCriticalCount && g_scratchpad.activeCriticalCount > 0) {
        g_form.addErrorMessage('Attention: Caller ' + g_scratchpad.callerName + 
            ' currently has ' + g_scratchpad.activeCriticalCount + 
            ' active Critical/High incidents in progress.');
    }
}
```

7. Click **Submit**.
8. **Verify in PDI:** Open an existing incident whose caller already has other open tickets. The warning banner appears instantly on form load without any client-side network latency or screen flicker.

---

### 🛠️ Scenario 3: Asynchronous Event Dispatch for Critical P1 Incidents
**Real-World Context:** When a Priority 1 incident is logged, an external paging webhook must be notified. To prevent external API latency from blocking incident creation, an Async Business Rule pushes an event to the platform event queue.

**Step-by-Step Instructions:**
1. Navigate to **System Policy > Events > Registry** and click **New**.
2. Register the event:
   - **Event name:** `incident.critical.paging`
   - **Table:** `Incident [incident]`
   - **Fired by:** `Async BR`
   - **Description:** `Triggered asynchronously when P1 incident is raised`
   - Click **Submit**.
3. Navigate to **System Definition > Business Rules** and click **New**.
4. Configure the rule:
   - **Name:** `Async Trigger P1 Paging Event`
   - **Table:** `Incident [incident]`
   - **Advanced:** Check the box
5. Under **When to run**:
   - **When:** `async`
   - **Insert:** Check the box
   - **Update:** Check the box
   - **Filter Conditions:** `[Priority] [is] [1 - Critical]`
6. In the **Advanced** tab script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var assignmentGroup = current.getDisplayValue('assignment_group') || 'Unassigned';
    var shortDesc = current.getValue('short_description');

    // Queue event without holding the user transaction
    gs.eventQueue(
        'incident.critical.paging', 
        current, 
        assignmentGroup, 
        shortDesc
    );

    gs.info('[CAD Lab] Queued incident.critical.paging for ' + current.getValue('number'));

})(current, previous);
```

7. Click **Submit**.
8. **Verify in PDI:**
   - Create or update an incident with **Impact** = `1 - High` and **Urgency** = `1 - High` (Priority calculates to `1 - Critical`).
   - Click **Save**. The incident saves instantly.
   - Navigate to **System Logs > Events** and filter by `Name = incident.critical.paging`. Confirm the event record was created with the assignment group in Parm 1 and short description in Parm 2.

---

### 🛠️ Scenario 4: Dynamic Server Data Retrieval via `GlideAjax` and Script Include
**Real-World Context:** When an agent selects a Configuration Item (CI) on an incident, the CI's Support Group and Environment tier must automatically populate without reloading the page or using deprecated client-side GlideRecord queries.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Script Includes** and click **New**.
2. Configure the Script Include:
   - **Name:** `CIInfoAjaxUtils`
   - **Client callable:** Check the box
   - **Script:**

```javascript
var CIInfoAjaxUtils = Class.create();
CIInfoAjaxUtils.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getCIAttributes: function() {
        var ciId = this.getParameter('sysparm_ci_id');
        var response = {
            supportGroup: '',
            environment: ''
        };

        if (ciId) {
            var ciGr = new GlideRecord('cmdb_ci');
            if (ciGr.get(ciId)) {
                response.supportGroup = ciGr.getValue('support_group') || '';
                response.environment = ciGr.getDisplayValue('environment') || 'Production';
            }
        }

        return JSON.stringify(response);
    },

    type: 'CIInfoAjaxUtils'
});
```

3. Click **Submit**.
4. Navigate to **System Definition > Client Scripts** and click **New**.
5. Configure the Client Script:
   - **Name:** `Fetch CI Attributes via GlideAjax`
   - **Table:** `Incident [incident]`
   - **Type:** `onChange`
   - **Field name:** `Configuration item`
   - **UI Type:** `All`
   - **Script:**

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CIInfoAjaxUtils');
    ga.addParam('sysparm_name', 'getCIAttributes');
    ga.addParam('sysparm_ci_id', newValue);
    ga.getXMLAnswer(function(answer) {
        if (!answer) return;

        var data = JSON.parse(answer);
        if (data.supportGroup) {
            g_form.setValue('assignment_group', data.supportGroup);
        }
        g_form.showFieldMsg('cmdb_ci', 'Operational Tier: ' + data.environment, 'info');
    });
}
```

6. Click **Submit**.
7. **Verify in PDI:** Open an existing incident. Change the **Configuration item** field to any CI that has a support group assigned (e.g., `SAP Enterprise Services`). Verify the Assignment Group field updates automatically and the informational field message appears.

---

### 🛠️ Scenario 5: Safe Recursive Rollup in Async Business Rule using `setWorkflow(false)`
**Real-World Context:** When a Problem Task is marked Closed, the parent Problem record must aggregate total completion metrics and record an activity log entry. Because updating a parent record could re-trigger problem business rules and create infinite loop storms, the update must be performed safely with `setWorkflow(false)`.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the Business Rule header:
   - **Name:** `Async Rollup Problem Task Metrics`
   - **Table:** `Problem Task [problem_task]`
   - **Advanced:** Check the box
3. In the **When to run** tab:
   - **When:** `async`
   - **Update:** Check the box
   - **Filter Conditions:** `[State] [changes to] [Closed Completed]`
4. In the **Advanced** tab, paste the following script:

```javascript
(function executeRule(current, previous /*null when async*/) {

    var parentProblemId = current.getValue('problem');
    if (!parentProblemId) {
        return;
    }

    // Count open tasks remaining on parent problem
    var remainingTaskAgg = new GlideAggregate('problem_task');
    remainingTaskAgg.addQuery('problem', parentProblemId);
    remainingTaskAgg.addQuery('state', '!=', 3); // Not Closed Completed
    remainingTaskAgg.addAggregate('COUNT');
    remainingTaskAgg.query();

    var openCount = 0;
    if (remainingTaskAgg.next()) {
        openCount = parseInt(remainingTaskAgg.getAggregate('COUNT'), 10);
    }

    var prbGr = new GlideRecord('problem');
    if (prbGr.get(parentProblemId)) {
        var statusNote = 'Problem Task ' + current.getValue('number') + 
            ' completed. Remaining open tasks: ' + openCount;
        
        prbGr.setValue('work_notes', statusNote);

        // Crucial CAD Best Practice: Suppress recursive business rules on parent
        prbGr.setWorkflow(false);
        prbGr.update();
    }

})(current, previous);
```

5. Click **Submit**.
6. **Verify in PDI:**
   - Navigate to **Problem > Open** and open any Problem record that contains at least one Problem Task in the related list (or click **New** under the Problem Tasks related list to add one).
   - Open a child Problem Task and change its **State** to `Closed Completed`, then click **Save**.
   - Navigate back to the parent **Problem** record. Inspect the **Activities (Work Notes)** journal stream. You will see the rollup message logged cleanly without triggering unintended state changes or recursive rule triggers.
