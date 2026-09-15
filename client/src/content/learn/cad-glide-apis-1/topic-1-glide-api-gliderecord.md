# Glide API and GlideRecord

The **Glide API** represents the core JavaScript abstraction layer in ServiceNow, providing programmatic access to the database, platform runtime, and client user interface. For a Certified Application Developer (CAD), mastering server-side APIs is essential. The cornerstone of server-side data manipulation is **`GlideRecord`** (and its scoped sibling `GlideRecordSecure`), an Object-Relational Mapping (ORM) class used to execute database queries and perform CRUD (Create, Read, Update, Delete) operations on tables.

---

## The Query Lifecycle

A standard `GlideRecord` query execution follows a four-step lifecycle:
1. **Instantiation**: Create an instance bound to a target table: `var gr = new GlideRecord('incident');`
2. **Filter Definition**: Apply query conditions using `addQuery()`, `addNullQuery()`, or `addEncodedQuery()`.
3. **Execution**: Execute the database query using `gr.query()`.
4. **Iteration**: Traverse the result set using `while (gr.next())` or `if (gr.next())`.

```javascript
// Example 1: Querying Active High-Priority Incidents
var incGr = new GlideRecord('incident');
incGr.addQuery('active', true);
incGr.addQuery('priority', 1);
incGr.orderByDesc('sys_created_on');
incGr.setLimit(10); // Safeguard against unbounded result sets
incGr.query();

while (incGr.next()) {
    gs.info('Incident: ' + incGr.getValue('number') + ' - ' + incGr.getValue('short_description'));
}
```

---

## CRUD Operations in GlideRecord

### 1. Creating Records (`insert`)
Use `initialize()` to allocate a new empty record buffer, populate field values with `setValue()`, and commit with `insert()`.

```javascript
var newChange = new GlideRecord('change_request');
newChange.initialize();
newChange.setValue('short_description', 'Firewall Rule Update - CAD Lab');
newChange.setValue('type', 'normal');
newChange.setValue('risk', 3);
var changeSysId = newChange.insert(); // Returns the 32-character sys_id of the new record
```

### 2. Updating Records (`update`)
Retrieve the record using `get()` or standard queries, modify target attributes, and commit changes with `update()`.

```javascript
var probGr = new GlideRecord('problem');
if (probGr.get('PRB0040001')) { // Direct retrieval by unique value or sys_id
    probGr.setValue('work_notes', 'Automated RCA completed by script.');
    probGr.setValue('problem_state', 2); // Work in progress
    probGr.update();
}
```

### 3. Deleting Records (`deleteRecord` & `deleteMultiple`)
Single records are removed using `gr.deleteRecord()`. For bulk administrative cleanups, `deleteMultiple()` bypasses row-by-row looping.

```javascript
// Bulk delete example: Clean up test logs
var logGr = new GlideRecord('u_custom_integration_log');
logGr.addQuery('sys_created_on', '<', gs.daysAgo(30));
logGr.deleteMultiple();
```

---

## Best Practices & CAD Exam Essentials

- **Always Use `getValue()` and `setValue()`**: Direct property access like `gr.assigned_to` returns an object reference rather than a primitive string. In loops, this causes variable bleed where all loop iterations point to the last record's memory reference.
- **Limit Unbounded Queries**: In CAD scenarios, queries against large tables (`sys_audit`, `incident`, `syslog`) must always enforce a query limit via `gr.setLimit(maxRows)` to preserve platform memory.
- **Avoid Queries in Loops (N+1 Anti-Pattern)**: Never instantiate or execute a `GlideRecord` inside another `while (gr.next())` loop. Instead, gather target `sys_id` values into an array and run a single query using `addQuery('sys_id', 'IN', array.join(','))`.
- **Use `GlideAggregate` for Calculations**: When counting rows, do not use `gr.getRowCount()`, which loads entire records into heap memory. Use `GlideAggregate` with `addAggregate('COUNT')`.
- **Enforce Scoped Security**: In scoped applications, standard `GlideRecord` ignores table Access Control Lists (ACLs). When writing user-facing integrations or portals, use `GlideRecordSecure` to enforce ACL evaluation on the querying user.
- **Control System Flags Carefully**: `gr.setWorkflow(false)` suppresses Business Rules and Notifications; `gr.autoSysFields(false)` halts automatic updates to `sys_updated_on` and `sys_updated_by`. Use these only in data migrations, never in operational business logic.
