---
title: "Display Business Rules: Server Data for Form Load"
description: "Use Display Business Rules and g_scratchpad to prepare data before a form renders. Covers what to precompute, performance limits, and why display rules must never write."
difficulty: "Intermediate"
order: 16
tags: ["ServiceNow Development", "Business Rules", "Display", "g_scratchpad", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Display Business Rules: Server Data for Form Load

A **Display Business Rule** runs on the server when a form is loaded, before the form reaches the browser. Its purpose is narrow but important: prepare server-side data for the client, primarily by filling **`g_scratchpad`**.

Display rules are how you give an `onLoad` Client Script information it could not otherwise get without a `GlideAjax` round trip: the caller's VIP status, the number of open problems, a calculated label, or a permission flag.

---

## When a Display Rule Runs

| Context | Display rule runs? |
|---|---|
| Form load in the classic UI or Agent Workspace | Yes |
| Service Portal form widget | Not reliably; use a widget server script or `GlideAjax` |
| List view | No |
| REST API read | No |
| Import set | No |
| Scheduled job | No |
| Background script | No |

A Display rule is a **form-rendering hook**, not a general read hook. If the same data is needed in a list, a REST response, a portal widget, or a Flow, compute it in the appropriate server layer instead.

---

## The Display Rule Lifecycle

```text
User opens a form
        ↓
Server loads the record
        ↓
Display Business Rules run (ascending Order)
  - read current values
  - query related data if needed
  - write values into g_scratchpad
        ↓
Form HTML + g_scratchpad are sent to the browser
        ↓
onLoad Client Scripts read g_scratchpad
        ↓
UI Policies apply
```

`g_scratchpad` is built fresh for each form load. It is not a cache across users, records, or sessions.

---

## `g_scratchpad`: The Server-to-Client Envelope

`g_scratchpad` is a server-side object whose properties are serialized into the form response and made available to Client Scripts as `g_scratchpad`.

```javascript
// Server: Display Business Rule
(function executeRule(current, previous /* null when async */) {
    g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
    g_scratchpad.caller_tier = current.caller_id.u_support_tier.toString();
    g_scratchpad.open_problem_count = countOpenProblems(current.getValue('caller_id'));
})(current, previous);
```

```javascript
// Client: onLoad Client Script
function onLoad() {
    if (g_scratchpad.caller_is_vip === 'true') {
        g_form.addInfoMessage('VIP caller: follow the executive support procedure.');
    }

    var tier = g_scratchpad.caller_tier;
    if (tier === 'platinum') {
        g_form.setValue('priority', '2');
    }

    if (parseInt(g_scratchpad.open_problem_count, 10) > 0) {
        g_form.showFieldMsg(
            'caller_id',
            g_scratchpad.open_problem_count + ' open problem(s) for this caller.',
            'warning'
        );
    }
}
```

### Supported values

Keep `g_scratchpad` values **small and simple**:

| Type | Safe? | Guidance |
|---|---|---|
| String | Yes | The most reliable choice |
| Number | Yes | Convert explicitly on the client if needed |
| Boolean | Yes | Compare carefully; values may arrive as strings |
| Array of primitives | Usually | Test serialization in your release |
| Nested object | Usually | Prefer JSON strings for complex structures |
| `GlideRecord` | No | Serialize only the values you need |

```javascript
// Complex data: serialize deliberately.
g_scratchpad.caller_context = JSON.stringify({
    vip: current.caller_id.vip.toString(),
    department: current.caller_id.department.getDisplayValue(),
    openProblems: countOpenProblems(current.getValue('caller_id'))
});
```

```javascript
// Client: parse the JSON string.
function onLoad() {
    var context = {};
    try {
        context = JSON.parse(g_scratchpad.caller_context || '{}');
    } catch (e) {
        console.error('Invalid caller context');
    }
}
```

---

## What to Precompute

### 1. Permission hints

```javascript
(function executeRule(current, previous /* null when async */) {
    g_scratchpad.can_approve = gs.hasRole('approver_user') ? 'true' : 'false';
})(current, previous);
```

Use the hint to shape the UI. Repeat the authorization check on the server before performing the action.

### 2. Related record counts

```javascript
(function executeRule(current, previous /* null when async */) {
    var ga = new GlideAggregate('problem');
    ga.addQuery('caller_id', current.getValue('caller_id'));
    ga.addQuery('active', true);
    ga.addAggregate('COUNT');
    ga.query();
    g_scratchpad.open_problem_count = ga.next() ? ga.getAggregate('COUNT') : '0';
})(current, previous);
```

One aggregate query per form load is usually acceptable. A loop of queries is not.

### 3. Display labels and computed text

```javascript
(function executeRule(current, previous /* null when async */) {
    var ageDays = 0;
    if (current.getValue('opened_at')) {
        var opened = new GlideDateTime(current.getValue('opened_at'));
        ageDays = GlideDateTime.subtract(opened, new GlideDateTime()).getDayPart();
    }
    g_scratchpad.incident_age_label = ageDays + ' day(s) open';
})(current, previous);
```

### 4. Server-side flags for client behavior

```javascript
(function executeRule(current, previous /* null when async */) {
    g_scratchpad.is_escalated = current.getValue('u_escalated') === 'true' ? 'true' : 'false';
})(current, previous);
```

---

## Display Rule vs. `onLoad` Client Script

| Need | Display Rule | `onLoad` Client Script |
|---|---|---|
| Query the database | Yes | No (needs GlideAjax) |
| Set a field before render | No (use a Before rule) | Yes |
| Show a message based on server data | Via `g_scratchpad` | Yes, reading the scratchpad |
| React to the current user's roles | Yes | Yes (`g_user`) |
| Change the database record | No | No |
| Persist across form loads | No | No |

A common split:

- **Display rule:** "Does this caller have open problems?" (server query)
- **`onLoad`:** "If yes, show a banner and make the field read-only." (client behavior)

---

## What Display Rules Must Not Do

| Anti-pattern | Why it is wrong |
|---|---|
| `current.update()` or `current.insert()` | Display rules are for reading, not writing |
| Long external API calls | Every form load waits for them |
| Massive loops over related records | Form load becomes slow for everyone |
| Security decisions with no server enforcement | The browser can ignore the scratchpad |
| Assuming it runs for lists/REST | It only runs for form display |

```javascript
// NEVER: a display rule must not write.
current.setValue('u_last_viewed', gs.nowDateTime());
current.update();
```

If you need to record that a record was viewed, use a separate audit mechanism or an explicit user action, not a Display rule.

---

## Performance Guidelines

1. **Keep it under a few queries.** Form load latency is user-visible.
2. **Use aggregates for counts.** Do not loop through records to count them.
3. **Cache stable configuration** in a system property rather than querying it on every load.
4. **Do not call external services.** If you must, move the work to Async and store the result.
5. **Keep the payload small.** `g_scratchpad` travels with the form response.
6. **Test as a real user.** Admin may see data that a restricted user cannot.

---

## Practical Patterns

### Pattern 1: VIP banner

```javascript
// Display rule
g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
```

```javascript
// onLoad
if (g_scratchpad.caller_is_vip === 'true') {
    g_form.addInfoMessage('VIP caller. Notify the account team before closing.');
}
```

### Pattern 2: Approval hint

```javascript
// Display rule
g_scratchpad.user_can_approve = gs.hasRole('approver_user') ? 'true' : 'false';
```

```javascript
// onLoad
if (g_scratchpad.user_can_approve !== 'true') {
    g_form.setDisplay('approval', false);
}
```

### Pattern 3: Child record summary

```javascript
// Display rule
var tasks = new GlideAggregate('incident_task');
tasks.addQuery('parent', current.getUniqueValue());
tasks.addQuery('active', true);
tasks.addAggregate('COUNT');
tasks.query();
g_scratchpad.open_task_count = tasks.next() ? tasks.getAggregate('COUNT') : '0';
```

```javascript
// onLoad
var count = parseInt(g_scratchpad.open_task_count, 10) || 0;
if (count > 0) {
    g_form.showFieldMsg('state', count + ' open task(s) remain.', 'warning');
}
```

### Pattern 4: JSON payload

```javascript
// Display rule
g_scratchpad.caller_context = JSON.stringify({
    vip: current.caller_id.vip.toString(),
    department: current.caller_id.department.getDisplayValue()
});
```

```javascript
// onLoad
var ctx = JSON.parse(g_scratchpad.caller_context || '{}');
if (ctx.vip === 'true') {
    g_form.setLabelOf('short_description', 'Executive summary');
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `g_scratchpad` is undefined on the client | The Display rule is inactive or did not run | Check Active, table, and form load |
| Values are strings, not booleans | Serialization converts values | Compare with `'true'` or parse explicitly |
| Client data is stale | `g_scratchpad` is rebuilt per form load | Reload the form; do not cache it |
| Form is slow | Too many queries or a heavy loop | Use aggregates and cache configuration |
| Display rule writes data | Misused the hook | Move writes to a Before/After rule or an action |
| Works for admin, not for users | ACLs or role checks | Test as the target user |
| Data missing in a list or API | Display rules only run on forms | Compute the value in the list/API layer |

---

## CAD Exam Essentials

1. Display Business Rules run when a **form is loaded**, before it is sent to the browser.
2. Their primary purpose is to populate **`g_scratchpad`** for Client Scripts.
3. They do **not** run for lists, REST, imports, or scheduled jobs.
4. They must not write to the database.
5. `g_scratchpad` is **request-scoped**; it is rebuilt on each form load.
6. Keep `g_scratchpad` values small and serialize complex data as JSON.
7. Values may arrive as strings; compare and parse deliberately.
8. Display rules are paired with `onLoad` Client Scripts.
9. They are not a security control; enforce authorization on the server.
10. Slow display rules make every form load slow.

---

## Practice

1. Write a Display rule that passes a caller's VIP flag to `g_scratchpad`.
2. Read the flag in an `onLoad` script and show an info message.
3. Pass an aggregate count of open incidents for the caller and display it.
4. Serialize a small object as JSON and parse it on the client.
5. Explain why a Display rule cannot replace a Before Business Rule for setting a field.
6. Test a Display rule as a non-admin user and note any difference.

---

## Recap

Display Business Rules are a preparation layer for form load. They read server data, compute small summaries, and place them in `g_scratchpad` so the browser can render the right experience without a round trip. They are not for writes, not for lists, and not for security. Keep them light, because every form load pays for them.
