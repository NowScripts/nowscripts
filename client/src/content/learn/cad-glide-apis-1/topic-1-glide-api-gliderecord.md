---
title: "GlideRecord API: Complete Server-Side Query and CRUD Guide"
description: "A complete, practical guide to the ServiceNow GlideRecord API: every documented method, safe query patterns, CRUD, dot-walking, ACL-aware access, performance, and CAD exam traps."
difficulty: "Intermediate"
order: 1
tags: ["ServiceNow Development", "GlideRecord", "Glide API", "CAD Exam", "Server-Side"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideRecord API: The Complete Server-Side Guide

`GlideRecord` is the database access class you will use more than any other API in ServiceNow. It lets server-side scripts query a table, walk the result set, read and write fields, insert records, update them, and delete them. It is available in Business Rules, Script Includes, Scheduled Jobs, Flow Designer script steps, Scripted REST APIs, and Background Scripts.

This lesson is a working reference, not a list of five examples. It covers **all 95 documented GlideRecord signatures in the Yokohama API reference**, grouped by the job you are trying to do, plus the patterns that keep production code fast and safe.

> **Scope check:** `GlideRecord` is server-side only. In a browser script, use `GlideAjax` to call a client-callable Script Include. Instantiating `GlideRecord` in a Client Script is unsupported and blocks the user's browser.

---

## The Mental Model: A Cursor, Not an Array

A `GlideRecord` object is a **cursor** over a database query. The object itself does not hold every matching row in memory. Each `next()` moves the cursor to one row and exposes that row's fields through the same object.

That design explains three behaviors that surprise new developers:

1. `gr.number` and `gr.short_description` are **GlideElement objects**, not plain strings. They can change when the cursor moves.
2. `gr.getValue('number')` returns a **primitive string** and is safe to store in an array or comparison variable.
3. Dot-walking (`gr.caller_id.email`) reads a referenced record and can trigger additional queries. Use `addExtraField()` or a join when you need those values in bulk.

```javascript
var incidents = [];
var gr = new GlideRecord('incident');
gr.addActiveQuery();
gr.setLimit(25);
gr.query();

while (gr.next()) {
    // Store primitives, not GlideElement references.
    incidents.push({
        sysId: gr.getUniqueValue(),
        number: gr.getValue('number'),
        shortDescription: gr.getValue('short_description')
    });
}
```

---

## Execution Context and Prerequisites

| Requirement | What to know |
|---|---|
| **Where it runs** | Server only: Business Rules, Script Includes, Scheduled Jobs, Script Actions, Scripted REST, Background Scripts, Flow Designer script steps |
| **Typical role** | `admin` for Background Scripts; delegated developer roles for scoped application scripts |
| **Table access** | Standard `GlideRecord` ignores table ACLs. Use `GlideRecordSecure` when the current user's read/write rights must be enforced |
| **Client alternative** | `GlideAjax` plus a client-callable Script Include, or a REST API |
| **Query safety** | Always filter and bound the result set; never scan an entire large table "just to count" |

### `GlideRecord` vs. `GlideRecordSecure`

| Class | ACL behavior | Use it when |
|---|---|---|
| `GlideRecord` | Does not enforce record-level ACLs by default | System jobs, trusted server logic, admin utilities |
| `GlideRecordSecure` | Enforces table and field ACLs for the current user | User-facing scoped logic where the session's permissions must apply |

```javascript
// User-context read in a scoped application.
var secureGr = new GlideRecordSecure('incident');
secureGr.addQuery('assigned_to', gs.getUserID());
secureGr.query();

while (secureGr.next()) {
    // Only records the current user is allowed to read are returned.
    gs.info(secureGr.getValue('number'));
}
```

---

## Key Properties and Methods

`GlideRecord` has **no fixed public properties**. Fields are dynamic: `gr.short_description`, `gr.state`, and `gr.assignment_group` all resolve to `GlideElement` objects at runtime. The stable "properties" you rely on are therefore methods: `getTableName()`, `getUniqueValue()`, `isNewRecord()`, and `isValidRecord()`.

The tables below cover all documented signatures. Overloaded forms are shown as separate rows or with optional parameters in brackets.

### 1. Construction, Query Execution, and Cursor Movement

| Method | What it does | Practical notes |
|---|---|---|
| `new GlideRecord(tableName)` | Creates a record buffer for a table | Throws or fails at query time if the table does not exist; call `isValid()` when the table name is dynamic |
| `initialize()` | Creates an empty record with defaults for insert | Preferred before `insert()` |
| `newRecord()` | Creates a record, applies defaults, and assigns a new unique ID | Use when you need the `sys_id` before insert |
| `query()` | Executes the configured query | Chain filters first; always bound large tables |
| `query(field, value)` | Convenience query by one field/value pair | Still respects previously added filters |
| `queryNoDomain()` | Executes the query while ignoring domain separation | Only for deliberate cross-domain administrative jobs |
| `_query()` | Query variant for tables that have a column named `query` | Rare; avoids a name collision with the `query` column |
| `next()` | Moves to the next matching row | Returns `false` when the result set is exhausted |
| `_next()` | `next()` variant for tables with a column named `next` | Rare name-collision workaround |
| `hasNext()` | Reports whether another row exists without moving the cursor | Useful for pagination-style logic |
| `get(sysId)` | Loads a record by `sys_id` | Returns `true` when found |
| `get(field, value)` | Loads the first record matching a field/value pair | The field should be unique for predictable results |
| `find(columnName, value)` | Searches for a matching value and moves to the first match | Returns `true` if found; useful for existence checks |
| `setLimit(n)` | Caps the number of rows returned | Essential on `incident`, `sys_audit`, `syslog`, and other large tables |
| `chooseWindow(firstRow, lastRow, forceCount)` | Restricts the query to a row window | Useful for paging; `forceCount` controls count behavior |
| `setNoCount()` | Stops the platform from running `COUNT(*)` for the query | Helps on large result sets when a total is not needed |
| `saveLocation()` | Remembers the current row position | Pair with `restoreLocation()` |
| `restoreLocation()` | Returns to the row saved by `saveLocation()` | If nothing was saved, moves to the first row |
| `setLocation(rowNumber)` | Jumps to an absolute row number | Row numbers are not stable if the underlying data changes |
| `getLocation()` | Returns the current row number in the result set | Useful for diagnostics, not business logic |
| `getRowNumber()` | Returns the row number set by `saveLocation()` or `setLocation()` | Different from `getLocation()` in some contexts |

### 2. Query Filters and Ordering

| Method | What it does | Practical notes |
|---|---|---|
| `addQuery(name, operator, value)` | Adds a condition to the query | Operators include `=`, `!=`, `>`, `<`, `IN`, `NOT IN`, `STARTSWITH`, `ENDSWITH`, `CONTAINS`, `DOES NOT CONTAIN`, `ISEMPTY`, `ISNOTEMPTY`, `BETWEEN` |
| `addEncodedQuery(queryString, enforceFieldACL)` | Adds a raw encoded query | Great for reusing list filters; `enforceFieldACL` controls field-level ACL checks |
| `applyEncodedQuery(queryString)` | Applies encoded query terms to the current object | Replaces the current query terms rather than appending |
| `addActiveQuery()` | Adds `active = true` | Only use on tables that have an `active` field |
| `addInactiveQuery()` | Adds `active = false` | Same caveat as above |
| `addNullQuery(fieldName)` | Adds `field IS NULL` | Works for empty references and empty values |
| `addNotNullQuery(fieldName)` | Adds `field IS NOT NULL` | Useful for finding records pending assignment |
| `addJoinQuery(table)` | Joins a related table using default keys | Prefer when dot-walking would create N+1 queries |
| `addJoinQuery(table, primaryField)` | Joins using a specified primary field | The field must exist on the joined table |
| `addJoinQuery(table, primaryField, joinTableField)` | Joins using an explicit join key | Most control over the relationship |
| `addDomainQuery(glideRecord)` | Changes the domain to the one on another record | Domain-separated instances only |
| `addValue(field, value)` | Atomically adds or subtracts a number at the database level | Use for counters to avoid read-modify-write races |
| `addFunction(functionBuilder)` | Applies a `GlideDBFunctionBuilder` expression | For database-side calculations |
| `addExtraField(dotWalkedField)` | Fetches dot-walked fields in the same query | Avoids one query per row when reading reference fields |
| `orderBy(fieldName)` | Sorts ascending | Call multiple times for multi-field sorting |
| `orderByDesc(fieldName)` | Sorts descending | Same multi-call behavior |
| `setQueryReferences(queryReferences)` | Controls whether reference display names are used during queries | Can affect matching behavior on reference fields |
| `disableSysIdInOptimization()` | Disables the large-`sys_id`-list optimization | Only when you need the platform to issue the extra lookup |

**Encoded query example**

```javascript
var gr = new GlideRecord('incident');
gr.addEncodedQuery('active=true^priority=1^assigned_toISEMPTY^sys_created_onONLast 7 days@javascript:gs.daysAgoStart(7)@javascript:gs.daysAgoEnd(0)');
gr.orderByDesc('sys_created_on');
gr.setLimit(50);
gr.query();
```

**Join example**

```javascript
// Find incidents whose caller belongs to a specific department.
var gr = new GlideRecord('incident');
gr.addJoinQuery('sys_user', 'caller_id', 'sys_id')
    .addCondition('department', 'IT Operations');
gr.addActiveQuery();
gr.setLimit(100);
gr.query();
```

### 3. CRUD, Bulk Operations, and Transaction Controls

| Method | What it does | Practical notes |
|---|---|---|
| `insert()` | Inserts a new record and returns its `sys_id` | Call `initialize()` first; validate required fields |
| `insertWithReferences()` | Inserts the record and its related reference data | Use for importing a record plus dependent rows |
| `update(reason)` | Saves changes; inserts when the record does not exist | Optional reason is recorded in audit where supported |
| `updateWithReferences(reason)` | Updates the record and related records | Useful for parent/child imports |
| `updateMultiple()` | Updates every record in the current query with the same values | Fast, but bypasses per-record scripts unless you configure it |
| `deleteRecord()` | Deletes the current record | Does not run a query; the cursor must already point at the row |
| `deleteMultiple()` | Deletes all records matching the query | Faster than looping; use extreme care and test the filter |
| `applyTemplate(template)` | Applies a `sys_template` record | No action if the template does not exist |
| `setForceUpdate(boolean)` | Forces an update even when no fields changed | Useful for triggering engines or audit entries deliberately |
| `setNewGuid()` | Generates and assigns a new GUID as the record's unique ID | Must be called before insert |
| `setNewGuidValue(guid)` | Assigns a specific GUID before insert | Validate uniqueness yourself |
| `autoSysFields(boolean)` | Enables/disables `sys_updated_by`, `sys_updated_on`, `sys_mod_count`, and creation fields | Disable for historical imports that must preserve timestamps |
| `setWorkflow(boolean)` | Enables/disables business rules and workflow engines for subsequent actions | Common in bulk jobs; do not use it to hide broken logic |
| `setUseEngines(boolean)` | Enables/disables approval and assignment engines | For imports where those engines should not run |
| `setAbortAction(boolean)` | Marks the next insert/update/delete to abort | In a Before Business Rule, use `current.setAbortAction(true)` |
| `operation()` | Returns `insert`, `update`, or `delete` for the current operation | Useful in shared Business Rule code |
| `changes()` | Reports whether any field in the record changed | Pair with `previous` in a Business Rule to inspect specific changes |

**Insert example**

```javascript
var change = new GlideRecord('change_request');
change.initialize();
change.setValue('short_description', 'Replace core switch in DC-1');
change.setValue('type', 'normal');
change.setValue('risk', 3);
change.setValue('start_date', gs.nowDateTime());

var changeSysId = change.insert();
if (changeSysId) {
    gs.info('Created change {0} ({1})', change.getValue('number'), changeSysId);
}
```

**Atomic counter example**

```javascript
// Increment a counter without a read-modify-write race.
var counter = new GlideRecord('u_service_metric');
counter.get('sys_id', metricSysId);
counter.addValue('u_request_count', 1);
counter.update();
```

**Bulk update example**

```javascript
// Close stale resolved incidents in one database operation.
var stale = new GlideRecord('incident');
stale.addQuery('state', 6);
stale.addQuery('sys_updated_on', '<', gs.daysAgoStart(5));
stale.setValue('state', 7);
stale.setValue('close_code', 'Solved (Permanently)');
stale.setValue('close_notes', 'Auto-closed after 5 days in Resolved state.');
stale.setWorkflow(false);
stale.updateMultiple();
```

### 4. Field Values, Elements, and Record Metadata

| Method | What it does | Practical notes |
|---|---|---|
| `getValue(fieldName)` | Returns the primitive string value | Use for storage and comparisons; returns `null` for empty |
| `getDisplayValue(fieldName)` | Returns the display value | For reference fields this is the display name, not the `sys_id` |
| `getEscapedDisplayValue()` | Returns the display value escaped for Jelly | Legacy UI use |
| `setValue(fieldName, value)` | Sets a field value | For reference fields, pass the referenced record's `sys_id` |
| `setDisplayValue(fieldName, value)` | Sets a field using its display value | The platform resolves the underlying value |
| `getElement(fieldName)` | Returns the `GlideElement` for a field | Useful for element-level methods such as `getChoices()` |
| `getFields()` | Returns the fields in the current record | Handy for generic export utilities |
| `isValidField(columnName)` | Checks whether a column exists on the table | Use before dynamic field access |
| `getAttribute(fieldName)` | Returns dictionary attributes on a field | For example, `ref_auto_completer` or `encode_utf8` |
| `getED()` | Returns the element descriptor | Low-level metadata access |
| `getLabel()` | Returns the field's label | In a record context this is the display label of the current field |
| `getClassDisplayValue()` | Returns the table's label | Useful for generic UI messages |
| `getPlural()` | Returns the plural table label | For example, "Incidents" |
| `getRecordClassName()` | Returns the actual class/table of the current record | Important for inherited tables and task subtypes |
| `getTableName()` | Returns the table associated with the GlideRecord | The table used at construction time |
| `getUniqueValue()` | Returns the record's primary key (`sys_id`) | Use this instead of `gr.sys_id` when you need a string |
| `isNewRecord()` | Reports whether the record has been inserted | True before insert, false after |
| `isValid()` | Reports whether the table exists | Use for dynamic table names |
| `isValidRecord()` | Reports whether the current record is valid | Use before acting on a `get()` result |
| `instanceOf(className)` | Checks whether the record is an instance of a table/class | Respects table inheritance |
| `canCreate()` | Checks ACL permission to insert into the table | Evaluates the current user's rights |
| `canRead()` | Checks ACL permission to read the current record | Evaluates all applicable ACLs |
| `canWrite()` | Checks ACL permission to update records in the table | Combine with field-level checks where needed |
| `canDelete()` | Checks ACL permission to delete records in the table | Use before destructive actions |
| `hasAttachments()` | Reports whether the current record has attachments | Avoids a separate attachment query |

**Reading values safely**

```javascript
var gr = new GlideRecord('incident');
if (gr.get('number', 'INC0012345')) {
    var number = gr.getValue('number');                 // primitive string
    var state = gr.getValue('state');                   // choice value
    var stateLabel = gr.getDisplayValue('state');        // "In Progress"
    var callerId = gr.getValue('caller_id');             // sys_id
    var callerName = gr.getDisplayValue('caller_id');    // display name
    var table = gr.getRecordClassName();                 // actual table
}
```

**Dot-walking versus `addExtraField()`**

```javascript
// Dot-walking: readable, but can trigger a lookup per row.
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.setLimit(100);
gr.query();
while (gr.next()) {
    gs.info(gr.caller_id.email.toString());
}

// Better for bulk reads: ask the query to fetch the dot-walked field.
var bulk = new GlideRecord('incident');
bulk.addQuery('active', true);
bulk.addExtraField('caller_id.email');
bulk.setLimit(100);
bulk.query();
while (bulk.next()) {
    gs.info(bulk.getValue('caller_id.email'));
}
```

### 5. Navigation, Related Data, and Query Inspection

| Method | What it does | Practical notes |
|---|---|---|
| `getLink(noStack)` | Returns a URL to the current record | `noStack` suppresses the navigation stack |
| `getRelatedLists()` | Returns related list names and display values | For metadata and UI tooling |
| `getRelatedTables()` | Returns tables referenced by the current record | Useful for dependency inspection |
| `getEncodedQuery()` | Returns the current query as an encoded string | Great for logging and reproducing a query |

```javascript
// Log the exact query your job ran.
var gr = new GlideRecord('incident');
gr.addQuery('priority', 1);
gr.addActiveQuery();
gs.info('Query: ' + gr.getEncodedQuery());
```

### 6. Dynamic Attributes

Dynamic attributes let a record store structured name/value data without adding columns. These methods are less common on the CAD exam but are part of the complete GlideRecord surface.

| Method | What it does |
|---|---|
| `getDynamicAttribute(fullPath)` | Returns the dynamic attribute object at a path |
| `getDynamicAttribute(dynamicAttributeField, groupAttrPath)` | Returns the attribute object for a field and group path |
| `getDynamicAttributeValue(fullPath)` | Returns the value at a path |
| `getDynamicAttributeValue(dynamicAttributeField, groupAttrPath)` | Returns the value for a field and group path |
| `getDynamicAttributeDisplayValue(fullPath)` | Returns the display value at a path |
| `getDynamicAttributeDisplayValue(dynamicAttributeField, groupAttrPath)` | Returns the display value for a field and group path |
| `setDynamicAttributeValue(fullPath, value)` | Sets a value at a path |
| `setDynamicAttributeValue(dynamicAttributeField, groupAttrPath, value)` | Sets a value for a field and group path |
| `setDynamicAttributeDisplayValue(fullPath, value)` | Sets a display value at a path |
| `setDynamicAttributeDisplayValue(dynamicAttributeField, groupAttrPath, value)` | Sets a display value for a field and group path |
| `setDynamicAttributeValues(dynamicAttributeField, values)` | Applies a `GlideDynamicAttributeStore` of values |

```javascript
var gr = new GlideRecord('incident');
if (gr.get(sysId)) {
    var region = gr.getDynamicAttributeValue('u_location.region');
    gr.setDynamicAttributeValue('u_location.region', 'EMEA');
    gr.update();
}
```

---

## Production Patterns Worth Memorizing

### Pattern 1: Count without loading records

```javascript
var ga = new GlideAggregate('incident');
ga.addQuery('active', true);
ga.addAggregate('COUNT');
ga.query();
gs.info(ga.next() ? ga.getAggregate('COUNT') : 0);
```

Do not call `getRowCount()` on a large table just to display a number. It forces the platform to count and can be expensive.

### Pattern 2: Avoid N+1 queries

```javascript
// Collect keys first, then query the related table once.
var groupIds = [];
var inc = new GlideRecord('incident');
inc.addQuery('active', true);
inc.setLimit(200);
inc.query();
while (inc.next()) {
    groupIds.push(inc.getValue('assignment_group'));
}

var groups = new GlideRecord('sys_user_group');
groups.addQuery('sys_id', 'IN', groupIds.join(','));
groups.query();
```

### Pattern 3: Guard destructive operations

```javascript
var doomed = new GlideRecord('u_integration_log');
doomed.addQuery('sys_created_on', '<', gs.daysAgoStart(30));
doomed.addQuery('status', 'processed');
doomed.setLimit(500); // Never delete unbounded.

// Log the filter before deleting.
gs.info('Delete filter: ' + doomed.getEncodedQuery());
doomed.deleteMultiple();
```

### Pattern 4: Use `getValue()` in loops

```javascript
var rows = [];
var gr = new GlideRecord('task');
gr.addActiveQuery();
gr.setLimit(100);
gr.query();
while (gr.next()) {
    rows.push({
        id: gr.getUniqueValue(),
        number: gr.getValue('number')
    });
}
```

If you store `gr.number` in the array, every entry points at the same moving cursor and ends up showing the last row.

---

## Common Pitfalls and Fixes

| Symptom | Root cause | Fix |
|---|---|---|
| Every array entry has the last record's value | Stored a `GlideElement` reference instead of a primitive | Store `gr.getValue('field')` |
| Query returns nothing unexpectedly | ACLs, domain separation, or an encoded query syntax error | Log `getEncodedQuery()`, test as the same user, check domain |
| Script times out on a large table | Unbounded query or per-row dot-walking | Add filters, `setLimit()`, `setNoCount()`, and `addExtraField()` |
| `current.update()` in a Before Business Rule causes recursion | The update re-enters the same rule | Never call `update()` in Before; modify `current` and let the transaction save |
| `deleteMultiple()` removed too much | Filter was broader than intended | Test with `query()` and `getRowCount()` first; always bound and log |
| `setWorkflow(false)` hides side effects | Business rules/engines were intentionally skipped | Document why; re-enable for normal transactions |
| Reference field contains a display name | Used `setValue()` with a name | Pass the referenced `sys_id`, or use `setDisplayValue()` deliberately |
| `GlideRecord` exposes records the user should not see | Standard class does not enforce ACLs | Use `GlideRecordSecure` for user-context logic |

---

## CAD Exam Essentials

1. **Know the lifecycle:** construct → add filters → `query()` → `next()` → read or write. `get()` is a shortcut for a single-record lookup.
2. **Know the difference:** `getValue()` returns a primitive; dot-walking returns a `GlideElement`; `getDisplayValue()` returns the label.
3. **Know the bulk methods:** `updateMultiple()` and `deleteMultiple()` operate on the whole query. `update()` and `deleteRecord()` operate on the current row.
4. **Know the safety switches:** `setLimit()`, `setNoCount()`, `setWorkflow(false)`, `autoSysFields(false)`, `setUseEngines(false)`, and `setAbortAction(true)`.
5. **Know the security boundary:** `GlideRecord` is not ACL-aware in the way many candidates assume; `GlideRecordSecure` is the user-context option.
6. **Know why `getRowCount()` is expensive:** it runs a count query; `GlideAggregate` is the reporting tool.
7. **Know where GlideRecord cannot run:** client scripts. Use `GlideAjax`.

---

## Practice

1. Write a Background Script that finds active P1 incidents older than two days, logs their numbers, and does not modify them.
2. Write a Scheduled Job that closes resolved incidents after five days, limited to 100 records per run, with workflow engines disabled.
3. Write a query that returns incidents whose caller is in the `IT Operations` department using `addJoinQuery()`.
4. Explain why `gr.getValue('assignment_group')` and `gr.assignment_group.name` behave differently in a loop.
5. Rewrite an N+1 query that looks up each incident's assignment group into a single `IN` query.

---

## Recap

`GlideRecord` is a cursor over a server-side query. Use it to filter precisely, page carefully, read primitives, and write through the documented CRUD methods. The complete surface is large, but most production code uses a small disciplined subset: `addQuery`, `query`, `next`, `getValue`, `setValue`, `insert`, `update`, `deleteRecord`, and the bulk variants. The difference between a reliable script and a production incident is usually one of three things: an unbounded query, a stored `GlideElement` reference, or a missing ACL check.
