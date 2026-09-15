# Business Rules in ServiceNow

A **Business Rule** is a server-side JavaScript logic engine that runs automatically when records are displayed, queried, inserted, updated, or deleted. In the ServiceNow platform architecture, Business Rules enforce critical database constraints, orchestrate automated workflows, maintain data integrity, and manage data interchange across related tables. Unlike client scripts, which execute in the user's browser, Business Rules execute entirely on the ServiceNow application tier, ensuring that business logic is enforced regardless of whether a record is modified through the web interface, a mobile app, an Import Set, or an incoming REST API.

---

## The Business Rule Lifecycle and Timing

Every Business Rule is configured with a specific execution timing (**When to run**) relative to the underlying database transaction:

1. **Before**: Executes synchronously *before* the database operation is committed. Ideal for data validation, field calculations, and transaction cancellation.
2. **After**: Executes synchronously *after* the database commit. Ideal for cascading updates to related records, auditing, and generating events.
3. **Async**: Executes asynchronously in a background scheduler queue (`sys_trigger`) after the transaction completes. Used for heavy processing, external integrations, and decoupled rollups.
4. **Display**: Executes on the server *before* a form is rendered to the client. Used primarily to seed `g_scratchpad` with server data for client-side consumption.

In addition to timing, Business Rules specify the trigger database operations: **Insert**, **Update**, **Delete**, or **Query**.

```javascript
// Production-grade Business Rule template for data validation
(function executeRule(current, previous /*null when async*/) {

    // Validate that critical incidents have an assigned group
    if (current.getValue('priority') == '1' && current.assignment_group.nil()) {
        gs.addErrorMessage('Critical (P1) incidents must be assigned to an Assignment Group before saving.');
        
        // Halt database commit and retain form state
        current.setAbortAction(true);
        return;
    }

    // Server-side audit note logging
    gs.info('Business Rule validated record: ' + current.getValue('number'));

})(current, previous);
```

---

## Platform Scope and Core Context Objects

When a Business Rule executes, ServiceNow automatically injects several global context objects into the runtime scope:

- **`current`**: A `GlideRecord` representing the record undergoing the database operation.
- **`previous`**: A read-only `GlideRecord` representing the record's values *before* the current transaction. Note: `previous` is `null` for `async` Business Rules and during `insert` operations.
- **`gs`**: The `GlideSystem` API providing user session details, logging functions, date calculations, and system properties.
- **`g_scratchpad`**: A JavaScript object available exclusively during `display` rules to ferry server data directly to client scripts without additional network overhead.

---

## Best Practices & CAD Exam Essentials

- **Leverage the Condition Builder**: Always define execution criteria in the UI **Filter Conditions** rather than checking `if` statements inside the script body. The platform evaluates condition builder clauses in C++ before spinning up the JavaScript engine, saving significant CPU cycles.
- **Understand Order of Execution**: Business Rules run in ascending order of their **Order** field (e.g., 100 runs before 200). Validation rules should run early (Order 50–100), while cascading updates run later (Order 200–500).
- **Aborting Transactions**: Use `current.setAbortAction(true)` to halt database writes safely. Always pair this with `gs.addErrorMessage()` to notify fulfillers why the action was rejected.
- **The Infinite Loop Anti-Pattern**: Never call `current.update()` within a `before` or `after` Business Rule. In `before` rules, values save automatically; in `after` rules, `current.update()` triggers the rule recursively, risking stack overflow and instance instability.
