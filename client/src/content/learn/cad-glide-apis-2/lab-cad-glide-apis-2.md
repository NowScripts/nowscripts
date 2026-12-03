## Hands-On Lab: CAD Glide APIs (Part 2)

**Module:** Glide APIs Part 2 · **Time:** 90–120 minutes · **Level:** Intermediate
**What you need:** A ServiceNow PDI with admin access, demo data (contracts, incidents, users), and the completed GlideDate, GlideDateTime, and GlideAggregate lessons.

This lab focuses on the APIs that make reports and deadlines correct: date-only values, time-zone-aware timestamps, duration math, and database-side aggregation. You will build a contract expiry report, an SLA due-date rule, a resolution timer, and two aggregate reports.

> [!TIP]
> Date bugs are usually time-zone bugs. When a result looks one day or a few hours off, log both `getValue()` (UTC) and `getDisplayValue()` (user time zone) before changing the script. The same rule applies to aggregate trends.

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

| # | Scenario | APIs practiced | Time |
| --- | --- | --- | --- |
| 1 | Report contracts expiring in 30 days | `GlideDate`, `GlideDateTime.subtract()` | 20 min |
| 2 | Set an SLA due date by priority | `GlideDateTime` | 20 min |
| 3 | Measure resolution turnaround | `GlideDateTime.subtract()` | 20 min |
| 4 | Build a backlog summary by category and priority | `GlideAggregate` | 15 min |
| 5 | Chart incident volume by month | `GlideAggregate.addTrend()` | 15 min |
| 6 | Detect repeat VIP escalations | `GlideAggregate.addHaving()` | 20 min |

---

### Scenario 1: Report contracts expiring in 30 days

**Goal:** Work with date-only values without time-of-day drift.

**Real-world context:** Vendor Management needs a daily list of active contracts ending within 30 days. A date-time comparison can report a contract as expired a day early for users west of UTC, so the report must use date-only values and an explicit difference calculation.

**Steps**

1. Open **System Definition > Scripts - Background**.
2. Paste:

```javascript
(function expiringContracts() {
    var today = new GlideDate(); // Date only, no time component.

    var contracts = new GlideRecord('ast_contract');
    contracts.addQuery('state', 'active');
    contracts.addNotNullQuery('ends');
    contracts.query();

    var alerts = 0;

    while (contracts.next()) {
        var end = new GlideDate();
        end.setValue(contracts.getValue('ends'));

        // GlideDate has no subtract(); convert to GlideDateTime at midnight.
        var startGdt = new GlideDateTime(today.getValue() + ' 00:00:00');
        var endGdt = new GlideDateTime(end.getValue() + ' 00:00:00');
        var days = GlideDateTime.subtract(startGdt, endGdt).getDayPart();

        if (days >= 0 && days <= 30) {
            alerts++;
            gs.info(
                '[CAD Lab] {0} ({1}) expires in {2} days on {3}',
                contracts.getValue('number'),
                contracts.getValue('short_description'),
                days,
                end.getByFormat('dd MMM yyyy')
            );
        }
    }

    gs.info('[CAD Lab] Contracts expiring within 30 days: {0}', alerts);
})();
```

3. Click **Run script**.

**Expected result:** Each matching contract prints a whole-number day count and a formatted end date. The total matches a manual count of active contracts ending in the next 30 days.

**If it doesn't work:** If `ast_contract` has no demo records, create a test contract with an end date two weeks from today. If every date is off by one, verify you are using `GlideDate` and not a date-time field. If `getDayPart()` returns a negative number, the earlier date is in the wrong argument position.

**Challenge:** Skip contracts that end on a weekend by checking `endGdt.getDayOfWeekUTC()` and pushing the report date to the next Monday.

---

### Scenario 2: Set an SLA due date by priority

**Goal:** Add time to the current instant and store the UTC value.

**Real-world context:** The service desk wants an automatic due date: P1 in 4 hours, P2 in 8 hours, P3 in 2 days, and everything else in 5 days. The value must be set before the record is inserted.

**Steps**

1. Go to **System Definition > Business Rules** and click **New**.
2. Configure:
   - **Name:** `CAD Lab - Set Incident Due Date`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Insert:** checked
   - **Update:** checked
   - **Filter Conditions:** `[Priority] [is not empty]` AND `[Due date] [is empty]`
3. Paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    var due = new GlideDateTime(); // Current instant, stored in UTC.
    var priority = current.getValue('priority');

    switch (priority) {
        case '1':
            due.addSeconds(4 * 60 * 60);
            break;
        case '2':
            due.addSeconds(8 * 60 * 60);
            break;
        case '3':
            due.addDaysUTC(2);
            break;
        default:
            due.addDaysUTC(5);
            break;
    }

    current.setValue('due_date', due.getValue());
})(current, previous);
```

4. Save.
5. Create an Incidents with Priority 1 and a caller, then save.

**Expected result:** The new incident's Due date is populated. Reopening the record shows a time approximately four hours after creation in your display time zone.

**If it doesn't work:** If the due date is blank, check the filter condition: an existing value prevents the rule from running. If the time is off by hours, remember `getValue()` is UTC while the form displays your local time zone.

**Challenge:** Use `addDaysLocalTime()` instead of `addDaysUTC()` for P3 and explain when the two differ (daylight-saving boundaries).

---

### Scenario 3: Measure resolution turnaround

**Goal:** Subtract two `GlideDateTime` values and format the duration.

**Real-world context:** Managers want every resolution to record how long the incident was open, in days, hours, and minutes, directly in the work notes.

**Steps**

1. Create a **Before** Business Rule:
   - **Name:** `CAD Lab - Record Resolution Duration`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Update:** checked
   - **Filter Conditions:** `[State] [changes to] [Resolved]`
2. Paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    var openedValue = current.getValue('opened_at');
    if (!openedValue) {
        return;
    }

    var opened = new GlideDateTime(openedValue);
    var resolved = new GlideDateTime();

    current.setValue('resolved_at', resolved.getValue());

    var duration = GlideDateTime.subtract(opened, resolved);

    current.setValue(
        'work_notes',
        'Resolution turnaround: ' + duration.getDisplayValue() +
        ' (opened ' + opened.getDisplayValue() +
        ', resolved ' + resolved.getDisplayValue() + ')'
    );
})(current, previous);
```

3. Save.
4. Open an active incident, change **State** to `Resolved`, fill in the required close fields, and save.

**Expected result:** The Activity Stream shows a work note with a duration such as `2 Days 4 Hours 15 Minutes`. The `resolved_at` field contains the current timestamp.

**If it doesn't work:** If the work note is missing, the rule's filter may not have matched, or the record lacked `opened_at`. If the duration is negative, swap the subtract arguments so the earlier date comes first.

**Challenge:** Store the duration in a custom integer field as total minutes, using `getNumericValue() / 60000`, and explain why storing a number is better for reporting than storing a formatted string.

---

### Scenario 4: Build a backlog summary by category and priority

**Goal:** Group and count with `GlideAggregate` instead of looping through records.

**Real-world context:** The Service Desk lead wants a daily backlog broken down by category and priority. Loading every active incident just to count them is slow on large tables.

**Steps**

1. Open **System Definition > Scripts - Background**.
2. Paste:

```javascript
(function backlogSummary() {
    var ga = new GlideAggregate('incident');
    ga.addActiveQuery();
    ga.addAggregate('COUNT');
    ga.groupBy('category');
    ga.groupBy('priority');
    ga.orderBy('category');
    ga.query();

    var total = 0;

    gs.info('===== ACTIVE INCIDENT BACKLOG =====');
    while (ga.next()) {
        var category = ga.getDisplayValue('category') || '(Uncategorized)';
        var priority = ga.getDisplayValue('priority');
        var count = parseInt(ga.getAggregate('COUNT'), 10);
        total += count;

        gs.info('{0} | {1} | {2}', category, priority, count);
    }
    gs.info('Total active incidents: {0}', total);
})();
```

3. Click **Run script**.

**Expected result:** The output shows one line per category/priority group and a total that matches the active incident count.

**If it doesn't work:** If the total is zero, confirm the Incident table has active records. If `getAggregate('COUNT')` is null, make sure `addAggregate('COUNT')` was called before `query()`.

**Challenge:** Add `ga.addHaving('COUNT', '>', '2')` and confirm that small groups disappear from the output.

---

### Scenario 5: Chart incident volume by month

**Goal:** Use `addTrend()` to bucket records by time.

**Real-world context:** The monthly operations review needs a simple volume trend: how many incidents were opened each month this year?

**Steps**

1. Open **System Definition > Scripts - Background**.
2. Paste:

```javascript
(function monthlyIncidentTrend() {
    var trend = new GlideAggregate('incident');
    trend.addQuery('opened_at', '>=', gs.beginningOfThisYear());
    trend.addTrend('opened_at', 'month');
    trend.addAggregate('COUNT');
    trend.setGroup(false); // One row per time bucket.
    trend.query();

    gs.info('===== INCIDENTS OPENED BY MONTH =====');
    while (trend.next()) {
        gs.info('{0}: {1}', trend.getValue('timeref'), trend.getAggregate('COUNT'));
    }
})();
```

3. Click **Run script**.

**Expected result:** One line per month with a count. Months with no incidents may be absent rather than showing zero; note that behavior.

**If it doesn't work:** If all counts land in one bucket, confirm the trend field is a date/time field (`opened_at`) and the interval is lowercase. If the output is empty, widen the date filter.

**Challenge:** Change the interval to `quarter`, then to `dayofweek`. Explain why `dayofweek` is useful for staffing and why `setIntervalYearIncluded(true)` matters for multi-year data.

---

### Scenario 6: Detect repeat VIP escalations

**Goal:** Combine aggregate filters and `HAVING` to make a business decision.

**Real-world context:** When a VIP logs a new high-priority incident, the support director wants an alert if that caller already had three or more P1/P2 incidents in the last 30 days.

**Steps**

1. Create an **After** Business Rule:
   - **Name:** `CAD Lab - VIP Repeat Escalation Alert`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `after`
   - **Insert:** checked
   - **Filter Conditions:** `[Caller.VIP] [is] [true]`
2. Paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    var callerId = current.getValue('caller_id');
    if (!callerId) {
        return;
    }

    var ga = new GlideAggregate('incident');
    ga.addQuery('caller_id', callerId);
    ga.addQuery('priority', '<=', 2);
    ga.addQuery('sys_created_on', '>=', gs.daysAgoStart(30));
    ga.addAggregate('COUNT');
    ga.query();

    var count = ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) : 0;

    if (count >= 3) {
        var target = new GlideRecord('incident');
        if (target.get(current.getUniqueValue())) {
            target.setValue(
                'work_notes',
                '[VIP ESCALATION] Caller has ' + count +
                ' P1/P2 incidents in the last 30 days. Supervisor review required.'
            );
            target.update();
        }
    }
})(current, previous);
```

3. Save.
4. Confirm a test user has **VIP** checked in **User Administration > Users**.
5. Create three P1 incidents for that user within a few minutes, then create a fourth.

**Expected result:** The fourth incident receives the VIP escalation work note. The first three may also qualify depending on how many incidents already existed in the demo data.

**If it doesn't work:** If the rule never fires, confirm the caller's VIP flag and the condition. If the count includes the current incident, remember the rule runs after insert, so the current record is part of the aggregate. Adjust the threshold if your business rule should exclude it.

**Challenge:** Replace the `if (count >= 3)` check with `ga.addHaving('COUNT', '>=', '3')` and explain why `HAVING` belongs in the database rather than in JavaScript.

---

### Final checklist

- [ ] I used `GlideDate` for a date-only value.
- [ ] I calculated a day difference with `GlideDateTime.subtract()`.
- [ ] I set a due date in UTC with `addSeconds()` or `addDaysUTC()`.
- [ ] I recorded a resolution duration and stored `resolved_at`.
- [ ] I built a grouped backlog report with `GlideAggregate`.
- [ ] I produced a monthly trend with `addTrend()`.
- [ ] I used an aggregate to make a business decision.
- [ ] I explained why aggregation beats looping through records.

---

### Extra practice

1. **Time-zone comparison.** Run Scenario 5 as two users in different time zones and compare the month boundaries. Record which boundary moved.
2. **Business-calendar trend.** Replace `addTrend()` with `addBizCalendarTrend()` using a demo business calendar. Explain the difference in bucket sizes.
3. **GROUP_CONCAT.** Use `addAggregate('GROUP_CONCAT', 'number')` on a category group and inspect the output. When would that be useful?
4. **Aggregate window.** Use `setAggregateWindow(0, 10)` and explain why the resulting counts are a sample, not a total.
5. **Date-only storage.** Create a custom date field and store `new GlideDate().getValue()`. Confirm that users in different time zones see the same calendar date.

---

### What to review next

The next module moves to **Client Scripts, UI Actions, and Scheduled Jobs**. You will build list and form actions, use `gsftSubmit()` for hybrid UI Actions, and schedule server-side work with the right run-as user and time zone.
