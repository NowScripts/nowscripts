---
title: "ServiceNow GlideRecord & Server-Side Glide API"
description: "Master ServiceNow server-side GlideRecord queries, CRUD operations, performance best practices, and CAD exam essentials on Washington DC and Xanadu."
difficulty: "Intermediate"
order: 1
tags: ["ServiceNow Development", "GlideRecord", "Glide API", "CAD Exam", "Server-Side"]
author: "NowScripts Technical Team"
lastUpdated: "2026-11-20"
verifiedRelease: "Washington DC / Xanadu"
---

# Glide API and GlideRecord in ServiceNow

The **Glide API** represents the core JavaScript abstraction layer in ServiceNow, providing programmatic access to the database, platform runtime, and server-side execution engine. For a Certified Application Developer (CAD) or System Administrator, mastering server-side APIs is essential. The cornerstone of server-side data manipulation is **`GlideRecord`** (and its scoped sibling `GlideRecordSecure`), an Object-Relational Mapping (ORM) class used to execute database queries and perform CRUD (Create, Read, Update, Delete) operations on ServiceNow tables.

---

## 1. Prerequisites & Execution Context
Before working with `GlideRecord`, ensure you understand the execution boundaries:
- **Execution Scope:** Server-side only (Business Rules, Script Includes, Scheduled Jobs, Script Actions, and Background Scripts).
- **Roles Required:** `admin` (to run Background Scripts or create Script Includes) or delegated application developer roles.
- **Client-Side Prohibition:** Never instantiate `new GlideRecord()` directly in Client Scripts. For client-server communication, always use **`GlideAjax`** or modern **REST APIs** to prevent browser thread locking.

---

## 2. The Four-Stage Query Lifecycle

A standard `GlideRecord` database query follows a predictable four-stage lifecycle:
1. **Instantiation**: Allocate a record buffer targeting a table: `var gr = new GlideRecord('incident');`
2. **Filter Construction**: Define query conditions using `addQuery()`, `addNullQuery()`, or `addEncodedQuery()`.
3. **Execution**: Commit the query to the relational database: `gr.query()`.
4. **Iteration**: Advance the database pointer using `while (gr.next())` for multiple rows, or `if (gr.next())` for a single row.

```javascript
// Example: Querying Active High-Priority Incidents with Limit Protection
var incGr = new GlideRecord('incident');
incGr.addActiveQuery(); // Equivalent to addQuery('active', true)
incGr.addQuery('priority', 1);
incGr.orderByDesc('sys_created_on');
incGr.setLimit(25); // Essential safeguard against unbounded result sets
incGr.query();

while (incGr.next()) {
    gs.info('P1 Incident: {0} - {1}', incGr.getValue('number'), incGr.getValue('short_description'));
}
```

### Key API Breakdown:
- `incGr.addActiveQuery()`: Uses the platform index on `active` to filter out archived or closed records early in the database execution plan.
- `incGr.setLimit(25)`: Restricts memory allocation in the ServiceNow JVM heap, preventing out-of-memory errors on massive enterprise tables (`incident`, `sys_audit`, `syslog`).
- `incGr.getValue('number')`: Fetches primitive string data directly from the record buffer rather than returning an object reference.

---

## 3. CRUD Operations

### 3.1 Creating Records (`insert`)
Use `initialize()` to reset the record buffer, populate fields using `setValue()`, and commit the record with `insert()`.

```javascript
var newChange = new GlideRecord('change_request');
newChange.initialize();
newChange.setValue('short_description', 'Firewall Rule Modernization - CAD Lab');
newChange.setValue('type', 'normal');
newChange.setValue('risk', 3);
var changeSysId = newChange.insert(); // Returns the 32-character sys_id of the created record

gs.info('Created Change Request sys_id: ' + changeSysId);
```

### 3.2 Updating Records (`update`)
Retrieve the record using `get()` or standard queries, apply field changes, and commit with `update()`.

```javascript
var probGr = new GlideRecord('problem');
if (probGr.get('number', 'PRB0040001')) { // Direct lookup by unique field
    probGr.setValue('work_notes', 'Automated root-cause analysis completed via background job.');
    probGr.setValue('problem_state', 2); // 2 = Work in Progress
    probGr.update();
}
```

### 3.3 Deleting Records (`deleteRecord` & `deleteMultiple`)
Single records are removed using `gr.deleteRecord()`. For bulk administrative cleanups, `deleteMultiple()` bypasses row-by-row iteration for significant database throughput gains.

```javascript
// Bulk cleanup: Delete custom debug logs older than 30 days
var logGr = new GlideRecord('u_custom_integration_log');
logGr.addQuery('sys_created_on', '<', gs.daysAgo(30));
logGr.deleteMultiple(); // Executes a single SQL DELETE statement
```

---

## 4. Common Developer Errors & Troubleshooting

| Anti-Pattern / Error | Root Cause | Production Remediation |
| :--- | :--- | :--- |
| **Variable Reference Bleed** in loops | Direct property access (`var num = gr.number;`) copies an object reference to the cursor, not the value. | Always use `gr.getValue('column_name')` to extract a primitive JavaScript string. |
| **N+1 Query Explosion** | Instantiating a new `GlideRecord` inside another `while (gr.next())` loop creates hundreds of round-trip database queries. | Collect related `sys_id` values into an array, then query the related table once using `addQuery('sys_id', 'IN', array)`. |
| **Row Count Heap Exhaustion** | Calling `gr.getRowCount()` runs a full table query and instantiates records in memory just to count rows. | Use `GlideAggregate` with `addAggregate('COUNT')` to let the database engine calculate counts efficiently. |
| **Client Thread Locking** | Using `new GlideRecord()` in an `onChange` or `onLoad` Client Script. | Replace with `GlideAjax` asynchronously calling a client-callable Script Include via `getXMLAnswer()`. |
| **Bypassing Scoped ACLs** | Standard `GlideRecord` ignores table-level Access Control Lists (ACLs) in scoped applications. | Use `GlideRecordSecure` in scoped applications when user-context permission enforcement is required. |

---

## 5. Official References & Documentation
- [ServiceNow Developer Portal: GlideRecord Server API](https://developer.servicenow.com)
- [ServiceNow Product Documentation: Server-Side Scripting](https://docs.servicenow.com)
- [ServiceNow Knowledge Base: GlideRecord Best Practices](https://support.servicenow.com)
