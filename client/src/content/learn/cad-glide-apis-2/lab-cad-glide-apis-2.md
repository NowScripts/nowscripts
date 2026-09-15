## Hands-On Lab: Glide APIs Part 2 (GlideDate, GlideDateTime, GlideAggregate)

Welcome to the Glide APIs Part 2 lab! In this lab, you will apply core server-side ServiceNow APIs—`GlideDate`, `GlideDateTime`, and `GlideAggregate`—to solve real-world enterprise engineering challenges. You will implement business rules, automated calculations, and database-level aggregate analytics directly within your ServiceNow Personal Developer Instance (PDI).

---

### 🛠️ Scenario 1: Automated Contract Expiration Alert using GlideDate
**Real-World Context:** The IT Asset & Vendor Management team needs an automated process to monitor hardware warranties and software contracts. Contracts expiring within 30 days must be identified so teams can initiate renewals before service disruption occurs. You will implement a script that queries contracts, uses `GlideDate` and `GlideDate.subtract()` to calculate days remaining, and records an operational log.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Scripts - Background** (or create a Scheduled Script Execution via **System Definition > Scheduled Jobs**).
2. In the script editor, enter the following server script:

```javascript
(function checkExpiringContracts() {
    var today = new GlideDate();
    var contractGr = new GlideRecord('ast_contract');
    contractGr.addQuery('state', 'active');
    contractGr.addNotNullQuery('ends');
    contractGr.query();

    var alertCount = 0;
    while (contractGr.next()) {
        var endDate = new GlideDate();
        endDate.setValue(contractGr.getValue('ends'));

        // Calculate duration between today and contract end date
        var duration = GlideDate.subtract(today, endDate);
        var daysRemaining = duration.getDayPart();

        if (daysRemaining >= 0 && daysRemaining <= 30) {
            alertCount++;
            gs.info('[Contract Expiry Warning] Contract {0} ({1}) expires in {2} days on {3}', [
                contractGr.getValue('number'),
                contractGr.getValue('short_description'),
                daysRemaining,
                endDate.getDisplayValue()
            ]);
        }
    }
    gs.info('Total contracts expiring within 30 days: ' + alertCount);
})();
```

3. Set the **Scope** to `global` (or test in your custom application scope).
4. Click **Run script**.
5. **Verify:** Review the output messages in the execution window. Confirm that contracts with end dates within 30 days correctly report the number of days remaining using `GlideDate.subtract()`.

---

### 🛠️ Scenario 2: Dynamic Incident Due Date Assignment with GlideDateTime
**Real-World Context:** When an incident is created, IT operations requires the `due_date` field to be dynamically calculated based on the incident's priority:
- Priority 1 (Critical): Due in 4 hours
- Priority 2 (High): Due in 8 hours
- Priority 3 (Moderate): Due in 2 days (48 hours)
- Priority 4 / 5 (Low / Planning): Due in 5 days (120 hours)
This SLA-driven due date must be automatically set before the record is saved to the database.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules**.
2. Click **New** to create a new Business Rule.
3. Configure the form header:
   - **Name:** `Set Incident Due Date by Priority`
   - **Table:** `Incident [incident]`
   - **Active:** Checked
   - **Advanced:** Checked
4. In the **When to run** tab:
   - **When:** `before`
   - **Insert:** Checked
   - **Update:** Checked
   - **Filter Conditions:** `[Priority] [is not empty]` AND `[Due date] [is empty]`
5. In the **Advanced** tab, paste the following script into the script field:

```javascript
(function executeRule(current, previous /*null when async*/) {
    var gdt = new GlideDateTime(); // Current timestamp in UTC
    var priority = current.getValue('priority');

    switch (priority) {
        case '1': // P1 - 4 hours
            gdt.addSeconds(4 * 3600);
            break;
        case '2': // P2 - 8 hours
            gdt.addSeconds(8 * 3600);
            break;
        case '3': // P3 - 2 days
            gdt.addDaysLocalTime(2);
            break;
        default: // P4/P5 - 5 days
            gdt.addDaysLocalTime(5);
            break;
    }

    current.setValue('due_date', gdt.getValue());
})(current, previous);
```

6. Click **Submit**.
7. **Verify:** Navigate to **Incident > Create New**. Select Priority `1 - Critical`, fill in Caller and Short description, and click **Submit**. Re-open the created incident and verify that the `Due date` field is populated exactly 4 hours from creation time.

---

### 🛠️ Scenario 3: Calculating Incident Turnaround Duration on Resolution
**Real-World Context:** Management wants to capture the exact turnaround duration when an incident is resolved. The system must calculate the elapsed time between `opened_at` and the current moment, format it into business-friendly days, hours, and minutes, and record it into the record's Work Notes for auditing.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the following fields:
   - **Name:** `Calculate Turnaround Duration on Resolve`
   - **Table:** `Incident [incident]`
   - **Active:** Checked
   - **Advanced:** Checked
3. In the **When to run** tab:
   - **When:** `before`
   - **Update:** Checked
   - **Filter Conditions:** `[State] [changes to] [Resolved]`
4. In the **Advanced** tab, enter the following code:

```javascript
(function executeRule(current, previous /*null when async*/) {
    var openedStr = current.getValue('opened_at');
    if (!openedStr) {
        return;
    }

    var openedGdt = new GlideDateTime(openedStr);
    var resolvedGdt = new GlideDateTime(); // Current resolution time

    // Store resolved timestamp
    if (current.isValidField('resolved_at')) {
        current.setValue('resolved_at', resolvedGdt.getValue());
    }

    // Calculate elapsed duration
    var duration = GlideDateTime.subtract(openedGdt, resolvedGdt);
    var displayDuration = duration.getDisplayValue();

    // Post duration to work notes
    current.work_notes = 'Resolution Turnaround Duration: ' + displayDuration + 
        ' (Opened: ' + openedGdt.getDisplayValue() + ' | Resolved: ' + resolvedGdt.getDisplayValue() + ')';
})(current, previous);
```

5. Click **Submit**.
6. **Verify:** Open an active Incident. Change the **State** to `Resolved`, enter required resolution notes and resolution code, and click **Save**. Inspect the **Activity Stream** (Work Notes) to confirm that the exact calculated turnaround duration has been logged.

---

### 🛠️ Scenario 4: High-Performance Metric Reporting with GlideAggregate
**Real-World Context:** The Service Desk Operations Lead needs a daily backlog summary showing the distribution of active incidents grouped by `category` and `priority`. Standard `GlideRecord` loops with `getRowCount()` cause severe performance degradation in production instances with large tables. You must implement a database-optimized query using `GlideAggregate`.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Scripts - Background**.
2. Enter the following script utilizing `GlideAggregate`:

```javascript
(function generateIncidentMetrics() {
    var agg = new GlideAggregate('incident');
    agg.addQuery('active', true);
    agg.addAggregate('COUNT');
    agg.groupBy('category');
    agg.groupBy('priority');
    agg.orderBy('category');
    agg.query();

    gs.info('================ ACTIVE INCIDENT METRICS ================');
    var totalActive = 0;

    while (agg.next()) {
        var category = agg.getValue('category') || '(Uncategorized)';
        var priority = agg.getValue('priority');
        var count = parseInt(agg.getAggregate('COUNT'), 10);
        totalActive += count;

        gs.info('Category: {0} | Priority: {1} | Open Incidents: {2}', [
            category,
            priority,
            count
        ]);
    }
    gs.info('========================================================');
    gs.info('Total Active Incidents Analyzed: ' + totalActive);
})();
```

3. Click **Run script**.
4. **Verify:** Check the output logs in the console. Confirm that active incidents are cleanly summarized by category and priority without iterating through each individual GlideRecord row.

---

### 🛠️ Scenario 5: Detecting Repeat VIP Escalations using GlideAggregate
**Real-World Context:** When a VIP caller submits a new incident, the Support Director wants to automatically check whether that VIP has experienced 3 or more high-impact incidents (Priority 1 or 2) in the past 30 days. If the count reaches or exceeds 3, the system must add an urgent high-visibility note alerting the assigned group that this caller is in a critical escalation state.

**Step-by-Step Instructions:**
1. Navigate to **System Definition > Business Rules** and click **New**.
2. Configure the following fields:
   - **Name:** `Check VIP Recent Escalations`
   - **Table:** `Incident [incident]`
   - **Active:** Checked
   - **Advanced:** Checked
3. In the **When to run** tab:
   - **When:** `after`
   - **Insert:** Checked
   - **Filter Conditions:** `[Caller.VIP] [is] [true]`
4. In the **Advanced** tab, write the following `GlideAggregate` script:

```javascript
(function executeRule(current, previous /*null when async*/) {
    var callerId = current.getValue('caller_id');
    if (!callerId) {
        return;
    }

    // Query high-priority incidents for this caller created in the last 30 days
    var vipAgg = new GlideAggregate('incident');
    vipAgg.addQuery('caller_id', callerId);
    vipAgg.addQuery('priority', '<=', 2); // P1 or P2
    vipAgg.addEncodedQuery('sys_created_on>=javascript:gs.beginningOfLast30Days()');
    vipAgg.addAggregate('COUNT');
    vipAgg.query();

    var incidentCount = 0;
    if (vipAgg.next()) {
        incidentCount = parseInt(vipAgg.getAggregate('COUNT'), 10);
    }

    if (incidentCount >= 3) {
        // Update the current incident record with an urgent work note
        var incGr = new GlideRecord('incident');
        if (incGr.get(current.getUniqueValue())) {
            incGr.work_notes = '⚠️ [VIP ESCALATION ALERT] Caller ' + current.caller_id.getDisplayValue() + 
                ' has logged ' + incidentCount + ' High/Critical (P1/P2) incidents in the last 30 days. ' +
                'Immediate supervisor oversight required.';
            incGr.update();
        }
    }
})(current, previous);
```

5. Click **Submit**.
6. **Verify:** Open **User Administration > Users** and verify a test user (e.g., `Fred Luddy`) has the `VIP` checkbox checked. In **Incident > Create New**, create a P1 incident with Fred Luddy as the caller. Verify that if 3 or more P1/P2 incidents exist in the last 30 days, the Business Rule triggers and appends the urgent VIP Escalation Alert into the Incident Work Notes.
