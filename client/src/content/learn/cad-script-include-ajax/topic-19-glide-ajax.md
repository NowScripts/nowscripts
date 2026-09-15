# GlideAjax in ServiceNow

**GlideAjax** is a client-side JavaScript class used to asynchronously invoke server-side Script Include methods from the browser. It enables Client Scripts, Catalog Client Scripts, and UI Policies to exchange data with the ServiceNow server without interrupting user interactions or freezing the web browser.

---

## Why Use GlideAjax?

In client-side scripting, developers frequently need server-side information (such as user metadata, group memberships, or asset details):

- **Synchronous GlideRecord (Client-side):** Completely restricted in modern ServiceNow scopes and heavily deprecated because it locks the user's browser until the database responds.
- **`g_form.getReference()`:** Retrieves the entire referenced record, leading to unnecessary payload bloat and performance degradation.
- **GlideAjax (Best Practice):** Executes a non-blocking asynchronous HTTP request, queries only the required database columns using `GlideRecord` on the server, and returns a lightweight payload (typically JSON) directly to a client callback function.

---

## Architecture and Execution Flow

1. **Client Script:** Creates an instance of `GlideAjax`, attaches parameters (including the target method `sysparm_name`), and specifies a callback function using `getXMLAnswer()`.
2. **Web Server:** Routes the asynchronous request to the designated client-callable Script Include extending `AbstractAjaxProcessor`.
3. **Script Include (Server):** Retrieves parameters via `this.getParameter('...')`, executes business logic or `GlideRecord` queries, and returns a serialized string or primitive value.
4. **Callback (Client):** Receives the server answer asynchronously and populates form fields using `g_form` APIs.

---

## Code Example: Asynchronous User Data Fetcher

### 1. Server-Side Script Include (`UserAjaxUtils`)
Create a Script Include with **Client callable** set to `true`:

```javascript
var UserAjaxUtils = Class.create();
UserAjaxUtils.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    /**
     * Retrieves user profile details and returns a JSON string
     */
    getUserDetails: function() {
        var userSysId = this.getParameter('sysparm_user_id');
        var response = {
            found: false,
            email: '',
            phone: '',
            department: '',
            isVIP: false
        };

        if (!userSysId) {
            return JSON.stringify(response);
        }

        var userGr = new GlideRecord('sys_user');
        if (userGr.get(userSysId)) {
            response.found = true;
            response.email = userGr.getValue('email') || '';
            response.phone = userGr.getValue('phone') || '';
            response.department = userGr.department.getDisplayValue() || '';
            response.isVIP = userGr.getValue('vip') == '1' || userGr.vip == true;
        }

        return JSON.stringify(response);
    },

    type: 'UserAjaxUtils'
});
```

### 2. Client-Side Script (`onChange` on `caller_id`)

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || !newValue) {
        return;
    }

    var ga = new GlideAjax('UserAjaxUtils');
    ga.addParam('sysparm_name', 'getUserDetails');
    ga.addParam('sysparm_user_id', newValue);
    ga.getXMLAnswer(handleUserResponse);

    function handleUserResponse(answer) {
        if (!answer) {
            return;
        }

        var userData = JSON.parse(answer);
        if (userData.found) {
            g_form.setValue('u_caller_email', userData.email);
            g_form.setValue('u_caller_phone', userData.phone);
            
            if (userData.isVIP) {
                g_form.showFieldMsg('caller_id', 'Caller is a designated VIP user.', 'info');
            }
        }
    }
}
```

---

## Best Practices for CAD Certification

- **Always Use `getXMLAnswer()`:** Prefer `getXMLAnswer(callback)` over `getXML(callback)`. It extracts the answer string directly, eliminating cumbersome XML DOM navigation.
- **Never Use `getXMLWait()`:** `getXMLWait()` is synchronous, freezes browser rendering, is not supported in the Service Portal or Mobile Agent, and fails ServiceNow store certification.
- **Transmit JSON Payloads:** Bundle multi-attribute data into a single JavaScript object, serialize it with `JSON.stringify()` on the server, and deserialize it with `JSON.parse()` on the client.
- **Handle Empty and Error Responses:** Always verify that `answer` is non-null before parsing JSON on the client.
