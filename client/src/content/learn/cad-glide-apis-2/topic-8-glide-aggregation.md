---
title: "GlideAggregate API: Complete Grouping, Counting, and Trending Guide"
description: "Every documented GlideAggregate method, with practical GROUP BY, HAVING, trend, and window examples. Learn when aggregation beats GlideRecord and how to keep reports fast."
difficulty: "Intermediate"
order: 8
tags: ["ServiceNow Development", "GlideAggregate", "Reporting", "CAD Exam", "Server-Side"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideAggregate API: Complete Grouping, Counting, and Trending Guide

`GlideAggregate` answers questions about **sets of records** instead of individual records. "How many open incidents are there per priority?", "What is the average resolution time by assignment group?", "How many changes were opened each month this year?" These are aggregation questions, and answering them with a `GlideRecord` loop means loading every row into memory and counting in JavaScript.

`GlideAggregate` pushes the math into the database. It uses SQL-style `GROUP BY`, aggregate functions, `HAVING`, and time trends, so the platform returns a small result set instead of thousands of records.

This lesson covers **all 22 documented GlideAggregate methods** in the Yokohama API reference, plus the `GlideRecord` query methods it inherits.

---

## What GlideAggregate Is

`GlideAggregate` is a subclass of `GlideRecord`. That inheritance matters:

| Inherited behavior | Still works? | Notes |
|---|---|---|
| `addQuery()`, `addActiveQuery()`, `addNotNullQuery()` | Yes | The normal query filters |
| `addEncodedQuery()` | Yes | Overridden by GlideAggregate but same intent |
| `addJoinQuery()` | Yes | Joins are applied before aggregation |
| `setLimit()` | Yes | Limits rows considered by the aggregate |
| `next()` | Yes | Moves through the **aggregated** result rows |
| `getValue()` | Yes | Overridden to read group/trend fields |
| `insert()`, `update()`, `deleteRecord()` | No practical use | Aggregates are read-only reports |

The key mental shift: after `query()`, `next()` does not walk source records. It walks **groups**. The fields you can read are the fields you grouped by, the trend field (`timeref`), and the aggregate results via `getAggregate()`.

```javascript
// Count active incidents per priority.
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.addAggregate('COUNT');
ga.groupBy('priority');
ga.query();

while (ga.next()) {
    gs.info(
        'Priority {0}: {1}',
        ga.getValue('priority'),
        ga.getAggregate('COUNT')
    );
}
```

---

## Key Properties and Methods

`GlideAggregate` has **no public properties**. The complete documented surface is 22 methods, including two overloads.

### 1. Building the Aggregate Query

| Method | What it does | Practical notes |
|---|---|---|
| `addAggregate(agg, name)` | Adds an aggregate function | Valid aggregates: `AVG`, `COUNT`, `GROUP_CONCAT`, `GROUP_CONCAT_DISTINCT`, `MAX`, `MIN`, `STDDEV`, `SUM`. `name` is the field to aggregate and is optional for `COUNT` |
| `groupBy(name)` | Adds a `GROUP BY` field | Call multiple times to group by multiple fields; can also take a dynamic-attribute path |
| `addHaving(name, operator, value)` | Filters aggregate results (`HAVING`) | Example: only groups where `COUNT > 5`. Operators: `=`, `!=`, `<`, `>`, `<=`, `>=` |
| `addHaving(aggName, fieldName, operator, value)` | `HAVING` with an explicit field | Use when the aggregate applies to a specific field or dynamic attribute |
| `addTrend(fieldName, timeInterval, numUnits)` | Groups records into time buckets | Intervals: `date`, `dayofweek`, `hour`, `minute`, `quarter`, `value`, `week`, `year`; `numUnits` applies only to `minute` |
| `addBizCalendarTrend(fieldName, bizCalendarSysId)` | Buckets by a business calendar | For calendar-aware trends, not simple wall-clock buckets |
| `addEncodedQuery(query)` | Adds an encoded query condition | Same encoded-query syntax as a list filter |
| `setGroup(boolean)` | Enables or disables grouping | Set `false` for single-row totals or pure trend output |
| `setAggregateWindow(firstRow, lastRow)` | Limits which source rows are aggregated | Zero-based, `lastRow` exclusive; useful for sampling |
| `setIntervalYearIncluded(boolean)` | Controls year grouping for `dayofweek` trends | Only relevant with `addTrend(..., 'dayofweek')` |

```javascript
// Two dimensions and a HAVING filter.
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.addQuery('sys_created_on', '>=', gs.beginningOfThisYear());
ga.groupBy('assignment_group');
ga.groupBy('priority');
ga.addAggregate('COUNT');
ga.addHaving('COUNT', '>', '5');
ga.query();

while (ga.next()) {
    gs.info(
        '{0} / priority {1}: {2}',
        ga.getDisplayValue('assignment_group'),
        ga.getValue('priority'),
        ga.getAggregate('COUNT')
    );
}
```

### 2. Running the Query and Reading Results

| Method | What it does | Practical notes |
|---|---|---|
| `query()` | Executes the aggregate query | Always chain filters and aggregates first |
| `getAggregate(agg, name)` | Reads an aggregate value for the current group | `name` must match the field used in `addAggregate()` |
| `getTotal(agg, name)` | Returns a summed total across the result | Useful for one grand total without loading rows |
| `getValue(name)` | Reads a grouped field or `timeref` | Overrides `GlideRecord.getValue()` |
| `getRowCount()` | Returns the number of rows in the aggregate object | On an aggregate, this counts result groups, not source records |
| `getQuery()` | Returns the query behind the aggregate | For logging and debugging |
| `orderBy(name)` | Orders groups by a field | Adds the field to the group-by list |
| `orderByAggregate(agg, fieldName)` | Orders groups by an aggregate value | Example: order groups by `COUNT` descending |
| `getDynamicAttributeValue(path)` | Reads a dynamic attribute value | Path form or field/path form |
| `getDynamicAttributeValue(field, groupAttrPath)` | Reads a dynamic attribute from a field | For dynamic schema fields |
| `getDynamicAttributeDisplayValue(path)` | Reads a dynamic attribute display value | Path form |
| `getDynamicAttributeDisplayValue(field, groupAttrPath)` | Reads a dynamic attribute display value from a field | For readable output |

```javascript
// Top 10 assignment groups by open incident count.
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.addAggregate('COUNT');
ga.groupBy('assignment_group');
ga.orderByAggregate('COUNT', 'assignment_group');
ga.query();

var shown = 0;
while (ga.next() && shown < 10) {
    gs.info(
        '{0}: {1}',
        ga.getDisplayValue('assignment_group'),
        ga.getAggregate('COUNT')
    );
    shown++;
}
```

> **Ordering direction:** `orderByAggregate()` follows the aggregate's natural order. To force descending order, use an encoded query with `ORDERBY DESC` or reverse the result array after collecting it. Always verify the order in your release.

---

## Aggregate Functions in Detail

| Aggregate | Returns | Example use |
|---|---|---|
| `COUNT` | Number of non-null values | Open incidents per group |
| `SUM` | Sum of numeric values | Total cost of open changes |
| `AVG` | Average of numeric values | Average reassignment count |
| `MIN` | Smallest value | Oldest open incident age |
| `MAX` | Largest value | Highest priority value in a group |
| `STDDEV` | Population standard deviation | Variability of resolution time |
| `GROUP_CONCAT` | Comma-joined non-null values in ascending order | List of incident numbers in a group |
| `GROUP_CONCAT_DISTINCT` | Comma-joined unique non-null values | List of distinct callers in a group |

```javascript
// Multiple aggregates in one query.
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.addAggregate('COUNT');
ga.addAggregate('MIN', 'sys_created_on');
ga.addAggregate('MAX', 'sys_created_on');
ga.groupBy('category');
ga.query();

while (ga.next()) {
    gs.info(
        '{0}: count={1}, oldest={2}, newest={3}',
        ga.getValue('category'),
        ga.getAggregate('COUNT'),
        ga.getAggregate('MIN', 'sys_created_on'),
        ga.getAggregate('MAX', 'sys_created_on')
    );
}
```

> **`COUNT` and nulls:** `COUNT` counts non-null values of the specified field. If you pass a field that is often empty, the count will be lower than the group's row count. Use `COUNT` without a field name when you want every row.

---

## Trends: Aggregating Over Time

`addTrend()` turns a date/time field into time buckets. The grouped value is exposed as `timeref`.

```javascript
// Incidents opened per month this year.
var trend = new GlideAggregate('incident');
trend.addQuery('opened_at', '>=', gs.beginningOfThisYear());
trend.addTrend('opened_at', 'month');
trend.addAggregate('COUNT');
trend.setGroup(false); // Trend output, not an extra grouping.
trend.query();

while (trend.next()) {
    gs.info('{0}: {1}', trend.getValue('timeref'), trend.getAggregate('COUNT'));
}
```

| Interval | Bucket example | Typical use |
|---|---|---|
| `year` | `2026` | Annual volume |
| `quarter` | `Q4 2026` | Quarterly business review |
| `month` | `12/2026` | Monthly trend line |
| `week` | Week number | Weekly operations |
| `day` | `2026-12-03` | Daily volume |
| `hour` | `14:00` | Intraday load |
| `minute` | `14:05` | High-resolution bursts; use `numUnits` |
| `date` | Date value | Group by the date portion |
| `dayofweek` | Weekday name/number | Staffing patterns |
| `value` | Raw field value | Custom bucketing |

```javascript
// Average incidents per weekday, grouped by year when enabled.
var dow = new GlideAggregate('incident');
dow.addTrend('opened_at', 'dayofweek');
dow.setIntervalYearIncluded(true);
dow.addAggregate('COUNT');
dow.setGroup(false);
dow.query();

while (dow.next()) {
    gs.info('{0}: {1}', dow.getValue('timeref'), dow.getAggregate('COUNT'));
}
```

> **Business calendars:** `addBizCalendarTrend()` uses a `sys_business_calendar` record to bucket by working time rather than wall-clock time. Use it when "days" means business days, not 24-hour periods.

---

## Pattern Library

### Pattern 1: Count without loading records

```javascript
function countOpenIncidents(groupSysId) {
    var ga = new GlideAggregate('incident');
    ga.addActiveQuery();
    ga.addQuery('assignment_group', groupSysId);
    ga.addAggregate('COUNT');
    ga.query();
    return ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) : 0;
}
```

This is dramatically cheaper than `getRowCount()` on a `GlideRecord` over the same filter.

### Pattern 2: Group and display labels

```javascript
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.addAggregate('COUNT');
ga.groupBy('state');
ga.query();

while (ga.next()) {
    // getValue() gives the stored value; getDisplayValue() gives the label.
    gs.info('{0}: {1}', ga.getDisplayValue('state'), ga.getAggregate('COUNT'));
}
```

### Pattern 3: HAVING for meaningful groups

```javascript
// Only groups with more than 10 open records.
var ga = new GlideAggregate('incident');
ga.addActiveQuery();
ga.groupBy('assignment_group');
ga.addAggregate('COUNT');
ga.addHaving('COUNT', '>', '10');
ga.query();
```

Without `HAVING`, you would fetch every group and discard most of them in JavaScript.

### Pattern 4: Grand total without grouping

```javascript
var total = new GlideAggregate('incident');
total.addActiveQuery();
total.addAggregate('COUNT');
total.query();

var count = total.next() ? total.getAggregate('COUNT') : 0;
gs.info('Open incidents: ' + count);
```

Setting `setGroup(false)` is optional here; a single aggregate returns one row.

### Pattern 5: Collect a report as JSON

```javascript
function incidentsByPriority() {
    var rows = [];
    var ga = new GlideAggregate('incident');
    ga.addActiveQuery();
    ga.addAggregate('COUNT');
    ga.groupBy('priority');
    ga.orderBy('priority');
    ga.query();

    while (ga.next()) {
        rows.push({
            priority: ga.getValue('priority'),
            label: ga.getDisplayValue('priority'),
            count: parseInt(ga.getAggregate('COUNT'), 10)
        });
    }
    return rows;
}
```

Return this from a Scripted REST API or a client-callable Script Include for dashboards.

### Pattern 6: Aggregate child records safely

```javascript
// Count open tasks per parent incident.
var ga = new GlideAggregate('incident_task');
ga.addActiveQuery();
ga.addQuery('parent', parentSysId);
ga.addAggregate('COUNT');
ga.query();
```

If you need this for many parents, group by `parent` once instead of querying per parent.

---

## GlideAggregate vs. GlideRecord

| Question | Use |
|---|---|
| "How many?" | `GlideAggregate` with `COUNT` |
| "What is the sum/average/min/max?" | `GlideAggregate` |
| "How many per group?" | `GlideAggregate` with `groupBy()` |
| "What is the trend over time?" | `GlideAggregate` with `addTrend()` |
| "I need to read or update each record" | `GlideRecord` |
| "I need one record by `sys_id`" | `GlideRecord.get()` |
| "I need a count for a UI badge" | `GlideAggregate`, not `getRowCount()` |

`GlideRecord.getRowCount()` runs a count query but still builds a record set. `GlideAggregate` is designed for the job and usually returns faster.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `getAggregate('COUNT')` returns null | The aggregate was added with a field name but read without one, or vice versa | Match the field argument in `addAggregate()` and `getAggregate()` |
| Groups are missing | A `HAVING` filter is too strict, or a query filter excludes them | Log `getQuery()` and test without `HAVING` first |
| Count is lower than expected | `COUNT(field)` ignores null values | Use `COUNT` without a field for row counts |
| Every group shows the same value | Read a non-grouped field with `getValue()` | Only read grouped fields, `timeref`, or aggregate results |
| Trend buckets look shifted | Time-zone conversion between stored UTC and display | Use UTC-consistent filters and document the reporting time zone |
| `orderByAggregate()` ignores direction | Natural aggregate order is used | Sort the collected array or use an encoded `ORDERBY DESC` |
| Large result sets time out | Grouping by a high-cardinality field such as `sys_id` | Group by a meaningful dimension; bound the date range |
| `setLimit()` changes the count unexpectedly | It limits source rows before aggregation | Use `setAggregateWindow()` for a deliberate sample; omit limits for true totals |
| `addTrend()` with `minute` returns odd buckets | `numUnits` defaults to 1 | Pass the intended minute interval explicitly |

---

## CAD Exam Essentials

1. `GlideAggregate` performs **database-side aggregation**: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `STDDEV`, `GROUP_CONCAT`.
2. `groupBy()` creates groups; `addAggregate()` defines the math; `query()` runs it.
3. `next()` iterates **groups**, not source records.
4. `getAggregate()` reads an aggregate; `getValue()` reads a grouped field.
5. `addHaving()` filters groups after aggregation, like SQL `HAVING`.
6. `addTrend()` creates time buckets exposed as `timeref`.
7. `setGroup(false)` is used for single-row totals and pure trends.
8. `getRowCount()` on a `GlideAggregate` counts result rows, not the underlying table.
9. `GlideAggregate` extends `GlideRecord`, so query filters such as `addQuery()` and `addEncodedQuery()` still apply.
10. Aggregates are read-only; do not try to update or delete through them.
11. Use `GlideAggregate` instead of looping through records to count or sum.
12. Time-zone and business-calendar behavior must be tested explicitly.

---

## Practice

1. Count active incidents by priority and print the results.
2. Find the top five assignment groups by open incident count.
3. Calculate the average `sys_mod_count` for incidents in each category.
4. Show incidents opened per month for the current year.
5. Use `addHaving()` to return only categories with more than 25 records.
6. Explain why `new GlideRecord('incident').getRowCount()` is a poor choice for a dashboard badge.
7. Build a Script Include method that returns a JSON-ready array of counts by state.

---

## Recap

`GlideAggregate` is the reporting API for ServiceNow server scripts. Build the filter with inherited `GlideRecord` methods, declare aggregates and groupings, optionally add `HAVING` or trends, then read the small result set. Use it for counts, sums, averages, and time-series data. Reach for `GlideRecord` only when you need the records themselves.
