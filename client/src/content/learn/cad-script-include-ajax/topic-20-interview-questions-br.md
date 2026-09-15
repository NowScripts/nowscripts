# Business Rules: Interview Questions & Answers

Business Rules are server-side scripts that run when records are displayed, inserted, updated, or deleted. Mastering their execution order, lifecycle, and object models is vital for passing the Certified Application Developer (CAD) exam and technical interviews.

---

## Top CAD Interview Questions

### Q1: What is the difference between Before and After Business Rules, and why must you never call `current.update()` in a Before rule?
**Answer:**
- **Before Business Rules** execute *prior* to saving the record into the database. They are used to validate data, calculate field values, or cancel transactions using `current.setAbortAction(true)`. Changes made to fields on the `current` object are saved automatically without requiring an explicit database call.
- Calling `current.update()` in a Before rule forces an extra database write cycle, causing a recursive execution loop that can crash worker threads or exhaust transaction memory limits.
- **After Business Rules** execute *after* the record has been committed to the database. They are typically used to update related records or trigger external integrations.

---

### Q2: How do Async Business Rules differ from After Business Rules?
**Answer:**
- **After rules** run synchronously within the user's HTTP transaction thread. The user's browser waits until the script finishes executing.
- **Async rules** run asynchronously in the background. When an update occurs, ServiceNow creates a scheduled job entry in the `sys_trigger` table. Control returns to the end-user immediately, and a background worker executes the script.
- *When to choose Async:* Use Async for heavy calculations, REST/SOAP integrations, and non-blocking audits to keep the user interface responsive.

---

### Q3: What is a Display Business Rule, and what is `g_scratchpad`?
**Answer:**
A **Display Business Rule** executes on the server when a record is loaded from the database, right before the form is sent to the client browser. It cannot modify database fields. Instead, it populates the `g_scratchpad` global object with server-side properties (e.g., system properties, user permissions, or aggregate data). Client Scripts can read `g_scratchpad` immediately without making slow `GlideAjax` server round trips.

---

### Q4: How do you prevent infinite recursion in Business Rules?
**Answer:**
1. Avoid invoking `current.update()` in any Business Rule on the same table whenever possible.
2. If an After Business Rule must update related records on the same table, use `gr.setWorkflow(false)` before `gr.update()` to prevent business logic from triggering iteratively.
3. Configure robust **Filter Conditions** on the Business Rule form so it executes only when targeted fields change.

---

## Code Example: Safe Related Record Update in an After Business Rule

This After Update Business Rule synchronizes Incident resolution comments to child Problem tasks using `GlideRecord`:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Only execute if child problem tasks exist
    var ptGr = new GlideRecord('problem_task');
    ptGr.addQuery('problem', current.getValue('problem_id'));
    ptGr.addActiveQuery();
    ptGr.query();

    while (ptGr.next()) {
        ptGr.work_notes = 'Parent Incident ' + current.getValue('number') + ' was resolved: ' + current.close_notes;
        // Suppress triggering cascading business rules on problem_task
        ptGr.setWorkflow(false);
        ptGr.update();
    }
})(current, previous);
```

---

## Summary of Best Practices

- Always specify exact **When to run** conditions rather than checking conditions inside script bodies.
- Use `current.setAbortAction(true)` in Before rules to reject invalid operations gracefully.
- Move complex reusable server logic into **Script Includes** and invoke them cleanly from Business Rules.
