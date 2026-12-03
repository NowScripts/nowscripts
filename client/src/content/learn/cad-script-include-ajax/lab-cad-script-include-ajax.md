## Hands-On Lab: Script Includes & GlideAjax

**Module:** Script Includes, GlideAjax, Business Rule Interviews · **Time:** 110–140 minutes · **Level:** Intermediate
**What you need:** A ServiceNow PDI with admin access and the completed Script Include, GlideAjax, and Business Rule interview lessons.

This lab turns repeated server logic into a reusable class, exposes a safe client-callable endpoint, and finishes with a code-review drill modeled on a technical interview. You will build one utility used by a Business Rule and one AJAX endpoint used by a form.

> [!TIP]
> Script Include names are case-sensitive in practice. If `new IncidentUtils()` fails, compare the name on the record, in the script, and in the calling code character by character. The same applies to `sysparm_name` and the server method.

---

### How each scenario works

Every scenario has the same six parts:

| Part | What it tells you |
| --- | --- |
| **Goal** | The skill you are practicing |
| **Real-world context** | Why a developer would build this |
| **Steps** | What to configure, in order |
| **Expected result** | How you know it worked |
| **If it doesn't work** | The most common fixes |
| **Challenge** | A small extension to try on your own |

---

### Scenario map

| # | Scenario | Skill | Time |
| --- | --- | --- | --- |
| 1 | Build an `IncidentUtils` class | Script Include class pattern | 20 min |
| 2 | Use it from a Before Business Rule | Reuse and separation | 15 min |
| 3 | Build a client-callable `CallerLookup` | `AbstractAjaxProcessor` | 20 min |
| 4 | Call it from an `onChange` script | `GlideAjax` | 25 min |
| 5 | Secure the endpoint and test an end user | Authorization | 20 min |
| 6 | Interview code-review drill | Debugging judgment | 20 min |

---

### Scenario 1: Build an `IncidentUtils` class

**Goal:** Create a reusable server-side class with focused methods.

**Real-world context:** Assignment routing and open-incident counts are needed in several scripts. Copying the queries into each Business Rule guarantees they will drift. A Script Include gives one implementation.

**Steps**

1. Go to **System Definition > Script Includes** and click **New**.
2. Configure:
   - **Name:** `IncidentUtils`
   - **Client callable:** unchecked
   - **Accessible from:** `All application scopes` (for the lab)
3. **Script:**

```javascript
var IncidentUtils = Class.create();

IncidentUtils.prototype = {
    initialize: function () {
        // No state required; kept for the standard class pattern.
    },

    isCritical: function (incidentGr) {
        return incidentGr.getValue('priority') === '1';
    },

    getDefaultGroup: function (category) {
        var mapping = {
            hardware: 'Network Support',
            network: 'Network Support',
            software: 'Service Desk'
        };

        var groupName = mapping[category];
        if (!groupName) {
            return '';
        }

        var group = new GlideRecord('sys_user_group');
        if (group.get('name', groupName)) {
            return group.getUniqueValue();
        }
        return '';
    },

    getOpenCount: function (callerId) {
        if (!callerId) {
            return 0;
        }

        var ga = new GlideAggregate('incident');
        ga.addQuery('caller_id', callerId);
        ga.addActiveQuery();
        ga.addAggregate('COUNT');
        ga.query();

        return ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) : 0;
    },

    type: 'IncidentUtils'
};
```

4. Save.
5. Open **System Definition > Scripts - Background** and test:

```javascript
var utils = new IncidentUtils();
gs.info('Default group: ' + utils.getDefaultGroup('hardware'));
gs.info('Open count: ' + utils.getOpenCount(gs.getUserID()));
gs.info('Type: ' + utils.type);
```

**Expected result:** The script logs a group `sys_id` for hardware, a numeric open count, and `IncidentUtils`. No errors appear.

**If it doesn't work:** If `IncidentUtils is not defined`, check the Script Include name and scope. If `getDefaultGroup` returns empty, confirm a group named `Network Support` exists.

**Challenge:** Add a `getDefaultGroupName(category)` method that returns the display name, and explain why returning the `sys_id` is usually better for setting a reference field.

---

### Scenario 2: Use it from a Before Business Rule

**Goal:** Keep the Business Rule thin and delegate the logic.

**Real-world context:** New incidents should route automatically by category, but the routing rules must be reusable and testable outside the rule.

**Steps**

1. Create a **Before Insert** Business Rule:
   - **Name:** `CAD Lab - Route Incident by Category`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `before`
   - **Insert:** checked
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    if (current.getValue('assignment_group')) {
        return;
    }

    var utils = new IncidentUtils();
    var groupId = utils.getDefaultGroup(current.getValue('category'));

    if (groupId) {
        current.setValue('assignment_group', groupId);
    }
})(current, previous);
```

3. Save and activate.
4. Create an incident with Category `Software` and no Assignment group.

**Expected result:** The incident is saved with Assignment group set to Service Desk. The Business Rule contains no mapping table and no group query; that logic lives in `IncidentUtils`.

**If it doesn't work:** If the group is empty, test `getDefaultGroup` in a Background Script with the same category value. If the rule does not run, confirm **Before** and **Insert**.

**Challenge:** Add a unit-test-style Background Script that calls `getDefaultGroup` for every category and prints the results, without creating an incident.

---

### Scenario 3: Build a client-callable `CallerLookup`

**Goal:** Expose a safe, focused server method to the browser.

**Real-world context:** The incident form needs the caller's department, VIP status, and open-incident count. The browser cannot query `sys_user` directly, so a client-callable Script Include provides exactly those fields.

**Steps**

1. Create a Script Include:
   - **Name:** `CallerLookup`
   - **Client callable:** checked
   - **Accessible from:** `All application scopes`
2. **Script:**

```javascript
var CallerLookup = Class.create();
CallerLookup.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getCallerContext: function () {
        var userId = this.getParameter('sysparm_user_id');
        var result = {
            ok: true,
            found: false,
            department: '',
            vip: false,
            openIncidents: 0
        };

        if (!userId) {
            result.ok = false;
            result.error = 'Missing user id';
            return JSON.stringify(result);
        }

        var user = new GlideRecord('sys_user');
        if (!user.get(userId)) {
            return JSON.stringify(result);
        }

        // Respect record-level access.
        if (!user.canRead()) {
            result.ok = false;
            result.error = 'Not authorized';
            return JSON.stringify(result);
        }

        result.found = true;
        result.department = user.getDisplayValue('department');
        result.vip = user.getValue('vip') === '1';

        var utils = new IncidentUtils();
        result.openIncidents = utils.getOpenCount(userId);

        return JSON.stringify(result);
    },

    type: 'CallerLookup'
});
```

3. Save.
4. Test in **Scripts - Background**:

```javascript
var lookup = new CallerLookup();
gs.info(typeof lookup.getCallerContext); // function
```

**Expected result:** The method exists and the Script Include is client-callable. A direct background call without request parameters returns the "Missing user id" envelope.

**If it doesn't work:** If `getCallerContext` is undefined, the `Object.extendsObject` assignment is wrong or the Script Include failed to save. If the client call later fails, confirm **Client callable** is checked.

**Challenge:** Add a `getCallerSummary` method that returns only the department and VIP flag, and explain when a smaller payload is preferable.

---

### Scenario 4: Call it from an `onChange` script

**Goal:** Use `GlideAjax`, `getXMLAnswer()`, and defensive JSON parsing.

**Real-world context:** When an agent selects a caller, the form should show the department and open-incident count immediately without a page reload.

**Steps**

1. Create an **onChange** Client Script:
   - **Name:** `CAD Lab - Caller Context via GlideAjax`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Caller`
2. **Script:**

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CallerLookup');
    ga.addParam('sysparm_name', 'getCallerContext');
    ga.addParam('sysparm_user_id', newValue);

    ga.getXMLAnswer(function (answer) {
        if (!answer) {
            g_form.showFieldMsg('caller_id', 'No caller details returned.', 'warning');
            return;
        }

        var data;
        try {
            data = JSON.parse(answer);
        } catch (e) {
            console.error('CallerLookup returned invalid JSON');
            g_form.addErrorMessage('The caller lookup returned an invalid response.');
            return;
        }

        if (!data.ok) {
            g_form.showFieldMsg('caller_id', data.error || 'Lookup failed.', 'error');
            return;
        }

        if (!data.found) {
            g_form.showFieldMsg('caller_id', 'User record not found.', 'warning');
            return;
        }

        g_form.showFieldMsg(
            'caller_id',
            data.department + ' · ' + data.openIncidents + ' open incident(s)',
            'info'
        );

        if (data.vip) {
            g_form.addInfoMessage('VIP caller selected.');
        }
    });
}
```

3. Save.
4. Open an incident and change Caller to a user with a department and at least one open incident.

**Expected result:** The department and open count appear under the Caller field after a short delay. The browser remains responsive.

**If it doesn't work:** If the callback receives `null`, check **Client callable**, the Script Include name, and `sysparm_name`. If the count is zero unexpectedly, confirm the selected user has active incidents as the caller.

**Challenge:** Add a correlation ID as the third `getXMLAnswer()` argument and log it on both the client and the server.

---

### Scenario 5: Secure the endpoint and test an end user

**Goal:** Prove that a client-callable Script Include is a public server endpoint and must authorize callers.

**Real-world context:** A developer assumes the form's role check is enough. A user can call the Script Include directly from the browser console, bypassing the form. The server must check authorization itself.

**Steps**

1. Add an explicit role gate at the top of `getCallerContext`:

```javascript
getCallerContext: function () {
    if (!gs.hasRole('itil')) {
        return JSON.stringify({
            ok: false,
            error: 'Not authorized'
        });
    }

    // ... existing logic ...
}
```

2. Save.
3. Impersonate a user without the `itil` role (for example, an end user with only `snc_external` or no roles).
4. Open an incident and change Caller. Even if the field is editable, the lookup returns the "Not authorized" message.

**Expected result:** An authorized ITIL user sees the department and count. An unauthorized user sees "Not authorized" and no user data.

**If it doesn't work:** If the unauthorized user still sees data, the role check is missing or placed after the query. If the authorized user is blocked, confirm the role name and test as an ITIL user.

> **Why this matters:** Admin often passes `gs.hasRole()` for every role. Test with a realistic non-admin account to see the actual gate.

**Challenge:** Replace `GlideRecord` with `GlideRecordSecure` for the user lookup and explain the difference in ACL enforcement.

---

### Scenario 6: Interview code-review drill

**Goal:** Identify production and interview-level mistakes in a short Business Rule.

**Real-world context:** Technical interviews often show a snippet and ask, "What is wrong here?" The ability to spot recursion, client-side assumptions, and authorization gaps matters more than memorizing definitions.

**Snippet:**

```javascript
(function executeRule(current, previous) {
    current.setValue('state', '7');
    current.update();

    var caller = new GlideRecord('sys_user');
    caller.get(current.getValue('caller_id'));

    if (g_user.hasRole('itil')) {
        current.setValue('u_closed_by_itil', 'true');
    }

    gs.addInfoMessage('Closed by ' + g_user.getFullName());
})(current, previous);
```

**Steps**

1. Write down every problem you can find before scrolling.
2. Compare with the list below.
3. Rewrite the rule correctly.

**Problems and fixes:**

| # | Problem | Why it is wrong | Fix |
|---|---|---|---|
| 1 | `current.update()` in a Business Rule | If the rule is Before, it recurses; if After, it starts a second write | Remove it; modify `current` and let the save complete |
| 2 | `g_user` in a server-side rule | `g_user` is client-side and undefined on the server | Use `gs.getUser()` / `gs.hasRole()` / `gs.getUserDisplayName()` |
| 3 | `gs.addInfoMessage()` in a background context | If the rule is Async, no user sees it | Use a log, notification, or record field |
| 4 | `caller.get(...)` with a possibly empty value | A missing caller returns false and the code still proceeds | Guard with `if (callerId)` and `if (caller.get(callerId))` |
| 5 | No authorization check for the close | Any caller who reaches the rule can close the record | Add a server-side role/ACL check in the Before rule |
| 6 | `previous` is unused and unguarded | Not a bug here, but the signature suggests After logic | Choose Before or After deliberately and document why |
| 7 | Custom field `u_closed_by_itil` may not exist | The write fails or is ignored | Verify the field or remove the example |

**Corrected version (Before Update, with server checks):**

```javascript
(function executeRule(current, previous /* null when async */) {
    if (!gs.hasRole('itil')) {
        gs.addErrorMessage('Only ITIL users can close incidents.');
        current.setAbortAction(true);
        return;
    }

    current.setValue('state', '7');
    // No update(): the save that triggered this rule persists the change.
})(current, previous);
```

**Expected result:** You can explain each problem in one sentence and write a version that does not recurse, does not use client globals, and authorizes the action.

**If it doesn't work:** If you missed items, review the Business Rules and GlideUser lessons. The goal is not a perfect first pass; it is a repeatable review checklist.

**Challenge:** Add a check that requires close notes and a caller before closing, and explain which checks belong in the filter versus the script.

---

### Final checklist

- [ ] I built a class Script Include with focused methods.
- [ ] I called it from a Before Business Rule.
- [ ] I built a client-callable `AbstractAjaxProcessor`.
- [ ] I called it with `getXMLAnswer()` and parsed JSON.
- [ ] I added server-side authorization and tested an end user.
- [ ] I identified recursion, client-global, and authorization bugs in a snippet.
- [ ] I can explain why client-side checks are not security.
- [ ] I can explain the difference between an action and a Script Include.

---

### Extra practice

1. **Inheritance.** Create a `BaseIntegration` Script Include and a `VendorIntegration` that extends it with `Object.extendsObject()`.
2. **Payload size.** Compare the `CallerLookup` response with a `g_form.getReference()` lookup and measure the difference in fields returned.
3. **No `getXMLWait()`.** Rewrite any synchronous AJAX example you find in old code to use `getXMLAnswer()`.
4. **Scope test.** Set `CallerLookup` to "This application scope only" and explain what breaks.
5. **Mock interview.** Answer the 20 Business Rule questions aloud, then review the ones you stumbled on.

---

### What to review next

The final module covers **Flow Designer and Knowledge Management**. You will build record-triggered and scheduled flows, a reusable approval subflow, and a knowledge article lifecycle with user criteria.
