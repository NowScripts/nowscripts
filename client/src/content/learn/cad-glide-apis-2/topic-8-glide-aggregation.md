# GlideAggregate API in ServiceNow

`GlideAggregate` is a specialized extension of `GlideRecord` built to execute native database-level aggregation queries. When reporting metrics, gathering system statistics, or counting records, developers should use `GlideAggregate` instead of standard record iteration. Because calculations execute directly inside the relational database engine, performance is dramatically faster and consumes significantly less server memory.

## Supported Aggregations and Methods

`GlideAggregate` supports five fundamental SQL aggregate operations:
- `COUNT`: Tallies the number of rows matching the query criteria.
- `SUM`: Calculates the arithmetic sum of values in a numeric or currency field.
- `MIN`: Finds the minimum value in a given column.
- `MAX`: Finds the maximum value in a given column.
- `AVG`: Computes the arithmetic mean of a numeric field.

Key API methods include:
- `addAggregate(String aggregate, String field)`: Registers the desired aggregate operation. If counting records, the field parameter is optional (`COUNT`).
- `groupBy(String field)`: Groups results by a designated column (equivalent to SQL `GROUP BY`).
- `addHaving(String aggregate, String field, String operator, String value)`: Filters aggregated groups (equivalent to SQL `HAVING`).
- `getAggregate(String aggregate, String field)`: Retrieves the computed aggregate value after calling `next()`.

## Practical Example with GlideRecord Integration

In this scenario, a maintenance script determines ticket volume distribution across incident categories and alerts when backlogs exceed operational thresholds.

```javascript
// Aggregate open incidents grouped by category and priority
var incidentAgg = new GlideAggregate('incident');
incidentAgg.addQuery('active', true);
incidentAgg.addAggregate('COUNT');
incidentAgg.groupBy('category');
incidentAgg.groupBy('priority');
incidentAgg.query();

while (incidentAgg.next()) {
    var category = incidentAgg.getValue('category') || 'Unassigned';
    var priority = incidentAgg.getValue('priority');
    var count = incidentAgg.getAggregate('COUNT');

    gs.info('Category: {0} | Priority: {1} | Total Incidents: {2}', [
        category,
        priority,
        count
    ]);
    
    // Check threshold for critical priority tickets
    if (priority == '1' && parseInt(count, 10) > 5) {
        gs.warn('Threshold breached: Over 5 Critical Incidents in category {0}', [category]);
    }
}
```

Notice that `GlideAggregate` does not retrieve full record payloads into memory, keeping transaction overhead minimal even across tables with hundreds of thousands of records.

## Best Practices

1. **Never Use `GlideRecord.getRowCount()` for Counting:** Calling `GlideRecord.query()` and `gr.getRowCount()` loads entire record sets and payload objects into memory. `GlideAggregate` executes a lightweight `SELECT COUNT(*)` query at the database level.
2. **Avoid Looping Records to Sum or Average:** Avoid iterating with `while (gr.next())` to sum totals. Use `addAggregate('SUM', 'field_name')` or `addAggregate('AVG', 'field_name')` for instant calculation.
3. **Always Verify Field Types:** Ensure `SUM`, `AVG`, `MIN`, and `MAX` operations target numeric columns (e.g., integers, decimals, currency, or durations). Running calculations on string fields produces invalid outputs.
4. **Optimize with Indexed Fields:** When applying `groupBy()` or `addQuery()`, target indexed columns (e.g., `sys_created_on`, `priority`, `assignment_group`) to ensure query speed on high-volume tables.
5. **Scoped Compatibility:** `GlideAggregate` is fully supported in Scoped Applications (`sn_glide.GlideAggregate`), providing secure, high-performance reporting for certified ServiceNow applications.
