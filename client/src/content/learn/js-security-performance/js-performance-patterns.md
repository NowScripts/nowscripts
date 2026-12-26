---
title: "Performance Patterns for Server and Client Scripts"
description: "Reduce database work, keep transactions short, avoid N+1 queries and log floods, and measure the result with realistic data."
difficulty: "Advanced"
order: 3
tags: ["ServiceNow", "JavaScript", "Performance", "GlideRecord", "GlideAjax"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Performance Patterns for Server and Client Scripts

Performance problems in ServiceNow scripts are rarely caused by the JavaScript engine. They are caused by asking the platform to do too much: too many rows, too many queries, too much work inside a user's transaction, or too much logging. The fix is usually to do less work in a better place, not to micro-optimize a loop.

This lesson collects the patterns that matter most, on both the server and the client.

## Start with the transaction

Every user action runs inside a transaction with a time budget. A form save includes before Business Rules, the database write, after Business Rules, engines, notifications, and any synchronous work they trigger. If the total exceeds the budget, the transaction is cancelled or times out.

The most effective performance question is not "how do I make this loop faster?" It is "does this work need to happen in this transaction at all?"

| Work | Better place |
| --- | --- |
| Validate the current record | Before Business Rule |
| Update a related record immediately | After Business Rule |
| Send a notification | Event or notification engine |
| Call a slow external API | Async rule, event, or Scheduled Job |
| Process thousands of records | Scheduled Job in batches |
| Compute a dashboard count | GlideAggregate, not a record loop |

Move work out of the transaction when the user does not need the result to save the record.

## Filter and limit in the database

The database is much better at filtering than JavaScript. Add conditions before `query()`, not inside the `while (gr.next())` loop.

```javascript
// Avoid: loads every active incident and filters in memory
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.query();

while (gr.next()) {
    if (gr.getValue('priority') !== '1') {
        continue;
    }
    // ...
}
```

```javascript
// Prefer: the database returns only the rows you need
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.addQuery('priority', 1);
gr.query();
```

Add `setLimit()` for previews, UI feeds, and samples. An unbounded query on a large table can consume memory and time, and it is rarely necessary.

```javascript
gr.setLimit(50);
```

If you also use `chooseWindow()`, remember the documented interaction: `setLimit()` implicitly calls `chooseWindow()`, and calling `setLimit()` after `chooseWindow()` overwrites the window.

## Avoid the N+1 query pattern

One query to get a list, then one query per row, is the most common server-side performance bug.

```javascript
// Avoid: up to 101 queries
var incidents = new GlideRecord('incident');
incidents.addActiveQuery();
incidents.setLimit(100);
incidents.query();

while (incidents.next()) {
    var user = new GlideRecord('sys_user');
    user.get(incidents.getValue('caller_id'));
    gs.info(user.getValue('name'));
}
```

Collect the referenced IDs and fetch them in one query:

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

Two queries instead of 101. The same principle applies to dot-walking inside a loop, `get()` inside a loop, and `GlideAjax` calls that fire once per row.

## Use aggregates for numbers

If you only need a count, sum, or average, let the database compute it.

```javascript
var ga = new GlideAggregate('incident');
ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.query();

if (ga.next()) {
    gs.info('Active incidents: ' + ga.getAggregate('COUNT'));
}
```

`GlideRecord.getRowCount()` is appropriate when you need the records and the count. The documentation notes that `GlideRecord` returns matching records, so it may be less efficient than an aggregate when only the count is needed.

The same applies to group-by reports: use `groupBy()`, `addHaving()`, and `orderByAggregate()` rather than loading rows and grouping in JavaScript.

## Read only the fields you need

A `GlideRecord` returns records, not individual fields. When you iterate, read the values you use with `getValue()` or `getDisplayValue()`.

```javascript
gs.info(gr.getValue('number') + ' | ' + gr.getDisplayValue('priority'));
```

Avoid dot-walking to retrieve values. The documentation recommends `getValue()` and `getDisplayValue()` because dot-walking retrieves the entire referenced object rather than a single field value, which uses more memory and can produce unexpected results in arrays or on Service Portal.

If you need one field from a referenced record, a separate bounded query is often cheaper and clearer than walking the object graph for every row.

## Keep writes deliberate

Bulk operations can be fast, but they are dangerous:

- `updateMultiple()` updates every record in the current query with the same changes.
- `deleteMultiple()` deletes every record returned by the query, and `setLimit()` does not limit how many it deletes.
- `deleteMultiple()` does not delete attachments and does not support dot-walking.
- `deleteMultiple()` should not be used on tables with currency fields.
- `updateMultiple()` sets new values without clearing existing ones; use `'NULL'` to clear a field.
- The documentation warns against combining `updateMultiple()` with `chooseWindow()` or `setLimit()` on large tables.

For a bulk change:

1. Run the exact query and log the row count.
2. Test on a sub-production instance with realistic data.
3. Prefer per-record processing when you need a limit, a per-record condition, or an audit trail.
4. Confirm the result count and spot-check records.

## Avoid recursion and duplicate work

A Business Rule that updates its own record can call itself. The platform detects recursive Business Rules and stops them, but the extra work still happens.

```javascript
// Avoid in a Business Rule
current.setValue('priority', 1);
current.update();
```

In a before rule, set the value and let the platform save it. In an after rule, update related records, not the current one. If you need to change the current record after the write, use a separate, guarded operation and confirm it will not re-trigger the same rule.

Also check the rule's condition. A rule that runs on every update but only acts on priority changes wastes work on every save. Use `current.priority.changes()` or a condition on the form.

## Keep logging proportional

`gs.info()` writes to the system log. A log line inside a loop over 10,000 records produces 10,000 rows, slows the job, and makes the log hard to read.

```javascript
// Avoid
while (gr.next()) {
    gs.info('Processing ' + gr.getValue('number'));
}
```

```javascript
// Prefer
var processed = 0;
var failed = 0;

while (gr.next()) {
    // ...
    processed++;
}

gs.info('Processed ' + processed + ' records, ' + failed + ' failures.');
```

Log per-record detail only when a record fails, and include the record identifier. Use `gs.error()` for failures, `gs.warn()` for unexpected but recoverable states, and `gs.info()` for summaries.

## Build strings efficiently

Repeated string concatenation in a tight loop creates intermediate strings. For a large output, collect parts in an array and join once:

```javascript
var lines = [];

while (gr.next()) {
    lines.push(gr.getValue('number') + ',' + gr.getValue('priority'));
}

gs.info(lines.join('\n'));
```

For JSON, build a plain object or array and call `JSON.stringify()` once, rather than assembling JSON by hand.

## Cache within the request, not across requests

A lookup table that rarely changes can be read once per script execution and reused:

```javascript
var groupCache = {};

function getGroupName(groupId) {
    if (!groupId) {
        return '';
    }

    if (!groupCache[groupId]) {
        var group = new GlideRecord('sys_user_group');

        if (group.get(groupId)) {
            groupCache[groupId] = group.getValue('name');
        } else {
            groupCache[groupId] = '';
        }
    }

    return groupCache[groupId];
}
```

This is a per-execution cache. Do not assume a JavaScript variable persists between requests; the platform may reuse a scope, but you cannot rely on it for correctness. For values that must persist, use a system property, a cache API, or a record, and define an invalidation strategy.

## Measure before and after

Performance work without measurement is guessing. Use `GlideDateTime` to time a section:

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

The numbers depend on data volume, indexes, caching, and instance load. Compare approaches on the same data, and test with realistic volumes, not only demo records.

## Client-side performance

The client has its own budget. A form that makes five GlideAjax calls on load feels slow even if each call takes 200 ms.

Patterns that help:

- **Use a display Business Rule and `g_scratchpad`** for data known at form load. It avoids a round trip.
- **Make one GlideAjax call, not one per field.** Batch the data the form needs into a single response.
- **Use asynchronous GlideAjax.** `getXML()` and `getXMLAnswer()` are asynchronous. `getXMLWait()` is synchronous and is not available in scoped applications; avoid it even where it exists.
- **Guard `onChange` with `isLoading` and `isTemplate`.** Do not run lookups while the form is loading or rendering a template.
- **Do not call the server for a value the form already has.** Check `g_form.getValue()` first.
- **Keep client scripts small.** Put reusable logic in a client-callable Script Include and call it only when needed.
- **Avoid synchronous UI blocking.** If the user must wait, show a message; do not freeze the form.

A client script is also not a security control. Moving validation to the client does not remove the need for a server-side rule.

## Indexes and query shape

A query is only as fast as the platform can resolve it. Two queries with the same filters can perform differently depending on:

- Whether the filtered fields are indexed.
- Whether the query uses functions or leading wildcards that prevent index use.
- How many rows match before the limit is applied.
- Whether the query joins or dot-walks across tables.

You do not need to be a database administrator, but you should:

- Filter on fields that are commonly used for lookup, such as `sys_id`, `number`, and state fields.
- Avoid leading wildcards (`CONTAINS '%value'`) on large tables when a prefix search (`STARTSWITH`) would do.
- Check the generated query when a result is unexpectedly slow.
- Ask the platform team to review indexes for a high-volume integration.

## A performance review checklist

- [ ] Is the work in the right transaction: form, async rule, event, or Scheduled Job?
- [ ] Are filters in the query, not in a JavaScript loop?
- [ ] Is every result set bounded, or is the job designed for bulk work?
- [ ] Is there a query inside a loop that can be batched?
- [ ] Is a count done with `GlideRecord` when `GlideAggregate` would do?
- [ ] Are values read with `getValue()`/`getDisplayValue()` instead of dot-walking?
- [ ] Is the Business Rule condition narrow enough to avoid unnecessary runs?
- [ ] Is there a `current.update()` that can be removed?
- [ ] Is logging proportional to the work?
- [ ] Are large strings and JSON built once, not concatenated in a loop?
- [ ] Are client calls batched and asynchronous?
- [ ] Has the change been measured with realistic data?

## Key takeaways

- Move work out of the user transaction when the result is not needed to save.
- Filter and limit in the database; do not load rows to filter them in JavaScript.
- Avoid N+1 queries by batching referenced IDs.
- Use `GlideAggregate` for counts, sums, and group-by reports.
- Read only the values you need and prefer `getValue()`/`getDisplayValue()`.
- Treat bulk updates and deletes as high-risk operations.
- Avoid `current.update()` in Business Rules and narrow rule conditions.
- Keep logging proportional and build large strings once.
- Cache within a request, not across requests, unless you have a real persistence mechanism.
- Measure before and after with realistic data.
- Batch and asynchronous client calls; never rely on synchronous GlideAjax.

## Check your understanding

1. How does the N+1 pattern appear in a ServiceNow script, and how do you fix it?
2. Why is `GlideAggregate` often better than `getRowCount()`?
3. Why can a Business Rule condition improve performance even when the script is correct?
4. Why is `current.update()` a performance problem as well as a correctness problem?
5. Why should a client script not make one GlideAjax call per row?
6. What does a per-execution cache not guarantee?

## Official documentation

- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Querying tables in script](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_UsingGlideRecordToQueryTables.html)
- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [GlideQuery API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/GlideQueryGlobalAPI.html)
- [Classic Business rules](https://www.servicenow.com/docs/r/australia/api-reference/business-rules-classic/c_BusinessRules.html)
- [Client script best practices](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [GlideAjax API](https://www.servicenow.com/docs/r/australia/api-reference/c_GlideAjaxAPI.html)
- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
