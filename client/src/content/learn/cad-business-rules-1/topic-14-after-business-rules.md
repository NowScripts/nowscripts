# After Business Rules

In the ServiceNow transactional pipeline, **After Business Rules** execute synchronously *after* the database has committed the primary insert, update, or delete operation. Because the target record has been committed to physical disk storage, it possesses an immutable database identity (`sys_id`) and finalized field values. This makes After Business Rules the standard mechanism for updating related records, synchronizing parent-child hierarchies, creating dependent tasks, and generating platform notification events.

---

## Primary Use Cases for After Business Rules

While `before` rules focus on the record itself, `after` rules typically focus on the blast radius surrounding the record:

1. **Child Task Orchestration**: Automatically creating or closing child tasks (e.g., `incident_task` or `change_task`) when a parent ticket transitions state.
2. **Parent Record Synchronization**: Aggregating values or rolling up completion metrics to a parent Problem, Project, or Request.
3. **Event Queue Triggering**: Registering events via `gs.eventQueue()` for email notifications or script actions. Triggering events in an After rule guarantees that phantom notifications are never sent if a transaction aborts.
4. **CMDB Relationship Maintenance**: Updating configuration item operational statuses when linked production tickets change.

```javascript
// Example: After Update rule cascading parent Incident resolution to active child Incident Tasks
(function executeRule(current, previous /*null when async*/) {

    var childTaskGr = new GlideRecord('incident_task');
    childTaskGr.addQuery('incident', current.getUniqueValue());
    childTaskGr.addQuery('active', true);
    childTaskGr.query();

    var taskCount = 0;
    while (childTaskGr.next()) {
        childTaskGr.setValue('state', 3); // Closed Complete
        childTaskGr.setValue('close_notes', 'Auto-completed upon resolution of Parent Incident: ' + current.getValue('number'));
        
        // Suppress recursive business rules on child tasks if further cascading is unnecessary
        childTaskGr.setWorkflow(false);
        childTaskGr.update();
        taskCount++;
    }

    if (taskCount > 0) {
        gs.info('[Cascade Sync] Resolved ' + taskCount + ' child tasks for Incident ' + current.getValue('number'));
    }

})(current, previous);
```

---

## The Critical Anti-Pattern: Calling `current.update()`

The single most critical concept tested on the CAD exam regarding After Business Rules is: **Never call `current.update()` within an After Business Rule.**

- **Why it Fails**: The database write for `current` has already finished. Calling `current.update()` executes a brand-new update transaction on the same record.
- **The Infinite Loop**: The new update transaction runs all update Business Rules again, which re-executes the After Business Rule, triggering another `current.update()`. This recursion continues until the transaction reaches the platform maximum stack depth (typically 1,000 iterations) or crashes the worker node.
- **The Golden Rule**: If you need to modify an attribute on `current`, you must do so in a **Before** Business Rule, where changes save without invoking `.update()`.

---

## Best Practices & CAD Exam Essentials

- **Keep After Rules Lean**: After rules run synchronously in the user's thread. If updating related records involves dozens of queries or third-party web services, use an **Async Business Rule** instead to avoid freezing the client browser.
- **Fire Events from After Rules**: Always fire notification events via `gs.eventQueue()` in After rules. In Before rules, an error or abort could roll back the database write, but the queued event might still trigger an incorrect notification.
- **Use `current.getUniqueValue()`**: When querying related records by foreign key, use `current.getUniqueValue()` or `current.getValue('sys_id')` to retrieve the reliable primitive string.
- **Check Condition Flags**: Ensure the Business Rule only executes when relevant fields change using condition builder operators (e.g., `[State] [changes to] [Resolved]`).
