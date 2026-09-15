# UI Actions in ServiceNow

## Overview & Placement
UI Actions define interactive controls across ServiceNow forms and lists, empowering users to trigger server logic, launch workflows, and transition record states with a single click. In ServiceNow Certified Application Developer (CAD) implementations, UI Actions represent the primary mechanism for custom user-driven transactions.

UI Actions can be configured to appear in multiple locations:
- **Form Buttons**: Prominent action buttons located in the form header and footer.
- **Form Context Menu**: Items located in the record header dropdown menu.
- **Form Links**: Hyperlinks displayed under the Related Links section of a form.
- **List Banner Buttons & Bottom Buttons**: Controls positioned at the top or bottom of list views.
- **List Context Menu & List Choices**: Contextual options applied to individual rows or multiple selected list records.

## Client vs. Server Execution
UI Actions can execute on the client tier, the server tier, or sequentially across both:
1. **Server-Side UI Actions**: The default mode. When the **Client** checkbox is left unchecked, the script runs entirely on the ServiceNow instance. Developers interact with server-side objects such as `current`, `previous`, and `action`.
2. **Client-Side UI Actions**: When the **Client** checkbox is selected and an **Onclick** function name is specified, the script executes within the user's browser. It has full access to `g_form` and `g_user`, but cannot access `current`.
3. **Hybrid UI Actions**: Combines both worlds. The action starts in the client browser to validate form data or present a confirmation dialog, and then calls `gsftSubmit()` to submit the transaction to the server script.

## Key Platform Objects: `current` & `action`
- `current`: A `GlideRecord` representing the record currently open or selected. Calling `current.update()` saves pending field modifications.
- `action`: A `GlideAction` object governing redirection and workflow termination. Common methods:
  - `action.setRedirectURL(current)`: Keeps the user focused on the updated record.
  - `action.setRedirectURL('incident_list.do')`: Redirects the user to a specific list or URL.
  - `action.openGlideRecord(gr)`: Directs the browser to open a newly created target record.

## CAD Best Practices
- **Optimize Condition Expressions**: Keep UI Action conditions light and indexed (e.g., `current.isValidRecord() && !current.isNewRecord() && gs.hasRole('itil')`). Avoid executing heavy database queries inside the condition field.
- **Guard Against Recursive Updates**: Avoid placing `current.update()` inside UI Actions if an underlying Business Rule already updates the record, preventing infinite transaction loops.
- **Control Navigation explicitly**: Always specify `action.setRedirectURL()` so users are not left on blank forms or unexpected pages after action completion.
- **Use Hybrid Pattern for Destructive Actions**: When an action cancels or closes records, always prompt the user with a client-side `confirm()` before executing server-side logic.

## Code Example: Hybrid UI Action

```javascript
// Action Name: resolve_incident_custom
// Client: true
// Onclick: validateAndResolve()
// Condition: current.state != 6 && gs.hasRole('itil')

// 1. Client-side validation function
function validateAndResolve() {
    var closeNotes = g_form.getValue('close_notes');
    if (!closeNotes || closeNotes.trim() === '') {
        g_form.setMandatory('close_notes', true);
        g_form.addErrorMessage('Please enter close notes before resolving.');
        return false;
    }

    if (!confirm('Are you sure you want to resolve this Incident?')) {
        return false; // User cancelled
    }

    // Submit form and trigger server logic using the Action Name
    gsftSubmit(null, g_form.getFormElement(), 'resolve_incident_custom');
}

// 2. Server-side processing block
if (typeof window == 'undefined') {
    runServerResolution();
}

function runServerResolution() {
    current.state = 6; // Resolved
    current.resolved_by = gs.getUserID();
    current.resolved_at = gs.nowDateTime();
    current.update();

    gs.addInfoMessage(gs.getMessage('Incident {0} was resolved successfully.', [current.number]));
    action.setRedirectURL(current);
}
```
