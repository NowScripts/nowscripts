# Glide Form (`g_form`)

The **Glide Form** API, accessible globally on the client side via the **`g_form`** object, provides methods to customize and control form fields, sections, messages, and user interactions without reloading the page. It is the primary API used in **Client Scripts** (`onLoad`, `onChange`, `onSubmit`, `onCellEdit`) and scripted **UI Policies**.

---

## Core Capabilities and Common Methods

The `g_form` API standardizes how developers interact with form inputs, abstracting the underlying HTML Document Object Model (DOM).

### 1. Value Management
- `g_form.getValue(fieldName)`: Returns the string value of the specified field. For reference fields, it returns the 32-character `sys_id`.
- `g_form.setValue(fieldName, value, [displayValue])`: Sets the field value.
- `g_form.clearValue(fieldName)`: Empties the current value of the field.

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Checking category and defaulting assignment group
    var category = g_form.getValue('category');
    if (category === 'network') {
        // CAD Best Practice: Always pass displayValue for reference fields!
        g_form.setValue('assignment_group', '287ebd7da9fe199500f91da78e6b0e69', 'Network Support');
    }
}
```

### 2. State & Visibility Control
- `g_form.setMandatory(fieldName, boolean)`: Marks a field mandatory (red indicator) or optional.
- `g_form.setReadOnly(fieldName, boolean)`: Prevents user editing on the target field.
- `g_form.setVisible(fieldName, boolean)`: Hides or shows a field, retaining the empty layout placeholder.
- `g_form.setDisplay(fieldName, boolean)`: Hides or shows a field and completely reflows the form layout (reclaims screen space).
- `g_form.setSectionDisplay(sectionName, boolean)`: Expands or collapses/hides entire form tabs or sections.

```javascript
function onLoad() {
    // Hide administrative section for newly submitted incidents
    if (g_form.isNewRecord()) {
        g_form.setSectionDisplay('closure_information', false);
        g_form.setReadOnly('priority', true);
    }
}
```

### 3. User Feedback & Notifications
- `g_form.addInfoMessage(message)`: Renders a blue platform banner message at the top of the form.
- `g_form.addErrorMessage(message)`: Displays a red error banner at the top of the form.
- `g_form.showFieldMsg(fieldName, message, type, [scrollForm])`: Places an inline contextual notification directly beneath a specific input field (`type`: `'info'` or `'error'`).
- `g_form.hideFieldMsg(fieldName, [clearAll])`: Removes inline field messages.

```javascript
// Inline field warning example
if (newValue === '1') { // Critical Impact
    g_form.showFieldMsg('impact', 'Critical impact requires Incident Manager approval.', 'error');
} else {
    g_form.hideFieldMsg('impact', true);
}
```

### 4. Choice List Manipulation
- `g_form.addOption(fieldName, choiceValue, choiceLabel, [targetIndex])`
- `g_form.removeOption(fieldName, choiceValue)`
- `g_form.clearOptions(fieldName)`

---

## CAD Exam Tips & Best Practices

1. **Reference Field `setValue` Anti-Pattern**: If you call `g_form.setValue('caller_id', sysId)` without the 3rd `displayValue` parameter, ServiceNow is forced to make a synchronous Ajax server call to look up the display name. This freezes the user's browser. Always supply both: `g_form.setValue('caller_id', userSysId, 'Beth Anglin')`.
2. **Never Use Direct DOM Manipulation**: Methods like `document.getElementById()`, `$$()`, or `jQuery` violate ServiceNow development guidelines. They fail completely in Workspace, Service Portal, and Mobile interfaces, and will cause failure in the CAD certification review.
3. **Prefer UI Policies Over Client Scripts**: If you only need to make fields mandatory, read-only, or visible based on conditions, always use declarative **UI Policies**. Use Client Scripts only when complex validation, choice manipulation, or client-server communication via `GlideAjax` is strictly required.
4. **Order of Execution**: UI Policies execute *after* Client Scripts. If a Client Script sets a field to visible and a UI Policy sets it to hidden, the UI Policy wins.
