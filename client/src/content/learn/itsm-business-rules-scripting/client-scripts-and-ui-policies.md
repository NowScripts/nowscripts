# Client-Side Form Dynamics: UI Policies, Client Scripts, and Data Policies

Delivering an intuitive, responsive user experience in ServiceNow requires orchestrating client-side form logic. Form dynamics are governed by three primary mechanisms: **UI Policies**, **Client Scripts**, and **Data Policies**. Understanding their capabilities, lifecycle order, and performance implications is essential for maintaining scalable, upgrade-safe ITSM solutions.

---

## 1. Client-Side Architecture & Execution Hierarchy

When an IT technician opens an Incident, Change Request, or Interaction record in ServiceNow, the client browser interacts with the server, renders the form DOM, and executes client logic in a defined order:

```
[ HTTP GET Record Request ]
             |
             v
1. Display Business Rules (Server Node executes, populates g_scratchpad)
             |
             v
2. HTML/DOM Rendering (Browser receives payload and parses form elements)
             |
             v
3. Client Scripts: onLoad (Executes custom JavaScript initialization)
             |
             v
4. UI Policies (Evaluates declarative conditions and applies UI Policy Actions)
             |
             +---> User Interacts (Field changes, button clicks)
             |        |
             |        +--> UI Policies (onChange condition re-evaluations)
             |        +--> Client Scripts: onChange (Dynamic validation & scripts)
             |
             v
5. Form Submission (User clicks Save, Submit, or Resolve)
             |
             v
6. Client Scripts: onSubmit (Pre-submission validation, returning false aborts)
             |
             v
7. Data Policies (Enforced on client submission AND server-side database tier)
```

> [!IMPORTANT]
> On initial form load, **`onLoad` Client Scripts run *before* UI Policies**. When a field changes value interactively, the order depends on condition evaluation, but UI Policies are designed to handle state changes declaratively.

---

## 2. Declarative Form Controls: UI Policies

UI Policies offer a **no-code / low-code** approach to dynamically change field behavior on forms based on record state or field values. 

### Core Capabilities of UI Policies:
- **Mandatory:** Toggle whether a field is required (`true`, `false`, `leave alone`).
- **Visible:** Toggle visibility of fields or sections (`true`, `false`, `leave alone`).
- **Read-Only:** Toggle field editing access (`true`, `false`, `leave alone`).
- **Clear Value:** Automatically wipe the field's value if the policy condition becomes false.
- **Reverse if False:** Automatically reverts the field state back to its original state if the condition evaluates to false.

### When to use UI Policy Advanced Scripting:
If complex logic cannot be achieved with standard UI Policy Actions, UI Policies have an "Advanced" view with two script containers:
- **Execute if true:** Executes when condition evaluates to true.
- **Execute if false:** Executes when condition ceases to be true.

```javascript
// Execute if true script in Incident UI Policy
function onCondition() {
    // Dynamically show notice banner and highlight priority
    g_form.showFieldMsg('impact', 'High impact incidents require notifying the Service Desk Lead immediately.', 'warning');
}
```

---

## 3. Procedural Controls: Client Scripts

Client Scripts are pure JavaScript executing directly in the client runtime. They provide granular control when declarative rules are not sufficient.

### Client Script Types

| Type | Trigger Point | Use Cases |
| :--- | :--- | :--- |
| **`onLoad`** | Fires when the form loads and finishes DOM construction. | Decorating fields, inspecting `g_scratchpad`, setting focus, displaying contextual alerts. |
| **`onChange`** | Fires when a specific monitored field changes value. | Dynamic validation, auto-populating fields via asynchronous GlideAjax, clearing dependent fields. |
| **`onSubmit`** | Fires when the user clicks an action button (Save, Update, Submit, Resolve). | Validating field combinations, verifying attachments, confirming destructive operations. |
| **`onCellEdit`** | Fires when a user edits a field directly in a list view. | Enforcing validation rules during bulk list editing without loading the full record form. |

### Client Script Best Practices & Code Examples

#### Example 1: `onChange` Script with Asynchronous GlideAjax (Zero UI Freezing)

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    // 1. Guard clauses to prevent redundant execution
    if (isLoading || newValue === '') {
        return;
    }

    // Check if new value actually changed
    if (newValue === oldValue) {
        return;
    }

    // Call server script include asynchronously
    var ga = new GlideAjax('ITSMUserUtilsAjax');
    ga.addParam('sysparm_name', 'getUserDetails');
    ga.addParam('sysparm_user_id', newValue);

    ga.getXMLAnswer(function(response) {
        if (!response) {
            return;
        }

        var userData = JSON.parse(response);

        // Populate caller contact details safely
        if (userData.vip === true) {
            g_form.addDecoration('caller_id', 'icon-star', 'VIP User', 'color-gold');
            g_form.showFieldMsg('caller_id', 'Attention: Caller is an Executive VIP.', 'error');
        } else {
            g_form.removeDecoration('caller_id', 'icon-star', 'VIP User', 'color-gold');
            g_form.hideFieldMsg('caller_id', true);
        }

        if (userData.phone) {
            g_form.setValue('contact_phone', userData.phone);
        }
    });
}
```

#### Example 2: `onSubmit` Script with Return Validation

```javascript
function onSubmit() {
    var state = g_form.getValue('state');
    var closeCode = g_form.getValue('close_code');
    var closeNotes = g_form.getValue('close_notes');

    // State 6 = Resolved
    if (state === '6') {
        if (!closeCode || !closeNotes || closeNotes.trim().length < 15) {
            g_form.addErrorMessage('When resolving an incident, a valid Resolution Code and at least 15 characters of Resolution Notes are required.');
            g_form.flash('close_notes', '#ff0000', 3);
            return false; // Aborts submission cleanly on client
        }
    }

    return true; // Allows transaction to proceed
}
```

---

## 4. UI Policies vs Data Policies: The Definitive Comparison

A common architectural flaw in enterprise implementations is relying solely on UI Policies for mandatory fields. UI Policies are **purely client-side**.

| Dimension | UI Policy | Data Policy |
| :--- | :--- | :--- |
| **Execution Tier** | Client-side only (Browser DOM). | **Dual:** Evaluates on Client (via UI) AND Server (Database layer). |
| **API & Integration Protection** | **None.** REST, SOAP, Import Sets bypass completely. | **Protected.** Rejects API calls and imports that violate policy. |
| **Supported Controls** | Mandatory, Read-Only, Visible. | Mandatory, Read-Only (Cannot control visibility). |
| **Scripting Capabilities** | Full JavaScript condition & script blocks. | Declarative condition builder only (No scripts). |
| **Mobile & Workspace** | Supported in configurable workspaces & mobile. | Fully enforced universally across all interfaces. |
| **Conversion Feature** | Can be converted to Data Policy via form link. | Can be converted to UI Policy via form link. |

```
                           [ Data Ingestion Channels ]
                                        |
     +----------------------------------+----------------------------------+
     |                                                                     |
[ Web Browser Form ]                                           [ REST API / Import Sets ]
     |                                                                     |
UI Policy Enforced (Client)                                          (Bypasses UI Policy!)
     |                                                                     |
Data Policy Enforced (Client Form Submission)                              |
     \                                                                    /
      \                                                                  /
       v                                                                v
    +----------------------------------------------------------------------+
    |              Data Policy Enforced (Database Layer)                   |
    +----------------------------------------------------------------------+
```

> [!TIP]
> **Architectural Rule of Thumb:** If a field must be mandatory or read-only across the board (including web services, integrations, and background scripts), define a **Data Policy**. If a field needs dynamic visibility (show/hide sections) or user-prompting behaviors, use a **UI Policy**.

---

## 5. Dangerous Anti-Patterns to Avoid

### 1. Direct DOM Manipulation (`document`, `window`, `$$`, jQuery)
- **Anti-Pattern:** Using `document.getElementById('...')` or jQuery `$('#...')` to alter styles or hide elements.
- **Why it Fails:** Breaks in Next Experience (Configurable Workspaces), Agent Mobile, and across major version family upgrades. ServiceNow encapsulates DOM nodes within Shadow DOM boundaries.
- **Remedy:** Strictly utilize supported `g_form` APIs: `g_form.setDisplay()`, `g_form.setVisible()`, `g_form.setReadOnly()`, `g_form.addDecoration()`.

### 2. Synchronous Server Calls on the Client
- **Anti-Pattern:** Calling `new GlideRecord('sys_user')` or `g_form.getReference('caller_id', callbackFunction)` without callback, or using `ga.getXMLWait()`.
- **Why it Fails:** `getXMLWait()` locks the user's browser thread until the network roundtrip completes, causing browser freeze ("page unresponsive") warnings. `getXMLWait()` is completely forbidden in Service Portal and Workspaces.
- **Remedy:** Always use asynchronous `ga.getXMLAnswer()` or pre-load data via Display Business Rules into `g_scratchpad`.

### 3. Conflicting UI Policies
- Two UI Policies running on the same field with overlapping conditions will fight for dominance, causing flickering fields and random mandatory status.
- **Remedy:** Always assign explicit `Order` values and ensure conditions are mutually exclusive.

---

## 6. Performance & Maintainability Comparison Matrix

| Approach | Latency Impact | Upgrade Safety | Maintainability | Platform Reach |
| :--- | :--- | :--- | :--- | :--- |
| **Declarative UI Policy** | Negligible (< 5ms) | High (Native platform) | Low code, easy for admins | Browser & Workspace |
| **Data Policy** | Negligible | Very High | Zero code, absolute enforcement | Universal (Browser, API, Import) |
| **Client Script + GlideAjax** | Low (Async network call) | High (If using supported APIs) | Pro code, requires Script Include | Browser & Workspace |
| **Synchronous `getXMLWait()`** | Severe (200ms - 3000ms UI lock) | Deprecated / Poor | Low | Classic UI only (Blocked in Workspace) |
| **Direct DOM Manipulation** | Variable | Very Poor (Breaks on upgrade) | Fragile | Broken in Workspaces |

---

## 7. Technical Interview Questions & Scenario Solutions

### Q1: What happens if an Incident is submitted via REST API with a missing field that is marked mandatory in a UI Policy vs a Data Policy?
**Answer:**
- If marked mandatory via a **UI Policy**, the REST API call will **succeed** and insert the record with the missing field, because UI Policies exist only within the browser DOM.
- If marked mandatory via a **Data Policy**, the REST API call will **fail** with a 400 Bad Request error specifying that the mandatory field was not provided.

### Q2: What is the parameter difference in `onChange` Client Scripts between `isLoading` and `isTemplate`?
**Answer:**
- `isLoading`: A boolean indicating whether the script is running during the initial load of the form. Checking `if (isLoading) return;` prevents the script from executing repeatedly for every field when the form is first drawn.
- `isTemplate`: A boolean indicating whether the field change was triggered by the application of a form template. It prevents template application from triggering heavy downstream script resets.

### Q3: When should you use `g_scratchpad` over `GlideAjax`?
**Answer:**
- Use **`g_scratchpad`** (via a Display Business Rule) when the required server data is already known at the time the form is requested (e.g., caller details, user roles, system properties).
- Use **`GlideAjax`** when the data depends on an interactive change made by the user *after* the form is already open (e.g., user selects a Configuration Item from a dropdown, and the form needs to query that CI's support group and warranty expiration).
