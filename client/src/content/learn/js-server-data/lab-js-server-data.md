---
title: "Lab: Incident Reporting Service"
description: "Build a reusable Script Include that reports incident counts, groups, and recent records using GlideAggregate, GlideQuery, and bounded GlideRecord queries."
type: "project"
difficulty: "Advanced"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "GlideAggregate", "GlideQuery", "GlideRecord"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Incident Reporting Service

**Module:** GlideRecord Queries, CRUD and Dot-Walking, GlideAggregate and GlideQuery, Query Performance  
**Time:** 75–90 minutes  
**Level:** Advanced  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access, the demo Incident table, and enough demo data to make the reports meaningful. The GlideQuery plugin (`com.sn_glidequery`) should be active for Part C. If it is not, complete Parts A, B, and D with GlideRecord and skip Part C.

In this lab you will build a Script Include that answers four reporting questions:

1. How many active incidents are there by priority?
2. Which assignment groups have the most active incidents?
3. What are the most recent high-priority incidents?
4. Which high-priority incidents are unassigned?

The point is to practice choosing the right query tool for each question and to see the difference between loading records and aggregating them in the database.

---

## Part A — Create the Script Include

### Step 1: Create the record

1. Navigate to **All > System Definition > Script Includes**.
2. Click **New**.
3. Set **Name** to `IncidentMetrics`.
4. Set **Accessible from** to **This application scope only** for this lab.
5. Leave **Client callable** cleared. This is server-side code.
6. Paste the script below.
7. Click **Submit**.

```javascript
var IncidentMetrics = Class.create();

IncidentMetrics.prototype = {
    initialize: function () {},

    countActiveByPriority: function () {
        var results = [];
        var ga = new GlideAggregate('incident');

        ga.addQuery('active', true);
        ga.addAggregate('COUNT');
        ga.groupBy('priority');
        ga.orderBy('priority');
        ga.query();

        while (ga.next()) {
            results.push({
                priority: ga.getValue('priority'),
                priorityLabel: ga.getDisplayValue('priority'),
                count: parseInt(ga.getAggregate('COUNT'), 10)
            });
        }

        return results;
    },

    topAssignmentGroups: function (limit) {
        var maxRows = limit || 5;
        var rows = [];
        var ga = new GlideAggregate('incident');

        ga.addQuery('active', true);
        ga.addAggregate('COUNT');
        ga.groupBy('assignment_group');
        ga.addHaving('COUNT', '>', 0);
        ga.query();

        while (ga.next()) {
            rows.push({
                groupId: ga.getValue('assignment_group'),
                groupName: ga.getDisplayValue('assignment_group') || 'Unassigned',
                count: parseInt(ga.getAggregate('COUNT'), 10)
            });
        }

        rows.sort(function (a, b) {
            return b.count - a.count;
        });

        return rows.slice(0, maxRows);
    },

    recentHighPriority: function (limit) {
        var maxRows = limit || 5;

        return new GlideQuery('incident')
            .where('active', true)
            .where('priority', '<=', 2)
            .orderByDesc('sys_created_on')
            .limit(maxRows)
            .select('number', 'short_description', 'priority$DISPLAY', 'sys_created_on')
            .toArray(maxRows);
    },

    unassignedHighPriority: function (limit) {
        var maxRows = limit || 10;
        var rows = [];
        var gr = new GlideRecord('incident');

        gr.addActiveQuery();
        gr.addQuery('priority', 'IN', '1,2');
        gr.addNullQuery('assigned_to');
        gr.orderByDesc('sys_created_on');
        gr.setLimit(maxRows);
        gr.query();

        while (gr.next()) {
            rows.push({
                number: gr.getValue('number'),
                priority: gr.getDisplayValue('priority'),
                shortDescription: gr.getValue('short_description')
            });
        }

        return rows;
    },

    type: 'IncidentMetrics'
};
```

### Step 2: Review the choices

Before testing, answer these questions in your notes:

1. Why does `countActiveByPriority()` use `GlideAggregate` instead of `GlideRecord.getRowCount()`?
2. Why does `topAssignmentGroups()` sort in JavaScript instead of relying on the database order?
3. Why does `recentHighPriority()` use `GlideQuery` while `unassignedHighPriority()` uses `GlideRecord`?
4. Why does `unassignedHighPriority()` call `setLimit()` before `query()`?

---

## Part B — Test the aggregates

### Step 3: Run the count report

Open **System Definition > Scripts - Background** and run:

```javascript
var metrics = new IncidentMetrics();
var counts = metrics.countActiveByPriority();

counts.forEach(function (row) {
    gs.info('Priority ' + row.priorityLabel + ' (' + row.priority + '): ' + row.count);
});
```

**Expected result:** One line per priority value that has active incidents. The count should be a number, not a string.

### Step 4: Verify against a GlideRecord count

Compare the aggregate result with a bounded `GlideRecord` query for one priority:

```javascript
var metrics = new IncidentMetrics();
var counts = metrics.countActiveByPriority();
var target = counts.length > 0 ? counts[0] : null;

if (target) {
    var gr = new GlideRecord('incident');
    gr.addQuery('active', true);
    gr.addQuery('priority', target.priority);
    gr.query();

    gs.info('Aggregate: ' + target.count);
    gs.info('GlideRecord: ' + gr.getRowCount());
}
```

The numbers should match. If they do not, check whether the aggregate and the record query use the same filters. A missing `active` filter is the usual cause.

### Step 5: Run the group report

```javascript
var metrics = new IncidentMetrics();
var groups = metrics.topAssignmentGroups(5);

groups.forEach(function (row) {
    gs.info(row.groupName + ': ' + row.count);
});
```

**Expected result:** Up to five assignment groups, sorted from highest count to lowest. Unassigned incidents should appear as `Unassigned` if the group field is empty.

### Step 6: Inspect the aggregate query

Add a temporary log before `ga.query()` in `topAssignmentGroups()`:

```javascript
gs.info('Aggregate query: ' + ga.getQuery());
```

Run the report again and read the generated query. Confirm that it includes the active filter, the group-by, and the having clause. Remove the log when you are done.

---

## Part C — Test GlideQuery

### Step 7: Run the recent high-priority report

```javascript
var metrics = new IncidentMetrics();
var recent = metrics.recentHighPriority(5);

recent.forEach(function (incident) {
    gs.info(
        incident.number + ' | ' +
        incident.priority + ' | ' +
        incident.short_description
    );
});
```

**Expected result:** Up to five active priority 1 or 2 incidents, newest first. The `priority` property should be the display label because the query selected `priority$DISPLAY`.

### Step 8: Trigger a validation error

Run this deliberately invalid query in the background script runner:

```javascript
try {
    new GlideQuery('incident')
        .where('id', 'not_a_real_field')
        .select('number')
        .toArray(5);
} catch (e) {
    gs.logError('Expected GlideQuery error: ' + e.message);
}
```

Read the error. It should name the table and the invalid field. Compare that with the behavior of an invalid encoded query in `GlideRecord`, which may silently drop the invalid term.

### Step 9: Confirm the scoped prefix rule

If you have a scoped application, create a temporary Script Include in that scope and try both forms:

```javascript
// In a scoped app, this is the documented form
var query = new global.GlideQuery('incident');
```

```javascript
// In a scoped app, this is likely to fail
var query = new GlideQuery('incident');
```

Record the error from the second form. Do not change the scope of the lab Script Include just to make the second form work.

---

## Part D — Test the bounded GlideRecord query

### Step 10: Run the unassigned report

```javascript
var metrics = new IncidentMetrics();
var unassigned = metrics.unassignedHighPriority(10);

unassigned.forEach(function (row) {
    gs.info(row.number + ' | ' + row.priority + ' | ' + row.shortDescription);
});
```

**Expected result:** Up to ten active priority 1 or 2 incidents with no assignee.

### Step 11: Remove the limit and observe

Temporarily change `setLimit(maxRows)` to `setLimit(1000)` and run the report again. Then change it back. Answer:

1. How many rows were returned with the larger limit?
2. How long did the script take compared with the bounded version?
3. Why is an unbounded query a risk even if the table looks small in a PDI?

### Step 12: Measure the approaches

Use `GlideDateTime.subtract()` to compare the aggregate count and the record count:

```javascript
(function measure() {
    var start = new GlideDateTime();

    var ga = new GlideAggregate('incident');
    ga.addQuery('active', true);
    ga.addAggregate('COUNT');
    ga.query();
    ga.next();

    var afterAggregate = new GlideDateTime();
    gs.info('Aggregate count: ' + ga.getAggregate('COUNT'));
    gs.info('Aggregate ms: ' + GlideDateTime.subtract(start, afterAggregate).getNumericValue());

    var gr = new GlideRecord('incident');
    gr.addQuery('active', true);
    gr.query();

    var afterQuery = new GlideDateTime();
    gs.info('GlideRecord rows: ' + gr.getRowCount());
    gs.info('GlideRecord ms: ' + GlideDateTime.subtract(afterAggregate, afterQuery).getNumericValue());
})();
```

Run it more than once. Caching and instance load affect the numbers. The lesson is not that one number is always smaller; it is that the aggregate does not materialize every record.

---

## Part E — Review and harden

### Step 13: Add an ACL-aware method

Add a method that returns only incidents the current user can read:

```javascript
secureRecentIncidents: function (limit) {
    var maxRows = limit || 5;
    var rows = [];
    var gr = new GlideRecordSecure('incident');

    gr.addActiveQuery();
    gr.orderByDesc('sys_created_on');
    gr.setLimit(maxRows);
    gr.query();

    while (gr.next()) {
        rows.push({
            number: gr.getValue('number'),
            shortDescription: gr.getValue('short_description')
        });
    }

    return rows;
}
```

Test it as an administrator and as a non-admin user. If the results differ, explain why. Remember that `GlideRecordSecure` enforces standard read/write ACLs but does not enforce query ACLs by default.

### Step 14: Answer the review questions

1. Which method in the Script Include is most likely to be slow on a large table, and why?
2. Which method returns the smallest amount of data from the database?
3. Why is `addHaving('COUNT', '>', 0)` useful in the group report?
4. What would happen if `topAssignmentGroups()` called `ga.query()` inside a loop over assignment groups?
5. Why is `getQuery()` useful when debugging an aggregate?

### Step 15: Clean up

Remove temporary logs, deactivate or delete the lab Script Include if you do not want to keep it, and confirm that no test records were created. This lab is read-only, but it is still good practice to leave the instance clean.

---

## Deliverables

Keep or submit:

1. The final `IncidentMetrics` Script Include.
2. The output of all four report methods.
3. A comparison of aggregate count versus `GlideRecord` count.
4. The GlideQuery validation error and a short explanation.
5. The timing output from Step 12.
6. Your answers to the review questions.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Aggregate reports | 25 | Correct filters, grouping, count parsing, and display values |
| GlideQuery report | 20 | Correct builder chain, terminal method, selected fields, and error handling |
| Bounded GlideRecord report | 20 | Filters before query, `setLimit()`, null-safe field reads |
| Performance comparison | 15 | Measures both approaches and explains the difference |
| Security review | 10 | Tests as a non-admin and explains `GlideRecordSecure` limits |
| Cleanup and explanation | 10 | Removes temporary code and answers the review questions |
| **Total** | **100** | |

---

## Stretch goals

- Add a `countByCategory()` method and compare its output with a category report in the platform.
- Add a method that accepts a date range and uses `GlideDateTime` values in the query.
- Add a `GlideQuery` version of `unassignedHighPriority()` and compare readability.
- Add a method that returns only the fields a dashboard needs, and explain why returning the full record is wasteful.

---

## Official documentation

- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Querying tables in script](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_UsingGlideRecordToQueryTables.html)
- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [GlideQuery API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/GlideQueryGlobalAPI.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
