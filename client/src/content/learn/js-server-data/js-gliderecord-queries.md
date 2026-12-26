---
title: "Querying Tables with GlideRecord"
description: "Build precise, bounded GlideRecord queries using addQuery, encoded queries, ordering, limits, and next()."
difficulty: "Beginner"
order: 1
tags: ["ServiceNow", "JavaScript", "GlideRecord", "Queries", "Server Scripts"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Querying Tables with GlideRecord

`GlideRecord` is the primary server-side API for reading and writing platform records. Almost every server script you write will use it: a Business Rule checks `current`, a Script Include looks up a related record, a Scheduled Job scans a table, and a Scripted REST API reads or creates data.

This lesson focuses on queries. The goal is not to memorize every method. The goal is to build queries that return the right rows, in the right order, without scanning more data than necessary.

## The basic query shape

A `GlideRecord` query has four parts:

1. Create the object for a table.
2. Add filters.
3. Run `query()`.
4. Iterate with `next()`.

```javascript
var gr = new GlideRecord('incident');

gr.addQuery('active', true);
gr.addQuery('priority', 1);
gr.orderByDesc('sys_created_on');
gr.setLimit(20);

gr.query();

while (gr.next()) {
    gs.info(gr.getValue('number') + ' | ' + gr.getDisplayValue('short_description'));
}
```

`query()` sends the request to the database. `next()` moves to the next row in the result set. The loop body runs once per row.

Do not call `query()` inside the loop. That pattern runs one query per record and is one of the most common performance problems in ServiceNow code.

## Equality and operators

Most filters are equality filters. When you omit the operator, `addQuery()` uses equals.

```javascript
gr.addQuery('active', true);          // active = true
gr.addQuery('priority', 1);           // priority = 1
gr.addQuery('state', '!=', 7);        // state != 7
gr.addQuery('priority', '<=', 2);     // priority <= 2
```

The platform documents these common operators for `addQuery()`:

| Operator | Meaning | Example |
| --- | --- | --- |
| `=` | Equals | `addQuery('priority', '=', 1)` |
| `!=` | Not equal | `addQuery('state', '!=', 7)` |
| `>`, `<`, `>=`, `<=` | Numeric or date comparison | `addQuery('priority', '<=', 2)` |
| `STARTSWITH` | Starts with a string | `addQuery('short_description', 'STARTSWITH', 'Error')` |
| `CONTAINS` | Contains a string | `addQuery('short_description', 'CONTAINS', 'VPN')` |
| `ENDSWITH` | Ends with a string | `addQuery('short_description', 'ENDSWITH', 'timeout')` |
| `IN` | Matches any value in a list | `addQuery('state', 'IN', '1,2,3')` |
| `NOT IN` | Excludes values in a list | `addQuery('state', 'NOT IN', '7,8')` |
| `DOES NOT CONTAIN` | Excludes a substring | `addQuery('short_description', 'DOES NOT CONTAIN', 'test')` |

Use the operator that matches the data type. A choice field stores a value, not its label. A reference field stores a sys_id. A date field needs a date value, not a display string.

## Convenience filters

The API includes helpers for common filters:

```javascript
gr.addActiveQuery();                  // active = true
gr.addNullQuery('assignment_group');  // assignment_group is empty
gr.addNotNullQuery('assigned_to');    // assigned_to is not empty
```

These are equivalent to `addQuery()` calls, but they are easier to read and less error-prone.

## get() for a single record

When you know the record's sys_id, use `get()`:

```javascript
var gr = new GlideRecord('incident');

if (gr.get('sys_id_value_here')) {
    gs.info(gr.getValue('number'));
}
```

With one argument, `get()` treats the value as a sys_id first, then tries to match it against the display value. With two arguments, it searches by a field:

```javascript
if (gr.get('number', 'INC0010001')) {
    gs.info(gr.getValue('short_description'));
}
```

`get()` returns a boolean-like result: `true` if a record was found. If more than one record matches a two-argument `get()`, use `next()` to access the additional records.

Do not use `get()` in a loop when a single query can return the whole set. That is the same N+1 problem in a different form.

## Encoded queries

`addEncodedQuery()` accepts the platform's encoded query syntax, which is the same syntax used by list filters and URL parameters.

```javascript
var gr = new GlideRecord('incident');

gr.addEncodedQuery('active=true^priority=1^assignment_groupISEMPTY');
gr.query();

while (gr.next()) {
    gs.info(gr.getValue('number'));
}
```

Encoded queries are powerful, but they carry a documented risk. If an encoded query contains an invalid field name, the invalid part of the condition is dropped, and the query runs against the valid part. That can return more records than you intended. The documentation warns that using `insert()`, `update()`, `deleteRecord()`, or `deleteMultiple()` on bad query results can cause data loss.

Two habits reduce that risk:

- Test encoded queries on a sub-production instance before using them in production.
- Set the **glide.invalid_query.returns_no_rows** system property to `true` so invalid queries return no rows instead of a broader result set.

Also be deliberate about query access. The documentation distinguishes:

- `addEncodedQuery()` — adds an encoded query without enforcing query ACLs.
- `addUserEncodedQuery()` — returns only records the current user has query access to.
- `addSystemEncodedQuery()` — bypasses query access checks.

If a query must reflect the user's access, use `addUserEncodedQuery()`. If a script runs in a trusted system context and must see all matching records, use the method that matches that intent and document why.

## Ordering and limits

`orderBy()` and `orderByDesc()` set the sort order. You can call them multiple times to sort by more than one field.

```javascript
gr.orderBy('assignment_group');
gr.orderByDesc('priority');
```

`setLimit()` caps the number of rows returned.

```javascript
gr.setLimit(50);
```

Use `setLimit()` for any query that feeds a UI, a report, or a preview. An unbounded query on a large table can consume memory and time, and it is rarely necessary.

A documented interaction matters if you also use `chooseWindow()`: `setLimit()` implicitly calls `chooseWindow()`, and calling `setLimit()` after `chooseWindow()` overwrites the window. Do not mix the two without checking the result.

## Counting rows

`getRowCount()` returns the number of rows in the current `GlideRecord` object. It is appropriate when you need the records and the count.

```javascript
gr.addActiveQuery();
gr.query();

gs.info('Rows returned: ' + gr.getRowCount());

while (gr.next()) {
    // process the rows
}
```

If you only need the number of matching records, use `GlideAggregate` with a `COUNT` aggregate. The documentation notes that `GlideRecord` returns matching records, so `getRowCount()` may be less efficient than an aggregate when the records themselves are not needed.

## Querying references and dot-walking

You can filter on a dot-walked field:

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('caller_id.department.name', 'IT');
gr.query();
```

This is useful for filters. For retrieving values, the documentation recommends `getValue()` or `getDisplayValue()` instead of dot-walking. Dot-walking retrieves an entire object rather than a single field value, which uses more memory and can produce unexpected results in arrays or on Service Portal.

```javascript
// Prefer these
var callerId = gr.getValue('caller_id');
var callerName = gr.getDisplayValue('caller_id');

// Use only when you need the referenced object, and convert to a string value
var managerId = gr.caller_id.manager.toString();
```

If you must dot-walk through a `GlideElement`, call `toString()` to get the value. Do not pass the element object into a query or a JSON payload.

## Empty values and null checks

An empty reference field is a common source of errors. Check it before reading a dot-walked value:

```javascript
if (gr.getValue('caller_id')) {
    gs.info(gr.getDisplayValue('caller_id'));
} else {
    gs.info(gr.getValue('number') + ' has no caller');
}
```

An empty field usually returns an empty string through `getValue()`. A field that does not exist is a different problem. Confirm the field name against the table dictionary before assuming the data is missing.

## A complete example

The following background script finds the five most recent active priority 1 or 2 incidents that are not assigned, and prints a compact summary.

```javascript
(function listUnassignedHighPriority() {
    var gr = new GlideRecord('incident');

    gr.addActiveQuery();
    gr.addQuery('priority', 'IN', '1,2');
    gr.addNullQuery('assigned_to');
    gr.orderByDesc('sys_created_on');
    gr.setLimit(5);
    gr.query();

    gs.info('Found ' + gr.getRowCount() + ' matching incidents');

    while (gr.next()) {
        gs.info(
            gr.getValue('number') + ' | ' +
            gr.getDisplayValue('priority') + ' | ' +
            gr.getDisplayValue('short_description')
        );
    }
})();
```

Notice the order: filters first, then ordering, then limit, then `query()`. The script is wrapped in a function so its variables do not leak into the global scope.

## Key takeaways

- Use `new GlideRecord(table)`, add filters, call `query()`, and iterate with `next()`.
- Omit the operator for equality; use documented operators for everything else.
- Use `get()` for a known record, not as a replacement for a set query.
- Test encoded queries; invalid terms can be dropped and return too many rows.
- Use `addUserEncodedQuery()` when the query must honor the user's query ACLs.
- Order and limit result sets; avoid unbounded queries.
- Use `getRowCount()` when you need the records, and `GlideAggregate` when you only need a count.
- Prefer `getValue()` and `getDisplayValue()` over dot-walking for retrieval.
- Guard empty reference fields before reading related values.

## Check your understanding

1. Why is `query()` inside a `while (gr.next())` loop a performance problem?
2. What is the difference between `addEncodedQuery()` and `addUserEncodedQuery()`?
3. When should you use `GlideAggregate` instead of `getRowCount()`?
4. Why does the documentation recommend `getValue()` over dot-walking for retrieving a field?

## Official documentation

- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Querying tables in script](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_UsingGlideRecordToQueryTables.html)
- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
