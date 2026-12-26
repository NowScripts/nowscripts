---
title: "Scheduled Jobs, Events, and Script Actions"
description: "Move work out of the user transaction with scheduled scripts, the event queue, and event-driven script actions."
difficulty: "Intermediate"
order: 4
tags: ["ServiceNow", "JavaScript", "Scheduled Jobs", "System Events", "Script Actions"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Scheduled Jobs, Events, and Script Actions

Not all work belongs in a form transaction. A nightly cleanup, a weekly report, or a follow-up that should happen ten minutes after a record changes should not block the user who triggered it. ServiceNow provides three related mechanisms for this:

- **Scheduled Jobs** run a script at a specific time or on a recurring schedule.
- **System events** place a message on a queue for asynchronous processing.
- **Script actions** run server-side code when a specific event fires.

They overlap, but they solve different problems. This lesson shows how each one works and how to choose between them.

## Scheduled Jobs

A Scheduled Job is a record on the Schedule Job `[sysauto]` table. It can run a script, generate records from a template, or distribute a report. The documentation describes jobs as automated pieces of work performed at a specific time or on a recurring schedule, and lists common uses such as generating reports, creating records from templates, and running scripts from scripts or Business Rules.

The most useful type for developers is **Automatically run a script of your choosing**. It supports both conditional and non-conditional scripts.

### Creating a scripted job

1. Navigate to **All > System Definition > Scheduled Jobs**.
2. Click **New**, or open an existing job.
3. Choose the scripted job type.
4. Set the name, run frequency, and time.
5. Set **Run as** to the user whose permissions the job should use.
6. Paste the script.
7. Submit, then use **Execute Now** to test it.

The form fields vary by job type and by release. The important developer choices are:

| Field | Why it matters |
| --- | --- |
| **Name** | Identifies the job in logs and the scheduler |
| **Run** | Frequency: daily, weekly, monthly, period, or once |
| **Time** | The time of day the job runs, in the configured time zone |
| **Run as** | The user context; affects role checks and ACL behavior |
| **Conditional** | Whether a condition script must return true before the job runs |
| **Script** | The server-side code |

### A safe batch script

A scheduled job usually processes a set of records. Write it as a bounded, restartable batch:

```javascript
(function processStaleIncidents() {
    var BATCH_SIZE = 100;
    var cutoff = new GlideDateTime();
    cutoff.addDaysLocalTime(-30);

    var gr = new GlideRecord('incident');
    gr.addQuery('active', true);
    gr.addQuery('state', '!=', 7);
    gr.addQuery('sys_updated_on', '<', cutoff.getValue());
    gr.orderBy('sys_updated_on');
    gr.setLimit(BATCH_SIZE);
    gr.query();

    var processed = 0;
    var failed = 0;

    while (gr.next()) {
        try {
            gr.setValue('work_notes', 'Reviewed by the stale incident job.');
            gr.update();
            processed++;
        } catch (e) {
            failed++;
            gs.error('Stale incident job failed for ' + gr.getValue('number') + ': ' + e.message);
        }
    }

    gs.info('Stale incident job complete. Processed: ' + processed + ', failed: ' + failed);
})();
```

Why this shape:

- **Bounded.** `setLimit(100)` prevents one run from processing an unbounded table. Run the job more often if you need more throughput.
- **Ordered.** `orderBy('sys_updated_on')` makes each run pick up the oldest matching records first.
- **Logged.** A summary line makes the job's result visible in the system log.
- **Failure-tolerant.** One bad record does not stop the batch, and the error names the record.
- **Wrapped in a function.** Variables do not leak into the job's global scope.

A scheduled job is not a transaction with a user waiting on it, but it still has limits. Long-running jobs can exceed the transaction quota, hold database resources, and overlap with the next scheduled run. Keep each run short.

### Conditional jobs

A conditional job runs its script only when the condition returns true. Use the condition for a cheap guard and keep the script focused:

```javascript
// Condition
return gs.getProperty('x_myapp.nightly.enabled', 'false') === 'true';
```

That lets operations disable the job with a property instead of editing the record.

### Monitoring and state

The documentation lists four scheduled job states:

- **Ready** — waiting for the next scheduled interval.
- **Running** — currently executing.
- **Queued** — added to the scheduler queue and waiting to run.
- **Error** — the run failed.

Use the **System Events and Jobs Dashboard** to monitor both event processing and scheduled job processing. If a job is stuck in **Queued**, the scheduler is busy or the job is waiting behind other work. If it is in **Error**, read the system log for the exception.

### Time zones and schedules

Scheduled jobs run according to the instance's time zone configuration, not the developer's laptop. Test a job around daylight saving transitions if the schedule matters to the business. For date arithmetic inside the script, use `GlideDateTime` with `addDaysLocalTime()` or `addDaysUTC()` deliberately, as covered in the previous lesson.

## System events

A system event is a message placed on a queue. The event manager processes the queue asynchronously. Events decouple the record operation from the follow-up work: the user's save completes, and the event is handled later.

Events are defined in the **Event Registry** under **All > System Policy > Events > Registry**. An event definition includes:

- **Event name** — the identifier scripts use.
- **Table** — the table the event is associated with.
- **Queue** — the queue that receives the event.
- **Priority** — processing order; lower values have higher priority.
- **Fired by** — the record or script that can fire the event.

The documentation notes that only tables and database views in the same scope as the event appear in the table list. If your table is missing, check the application scope.

### Queuing an event

Use `gs.eventQueue()`:

```javascript
gs.eventQueue('incident.commented', current, gs.getUserID(), gs.getUserName());
```

The signature is:

```text
gs.eventQueue(name, glideRecord, parm1, parm2, queue)
```

- `name` is the registered event name.
- `glideRecord` is usually `current`.
- `parm1` and `parm2` are optional strings saved with the event instance.
- `queue` is optional; omit it to use the event's default queue.

The parameters are how you pass context to the consumer. A common pattern is to pass a sys_id in `parm1` and a user or number in `parm2`:

```javascript
gs.eventQueue('x_myapp.incident.escalated', current, current.getUniqueValue(), current.getValue('number'));
```

In a scoped application, use the scoped `eventQueue()` method documented in the GlideSystem scoped API.

### Scheduling an event for later

`gs.eventQueueScheduled()` queues an event for a specified date and time:

```javascript
var processAt = new GlideDateTime();
processAt.add(30 * 60 * 1000); // add() takes milliseconds

gs.eventQueueScheduled(
    'x_myapp.followup.due',
    current,
    current.getUniqueValue(),
    current.getValue('number'),
    processAt
);
```

The last argument is a `GlideDateTime` that tells the event manager when to process the event. Use this for reminders and delayed follow-ups instead of building a one-off Scheduled Job per record.

Check the exact method availability in your release and scope. If a convenience method such as `addMinutesLocalTime()` is not available, add milliseconds with `add()` as shown, or construct the target `GlideDateTime` explicitly.

### What events do not do

The documentation is explicit: **`gs.EventQueue` works directly with the backend, so Business Rules that are called by `gs.EventQueue()` are not invoked.**

That is a common source of confusion. Queuing an event does not run the table's Business Rules as if a user had saved the record. If you need a Business Rule to run, trigger it through a record operation. If you need asynchronous follow-up work, use an event or a script action.

## Script actions

A Script action is server-side code that is **triggered by events only**. It is not called directly from a Business Rule or a UI Action. Create one at **System Policy > Events > Script Actions**.

A script action has:

- **Name** and **Application**.
- **Event name** — the event that triggers it.
- **Active** — enables or disables it.
- **Execution order** — order among script actions for the same event.
- **Condition script** — must evaluate to true before the main script is parsed.
- **Script** — the code that runs.

Two objects are available in the script:

- `event` — a `GlideRecord` for the `sysevent` record that triggered the action. Use `event.parm1`, `event.parm2`, `event.sys_created_on`, and `event.user_id`.
- `current` — a `GlideRecord` for the record the event was scheduled on behalf of, when the event is associated with a record.

```javascript
(function runScriptAction() {
    var incidentId = event.parm1.toString();

    if (!incidentId) {
        gs.warn('Escalation event fired without an incident sys_id');
        return;
    }

    var incident = new GlideRecord('incident');

    if (!incident.get(incidentId)) {
        gs.warn('Escalation event referenced a missing incident: ' + incidentId);
        return;
    }

    if (!incident.active) {
        return;
    }

    incident.setValue('work_notes', 'Follow-up script action ran for ' + incident.getValue('number'));
    incident.update();
})();
```

Why this shape:

- The event parameters are converted with `toString()`. They are strings, but `event.parm1` is a Glide element, not a primitive.
- Missing data is logged and handled, not assumed.
- The script re-checks the record state. The event may have been queued before the record changed.
- The work is idempotent enough to survive a retry.

Script actions run asynchronously after the event is processed. That makes them a good fit for notifications, external calls, and follow-up updates that should not delay the user's save. It also means you cannot assume the record still looks the way it did when the event was queued.

## Choosing the right mechanism

| Requirement | Best fit |
| --- | --- |
| Run a report every Monday at 06:00 | Scheduled Job |
| Clean up stale records nightly in batches | Scheduled Job |
| Do follow-up work after a record change, without blocking the save | System event + script action |
| Send a reminder 24 hours before a due date | Scheduled event (`eventQueueScheduled`) |
| Run code when a specific platform event occurs | Script action |
| Validate or change the record being saved | Before Business Rule |
| Update related records immediately | After Business Rule |

A useful rule: if the user should not wait for it, and it does not need to change the record being saved, move it out of the transaction. Events and scheduled jobs are how you do that.

## Operational checklist

Before you enable a scheduled job or script action:

- [ ] Is the script wrapped in a function?
- [ ] Is every query bounded, or is the job explicitly designed for bulk processing?
- [ ] Does the job log a summary with counts and failures?
- [ ] Is the **Run as** user the least-privileged user that can do the work?
- [ ] Is the schedule correct for the instance time zone, including daylight saving?
- [ ] Is the job idempotent if it runs twice?
- [ ] Are errors caught per record so one failure does not stop the batch?
- [ ] Has it been tested with **Execute Now** and with realistic data?
- [ ] Is there a way to disable it without editing code, such as a property or active flag?
- [ ] For script actions: are `event.parm1`/`event.parm2` validated, and is the record re-checked?

## Key takeaways

- Scheduled Jobs run scripts at a specific time or on a recurring schedule; keep each run bounded and logged.
- Conditional jobs let you disable work with a condition or property.
- Job states are Ready, Running, Queued, and Error; use the System Events and Jobs Dashboard to monitor them.
- System events decouple follow-up work from the user's transaction and are processed asynchronously.
- `gs.eventQueue(name, record, parm1, parm2, queue)` queues an event; `gs.eventQueueScheduled()` queues one for later.
- Business Rules are not invoked by `gs.EventQueue()`.
- Script actions are triggered by events only and receive `event` and `current`.
- Script actions must validate event parameters and re-check record state.
- Move work out of the user transaction when the user does not need to wait for it.

## Check your understanding

1. Why should a scheduled batch script set a limit and log a summary?
2. What does the **Run as** field change about a scheduled job?
3. What happens to Business Rules when you queue an event with `gs.eventQueue()`?
4. What objects are available in a script action, and where do `parm1` and `parm2` come from?
5. When would you use `gs.eventQueueScheduled()` instead of creating a Scheduled Job?
6. Why must a script action re-check the record before updating it?

## Official documentation

- [Scheduled jobs](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/c_ScheduledJobs.html)
- [Create a scheduled job](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/t_CreateAScheduledJob.html)
- [Create your own event](https://www.servicenow.com/docs/r/australia/platform-administration/system-events/t_CreateYourOwnEvent.html)
- [Pass event parameters](https://www.servicenow.com/docs/r/australia/platform-administration/system-events/t_PassEventParameters.html)
- [Script actions](https://www.servicenow.com/docs/r/australia/platform-administration/system-events/r_ScriptActions.html)
- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
