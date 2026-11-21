---
title: "Business Rules in ServiceNow: Execution Order, Timing & Best Practices"
description: "Master ServiceNow Business Rules (Before, After, Async, Display), current execution lifecycle, g_scratchpad, and recursion prevention on Washington DC and Xanadu."
difficulty: "Intermediate"
order: 1
tags: ["ServiceNow Development", "Business Rules", "Server-Side", "CAD Exam", "Automation"]
author: "NowScripts Technical Team"
lastUpdated: "2026-11-20"
verifiedRelease: "Washington DC / Xanadu"
---

# Business Rules in ServiceNow

A **Business Rule** is a server-side JavaScript logic engine that executes automatically whenever records are displayed, queried, inserted, updated, or deleted. In the ServiceNow platform architecture, Business Rules enforce database integrity, orchestrate automated workflows, maintain cross-table relational consistency, and manage data interchange. 

Unlike Client Scripts, which execute in the user's browser, Business Rules run entirely on the ServiceNow application tier. This guarantees that business logic is strictly enforced regardless of whether a record is modified through the web interface (Next Experience Workspace or Core UI), a mobile application, an Import Set transform map, or an incoming REST/SOAP API call.

---

## 1. Prerequisites & Access Roles
- **Roles Required:** `admin` or `business_rule_admin` (in global scope), or delegated application developer in a custom application scope.
- **Execution Environment:** Server-side JavaScript runtime (Rhino engine / ECMAScript 2021 in modern releases).
- **Core Principle:** Always leverage the visual **Condition Builder** before writing script logic; condition checks are evaluated by the platform's C++ core before invoking the JavaScript virtual machine.

---

## 2. Business Rule Lifecycle & Execution Timing

Every Business Rule is configured with a specific timing (**When to run**) relative to the underlying database transaction:

| Timing | Database Transaction Context | Primary Use Cases | Availability of `previous` |
| :--- | :--- | :--- | :--- |
| **Before** | Executes *before* the database write is committed. | Data validation, calculated fields, setting default values, transaction aborts (`setAbortAction`). | Available (on update) |
| **After** | Executes *after* the database write is committed. | Cascading updates to related records, generating system events (`gs.eventQueue`), audit logging. | Available |
| **Async** | Executes asynchronously in the scheduler queue (`sys_trigger`) after the client transaction completes. | Third-party REST calls, heavy data rollups, calculations where the end user should not wait. | `null` |
| **Display** | Executes on the server *before* a form is sent to the client browser. | Populating `g_scratchpad` with server data for client-side consumption without extra network round trips. | `null` |

---

## 3. Production Implementation Example

```javascript
// Production-Grade Before Update Business Rule
(function executeRule(current, previous /*null when async*/) {

    // 1. Guard Clause: Enforce required Assignment Group for P1 Incidents
    if (current.getValue('priority') === '1' && current.assignment_group.nil()) {
        gs.addErrorMessage('Critical (Priority 1) incidents must have an Assignment Group defined before saving.');
        
        // Safely halt the database write and retain user form entries
        current.setAbortAction(true);
        return;
    }

    // 2. Automated Calculations: Auto-populate initial response time if empty
    if (current.getValue('state') === '2' && !current.getValue('u_initial_response_at')) {
        current.setValue('u_initial_response_at', new GlideDateTime().getValue());
    }

})(current, previous);
```

### Script Execution Analysis:
- `current.setAbortAction(true)`: Cancels the SQL `INSERT` or `UPDATE` operation, leaving the database unmodified and rolling back the immediate transaction.
- `current.setValue(...)` in a **Before** rule: Directly modifies the record buffer that is about to be saved. **Never call `current.update()` in a Before rule**, because values written to `current` are saved automatically.

---

## 4. Platform Context Objects

When a Business Rule runs, ServiceNow injects several global objects into scope:
- **`current`**: A `GlideRecord` representing the record undergoing the transaction.
- **`previous`**: A read-only snapshot of the record *before* the user's modifications.
- **`gs`**: The `GlideSystem` API for user sessions, system dates, logs, and properties.
- **`g_scratchpad`**: Available exclusively during **Display** rules to transfer server-side data directly to client-side scripts.

---

## 5. Common Pitfalls & Troubleshooting

| Anti-Pattern | Root Cause | Best Practice Solution |
| :--- | :--- | :--- |
| **Recursive Infinite Loop** | Calling `current.update()` within a `before` or `after` Business Rule. | In `before` rules, remove `current.update()` (values commit automatically). In `after` rules, only update related records, never `current`. |
| **Performance Drag on Forms** | Running heavy queries or REST calls in synchronous `before` or `after` rules. | Shift non-blocking logic to **Async Business Rules** or **Flow Designer** asynchronous flows. |
| **Silent Failures** | Misconfigured Condition Builder logic evaluating to false. | Enable `System Diagnostics > Session Debug > Debug Business Rules` to inspect rule evaluation step-by-step. |
| **Order Collision** | Multiple Business Rules running on the same table with identical `Order` values (e.g. 100). | Space order values by increments of 100 (e.g. 100 for validation, 200 for calculation, 300 for logging). |

---

## 6. Official Documentation & References
- [ServiceNow Product Documentation: Business Rules](https://docs.servicenow.com)
- [ServiceNow Developer Portal: Server-Side APIs](https://developer.servicenow.com)
- [ServiceNow Community: Best Practices for Business Rules](https://www.servicenow.com/community)
