# Data Transferring: Server to Client

In ServiceNow development, moving data securely and efficiently from the server to the client browser is a core architectural requirement. Client-side scripts cannot directly query the database without incurring significant latency, security vulnerabilities, or platform deprecation issues. Certified Application Developers must choose the appropriate data-transfer pattern based on the user interaction lifecycle.

---

## The Three Primary Data Transfer Patterns

| Mechanism | Trigger Point | Transport Method | Best Used For |
|---|---|---|---|
| **`g_scratchpad`** | Form Load | Bundled in HTTP response payload | Preloading server values before the form renders |
| **`GlideAjax`** | User Action (`onChange`, `onSubmit`) | Asynchronous XMLHttpRequest (`getXMLAnswer`) | Dynamic database queries after form is loaded |
| **`g_form.getReference()`** | User Action (`onChange`) | Background HTTP GET | Quick retrieval of single-table reference records |

---

## Pattern 1: Asynchronous `GlideAjax` (Gold Standard)

`GlideAjax` communicates with a client-callable Script Include extending `AbstractAjaxProcessor`. It allows the client to pass arbitrary parameters, execute complex server logic with `GlideRecord`, and receive structured JSON responses without freezing the user interface.

### Server Side: Client-Callable Script Include
```javascript
var UserDataUtils = Class.create();
UserDataUtils.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getUserDetails: function() {
        var userId = this.getParameter('sysparm_user_id');
        var result = { email: '', department: '', isVip: false };

        var userGr = new GlideRecord('sys_user');
        if (userGr.get(userId)) {
            result.email = userGr.getValue('email') || '';
            result.department = userGr.getDisplayValue('department') || '';
            result.isVip = userGr.getValue('vip') == '1';
        }

        return JSON.stringify(result);
    },

    type: 'UserDataUtils'
});
```

### Client Side: `onChange` Client Script
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var ga = new GlideAjax('UserDataUtils');
    ga.addParam('sysparm_name', 'getUserDetails');
    ga.addParam('sysparm_user_id', newValue);
    ga.getXMLAnswer(function(response) {
        if (!response) return;
        var data = JSON.parse(response);
        g_form.setValue('u_contact_email', data.email);
        g_form.setValue('u_department_name', data.department);
        if (data.isVip) {
            g_form.showFieldMsg('caller_id', 'VIP User detected', 'info');
        }
    });
}
```

---

## Comparison: `GlideAjax` vs. `getReference`

While `g_form.getReference('caller_id', callbackFunction)` is simple to write, it retrieves **all columns** of the referenced record, consuming unnecessary network bandwidth. In contrast, `GlideAjax` sends and returns only the exact attributes required.

---

## Best Practices & CAD Exam Essentials

- **Always Use `getXMLAnswer()`**: Prefer `ga.getXMLAnswer(callback)` over `ga.getXML(callback)`. `getXMLAnswer` bypasses manual XML DOM traversal and delivers the stringified return value directly to the callback function.
- **Never Use `getXMLWait()`**: Synchronous `getXMLWait()` blocks the browser UI thread until the server responds. It is strictly prohibited in Service Portal, Mobile apps, and modern Scoped applications.
- **Never Use Client-Side `GlideRecord`**: Querying `GlideRecord` directly in Client Scripts is an extreme anti-pattern, blocked in scoped applications and deprecated across modern workspaces.
- **Structure Payloads with JSON**: Use `JSON.stringify()` on the server and `JSON.parse()` on the client. Returning serialized JSON objects minimizes round-trips by transporting multiple related fields in a single HTTP transaction.
- **Enforce Access Controls**: Inside client-callable Script Includes, verify user entitlements with `userGr.canRead()` or `gs.hasRole()` to ensure client scripts cannot bypass server-side ACLs.
