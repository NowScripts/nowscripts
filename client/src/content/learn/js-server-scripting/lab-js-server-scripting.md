---
title: "Lab: Incident Escalation Automation"
description: "Combine a Script Include, before and after Business Rules, a system event, a script action, and a scheduled job into one tested escalation flow."
type: "project"
difficulty: "Advanced"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "Business Rules", "Script Includes", "Scheduled Jobs", "System Events"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Incident Escalation Automation

**Module:** Business Rules, Script Includes, GlideSystem and GlideDateTime, Scheduled Jobs and Events  
**Time:** 90–120 minutes  
**Level:** Advanced  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access and the demo Incident table. You will create one Script Include, two Business Rules, one event, one script action, and one Scheduled Job.

In this lab you will build an escalation flow with four distinct responsibilities:

1. A Script Include calculates SLA due dates and formats escalation notes.
2. A before Business Rule sets `due_date` when an incident is created or its priority changes.
3. An after Business Rule queues a system event when an incident becomes priority 1.
4. A script action handles the event by adding a work note and creating a follow-up task.
5. A Scheduled Job reports stale active incidents.

The point is to practice choosing the right execution surface for each piece, not to build the biggest possible flow.

---

## Part A — Create the shared Script Include

### Step 1: Create `IncidentEscalationUtils`

1. Navigate to **All > System Definition > Script Includes**.
2. Click **New**.
3. Set **Name** to `IncidentEscalationUtils`.
4. Set **Accessible from** to **All application scopes** for this lab.
5. Leave **Client callable** cleared.
6. Paste the script below.
7. Click **Submit**.

```javascript
var IncidentEscalationUtils = Class.create();

IncidentEscalationUtils.prototype = {
    initialize: function () {},

    getSlaHours: function (priority) {
        var value = String(priority || '');

        switch (value) {
            case '1':
                return 4;
            case '2':
                return 8;
            case '3':
                return 24;
            case '4':
                return 72;
            default:
                return 72;
        }
    },

    calculateDueDate: function (priority, startValue) {
        var start = startValue ? new GlideDateTime(startValue) : new GlideDateTime();
        var hours = this.getSlaHours(priority);

        // add() takes milliseconds and keeps the calculation in UTC.
        start.add(hours * 60 * 60 * 1000);

        return start.getValue();
    },

    buildEscalationNote: function (number, priorityLabel) {
        return 'Major incident escalation: ' + number +
            ' moved to priority ' + priorityLabel +
            ' at ' + gs.nowDateTime() + '.';
    },

    type: 'IncidentEscalationUtils'
};
```

### Step 2: Test it before wiring anything else

Open **System Definition > Scripts - Background** and run:

```javascript
var utils = new IncidentEscalationUtils();

gs.info('P1 hours: ' + utils.getSlaHours('1'));
gs.info('P1 due: ' + utils.calculateDueDate('1'));
gs.info('P4 due: ' + utils.calculateDueDate('4'));
gs.info('Note: ' + utils.buildEscalationNote('INC0010001', '1 - Critical'));
```

**Expected result:** P1 returns 4 hours and P4 returns 72 hours. The due date is an internal UTC string in `yyyy-MM-dd HH:mm:ss` format. The note includes the incident number, the priority label, and a timestamp.

If the Script Include cannot be instantiated, check that the **Name**, class name, prototype name, and `type` value all match exactly.

---

## Part B — Set the due date with a before Business Rule

### Step 3: Create the rule

1. Navigate to **All > System Definition > Business Rules**.
2. Click **New**.
3. Set **Name** to `Incident Escalation - Set Due Date`.
4. Set **Table** to `Incident [incident]`.
5. Leave **Advanced** selected.
6. Select **Before**.
7. Select **Insert** and **Update**.
8. Set **Order** to `100`.
9. Paste the script below.
10. Click **Submit**.

```javascript
(function executeRule(current, previous) {
    var shouldRecalculate = current.isNewRecord() ||
        current.priority.changes() ||
        !current.getValue('due_date');

    if (!shouldRecalculate) {
        return;
    }

    var utils = new IncidentEscalationUtils();
    var start = current.getValue('sys_created_on') || new GlideDateTime().getValue();

    current.setValue('due_date', utils.calculateDueDate(current.getValue('priority'), start));
})(current, previous);
```

### Step 4: Why this is a before rule

Answer in your notes before testing:

1. Why does the rule set `due_date` on `current` instead of calling `current.update()`?
2. Why is `current.isNewRecord()` checked as well as `current.priority.changes()`?
3. Why is the calculation delegated to the Script Include instead of pasted into the rule?

### Step 5: Test the rule

1. Create an incident with priority 3.
2. Save it.
3. Confirm that `due_date` is populated.
4. Change the priority to 1 and save.
5. Confirm that `due_date` is recalculated to four hours after the incident's created time.

If the field does not change, confirm that the rule is **Active**, the table is correct, and both **Insert** and **Update** are selected. Also confirm that the Script Include is accessible from the global scope.

> [!IMPORTANT]
> Do not add `current.update()` to make the value "stick." Changes made in a before Business Rule are saved automatically when all before rules complete. Calling `update()` can trigger duplicate notifications, recursion, and extra database work.

---

## Part C — Queue an event with an after Business Rule

### Step 6: Register the event

1. Navigate to **All > System Policy > Events > Registry**.
2. Click **New**.
3. Set **Event name** to `x_myapp.incident.major`.
4. Set **Table** to `Incident [incident]`.
5. Set **Queue** to `major_incident`.
6. Set **Priority** to `100`.
7. Submit.

Use only lowercase letters, numbers, and underscores in the queue name. The queue is how the event manager groups work; the event name is what scripts reference.

### Step 7: Create the after Business Rule

1. Create another Business Rule.
2. Set **Name** to `Incident Escalation - Queue Major Event`.
3. Set **Table** to `Incident [incident]`.
4. Select **After**.
5. Select **Update**.
6. Set **Order** to `100`.
7. Paste the script below.
8. Submit.

```javascript
(function executeRule(current, previous) {
    if (!current.priority.changes()) {
        return;
    }

    if (current.getValue('priority') !== '1' || !current.active) {
        return;
    }

    gs.eventQueue(
        'x_myapp.incident.major',
        current,
        current.getUniqueValue(),
        current.getValue('number')
    );
})(current, previous);
```

### Step 8: Why this is an after rule

The rule uses `current.priority.changes()`, which requires `previous`. It also queues work that should not delay the save. An after rule has both properties. An async rule would lose `previous`; a before rule would queue the event before the record was committed.

Answer:

1. What would happen if this were an async rule?
2. Why is the event queued only when the new priority is `1`?
3. Why pass both the sys_id and the number?

---

## Part D — Handle the event with a script action

### Step 9: Create the script action

1. Navigate to **All > System Policy > Events > Script Actions**.
2. Click **New**.
3. Set **Name** to `Incident Escalation - Major Follow-up`.
4. Set **Event name** to `x_myapp.incident.major`.
5. Leave **Active** selected.
6. Set **Execution order** to `100`.
7. Paste the script below.
8. Submit.

```javascript
(function runScriptAction() {
    var incidentId = event.parm1.toString();
    var incidentNumber = event.parm2.toString();

    if (!incidentId) {
        gs.warn('Major incident event fired without a sys_id');
        return;
    }

    var incident = new GlideRecord('incident');

    if (!incident.get(incidentId)) {
        gs.warn('Major incident event referenced a missing record: ' + incidentId);
        return;
    }

    if (!incident.active || incident.getValue('priority') !== '1') {
        gs.info('Skipping follow-up for ' + incidentNumber + '; the incident is no longer an active P1.');
        return;
    }

    var utils = new IncidentEscalationUtils();
    var note = utils.buildEscalationNote(incident.getValue('number'), incident.getDisplayValue('priority'));

    incident.setValue('work_notes', note);
    incident.update();

    var followUp = new GlideRecord('task');
    followUp.initialize();
    followUp.setValue('parent', incident.getUniqueValue());
    followUp.setValue('short_description', 'Major incident follow-up for ' + incident.getValue('number'));
    followUp.setValue('assignment_group', incident.getValue('assignment_group'));
    followUp.setValue('state', 1);
    followUp.insert();

    gs.info('Major incident follow-up created for ' + incident.getValue('number'));
})();
```

### Step 10: Explain the guards

The script action does three things that are easy to skip:

- It validates `event.parm1` before querying.
- It re-reads the incident and checks that it is still an active P1.
- It logs and returns instead of throwing when data is missing.

Answer:

1. Why can the incident have changed between the event being queued and the script action running?
2. Why is `event.parm1.toString()` used instead of passing `event.parm1` into `get()`?
3. Why is a follow-up `task` created instead of updating the incident again?

### Step 11: Test the event flow

1. Open an active incident that is not priority 1.
2. Change the priority to **1** and save.
3. Wait for the event manager to process the event. You can check **System Policy > Events > Event Log** or the System Events and Jobs Dashboard.
4. Open the incident and confirm the new work note.
5. Query the Task table for a record whose parent is the incident and whose short description starts with `Major incident follow-up`.
6. Change the incident back to priority 3 and confirm that no new follow-up is created.

If the work note never appears, check:

- The event registry name matches the string in the Business Rule exactly.
- The script action is active and references the same event.
- The Business Rule is an after rule and **Update** is selected.
- The event log shows the event was processed and whether the script action errored.

---

## Part E — Add the scheduled report

### Step 12: Create the Scheduled Job

1. Navigate to **All > System Definition > Scheduled Jobs**.
2. Click **New** and choose the scripted job type.
3. Set **Name** to `Incident Escalation - Stale Report`.
4. Set the job to run daily at a time that suits your instance.
5. Set **Run as** to your admin user for the lab.
6. Paste the script below.
7. Submit.

```javascript
(function reportStaleIncidents() {
    var cutoff = new GlideDateTime();
    cutoff.addDaysLocalTime(-7);

    var ga = new GlideAggregate('incident');
    ga.addQuery('active', true);
    ga.addQuery('sys_updated_on', '<', cutoff.getValue());
    ga.addAggregate('COUNT');
    ga.groupBy('assignment_group');
    ga.query();

    var total = 0;
    var lines = [];

    while (ga.next()) {
        var count = parseInt(ga.getAggregate('COUNT'), 10);
        total += count;
        lines.push((ga.getDisplayValue('assignment_group') || 'Unassigned') + ': ' + count);
    }

    gs.info('Stale incident report: ' + total + ' active incidents with no update in 7 days.');

    lines.forEach(function (line) {
        gs.info('  ' + line);
    });
})();
```

### Step 13: Run it now

Use **Execute Now** on the Scheduled Job and read the system log. Then run the same aggregate manually in **Scripts - Background** and compare the totals.

Answer:

1. Why is this a Scheduled Job instead of an after Business Rule?
2. Why does the job use `GlideAggregate` instead of loading every incident?
3. Why is `addDaysLocalTime(-7)` used instead of subtracting seven days from a formatted string?
4. What would happen if the job ran every minute with the same query?

### Step 14: Make the job conditional

Add a condition to the Scheduled Job:

```javascript
return gs.getProperty('x_myapp.stale_report.enabled', 'true') === 'true';
```

Create the property at **System Properties > All Properties** if it does not exist. Then set it to `false`, run the job with **Execute Now**, and confirm that the script does not run. Set it back to `true` when you are finished.

---

## Part F — Review the whole flow

### Step 15: Draw the execution path

Write the order of operations for a user changing an incident from priority 3 to priority 1:

1. Which client script runs, if any?
2. Which before Business Rule runs, and what does it change?
3. When is the record written to the database?
4. Which after Business Rule runs, and what does it queue?
5. When does the script action run?
6. What does the script action change, and what does that change trigger?

### Step 16: Check for side effects

Answer:

1. The script action updates the incident. Does that re-run the after Business Rule? Why or why not?
2. If the script action's `incident.update()` triggers other Business Rules, how would you find out?
3. What happens if the event is processed twice? Is the flow idempotent?
4. What would you change to make the follow-up task creation idempotent?

### Step 17: Clean up

1. Deactivate the two Business Rules, the script action, and the Scheduled Job if you do not want them to keep running.
2. Delete the test incidents and follow-up tasks you created.
3. Leave the Script Include and event registry in place only if you plan to reuse them.

Do not leave an active event-driven flow running on a shared instance without documenting what it does.

---

## Deliverables

Keep or submit:

1. The final `IncidentEscalationUtils` Script Include.
2. The before and after Business Rule scripts.
3. The event registry entry and script action.
4. The Scheduled Job script and its log output.
5. A screenshot or text copy of the work note and follow-up task created by the script action.
6. Your answers to the review questions in Parts B, C, D, E, and F.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Script Include | 15 | Correct naming, scoped-safe date arithmetic, reusable methods |
| Before Business Rule | 20 | Correct timing, sets `due_date` without `current.update()`, guards recalculation |
| After Business Rule and event | 20 | Uses `previous` correctly, queues only for active P1, passes useful parameters |
| Script action | 20 | Validates parameters, re-checks state, logs, creates a follow-up without recursion |
| Scheduled Job | 15 | Bounded aggregate, correct date arithmetic, clear summary log, conditional guard |
| Testing and cleanup | 10 | Tests insert, update, event processing, job execution, and leaves the instance clean |
| **Total** | **100** | |

---

## Stretch goals

- Add a second script action for the same event that sends a notification, and set execution order so it runs after the follow-up task is created.
- Replace the hard-coded SLA hours with values from a system property or a custom table.
- Add a `GlideRecordSecure` version of the stale incident query and compare results as a non-admin user.
- Add a scheduled event that queues a reminder 24 hours before `due_date`.
- Add a condition to the after Business Rule that skips incidents created by an integration user, and explain why that guard belongs in the condition rather than the script.

---

## Official documentation

- [Classic Business rules](https://www.servicenow.com/docs/r/australia/api-reference/business-rules-classic/c_BusinessRules.html)
- [Business rules and script includes](https://www.servicenow.com/docs/r/australia/application-development/business-rules-and-script-includes.html)
- [Script includes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ScriptIncludes.html)
- [Execution order of scripts and engines](https://www.servicenow.com/docs/r/australia/api-reference/scripts/r_ExecutionOrderScriptsAndEngines.html)
- [Scheduled jobs](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/c_ScheduledJobs.html)
- [Create a scheduled job](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/t_CreateAScheduledJob.html)
- [Create your own event](https://www.servicenow.com/docs/r/australia/platform-administration/system-events/t_CreateYourOwnEvent.html)
- [Script actions](https://www.servicenow.com/docs/r/australia/platform-administration/system-events/r_ScriptActions.html)
- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
