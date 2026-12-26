---
title: "Query Performance and Safe Data Access"
description: "Reduce query cost with bounded result sets, aggregates, batch lookups, and ACL-aware access patterns."
difficulty: "Advanced"
order: 4
tags: ["ServiceNow", "JavaScript", "Performance", "GlideRecord", "ACLs"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Query Performance and Safe Data Access

A query that returns 50 rows in a test instance can return 500,000 rows in production. A loop that looks harmless with demo data can issue thousands of queries when a real table is involved. Performance problems in ServiceNow scripts are usually not caused by a slow JavaScript engine. They are caused by asking the database for too much, too often.

This lesson covers the query patterns that keep server scripts fast and predictable, plus the access-control details that keep them safe.

## Rule 1: filter in the database

Do not load a table and filter it in JavaScript.

```javascript
// Avoid: loads every active incident, then filters in memory
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.query();

while (gr.next()) {
    if (gr.getValue('priority') === '1') {
        // process
    }
}
```

```javascript
// Prefer: the database returns only the rows you need
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.addQuery('priority', 1);
gr.query();

while (gr.next()) {
    // process
}
```

Every row that crosses the database boundary costs memory and time. Add the filter before `query()`, not after `next()`.

## Rule 2: bound every result set

Use `setLimit()` when you need a sample, a preview, or a fixed-size batch.

```javascript
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.orderByDesc('sys_created_on');
gr.setLimit(25);
gr.query();
```

An unbounded query is sometimes necessary, such as a scheduled cleanup that must process every matching record. In that case, process the work in a job that is designed for bulk operations, not in a Business Rule that runs during a user's form submission.

`setLimit()` also interacts with `chooseWindow()`. The documentation notes that `setLimit()` implicitly calls `chooseWindow()`, and calling it after `chooseWindow()` overwrites the window. Do not mix them unless you have tested the result.

## Rule 3: do not query inside a loop

This is the N+1 problem:

```javascript
// Avoid: one query for the incidents, then one query per incident
var incidents = new GlideRecord('incident');
incidents.addActiveQuery();
incidents.setLimit(100);
incidents.query();

while (incidents.next()) {
    var caller = new GlideRecord('sys_user');
    caller.get(incidents.getValue('caller_id'));
    gs.info(caller.getValue('name'));
}
```

That is up to 101 queries. A better approach is to collect the referenced sys_ids and fetch them in one query:

```javascript
var incidents = new GlideRecord('incident');
incidents.addActiveQuery();
incidents.setLimit(100);
incidents.query();

var callerIds = [];
var rows = [];

while (incidents.next()) {
    var callerId = incidents.getValue('caller_id');

    if (callerId) {
        callerIds.push(callerId);
    }

    rows.push({
        number: incidents.getValue('number'),
        callerId: callerId
    });
}

var namesById = {};

if (callerIds.length > 0) {
    var users = new GlideRecord('sys_user');
    users.addQuery('sys_id', 'IN', callerIds.join(','));
    users.query();

    while (users.next()) {
        namesById[users.getValue('sys_id')] = users.getValue('name');
    }
}

rows.forEach(function (row) {
    gs.info(row.number + ' | ' + (namesById[row.callerId] || 'Unknown caller'));
});
```

This pattern uses two queries instead of 101. It also makes the data flow explicit and easy to test.

For related records, `addJoinQuery()` can push the relationship into the query. Use it when the relationship is well defined, and test the generated query carefully. Do not use a join as an excuse to dot-walk through a large object graph in JavaScript.

## Rule 4: use aggregates for numbers

If you only need a count, do not load the records.

```javascript
var ga = new GlideAggregate('incident');
ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.query();

if (ga.next()) {
    gs.info('Active incidents: ' + ga.getAggregate('COUNT'));
}
```

`GlideRecord.getRowCount()` is appropriate when you need the records and the count. The documentation explicitly notes that `GlideRecord` returns matching records and may be less efficient than `GlideAggregate` when only the count is needed.

The same principle applies to sums, averages, and group-by reports. Let the database do the aggregation.

## Rule 5: retrieve only the values you need

`GlideRecord` returns records, not individual fields. When you iterate, read the fields you actually use with `getValue()` or `getDisplayValue()`.

```javascript
gs.info(gr.getValue('number') + ' | ' + gr.getDisplayValue('priority'));
```

Avoid dot-walking to retrieve values. The documentation recommends `getValue()` and `getDisplayValue()` because dot-walking retrieves the entire referenced object instead of a single field value, which uses more storage and can produce unexpected results in arrays or on Service Portal.

If you need one field from a referenced record, a separate bounded query is often clearer and cheaper than walking the object graph.

## Rule 6: be careful with encoded queries

Encoded queries are convenient, but invalid terms can be dropped. The documentation warns that an invalid encoded query may run against the valid part of the condition, returning more records than intended. That is dangerous when the result feeds an update or delete.

```javascript
var gr = new GlideRecord('incident');
gr.addEncodedQuery('active=true^priority=1^invalid_field=value');
gr.query();
```

If `invalid_field` does not exist, the query may still return active priority 1 incidents. For a read-only report, that may be a nuisance. For a bulk update, it is a data-loss risk.

Mitigations:

- Test encoded queries on a sub-production instance.
- Set **glide.invalid_query.returns_no_rows** to `true` where appropriate.
- Validate field names before building the query.
- Prefer `addQuery()` for conditions you construct in code.

## Rule 7: choose the right ACL behavior

`GlideRecord` does not enforce record ACLs automatically. `GlideRecordSecure` enforces standard read/write ACLs, but not query ACLs by default.

If a query must honor the current user's query access, use `addUserEncodedQuery()` rather than `addEncodedQuery()`:

```javascript
var gr = new GlideRecord('incident');
gr.addUserEncodedQuery('active=true^priority=1');
gr.query();
```

If a script runs in a trusted system context, document why it needs to bypass query access. "It returned more rows" is not a reason to switch methods; it may be a sign that the user should not see those rows.

For more detail, see the security module's lesson on ACL evaluation.

## Rule 8: keep transactions short

Business Rules and other record-operation scripts run inside the user's transaction. A slow query in a before rule delays the save. A slow query in an after rule delays the response. A loop that updates hundreds of related records can hold locks and time out.

Use these patterns:

- Keep Business Rule queries bounded and indexed by the fields you filter.
- Move bulk work to a Scheduled Job, an async Business Rule, or an event-driven script action.
- Do not call external web services synchronously in a form transaction unless the requirement truly demands it.
- Test with realistic data volumes, not only demo records.

Asynchronous work has its own trade-offs: async Business Rules do not have access to `previous`, and multiple async rules updating the same record can run out of order. Choose the mechanism that matches the consistency requirement, not just the performance requirement.

## Rule 9: make bulk operations deliberate

`updateMultiple()` and `deleteMultiple()` can change many records in one call, but they are easy to misuse.

The documentation warns that:

- `deleteMultiple()` deletes all records returned by the query, regardless of `setLimit()`.
- `deleteMultiple()` does not delete attachments and does not support dot-walking.
- `deleteMultiple()` should not be used on tables with currency fields.
- `updateMultiple()` sets new values but does not clear existing values; use `'NULL'` to clear a field.
- `updateMultiple()` should not be combined with `chooseWindow()` or `setLimit()` on large tables.

For a bulk operation:

1. Run the query with the exact filters and log the row count.
2. Test on a sub-production instance with a copy of realistic data.
3. Prefer per-record processing when you need a limit, a per-record condition, or an audit trail.
4. Confirm the result count and spot-check records afterward.

## Rule 10: measure before and after

Performance work without measurement is guessing. A simple measurement harness in a background script can compare two approaches:

```javascript
(function measureQueries() {
    var start = new GlideDateTime();

    var ga = new GlideAggregate('incident');
    ga.addQuery('active', true);
    ga.addAggregate('COUNT');
    ga.query();

    if (ga.next()) {
        gs.info('Aggregate count: ' + ga.getAggregate('COUNT'));
    }

    var afterAggregate = new GlideDateTime();
    gs.info('Aggregate elapsed ms: ' + GlideDateTime.subtract(start, afterAggregate).getNumericValue());

    var gr = new GlideRecord('incident');
    gr.addQuery('active', true);
    gr.query();

    gs.info('GlideRecord rows: ' + gr.getRowCount());

    var afterQuery = new GlideDateTime();
    gs.info('GlideRecord elapsed ms: ' + GlideDateTime.subtract(afterAggregate, afterQuery).getNumericValue());
})();
```

The exact timings depend on the instance, data volume, indexes, and caching. The point is to compare approaches on the same data, not to treat one number as universal.

`GlideDateTime.subtract(start, end)` returns a `GlideDuration`; `getNumericValue()` returns the duration in milliseconds. This is documented behavior, but confirm the method signatures against the GlideDateTime API for your release.

## A review checklist

Before you ship a server-side query, ask:

- [ ] Is the filter in the query, not in a JavaScript loop?
- [ ] Is the result set bounded, or is the job designed for bulk work?
- [ ] Is there a query inside a loop that can be batched?
- [ ] Is a count being done with `GlideRecord` when `GlideAggregate` would do?
- [ ] Are values read with `getValue()`/`getDisplayValue()` instead of dot-walking?
- [ ] Is the encoded query validated and tested?
- [ ] Does the query honor the user's access, or is it intentionally system-scoped?
- [ ] Is the work in the right transaction: form, async rule, scheduled job, or event?
- [ ] Is a bulk update or delete tested with a logged row count?
- [ ] Has the change been measured with realistic data?

## Key takeaways

- Filter in the database and bound result sets.
- Avoid one query per record; batch referenced IDs with an `IN` query.
- Use `GlideAggregate` for counts, sums, and group-by reports.
- Prefer `getValue()`/`getDisplayValue()` over dot-walking.
- Validate encoded queries; invalid terms can be dropped.
- Use `addUserEncodedQuery()` when query ACLs must be honored.
- Keep transactions short and move bulk work to scheduled or async processing.
- Treat `updateMultiple()` and `deleteMultiple()` as high-risk operations.
- Measure query approaches with realistic data.

## Check your understanding

1. How does the N+1 query pattern appear in a ServiceNow script, and how do you fix it?
2. Why can an invalid encoded query be more dangerous than a query that returns zero rows?
3. When is `getRowCount()` acceptable, and when should you use `GlideAggregate`?
4. Why is `GlideRecordSecure` not a complete answer to query ACL enforcement?
5. Why should a bulk update not rely on `setLimit()` for safety?

## Official documentation

- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Querying tables in script](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_UsingGlideRecordToQueryTables.html)
- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [GlideQuery API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/GlideQueryGlobalAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
