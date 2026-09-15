# Display Business Rules

A **Display Business Rule** is a specialized server-side script that executes when a user requests a record form, immediately before the platform serializes the form's HTML, XML, and client state to the browser. While most business rules trigger in response to database modifications (Insert, Update, Delete), Display rules trigger on database **read** operations during form loading.

---

## Purpose and Lifecycle Timing

The primary objective of a Display Business Rule is to fetch server-side information and transfer it to the client environment without incurring the latency penalty of client-initiated network round-trips (such as `GlideAjax` or REST calls).

1. **User Navigation**: The client browser requests an existing record or a new form template.
2. **Server Execution**: ServiceNow runs Display Business Rules on the target table.
3. **Data Stash**: The script populates server-calculated properties into the **`g_scratchpad`** dictionary.
4. **Serialization**: The platform injects `g_scratchpad` into the form payload delivered to the browser.
5. **Client Access**: Client Scripts (`onLoad`, `onChange`) access `g_scratchpad.<property>` instantly with zero network delay.

---

## The `g_scratchpad` Mechanism

The `g_scratchpad` object acts as a global JSON data ferry from the server to the client. It is initialized as an empty JavaScript object for every form presentation.

```javascript
// Display Business Rule: "Pass Caller Profile to Form"
// Table: Incident [incident] | When: display
(function executeRule(current, previous /*null when display*/) {

    // Initialize scratchpad properties
    g_scratchpad.callerIsVIP = false;
    g_scratchpad.activeIncidentCount = 0;
    g_scratchpad.escalationContact = '';

    if (!current.caller_id.nil()) {
        var userGr = new GlideRecord('sys_user');
        if (userGr.get(current.getValue('caller_id'))) {
            g_scratchpad.callerIsVIP = userGr.getValue('vip') == '1';
            g_scratchpad.escalationContact = userGr.getDisplayValue('manager');
        }

        // Count existing open incidents for this caller
        var incAgg = new GlideAggregate('incident');
        incAgg.addQuery('caller_id', current.getValue('caller_id'));
        incAgg.addQuery('active', true);
        incAgg.addAggregate('COUNT');
        incAgg.query();
        if (incAgg.next()) {
            g_scratchpad.activeIncidentCount = parseInt(incAgg.getAggregate('COUNT'), 10);
        }
    }

})(current, previous);
```

On the client side, an `onLoad` Client Script reads these preloaded properties immediately:

```javascript
// Client Script: (onLoad on Incident)
function onLoad() {
    if (g_scratchpad.callerIsVIP) {
        g_form.showFieldMsg('caller_id', 'VIP Caller: Route to Tier 2 immediately.', 'error');
    }
    
    if (g_scratchpad.activeIncidentCount > 3) {
        g_form.addWarningMessage('Notice: This caller has ' + g_scratchpad.activeIncidentCount + ' open incidents.');
    }
}
```

---

## Best Practices & CAD Exam Essentials

- **Never Update Records**: A Display Business Rule must **never call `current.update()`**. Attempting to write back to the database during a form load triggers unintended transactions and performance degradations.
- **The `previous` Object is Null**: Because Display rules execute during read events rather than write updates, the `previous` object is undefined/null.
- **Form Only, Not Lists**: Display Business Rules run **only** when loading form views. They do not execute when rendering list views, record pickers, or REST API calls.
- **Keep Payloads Lightweight**: Do not assign full `GlideRecord` objects or deeply nested structures to `g_scratchpad`. Serialize only primitive strings, numbers, booleans, or lightweight arrays/JSON objects to avoid bloating DOM size.
- **Display Rules vs. GlideAjax**: Use Display rules + `g_scratchpad` when data is required at initial form load. Use `GlideAjax` when data must be fetched dynamically in response to user input changes after the form has already loaded.
