---
title: "Creating, Updating, and Deleting Records"
description: "Use GlideRecord to insert, update, and delete records safely, including dot-walking, empty references, and ACL-aware operations."
difficulty: "Intermediate"
order: 2
tags: ["ServiceNow", "JavaScript", "GlideRecord", "CRUD", "GlideRecordSecure"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Creating, Updating, and Deleting Records

Reading data is only half of the job. Server scripts also create records, update fields, and remove data. The mechanics are simple, but the side effects are not: an insert can trigger Business Rules, notifications, workflows, and audit records; an update can recurse; a delete can remove more than you intended.

This lesson covers the CRUD methods and the habits that keep them predictable.

## Inserting a record

To create a record, initialize a `GlideRecord`, set values, and call `insert()`.

```javascript
var gr = new GlideRecord('incident');

gr.initialize();
gr.setValue('short_description', 'VPN connection drops every 10 minutes');
gr.setValue('caller_id', 'sys_id_of_caller');
gr.setValue('priority', 3);
gr.setValue('category', 'network');

var sysId = gr.insert();

if (sysId) {
    gs.info('Created incident ' + gr.getValue('number') + ' with sys_id ' + sysId);
} else {
    gs.logError('Incident insert failed');
}
```

`initialize()` creates an empty record suitable for population. It does not set field defaults the way a form does. If a field must have a default value, set it explicitly or use the platform's `newRecord()` behavior where appropriate.

`insert()` returns the new record's sys_id, or `null` if the insert failed. Always check the result when the next step depends on the record existing.

Use `setValue()` instead of direct assignment when the field name is dynamic or when you want consistent behavior:

```javascript
var fieldName = 'short_description';
gr.setValue(fieldName, 'Printer offline');
```

The documentation notes that `setValue()` cannot be used on journal fields; use `GlideElement.setJournalEntry()` for those. It also notes that a `null` value does not update the record and does not throw an error.

## Updating a record

There are two common update patterns.

**Query and update each row:**

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.addQuery('assignment_group', 'sys_id_of_group');
gr.query();

while (gr.next()) {
    gr.setValue('priority', 2);
    gr.update();
}
```

**Get one record and update it:**

```javascript
var gr = new GlideRecord('incident');

if (gr.get('number', 'INC0010001')) {
    gr.setValue('state', 2);
    gr.update();
}
```

`update()` returns the sys_id of the updated record, or `null` if the update failed. If the record does not exist, `update()` inserts it. That behavior is convenient, but it can hide a logic error: if your query returned no rows and you call `update()` on an uninitialized object, you may create a record you did not intend to create.

For bulk changes, `updateMultiple()` updates each record in the current query with the same set of changes. The documentation warns not to combine it with `chooseWindow()` or `setLimit()` on large tables, and notes that it sets new values without clearing existing ones. To clear a field, set it to `'NULL'`.

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('category', 'software');
gr.setValue('priority', 3);
gr.updateMultiple();
```

Test bulk updates on a small, controlled query first. A missing filter can update every record in the table.

## Deleting records

`deleteRecord()` deletes the current record.

```javascript
var gr = new GlideRecord('incident');

if (gr.get('number', 'INC0010001')) {
    gr.deleteRecord();
}
```

`deleteMultiple()` deletes every record that satisfies the query. It is much more dangerous. The documentation warns that:

- It does not delete attachments.
- Dot-walking is not supported.
- It should not be used on tables with currency fields.
- `setLimit()` does not limit the number of records deleted by `deleteMultiple()`; all records returned by the query are deleted.
- Cascading deletes and `setWorkflow()` have special behavior.

For those reasons, prefer deleting records individually in a loop when you need a limit, a condition per record, or a clear audit trail. If you use `deleteMultiple()`, test the query on a sub-production instance and confirm the exact row count first.

## Dot-walking: read carefully

Dot-walking follows a reference field to a field on the referenced record.

```javascript
var gr = new GlideRecord('incident');

if (gr.get('number', 'INC0010001')) {
    gs.info(gr.caller_id.name.toString());
    gs.info(gr.caller_id.department.name.toString());
}
```

This works, but the platform documentation recommends against using dot-walking to retrieve values in most cases. Dot-walking retrieves the entire referenced object instead of a single field value, which uses more memory and can produce unexpected results in arrays or on Service Portal.

Prefer `getValue()` and `getDisplayValue()`:

```javascript
var callerId = gr.getValue('caller_id');       // sys_id
var callerName = gr.getDisplayValue('caller_id'); // display value
```

If you need a value from the referenced record that is not the display value, query the referenced table explicitly:

```javascript
var callerId = gr.getValue('caller_id');

if (callerId) {
    var user = new GlideRecord('sys_user');

    if (user.get(callerId)) {
        gs.info(user.getValue('department'));
    }
}
```

That is one extra query, but it is explicit, bounded, and easy to secure. It also avoids holding a large object graph in memory.

If you must dot-walk through a `GlideElement`, call `toString()` to get the string value. Do not pass the element itself into a query, a JSON payload, or a comparison that expects a primitive.

## Empty references and null safety

An empty reference field is the most common dot-walking failure. Check the stored value before following the reference:

```javascript
if (gr.getValue('caller_id')) {
    gs.info(gr.getDisplayValue('caller_id'));
} else {
    gs.info(gr.getValue('number') + ' has no caller');
}
```

Do not assume that a reference field always resolves. The referenced record may have been deleted, may be in a different domain, or may be unreadable because of ACLs. `getDisplayValue()` is usually safer than dot-walking because it returns the label the platform can resolve for the current user.

## Business Rules and side effects

`insert()`, `update()`, and `deleteRecord()` run through the platform's record engine. That means Business Rules, workflows, notifications, and audit records can run as a result.

`setWorkflow(false)` disables Business Rules that would normally be triggered by subsequent actions:

```javascript
var gr = new GlideRecord('incident');
gr.initialize();
gr.setValue('short_description', 'Imported record');
gr.setWorkflow(false);
gr.insert();
```

The documentation warns that disabling Business Rules can have a significant impact on the instance. Use it only when you have a specific reason, such as a controlled data migration, and document the decision.

`autoSysFields(false)` prevents updates to system fields such as `sys_updated_by`, `sys_updated_on`, and `sys_mod_count`. It is useful when you are restoring historical data and do not want the restore to look like a user edit. It is not a general-purpose performance switch.

## Recursion in Business Rules

A Business Rule that updates its own record can call itself again. The platform detects recursive Business Rules and stops them, but the documentation is direct: **avoid `current.update()` in a Business Rule script.** Changes made in a before Business Rule are saved automatically when all before rules complete, and after rules are best used for updating related records, not the current one.

```javascript
// Avoid in a Business Rule
current.setValue('priority', 1);
current.update();
```

If you need to change the current record in a before rule, set the value and let the platform save it. If you need to change a related record, do it in an after rule and guard against repeated execution.

## ACL-aware operations with GlideRecordSecure

`GlideRecord` does not automatically enforce record ACLs. `GlideRecordSecure` is a class inherited from `GlideRecord` that performs the same functions while enforcing ACLs.

```javascript
var gr = new GlideRecordSecure('incident');

if (gr.get('number', 'INC0010001')) {
    gs.info(gr.getValue('short_description'));
}
```

Two details matter:

- `GlideRecordSecure` enforces standard read/write ACLs automatically.
- It does **not** enforce query ACLs by default. Query ACLs require explicit opt-in. If a query must honor the user's query access, use the documented query-access methods in addition to the secure class.

When writing through `GlideRecordSecure`, non-writable fields are set to `NULL` if the user cannot write them. That is safer than silently writing the value, but it can also produce a record that is missing data. Check the result and log a useful message when a required field was rejected.

## A safe upsert pattern

The following pattern updates an existing record or inserts a new one, while keeping the query and the write explicit:

```javascript
(function upsertIncident(number, shortDescription) {
    var gr = new GlideRecord('incident');
    var found = gr.get('number', number);

    if (!found) {
        gr.initialize();
        gr.setValue('number', number);
    }

    gr.setValue('short_description', shortDescription);

    var result = found ? gr.update() : gr.insert();

    if (!result) {
        gs.logError('Unable to save incident ' + number);
    }
})('INC0099999', 'Created by an integration test');
```

This is still a simplified example. In production, you would also validate the number, check for duplicate records, and decide whether the caller is allowed to create or update the record.

## Key takeaways

- Use `initialize()`, `setValue()`, and `insert()` to create records; check the returned sys_id.
- Use `update()` for existing records; remember that it inserts if the record does not exist.
- Use `deleteRecord()` for one record and be very careful with `deleteMultiple()`.
- Prefer `getValue()` and `getDisplayValue()` over dot-walking for retrieval.
- Guard empty reference fields before following them.
- `setWorkflow(false)` and `autoSysFields(false)` have real side effects; use them deliberately.
- Avoid `current.update()` in Business Rules.
- `GlideRecordSecure` enforces read/write ACLs but not query ACLs by default.

## Check your understanding

1. What does `update()` do if the record does not exist?
2. Why is `deleteMultiple()` more dangerous than a loop that calls `deleteRecord()`?
3. Why does the documentation recommend `getValue()` over dot-walking?
4. What is the difference between the ACL behavior of `GlideRecord` and `GlideRecordSecure`?
5. Why is `current.update()` a bad idea in a Business Rule?

## Official documentation

- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Querying tables in script](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_UsingGlideRecordToQueryTables.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
- [Classic Business rules](https://www.servicenow.com/docs/r/australia/api-reference/business-rules-classic/c_BusinessRules.html)
- [GlideElement API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideElementAPI.html)
