## Hands-On Lab: Business Rules (Part 2)

**Module:** Async Rules, Display Rules, Data Transferring · **Time:** 110–140 minutes · **Level:** Intermediate
**What you need:** A ServiceNow PDI with admin access and the completed Async, Display, and Data Transferring lessons.

This lab moves work off the user's transaction, prepares server data for form load, and connects the browser to the server. You will build an async audit, prove that background failures do not block a save, pass VIP data through `g_scratchpad`, and replace a heavy reference lookup with `GlideAjax`.

> [!TIP]
> Async rules do not run instantly. After triggering one, wait a few seconds and refresh the log or `sys_trigger` list. If nothing appears, check that the rule is **Active**, set to **Async**, and matches the record's operation.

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

| # | Scenario | Mechanism | Time |
| --- | --- | --- | --- |
| 1 | Async audit on P1 insert | Async Business Rule | 15 min |
| 2 | Prove an async failure does not block the save | Async + try/catch | 20 min |
| 3 | VIP banner from server data | Display Rule + `g_scratchpad` | 20 min |
| 4 | Open problem count on the form | Display Rule + `GlideAggregate` | 20 min |
| 5 | Department lookup after Caller changes | `GlideAjax` | 25 min |
| 6 | Session flag that survives navigation | `putClientData()` | 20 min |

---

### Scenario 1: Async audit on P1 insert

**Goal:** Queue server work that runs after the user's transaction.

**Real-world context:** Every new P1 incident must be recorded in an external audit system. The external system is slow and occasionally unavailable, so the agent's save must not wait for it.

**Steps**

1. Create a Business Rule:
   - **Name:** `CAD Lab - Async P1 Audit`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `async`
   - **Insert:** checked
   - **Filter Conditions:** `[Priority] [is] [1 - Critical]`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var LOG = '[CAD][asyncP1Audit]';
    gs.info('{0} Start for {1}', LOG, current.getValue('number'));

    // Simulate an external audit call.
    var payload = {
        number: current.getValue('number'),
        priority: current.getValue('priority'),
        caller: current.getDisplayValue('caller_id'),
        createdAt: current.getValue('sys_created_on')
    };

    gs.info('{0} Payload: {1}', LOG, JSON.stringify(payload));
    gs.info('{0} Complete for {1}', LOG, current.getValue('number'));
})(current, previous);
```

3. Save and activate.
4. Create a P1 incident.
5. Immediately check **Application Logs** for `[CAD][asyncP1Audit]`, then check `sys_trigger` for a queued job.

**Expected result:** The incident saves immediately. The audit log appears shortly afterward, and `sys_trigger` shows the queued async job. The user did not wait for the payload work.

**If it doesn't work:** If the log appears before the form finishes saving, that is expected for a fast async job; the important point is that it runs outside the user's transaction. If no log appears, confirm the rule is `async` and the priority filter matches.

**Challenge:** Add a timestamp to the payload and compare it with the incident's `sys_created_on` to show the delay.

---

### Scenario 2: Prove an async failure does not block the save

**Goal:** Observe failure isolation between the user's transaction and background work.

**Real-world context:** A developer worries that a broken integration will stop agents from saving incidents. Async is designed so that the save is already committed before the background work runs.

**Steps**

1. Create an Async Business Rule:
   - **Name:** `CAD Lab - Async Failure Isolation`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `async`
   - **Insert:** checked
   - **Filter Conditions:** `[Short description] [contains] [ASYNC_FAIL_TEST]`
2. **Script (intentionally fails):**

```javascript
(function executeRule(current, previous /* null when async */) {
    gs.info('[CAD][asyncFail] About to fail for {0}', current.getValue('number'));
    throw new Error('Simulated downstream failure');
})(current, previous);
```

3. Save and activate.
4. Create an incident with Short description containing `ASYNC_FAIL_TEST`.
5. Check that the incident exists and inspect **Application Logs** for the error.

**Expected result:** The incident is saved successfully. The async job fails in the background and logs an error; the agent is not blocked and the record is not rolled back.

**If it doesn't work:** If the save is blocked, the rule may accidentally be **After** rather than **Async**. If no error appears, wait a few seconds and refresh the log.

6. Now fix the rule with a try/catch:

```javascript
(function executeRule(current, previous /* null when async */) {
    try {
        throw new Error('Simulated downstream failure');
    } catch (ex) {
        gs.error('[CAD][asyncFail] Handled for {0}: {1}',
            current.getValue('number'), ex.getMessage());
    }
})(current, previous);
```

**Expected result after the fix:** The job completes, logs a handled error, and no unhandled exception appears.

**Challenge:** Add a bounded retry counter using a custom field or an external log record, and explain why an unbounded retry is dangerous.

---

### Scenario 3: VIP banner from server data

**Goal:** Preload a server-calculated flag without a client round trip.

**Real-world context:** When a VIP caller's incident opens, the form should show an executive-support banner immediately. A `GlideAjax` call on every load would add latency for a value the server already knows.

**Steps**

1. Create a **Display** Business Rule:
   - **Name:** `CAD Lab - VIP Scratchpad`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `display`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var session = gs.getSession();

    g_scratchpad.caller_is_vip = current.caller_id.vip.toString();
    g_scratchpad.caller_name = current.caller_id.getDisplayValue();
    g_scratchpad.caller_tier = current.caller_id.u_support_tier.toString();
})(current, previous);
```

3. Save.
4. Create an **onLoad** Client Script:
   - **Name:** `CAD Lab - VIP Banner`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
5. **Script:**

```javascript
function onLoad() {
    if (g_scratchpad.caller_is_vip === 'true') {
        g_form.addInfoMessage(
            'VIP caller: ' + g_scratchpad.caller_name +
            '. Follow the executive support procedure.'
        );
    }

    if (g_scratchpad.caller_tier === 'platinum') {
        g_form.setLabelOf('short_description', 'Executive summary');
    }
}
```

6. Save both records and open an incident whose caller has **VIP** checked.

**Expected result:** The banner appears immediately on form load, with the caller's name. Platinum callers see the label change. There is no visible delay from a server call.

**If it doesn't work:** If `g_scratchpad` is undefined, the Display rule is inactive or did not run. If the flag is always false, confirm the caller's VIP field is actually checked. Remember that `g_scratchpad` is rebuilt on each form load.

**Challenge:** Add a JSON payload with department and open-problem count, parse it in `onLoad`, and display a single combined message.

---

### Scenario 4: Open problem count on the form

**Goal:** Use an aggregate query in a Display rule and pass a compact result to the client.

**Real-world context:** Agents should see whether the caller has open problems before they resolve an incident. Counting with a `GlideRecord` loop in a Client Script is impossible; counting in a Display rule is a single server-side query.

**Steps**

1. Create a **Display** Business Rule:
   - **Name:** `CAD Lab - Caller Context Scratchpad`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `display`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var callerId = current.getValue('caller_id');
    var openProblems = 0;

    if (callerId) {
        var ga = new GlideAggregate('problem');
        ga.addQuery('caller_id', callerId);
        ga.addActiveQuery();
        ga.addAggregate('COUNT');
        ga.query();
        openProblems = ga.next()
            ? parseInt(ga.getAggregate('COUNT'), 10)
            : 0;
    }

    g_scratchpad.caller_context = JSON.stringify({
        vip: current.caller_id.vip.toString(),
        department: current.caller_id.department.getDisplayValue(),
        openProblems: openProblems
    });
})(current, previous);
```

3. Save.
4. Update the `onLoad` Client Script from Scenario 3 to parse the JSON:

```javascript
function onLoad() {
    var ctx = {};
    try {
        ctx = JSON.parse(g_scratchpad.caller_context || '{}');
    } catch (e) {
        console.error('Invalid caller context');
        return;
    }

    if (ctx.vip === 'true') {
        g_form.addInfoMessage('VIP caller from ' + ctx.department + '.');
    }

    if (ctx.openProblems > 0) {
        g_form.showFieldMsg(
            'caller_id',
            ctx.openProblems + ' open problem(s) for this caller.',
            'warning'
        );
    }
}
```

5. Open an incident for a caller with at least one active problem.

**Expected result:** The form shows the VIP banner (if applicable) and the open-problem count. Only one aggregate query runs for the form load.

**If it doesn't work:** If the count is zero but you expect problems, confirm the problem records use the same caller and are active. If `JSON.parse` fails, log the raw `g_scratchpad.caller_context` value in the browser console.

**Challenge:** Add a second aggregate for open incidents and compare the form-load time with and without it.

---

### Scenario 5: Department lookup after Caller changes

**Goal:** Build a client-callable Script Include and call it asynchronously from `onChange`.

**Real-world context:** The form should show the selected caller's department and VIP status as soon as the caller changes. The data must be fresh and must not freeze the browser.

**Steps**

1. Go to **System Definition > Script Includes** and click **New**.
2. Configure:
   - **Name:** `CADCallerAjax`
   - **Client callable:** checked
3. **Script:**

```javascript
var CADCallerAjax = Class.create();
CADCallerAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getCallerContext: function () {
        var userId = this.getParameter('sysparm_user_id');
        var result = { ok: true, found: false, department: '', vip: false };

        if (!userId) {
            result.ok = false;
            result.error = 'Missing user id';
            return JSON.stringify(result);
        }

        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            result.found = true;
            result.department = user.getDisplayValue('department');
            result.vip = user.getValue('vip') === '1';
        }

        return JSON.stringify(result);
    },

    type: 'CADCallerAjax'
});
```

4. Save.
5. Create an **onChange** Client Script:
   - **Name:** `CAD Lab - Caller Department Lookup`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onChange`
   - **Field name:** `Caller`
6. **Script:**

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === '') {
        return;
    }

    var ga = new GlideAjax('CADCallerAjax');
    ga.addParam('sysparm_name', 'getCallerContext');
    ga.addParam('sysparm_user_id', newValue);

    ga.getXMLAnswer(function (answer) {
        if (!answer) {
            return;
        }

        var data;
        try {
            data = JSON.parse(answer);
        } catch (e) {
            console.error('Invalid caller response');
            return;
        }

        if (!data.ok || !data.found) {
            g_form.showFieldMsg('caller_id', 'Caller details not found.', 'warning');
            return;
        }

        g_form.showFieldMsg(
            'caller_id',
            data.department + (data.vip ? ' · VIP' : ''),
            'info'
        );

        if (data.vip) {
            g_form.addInfoMessage('VIP caller selected.');
        }
    });
}
```

7. Save and open an incident. Change Caller to a user with a department.

**Expected result:** The department message appears after a short asynchronous delay. The browser remains responsive. No page reload occurs.

**If it doesn't work:** If the callback gets `null`, confirm **Client callable** is checked and `sysparm_name` matches `getCallerContext`. If nothing happens, check the browser console and **Application Logs** for a server error.

**Challenge:** Add a role check inside `getCallerContext` that returns an error for users without `itil`, then test with an impersonated end user.

---

### Scenario 6: Session flag that survives navigation

**Goal:** Compare session-scoped client data with form-scoped `g_scratchpad`.

**Real-world context:** A support program flag should follow the user across incident forms during the session, not just one form load. Session client data is the right transport for a small flag.

**Steps**

1. Create a **Display** Business Rule:
   - **Name:** `CAD Lab - Session Support Flag`
   - **Table:** `Incident [incident]`
   - **Advanced:** checked
   - **When:** `display`
2. **Script:**

```javascript
(function executeRule(current, previous /* null when async */) {
    var session = gs.getSession();

    // Overwrite each time so the value is not stale.
    session.putClientData(
        'cad_support_program',
        current.caller_id.u_support_program.toString()
    );
})(current, previous);
```

3. Save.
4. Create an **onLoad** Client Script:
   - **Name:** `CAD Lab - Read Session Flag`
   - **Table:** `Incident [incident]`
   - **UI Type:** `All`
   - **Type:** `onLoad`
5. **Script:**

```javascript
function onLoad() {
    var program = g_user.getClientData('cad_support_program');

    if (program === 'platinum') {
        g_form.addInfoMessage('Platinum support program: use the premium queue.');
    }

    console.log('Session support program: ' + program);
}
```

6. Save and open an incident for a caller with a support program value. Then navigate to a different incident without reloading the session and check the console.

**Expected result:** The banner appears on the first form. The value is available in the session for subsequent forms until it is overwritten or the session ends. `g_scratchpad` values, by contrast, would be rebuilt per form.

**If it doesn't work:** If the value is `null`, the Display rule may not have run or the key is misspelled. If the value is stale, the rule needs to overwrite it on each form load. Remember that client data is visible in the browser and is not secure storage.

**Challenge:** Clear the key with `gs.getSession().clearClientData('cad_support_program')` when the caller changes, and verify the banner disappears.

---

### Final checklist

- [ ] I built an Async rule and found its queued job.
- [ ] I proved an async failure does not block the save.
- [ ] I passed a VIP flag through `g_scratchpad`.
- [ ] I passed a JSON payload with an aggregate count.
- [ ] I built a client-callable Script Include.
- [ ] I called it with `getXMLAnswer()` and parsed JSON.
- [ ] I used `putClientData()` and `getClientData()`.
- [ ] I can explain `g_scratchpad` vs. session client data.

---

### Extra practice

1. **`getReference()` comparison.** Implement the caller lookup with `g_form.getReference()` and compare the payload size and code.
2. **Authorization test.** Add a role check to `CADCallerAjax` and call it as a user without the role.
3. **Payload envelope.** Standardize the AJAX response as `{ok, data, error}` and update the client parser.
4. **Async retry.** Add a retry count to an async integration and cap it at three attempts.
5. **Display rule performance.** Time a form load with and without the aggregate query in Scenario 4.

---

### What to review next

The next module covers **Script Includes and GlideAjax** in more depth, including inheritance, client-callable security, and interview-style Business Rule questions. The patterns from this lab are the foundation.
