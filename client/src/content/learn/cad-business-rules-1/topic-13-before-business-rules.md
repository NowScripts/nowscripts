# Before Business Rules

In ServiceNow development, **Before Business Rules** execute synchronously on the application server *before* a record is committed to the database. When an end user or integration triggers an `insert`, `update`, or `delete` operation, the ServiceNow database transaction engine intercepts the payload, evaluates the rule's conditions, and runs the script before writing any bytes to the relational table. This makes Before Business Rules the platform's primary line of defense for enforcing backend data validation, calculating field values, and preserving transactional integrity.

---

## The Power of In-Flight Modification

The defining architectural characteristic of a Before Business Rule is that modifications made to the `current` object are applied directly to the in-flight database record:

- **Automatic Persistence**: Any value assigned to `current` (e.g., `current.setValue('urgency', '1')`) is written to the database automatically when the transaction completes.
- **Never Call `current.update()`**: Calling `current.update()` inside a Before Business Rule is one of the most severe anti-patterns on the CAD exam. It forces an immediate secondary database update while the initial transaction is still pending, causing recursive execution loops, deadlocks, and system performance degradation.

```javascript
// Example: Before Update rule enforcing resolution criteria and calculating outage duration
(function executeRule(current, previous /*null when async*/) {

    // Validate that resolution notes meet minimum quality threshold
    var closeNotes = current.getValue('close_notes') || '';
    if (closeNotes.trim().length < 20) {
        gs.addErrorMessage('Resolution Notes must contain at least 20 characters explaining the root fix.');
        current.setAbortAction(true); // Abort transaction before database write
        return;
    }

    // Auto-calculate resolved timestamp and total duration
    if (current.calendar_stc.nil() && !current.opened_at.nil()) {
        var openedMs = new GlideDateTime(current.getValue('opened_at')).getNumericValue();
        var currentMs = new GlideDateTime().getNumericValue();
        var durationSec = Math.round((currentMs - openedMs) / 1000);

        // Directly set calculated attribute on current without calling update()
        current.setValue('calendar_stc', durationSec);
    }

})(current, previous);
```

---

## Aborting Transactions with `current.setAbortAction(true)`

When a business validation fails, you must prevent the invalid record state from persisting. Calling `current.setAbortAction(true)` signals the transaction manager to:
1. Roll back the pending insert, update, or delete operation.
2. Maintain the user's unsaved form data in the browser so work is not lost.
3. Suppress all downstream `after` and `async` business rules from firing.

Always pair `setAbortAction(true)` with `gs.addErrorMessage()` so fulfillers receive immediate, actionable feedback in their browser header.

---

## Comparing State with `previous`

During update operations, the `previous` object provides read-only access to values before the current transaction. This enables state transition checks:

```javascript
// Check if assignment group changed and record previous group in audit log
if (current.assignment_group != previous.assignment_group) {
    var oldGroup = previous.getDisplayValue('assignment_group') || 'Unassigned';
    var newGroup = current.getDisplayValue('assignment_group') || 'Unassigned';
    gs.info('Assignment reassigned from ' + oldGroup + ' to ' + newGroup);
}
```

---

## Best Practices & CAD Exam Essentials

- **Synchronous Performance Impact**: Before rules block the user's browser until script completion. Keep logic lightweight; never make synchronous external HTTP calls or execute slow queries in Before rules.
- **Order Execution Priority**: Assign low order numbers (Order 50–100) to validation rules that may abort, ensuring they fail early before heavier calculation rules (Order 200–300) consume CPU time.
- **Before Delete Protection**: Use Before Delete rules to inspect foreign key dependencies (e.g., verifying no active child tasks exist) before allowing record deletion.
- **Condition Builder First**: Always filter state transitions in the UI Condition Builder (e.g., `[State] [changes to] [Resolved]`) to eliminate unnecessary script parsing.
