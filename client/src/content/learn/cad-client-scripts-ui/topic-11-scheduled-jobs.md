---
title: "Scheduled Jobs: Automating Recurring Server Work"
description: "Configure Scheduled Script Executions and Scheduled Flows with the right run-as user, time zone, conditions, and batching. Includes production-safe patterns and CAD exam notes."
difficulty: "Beginner"
order: 11
tags: ["ServiceNow Development", "Scheduled Jobs", "Automation", "CAD Exam", "Server-Side"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Scheduled Jobs: Automating Recurring Server Work

A **Scheduled Job** runs server-side logic on a schedule: every night, every hour, every Monday at 09:00, or once at a specific time. It is the right tool for batch cleanup, recurring reports, SLA checks, synchronization jobs, and data quality scans.

ServiceNow offers several scheduling mechanisms. The CAD exam focuses on **Scheduled Script Executions** (`sysauto_script`) and, increasingly, **Scheduled Flows**. Understanding both, and knowing when to use each, is part of being a developer rather than just a script writer.

---

## Scheduled Job Types

| Type | Record | Runs | Best for |
|---|---|---|---|
| **Scheduled Script Execution** | `sysauto_script` | Server-side JavaScript | Batch data work, custom logic |
| **Scheduled Flow** | Flow Designer trigger | A flow | Business-friendly automation with actions and approvals |
| **Scheduled Job (legacy)** | `sysauto` | A named job type | Legacy jobs; avoid for new custom work |
| **Report schedule** | Scheduled report | Email/report generation | Distributing reports |

For new custom server logic, use a **Scheduled Script Execution**. For automation that business users should be able to inspect and change, use a **Scheduled Flow**.

---

## Scheduled Script Execution: Key Fields

| Field | What it controls | Practical guidance |
|---|---|---|
| **Name** | The job label | Use an application prefix, e.g. `CAD - Close Stale Incidents` |
| **Active** | Whether the scheduler runs it | Keep test jobs inactive until verified |
| **Run** | Daily, weekly, monthly, periodic, once, on demand | Choose the simplest schedule that fits |
| **Time** | The time of day | Interpreted in the selected time zone |
| **Time zone** | The zone for the schedule | Set it explicitly for global teams; do not rely on the runner's profile |
| **Run as** | The user context for the script | Use a dedicated integration/service account with least privilege |
| **Conditional** | Whether to check a condition before running | Useful for "only run if there is work" |
| **Condition** | A server-side condition | Evaluated as the run-as user |
| **Script** | The JavaScript to execute | Keep it bounded, logged, and idempotent |

> **Run-as matters.** `gs.getUserID()`, ACL checks, domain visibility, and `sys_created_by` all reflect the run-as user. A job that works as `admin` may return zero records as a restricted service account.

---

## Time Zones and Schedules

Scheduled jobs store a time zone and a run time. The platform converts the schedule to the instance's internal time. Two traps follow:

1. **Daylight saving.** A job scheduled at 02:30 local time may skip or repeat an hour when the clock changes. Schedule critical jobs outside the DST transition window, or run in UTC.
2. **Different user expectations.** "Daily at midnight" means different instants for a team in London and a team in Sydney. Set the time zone explicitly and document it.

```text
Run: Daily
Time: 01:00:00
Time zone: UTC
```

A UTC schedule is often the safest choice for batch jobs that feed global reporting.

---

## A Safe Scheduled Job Template

```javascript
(function closeStaleIncidents() {
    var LOG = '[CAD][closeStaleIncidents]';
    var started = new GlideDateTime();
    var closed = 0;

    gs.info('{0} Start. Run as {1}', LOG, gs.getUserName());

    var gr = new GlideRecord('incident');
    gr.addQuery('state', 6); // Resolved
    gr.addQuery('sys_updated_on', '<', gs.daysAgoStart(5));
    gr.setLimit(100); // Bound the batch.
    gr.query();

    while (gr.next()) {
        gr.setValue('state', 7);
        gr.setValue('close_code', 'Solved (Permanently)');
        gr.setValue('close_notes', 'Auto-closed after 5 days in Resolved state.');
        gr.setWorkflow(false); // Deliberate: do not re-run business logic.
        gr.update();
        closed++;
    }

    var elapsed = GlideDateTime.subtract(started, new GlideDateTime());
    gs.info('{0} Complete. Closed={1}, elapsed={2}', LOG, closed, elapsed.getDisplayValue());
})();
```

**Why each piece exists:**

| Element | Purpose |
|---|---|
| `LOG` prefix | Makes `syslog` searches and alerting reliable |
| Start/end timestamps | Proves how long the job ran |
| `setLimit(100)` | Prevents one run from becoming an unbounded transaction |
| `setWorkflow(false)` | Prevents the closure update from triggering unrelated rules |
| Count log | Gives operators a measurable outcome |

> Only disable workflow when you can explain the side effects. If downstream notifications must fire, leave the engines enabled and make the job idempotent.

---

## Batching Large Jobs

A scheduled job that processes 50,000 records in one run will likely hit transaction limits or block other work. Process a bounded slice per run.

```javascript
// Process 250 records per run, oldest first.
var gr = new GlideRecord('u_integration_queue');
gr.addQuery('status', 'pending');
gr.orderBy('sys_created_on');
gr.setLimit(250);
gr.query();

while (gr.next()) {
    processItem(gr);
    gr.setValue('status', 'processed');
    gr.update();
}
```

If the queue is longer than one batch, the next scheduled run picks up the rest. For near-real-time work, use events or Flow Designer instead of a tight schedule.

---

## Conditional Jobs

A **Conditional** job checks a condition before running the script. This is useful for skipping empty queues or outside business hours.

```javascript
// Run only when there is pending work.
var pending = new GlideAggregate('u_integration_queue');
pending.addQuery('status', 'pending');
pending.addAggregate('COUNT');
pending.query();
pending.next() && parseInt(pending.getAggregate('COUNT'), 10) > 0;
```

Conditions run as the run-as user. Test them with that account, not only as admin.

---

## Scheduled Script vs. Scheduled Flow

| Requirement | Scheduled Script | Scheduled Flow |
|---|---|---|
| Complex custom JavaScript | Strong fit | Possible but awkward |
| Business-readable automation | Weak | Strong fit |
| Approvals and tasks | Manual | Built-in actions |
| Error handling and retries | You build it | Flow error handling |
| Version control / deployment | Update set | Flow versioning |
| Calling a Script Include | Easy | Script action or subflow |

A common architecture uses a Scheduled Script for bulk data work and a Scheduled Flow for human-facing orchestration.

---

## Testing and Monitoring

### Test safely

1. Create the job **inactive**.
2. Put a `setLimit(5)` and a test filter in the script.
3. Use **Execute Now** and read the output.
4. Check the records the job touched.
5. Remove the test limit, set the real schedule, and activate.

### Monitor in production

| What to check | Where |
|---|---|
| Job history and duration | **System Logs > Scheduled Jobs > Scheduled Job History** |
| Script log lines | **System Logs > System Log > Application Logs** |
| Failed runs | Filter `syslog` for `error` or your prefix |
| Queue and trigger state | `sys_trigger` |
| Long-running transactions | **System Diagnostics > Transaction Logs** |

```javascript
// Log a warning when the batch is unexpectedly large.
if (count > 500) {
    gs.warn('[CAD][sync] Large batch: {0} records', count);
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Job runs as the wrong user | Run-as was left as the creator | Set a dedicated run-as account and test with it |
| Job returns zero records | ACLs or domain visibility differ for the run-as user | Test as that user; adjust roles or query |
| Job times out | Unbounded query or per-record server calls | Batch with `setLimit()` and avoid N+1 queries |
| Duplicate work | Two runs overlap or the job is not idempotent | Add a status guard or a "last run" marker |
| Notifications fire unexpectedly | Engines were left on during a bulk update | Use `setWorkflow(false)` only with a documented reason |
| DST causes a skipped run | Schedule crossed a daylight-saving boundary | Schedule in UTC or outside the transition window |
| Script works in Background but not on schedule | Background runs as you; the job runs as run-as | Align the user context |
| No evidence of success | Script logs nothing | Log start, count, end, and errors with a stable prefix |

---

## CAD Exam Essentials

1. A **Scheduled Script Execution** runs server-side JavaScript on a schedule.
2. **Run as** determines the user context, ACL visibility, and audit fields.
3. **Time zone** controls when the schedule fires; set it explicitly.
4. **Conditional** jobs evaluate a condition before running.
5. **Execute Now** runs the job immediately for testing.
6. Scheduled jobs should be **bounded**, **idempotent**, and **logged**.
7. `setLimit()` prevents a single run from processing an unbounded table.
8. `setWorkflow(false)` suppresses business rules/workflows during bulk updates; use deliberately.
9. Scheduled **Flows** are better for business-readable orchestration; scripts are better for bulk data logic.
10. Job history is in **Scheduled Job History**; script output is in **Application Logs**.
11. A job that works as admin may fail as a restricted run-as user.
12. Use UTC schedules for global batch jobs when local time is not required.

---

## Practice

1. Create a daily job that closes resolved incidents after five days, limited to 50 records per run.
2. Add a conditional check that skips the job when there is no work.
3. Log the run-as user, the number of records processed, and the elapsed time.
4. Change the schedule to UTC and explain how that affects a team in your local time zone.
5. Build a batch job that processes 100 pending integration records per run and leaves the rest for the next run.
6. Compare a Scheduled Script and a Scheduled Flow for sending a weekly summary email.

---

## Recap

Scheduled Jobs turn one-off scripts into reliable operations. Choose the right job type, set the run-as user and time zone deliberately, bound the work, and log enough to prove what happened. A scheduled job is production code: it runs unattended, so it must be safe to run twice and easy to diagnose when it fails.
