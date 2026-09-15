# Client Scripts in ServiceNow

## Overview & Architecture
Client Scripts manage client-side behavior by executing JavaScript within the user's browser when forms load, change, or submit, as well as during list view cell edits. In ServiceNow Certified Application Developer (CAD) implementations, Client Scripts are essential for enhancing user experience through immediate field validation, dynamic form alteration, and asynchronous data retrieval without requiring page reloads.

Unlike server scripts (such as Business Rules), Client Scripts run entirely on the client tier. They leverage standard browser APIs alongside ServiceNow client libraries, primarily the `g_form` (GlideForm) and `g_user` (GlideUser) APIs.

## The Four Client Script Types

1. **onLoad()**: Executes when the form is rendered and presented to the user before user interaction begins. It is commonly used to set initial field visibility, apply informational field messages, or pre-populate defaults based on current user session values.
2. **onChange()**: Runs whenever a specific field value changes on the form. It accepts five default parameters:
   - `control`: The DHTML control element of the field.
   - `oldValue`: The value of the field prior to modification.
   - `newValue`: The updated value of the field.
   - `isLoading`: Boolean indicating whether the form is loading.
   - `isTemplate`: Boolean indicating whether the value was applied by a template.
   *Critical Rule:* Always include the guard condition `if (isLoading || newValue === '') return;` to prevent unnecessary script execution during form rendering or field clearance.
3. **onSubmit()**: Fires when a user attempts to save, update, or submit a form record. It validates data across multiple fields and aborts database transactions by returning `false`.
4. **onCellEdit()**: Operates on list views when a user double-clicks and edits an individual table cell inline. It receives parameters (`sysIDs`, `table`, `oldValues`, `newValue`, and `callback`). Invoking `callback(true)` saves the cell edit, while `callback(false)` cancels it.

## CAD Best Practices
- **Favor UI Policies Over Client Scripts**: Whenever simple mandatory, read-only, or visibility rules are required, always implement UI Policies. UI Policies load faster and execute with zero custom code.
- **Never Use Synchronous GlideRecord**: Calling `var gr = new GlideRecord(...)` followed by `gr.query()` in browser scripts freezes the browser UI thread. Always use `g_scratchpad` populated by a Display Business Rule, or call a client-callable Script Include asynchronously using `GlideAjax` with `getXMLAnswer()`.
- **Avoid Direct DOM Manipulation**: Do not access `document.getElementById()`, `$$()`, or jQuery (`$`). Platform UI changes across ServiceNow releases will break direct DOM hooks. Stick strictly to supported `g_form` and `g_user` methods.
- **Minimize Server Calls**: Bundle client-server queries into a single `GlideAjax` call returning JSON rather than making repeated round trips.

## Code Examples

### Example 1: `onChange` Dynamic Alert & Field Message
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var urgency = g_form.getValue('urgency');
    if (newValue == '1' && urgency == '1') {
        g_form.showFieldMsg('impact', 'Critical priority: Notify incident commander immediately.', 'error');
    } else {
        g_form.hideFieldMsg('impact');
    }
}
```

### Example 2: `onSubmit` Submission Guard
```javascript
function onSubmit() {
    var state = g_form.getValue('state');
    var closeNotes = g_form.getValue('close_notes');

    // Prevent resolution if resolution notes are missing or inadequate
    if (state == '6' && closeNotes.trim().length < 15) {
        g_form.addErrorMessage('Close notes must contain at least 15 characters before resolving.');
        g_form.flash('close_notes', '#FFCCCC', 2);
        return false; // Aborts form submission
    }
    return true;
}
```

### Example 3: Asynchronous `GlideAjax` Pattern
```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CADUserAjaxUtils');
    ga.addParam('sysparm_name', 'getUserDetails');
    ga.addParam('sysparm_user_id', newValue);
    ga.getXMLAnswer(function(answer) {
        if (answer) {
            var data = JSON.parse(answer);
            g_form.setValue('department', data.departmentId);
            if (data.isVip) {
                g_form.addInfoMessage('Selected user is designated as an Executive VIP.');
            }
        }
    });
}
```
