---
title: "Aggregates with GlideAggregate and GlideQuery"
description: "Count, group, and summarize records with GlideAggregate, and build readable queries with the GlideQuery builder."
difficulty: "Intermediate"
order: 3
tags: ["ServiceNow", "JavaScript", "GlideAggregate", "GlideQuery", "Reporting"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Aggregates with GlideAggregate and GlideQuery

Many ServiceNow scripts do not need individual records. They need a number: how many incidents are open, which assignment group has the most priority 1 work, or what the average reassignment count is. Pulling every record into JavaScript to count them is wasteful. The platform provides two better tools:

- **GlideAggregate** for database aggregation queries.
- **GlideQuery** for a modern, builder-style query API that returns plain JavaScript objects.

This lesson shows when to use each one and where their limits are.

## GlideAggregate

`GlideAggregate` extends `GlideRecord` and supports database aggregation queries. The documented aggregate functions are:

- `AVG`
- `COUNT`
- `GROUP_CONCAT`
- `GROUP_CONCAT_DISTINCT`
- `MAX`
- `MIN`
- `STDDEV`
- `SUM`

A simple count looks like this:

```javascript
var ga = new GlideAggregate('incident');

ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.query();

if (ga.next()) {
    gs.info('Active incidents: ' + ga.getAggregate('COUNT'));
}
```

The query runs in the database. Only the aggregate result comes back. That is the key difference from `GlideRecord.getRowCount()`, which returns matching records along with the count.

### Grouping results

Use `groupBy()` to group the aggregate by a field:

```javascript
var ga = new GlideAggregate('incident');

ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.groupBy('assignment_group');
ga.orderByAggregate('COUNT', 'assignment_group');
ga.query();

while (ga.next()) {
    gs.info(
        ga.getDisplayValue('assignment_group') + ': ' +
        ga.getAggregate('COUNT')
    );
}
```

`groupBy()` can be called multiple times to group by more than one field. `orderByAggregate()` sorts by the aggregate value and the grouped field.

### Filtering groups with HAVING

`addHaving()` filters aggregate groups after grouping. The documentation describes it as the equivalent of `HAVING count(*) > 5` in SQL.

```javascript
var ga = new GlideAggregate('incident');

ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.groupBy('assignment_group');
ga.addHaving('COUNT', '>', 5);
ga.query();

while (ga.next()) {
    gs.info(
        ga.getDisplayValue('assignment_group') + ': ' +
        ga.getAggregate('COUNT')
    );
}
```

There is also an overload that specifies the aggregate and the field. Use the form that matches the query you are building, and test the result on a sub-production instance.

### Aggregating a numeric field

```javascript
var ga = new GlideAggregate('incident');

ga.addQuery('active', true);
ga.addAggregate('SUM', 'reassignment_count');
ga.groupBy('assignment_group');
ga.query();

while (ga.next()) {
    gs.info(
        ga.getDisplayValue('assignment_group') + ': ' +
        ga.getAggregate('SUM', 'reassignment_count')
    );
}
```

When you aggregate currency or price fields, the documentation warns that `GlideAggregate` works with the reference currency value. Convert the result to the user's session currency for display. The conversion rate can change, so the number the user sees may not match the raw aggregate.

### A note for on-premise instances

The GlideAggregate documentation states that on an on-premise system, the database server time zone must be set to GMT/UTC for the class to work properly. This is an infrastructure requirement, not a scripting workaround. If aggregates behave unexpectedly on an on-premise deployment, check the database time zone before rewriting the query.

## GlideQuery

`GlideQuery` is a script include that provides an alternative to `GlideRecord` for CRUD operations. It uses a builder pattern, returns standard JavaScript objects, and validates field names and value types more aggressively.

Two setup facts matter:

1. It requires the GlideQuery plugin (`com.sn_glidequery`).
2. In a scoped application, prefix it with `global.`: `new global.GlideQuery('incident')`.

### A basic query

```javascript
var incidents = new global.GlideQuery('incident')
    .where('active', true)
    .where('priority', '<=', 2)
    .orderByDesc('sys_created_on')
    .limit(10)
    .select('number', 'short_description', 'priority$DISPLAY')
    .toArray(10);

incidents.forEach(function (incident) {
    gs.info(incident.number + ' | ' + incident.priority);
});
```

Key details:

- `where()` adds a filter.
- `orderByDesc()` sorts the result.
- `limit()` caps the number of records.
- `select()` is a terminal method that returns a `Stream` of records.
- `toArray()` is a Stream method that materializes the results.
- The `$DISPLAY` suffix returns the display value of a field instead of the stored value.

The query does not execute until a terminal method such as `select()`, `selectOne()`, `count()`, `get()`, or an aggregate is called. That makes it possible to build and reuse query objects.

### Immutability and reuse

GlideQuery objects are immutable. Each intermediate method returns a new query object, so you can reuse a base query in several places:

```javascript
var highPriority = new global.GlideQuery('incident')
    .where('active', true)
    .where('priority', 1);

var count = highPriority.count();
var recent = highPriority
    .orderByDesc('sys_created_on')
    .limit(5)
    .select('number', 'short_description')
    .toArray(5);
```

This is safer than mutating a shared `GlideRecord` object and accidentally carrying filters from one query into another.

### Single records and Optional

`get()` returns an `Optional` object. Use `orElse()` to provide a default:

```javascript
var incident = new global.GlideQuery('incident')
    .get('sys_id_value_here', ['number', 'short_description'])
    .orElse(null);

if (incident) {
    gs.info(incident.number + ' | ' + incident.short_description);
}
```

`selectOne()` also returns an `Optional` for a query that should match at most one record.

### Inserting and updating

GlideQuery supports CRUD operations as well:

```javascript
var inserted = new global.GlideQuery('incident')
    .insert({
        short_description: 'Created with GlideQuery',
        priority: 3,
        active: true
    })
    .orElse(null);

if (inserted) {
    gs.info('Created ' + inserted.number);
}
```

For updates, `update()` changes an existing record, and `updateMultiple()` updates all records that match the query. The documentation also provides `insertOrUpdate()` for upsert behavior.

### ACL-aware queries

Use `withAcls()` to execute the query through the GlideRecordSecure API and honor ACLs:

```javascript
var users = new global.GlideQuery('sys_user')
    .withAcls()
    .limit(5)
    .orderByDesc('first_name')
    .select('first_name')
    .forEach(function (user) {
        gs.info(JSON.stringify(user));
    });
```

As with `GlideRecordSecure`, confirm which ACL checks your use case requires. `withAcls()` is the documented opt-in for ACL-aware GlideQuery reads.

### Error handling

One of GlideQuery's advantages is that it fails clearly. The documentation says it throws an error for:

- Invalid fields.
- Invalid value types for a field.
- Invalid values for choice fields.
- Invalid query operators.

For example, querying `id` instead of `sys_id` produces an error that names the table and lists known fields. That is much easier to debug than a query that silently returns nothing.

```javascript
try {
    var result = new global.GlideQuery('task')
        .where('id', 'some_value')
        .select('number')
        .toArray(10);
} catch (e) {
    gs.logError('GlideQuery failed: ' + e.message);
}
```

### Limitations

GlideQuery is not a drop-in replacement for every GlideRecord use case. The documentation lists these limitations:

- It cannot read or write tables that do not allow access from other scopes.
- It does not support reading encoded queries.
- `GlideDate` and `GlideDateTime` objects are read as JavaScript strings.
- It does not support FX currency fields.
- It cannot update journal field types.
- It rejects queries with ambiguous conditional logic, such as mixing `AND` and `OR` without grouping.

There is also a performance note: because GlideQuery converts `GlideRecord` objects into standard JavaScript objects, it may take longer to execute. Avoid loops that iterate over large numbers of records.

## Choosing between them

| Need | Best choice |
| --- | --- |
| Count, sum, average, min, max, or group-by | `GlideAggregate` |
| A count without loading records | `GlideAggregate` with `COUNT` |
| Readable queries with plain objects and early validation | `GlideQuery` |
| Complex encoded query already built by the platform | `GlideRecord` with `addEncodedQuery()` |
| Code that must work on older instances without the GlideQuery plugin | `GlideRecord` |
| ACL-aware reads | `GlideRecordSecure` or `GlideQuery.withAcls()` |

A practical default is:

- Use `GlideAggregate` for reporting numbers.
- Use `GlideQuery` for new, simple read/write code when the plugin is available and the limitations do not apply.
- Use `GlideRecord` when you need an encoded query, older compatibility, or a specific GlideRecord behavior.

## Key takeaways

- `GlideAggregate` performs COUNT, SUM, AVG, MIN, MAX, STDDEV, and group-concat queries in the database.
- Use `groupBy()`, `addHaving()`, and `orderByAggregate()` to shape aggregate results.
- Use `GlideAggregate` for counts instead of loading records with `GlideRecord`.
- `GlideQuery` is a builder API that returns plain JavaScript objects and validates queries early.
- In a scoped app, use `new global.GlideQuery(...)`.
- GlideQuery requires the `com.sn_glidequery` plugin and has documented limitations.
- GlideQuery objects are immutable and reusable.
- Use `withAcls()` when a GlideQuery read must honor ACLs.

## Check your understanding

1. Why is `GlideAggregate` a better choice than `GlideRecord.getRowCount()` when you only need a count?
2. What does `groupBy()` do, and how does `addHaving()` differ from `addQuery()`?
3. Why must a scoped application write `new global.GlideQuery(...)`?
4. Name two documented limitations of GlideQuery.
5. When would you still choose `GlideRecord` over GlideQuery?

## Official documentation

- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [GlideQuery API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/GlideQueryGlobalAPI.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
