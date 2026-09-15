# Glide User (`g_user`)

The **Glide User** API is accessible in client-side scripts via the global **`g_user`** object. It provides immediate access to metadata and security roles for the currently logged-in user without requiring asynchronous server calls (`GlideAjax`) or database queries.

In ServiceNow CAD application architecture, utilizing `g_user` allows developers to build adaptive interfaces—revealing fields, enforcing managerial approvals, or personalizing defaults based on the active user's authorization level.

---

## Key Properties and Methods

Because `g_user` properties are pre-populated into the browser session when the page loads, querying them carries zero network overhead.

### 1. User Identification Properties
- `g_user.userID`: The 32-character `sys_id` of the current user (`sys_user` record).
- `g_user.userName`: The user's platform login ID (e.g., `'beth.anglin'`).
- `g_user.firstName`: The user's first name.
- `g_user.lastName`: The user's last name.

```javascript
function onLoad() {
    // Automatically set the Requested For field on new records
    if (g_form.isNewRecord()) {
        var fullName = g_user.firstName + ' ' + g_user.lastName;
        g_form.setValue('requested_for', g_user.userID, fullName);
    }
}
```

### 2. Role Verification Methods
- `g_user.hasRole(roleName, [includeAdmin])`: Returns `true` if the user has the role. By default, if the user has the `admin` role, this method returns `true` for *any* role query. Set `includeAdmin` to `false` to check for the explicit role.
- `g_user.hasRoleExactly(roleName, [includeAdmin])`: Verifies that the user explicitly has the specified role, bypassing role inheritance.
- `g_user.hasRoleFromList(rolesList)`: Checks if the user holds at least one role from a comma-separated list or array.
- `g_user.hasRoles()`: Returns `true` if the user has *any* role assigned (distinguishes fulfillers from end-users).

```javascript
function onLoad() {
    // Restrict access to emergency release controls
    var isChangeManager = g_user.hasRole('change_manager');
    var isEmergency = g_form.getValue('type') === 'emergency';

    if (isEmergency && !isChangeManager) {
        g_form.setReadOnly('state', true);
        g_form.showFieldMsg('state', 'Only Change Managers can advance Emergency Changes.', 'error');
    }
}
```

### 3. Session Client Data
- `g_user.getClientData(key)`: Retrieves custom session values passed from the server side via `gs.getSession().putClientData(key, value)`. This allows servers to inject dynamic session tokens or flags into the client context.

```javascript
function onLoad() {
    // Read session-level compliance status set by a Display Business Rule
    var complianceStatus = g_user.getClientData('user_compliance_level');
    if (complianceStatus === 'audit_locked') {
        g_form.addErrorMessage('Your account is in read-only audit mode.');
        g_form.setReadOnly('work_notes', true);
    }
}
```

---

## CAD Exam Essentials & Best Practices

1. **Client-Side vs. Server-Side Security**:
   - `g_user` is strictly a **UI/UX tool**, NOT a security mechanism.
   - Any client-side validation using `g_user.hasRole()` can be bypassed by an end user using browser developer tools, REST endpoints, or list-view editing.
   - For true security and compliance, developers must enforce rules at the database level using **Access Control Lists (ACLs)** and **Data Policies**.
2. **The Admin Role Assumption**:
   - A critical CAD exam question revolves around `hasRole()`. In ServiceNow, calling `g_user.hasRole('itil')` returns `true` for a System Administrator, even if the admin is not explicitly assigned the `itil` role. To test strict membership, pass `false` as the second argument: `g_user.hasRole('itil', false)`.
3. **Avoid Querying `sys_user` in Client Scripts**:
   - A common anti-pattern is executing a `GlideRecord` or `GlideAjax` query to fetch the current user's name or `sys_id`. Use `g_user.userID` and `g_user.userName` directly—they are already available in memory.
