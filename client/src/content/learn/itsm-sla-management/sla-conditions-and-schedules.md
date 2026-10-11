# SLA Conditions, Schedules, and Calculations

In ServiceNow Service Level Management, precision is everything. An SLA definition determines whether a clock starts, freezes, cancels, or resets, while schedule definitions decide whether weekends, public holidays, or after-hours work consume SLA time.

This lesson explores the internal mechanics of the `contract_sla` configuration model, condition logic, condition rules, schedule calculations, holiday inheritance, and timezone resolution.

---

## 1. SLA Definition Anatomy (`contract_sla`)

Every SLA policy in ServiceNow is stored in the `contract_sla` table. When creating an SLA definition, administrators configure four interdependent functional sections:

```
+-----------------------------------------------------------------------------------+
|                            CONTRACT SLA CONFIGURATION                             |
+-----------------------------------------------------------------------------------+
| 1. General & Target       | Table: incident                                      |
|                           | Target: Resolution | Type: SLA                       |
|                           | Duration: 4 Hours | Workflow: Default SLA workflow   |
+---------------------------+-------------------------------------------------------+
| 2. Execution Timing       | Schedule: Mon-Fri 08:00 to 17:00 (Excl Holidays)      |
|                           | Timezone Source: Caller's Location Timezone           |
|                           | Retroactive Start: True -> Set from: Opened           |
+---------------------------+-------------------------------------------------------+
| 3. Condition Rules        | Condition Class: SLAConditionSimple                   |
|                           | When to Cancel: Cancel condition is met               |
|                           | When to Resume: Pause condition is not met            |
+---------------------------+-------------------------------------------------------+
| 4. Lifecycle Conditions   | Start: Active = true AND Priority = 1                 |
|                           | Pause: State = On Hold AND On Hold Reason = Awaiting  |
|                           | Stop:  State IN (Resolved, Closed)                    |
|                           | Cancel: Priority != 1                                 |
+-----------------------------------------------------------------------------------+
```

### Core Fields and Schema Reference

| Field Label | Database Column | Type | Explanation & Architectural Impact |
| :--- | :--- | :--- | :--- |
| **Name** | `name` | String | Unique descriptive title (e.g., `Incident P1 Resolution - Global 24x7`). |
| **Table** | `collection` / `table` | Table Name | Table to monitor (must extend `task`, e.g., `incident`, `change_request`). |
| **Target** | `target` | Choice | `resolution`, `response`, or custom metric targets. |
| **Duration Type** | `duration_type` | Choice | `User specified duration`, `Relative duration` (e.g., "End of next business day"). |
| **Duration** | `duration` | GlideDuration | Contractual threshold (e.g., `4 Hours 00 Minutes`). |
| **Schedule** | `schedule` | Reference (`cmn_schedule`) | Working calendar applied to convert calendar time into business time. |
| **Timezone Source** | `timezone_source` | Choice | Origin used to resolve schedule timezone (`task.caller_id.time_zone`, definition timezone, etc.). |
| **Retroactive start** | `retroactive` | Boolean | Calculates elapsed duration starting from a historical timestamp on the record. |
| **Set start to** | `set_start_to` | Field Name | The historical date/time field used if retroactive is true (e.g., `opened_at`, `sys_created_on`). |
| **When to cancel** | `when_to_cancel` | Choice | Determines what triggers cancellation (`start_condition_is_not_met`, `cancel_condition_is_met`, `never`). |
| **Reset condition** | `reset_condition` | Conditions | When met, existing SLA completes/cancels and a brand-new SLA attaches. |

---

## 2. Condition Logic & SLA Condition Rules

### Condition Evaluation Types

The SLA Engine parses four primary conditions on every task modification:

1. **Start Condition**:
   - The criteria that must be satisfied for an SLA to attach to a task record.
   - *Example*: `[Active] [is] [true]` AND `[Priority] [is] [1 - Critical]`
2. **Pause Condition**:
   - The criteria that pause the business clock. As long as this evaluates to `true`, the timer is suspended.
   - *Example*: `[State] [is] [On Hold]` AND `[On Hold Reason] [is] [Awaiting Caller]`
3. **Stop Condition**:
   - The criteria that complete the SLA. Once met, the clock terminates and `stage` transitions to `completed`.
   - *Example*: `[State] [is one of] [Resolved, Closed, Canceled]`
4. **Cancel Condition**:
   - The criteria that invalidate and cancel the SLA without recording a breach or achievement.
   - *Example*: `[Priority] [is not] [1 - Critical]` OR `[State] [is] [Canceled]`

```mermaid
flowchart TD
    A[Task Record Saved] --> B{Does active task_sla exist?}
    B -- No --> C{Start Condition Met?}
    C -- Yes --> D[Attach task_sla: in_progress]
    C -- No --> End[No Action]
    B -- Yes --> E{Stop Condition Met?}
    E -- Yes --> F[Set stage = completed]
    E -- No --> G{Cancel Condition Met?}
    G -- Yes --> H[Set stage = cancelled]
    G -- No --> I{Pause Condition Met?}
    I -- Yes --> J[Set stage = paused]
    I -- No --> K{Was stage == paused?}
    K -- Yes --> L[Resume: Set stage = in_progress]
    K -- No --> M[Keep in_progress]
```

### SLA Condition Rules (`sla_condition_rule`)

The behavior of how Start, Pause, Stop, and Cancel conditions interact is determined by the script include mapped in **Service Level Management > SLA > SLA Condition Rules**:

* **`SLAConditionSimple` (Default)**:
  - If a task SLA is active and the task is updated such that the **Start Condition is no longer true**, the SLA is automatically cancelled unless the Stop Condition is met.
  - Recommended for clean, predictable lifecycles where ticket attributes remain static.
* **`SLAConditionComplex`**:
  - Allows finer separation between Start and Cancel conditions.
  - If the Start Condition becomes false, the SLA will **NOT** automatically cancel unless the **Cancel Condition** explicitly matches true!

---

## 3. Retroactive Start and Retroactive Pause

### Retroactive Start
By default, an SLA timer begins counting from the exact second the SLA definition attaches to the record (`sys_created_on` of the `task_sla`).

However, consider an incident logged at 08:00 as Priority 3. At 10:00, triage discovers widespread core server corruption and updates the Incident to **Priority 1** (which carries a 4-hour resolution SLA).

```
08:00 (Incident Opened)                       10:00 (Priority Changed to P1)                 12:00 (4h from Opened)       14:00 (4h from P1 change)
  |----------------------------------------------|----------------------------------------------|----------------------------|
  ^                                              ^                                              ^                            ^
Opened                                     P1 SLA Attaches                               Retroactive Breach             Normal Breach
```

- **Without Retroactive Start**: The 4-hour clock starts at 10:00 and breaches at 14:00 (masking the 2 hours the customer already suffered).
- **With Retroactive Start (`set_start_to = opened_at`)**: The 4-hour clock retroactively starts at 08:00. At 10:00, 2 hours (50%) are already elapsed, correctly setting the breach target to 12:00!

### Retroactive Pause
When `Retroactive pause` is enabled along with `Retroactive start`, the SLA Engine reconstructs the historical timeline of the task by inspecting the **Audit / History Line** (`sys_audit` / `sys_history_line`) tables. It calculates whether the ticket sat in a state that matched the Pause Condition prior to the SLA attaching, and accurately accounts for that paused duration.

> [!CAUTION]
> **Performance Overhead of Retroactive Pause:**
> Retroactive pause queries historical audit records (`sys_audit`) synchronously upon task update. In large enterprise instances with millions of audit entries, excessive use of Retroactive Pause on high-frequency tables can cause transaction latency. Use standard retroactive start whenever possible.

---

## 4. Schedules: 8x5 vs. 24x7 and Custom Business Hours

The schedule determines which hours of the day and days of the week are counted toward SLA duration.

```
Example: Incident Created on Friday at 16:00 | Duration: 4 Hours

Under 24x7 Schedule:
Fri 16:00 ----(+4 Calendar Hours)----> Fri 20:00 [BREACH]

Under 8x5 Schedule (Mon-Fri 08:00 - 17:00):
Fri 16:00 -> 17:00 (1 Business Hour consumed, 3 Hours remaining)
[Weekend: Sat & Sun completely ignored by the SLA Engine]
Mon 08:00 Resumes -> (+3 Business Hours) -> Mon 11:00 [BREACH]
```

### Comparison Matrix

| Schedule Profile | Operational Window | Weekend Impact | Public Holiday Impact | Target Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **24 x 7** | All 24 hours, 7 days a week (168 hours/week) | Clock counts normally | Clock counts normally | P1 / Critical enterprise outages, data center failures, cyber incidents |
| **8 x 5 (Standard)** | Mon–Fri 08:00 to 17:00 (45 hours/week) | Frozen from Fri 17:00 to Mon 08:00 | Frozen if child holiday schedule is attached | P3 / P4 standard requests, non-critical desktop support |
| **12 x 5 (Extended)** | Mon–Fri 07:00 to 19:00 (60 hours/week) | Frozen Saturday & Sunday | Frozen if child holiday schedule is attached | Business application support, corporate billing queries |
| **Follow-the-Sun (Custom)**| Shifts dynamically between EMEA, APAC, and Americas schedules | Handed off across regional schedules | Handed off across regional calendars | Global tier-1 managed services |

---

## 5. Holidays, Child Schedules, and Floating Holidays

In ServiceNow, public holidays are defined as child schedule entries with **Type = Exclude**:

```
[cmn_schedule: Corporate US 8x5]
  |
  +---> [cmn_schedule_span: Mon-Fri 08:00-17:00] (Type: None / Normal Work)
  |
  +---> Child Schedule [cmn_schedule: US Federal Holidays]
          |
          +---> [cmn_schedule_span: New Year's Day] (Type: Exclude)
          +---> [cmn_schedule_span: Memorial Day]    (Type: Exclude)
          +---> [cmn_schedule_span: Thanksgiving Day](Type: Exclude)
```

### Configuration Steps for Holiday Exclusion:
1. Navigate to **System Scheduler > Schedules > Schedules** (`cmn_schedule.list`).
2. Create or open the base work schedule (e.g., `Americas Operations 08:00 - 17:00`).
3. Scroll to the **Child Schedules** related list and click **Edit...**
4. Select the relevant holiday schedule (e.g., `US Public Holidays`).
5. Ensure the entries inside `US Public Holidays` have the `Type` field set to **`Exclude`**.
6. When calculating business elapsed time, the SLA Engine subtracts any time window defined in the exclude schedule.

---

## 6. Timezone Resolution Hierarchy

If an agent in New York (EST) is resolving an incident for a caller in London (GMT) using a server hosted in Tokyo (JST), which timezone applies to the 8x5 schedule?

ServiceNow resolves timezones through the `timezone_source` field on `contract_sla`:

```
               contract_sla.timezone_source
                            |
        +-------------------+-------------------+
        |                                       |
  "The caller's timezone"              "The SLA definition's timezone"
  `task.caller_id.time_zone`           `contract_sla.timezone`
        |                                       |
        v                                       v
If empty -> Task Location Timezone      If empty -> System Default Timezone (`glide.sys.default.tz`)
```

### Timezone Source Options:

1. **The caller's timezone** (`task.caller_id.time_zone`):
   - Best for end-user IT support. A user in London working 08:00 to 17:00 GMT has their SLA evaluated during *their* business hours.
2. **The task's location timezone** (`task.location.time_zone`):
   - Ideal for field service and hardware dispatch to specific branch offices.
3. **The CI's location timezone** (`task.cmdb_ci.location.time_zone`):
   - Best for data center infrastructure and local server maintenance.
4. **The SLA definition's timezone**:
   - Forces a fixed timezone (e.g., `US/Eastern`) regardless of who logs the ticket.
5. **No timezone (System default)**:
   - Evaluates against the instance's default timezone setting (`glide.sys.default.tz`).

---

## 7. Troubleshooting Real-World SLA Condition Issues

### Issue 1: "SLA Does Not Attach"
* **Diagnosis Step 1**: Verify the task table matches `contract_sla.collection`.
* **Diagnosis Step 2**: Check if a Stop or Cancel condition evaluates to true simultaneously. (If Stop is true, the SLA will not attach).
* **Diagnosis Step 3**: Check the `sla_condition_rule`. If set to `SLAConditionSimple`, verify that the Start Condition was strictly met on update.

### Issue 2: "SLA Immediately Breaches Upon Attachment"
* **Diagnosis**: `Retroactive start` is checked, and `Set start to` points to a date field far in the past (e.g., `sys_created_on` on a ticket created 3 weeks ago that was recently escalated).
* **Fix**: Ensure retroactive start is only applied to relevant priority changes, or adjust condition filters so historical tickets do not attach new short-duration SLAs.

---

## 8. Senior Technical Interview Questions & Answers

### Q1: What happens if an SLA definition has identical criteria in both the Start Condition and the Stop Condition?
**Answer:** The SLA will **never attach**. In ServiceNow's SLA Engine evaluation order, the engine checks whether the record already satisfies the Stop condition before attaching. If the Stop condition is true, attaching the SLA is aborted because the target is already deemed reached.

### Q2: How does the SLA Engine calculate a 4-hour SLA over Daylight Saving Time (DST) transitions?
**Answer:** ServiceNow schedules rely on standard IANA Time Zone IDs (e.g., `America/New_York`, `Europe/London`) stored in `cmn_schedule` and `sys_user.time_zone`, rather than fixed UTC offsets. When a DST transition occurs (+1 hour or -1 hour), the schedule engine automatically adjusts the calculation window based on the astronomical definition for that IANA zone.

### Q3: What is the difference between `when_to_cancel = 'start_condition_is_not_met'` and `when_to_cancel = 'cancel_condition_is_met'`?
**Answer:**
- `start_condition_is_not_met`: If any part of the original Start criteria ceases to be true, the SLA cancels immediately (classic behavior).
- `cancel_condition_is_met`: The SLA stays active even if the Start condition is no longer true, and *only* cancels if the explicit criteria configured in the Cancel Condition tab evaluate to true.
