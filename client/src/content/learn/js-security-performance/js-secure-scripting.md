---
title: "Secure Scripting Practices"
description: "Validate untrusted input, avoid injection and dynamic code, protect secrets, and use the script sandbox and least privilege correctly."
difficulty: "Advanced"
order: 4
tags: ["ServiceNow", "JavaScript", "Security", "Input Validation", "Script Sandbox"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Secure Scripting Practices

Most ServiceNow security guidance is about configuration: ACLs, roles, scope, and authentication. This lesson is about the code itself. A script can undo a good ACL by building a query from raw input, exposing a secret in a log, or evaluating a string as code.

The goal is not to turn every script into a security product. It is to recognize the handful of patterns that cause real incidents and to replace them with safer ones.

## Treat every input as untrusted

Input arrives from more places than a form:

- Request parameters and headers in a scripted REST API.
- Record fields populated by users, imports, or integrations.
- System properties that an administrator can edit.
- Response bodies from external APIs.
- Attachments and uploaded files.
- URL fragments and query strings.
- Data from another application scope.

Validate at the boundary where the data enters your code. Do not assume that an internal caller is safe, and do not assume that a value is valid because a client script checked it.

A validation helper keeps the rules in one place:

```javascript
function requireIncidentNumber(value) {
    var number = String(value || '').trim();

    if (!/^INC\d{7,}$/.test(number)) {
        throw new Error('Invalid incident number.');
    }

    return number;
}
```

For a REST resource, convert the error into a 400. For a Business Rule, abort the action and log a useful message. The validation rule is the same; the response differs by surface.

## Do not build queries from raw strings

`GlideRecord.addQuery()` takes a field, an operator, and a value. It handles the value safely. `addEncodedQuery()` takes the platform's encoded query language, where the caller controls the structure of the query.

```javascript
// Dangerous: the caller controls the query structure
var gr = new GlideRecord('incident');
gr.addEncodedQuery(request.queryParams.sysparm_query);
gr.query();
```

A caller can add conditions, change the sort, or exploit the documented behavior where invalid encoded query terms are dropped. The result may be more rows than the endpoint intended to expose.

Prefer explicit filters:

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('active', true);

if (request.queryParams.state) {
    gr.addQuery('state', request.queryParams.state);
}
```

If the API must support a filter language, map named parameters to known fields and operators:

```javascript
var allowedFilters = {
    state: 'state',
    priority: 'priority',
    assignment_group: 'assignment_group'
};

Object.keys(allowedFilters).forEach(function (name) {
    if (request.queryParams[name]) {
        gr.addQuery(allowedFilters[name], request.queryParams[name]);
    }
});
```

Never concatenate user input into an encoded query, even with escaping. Allowlist the field names and validate the values.

## Validate dynamic table and field names

A query built from a user-supplied table or field name is a different injection path:

```javascript
// Dangerous: the caller chooses the table
var gr = new GlideRecord(request.queryParams.table);
```

A user can point the query at a table they should not see, or at a table your code does not expect. Use an allowlist:

```javascript
var allowedTables = {
    incident: 'incident',
    problem: 'problem',
    change_request: 'change_request'
};

var table = allowedTables[request.queryParams.table];

if (!table) {
    response.setError(new sn_ws_err.BadRequestError('Unsupported table.'));
    return;
}

var gr = new GlideRecordSecure(table);
```

The same rule applies to field names used in `setValue()`, `orderBy()`, and report definitions.

## Avoid dynamic code execution

`eval()` and `new Function()` turn a string into code. If any part of that string is influenced by a user, you have created a code injection path. They also make code harder to read, debug, and scan.

```javascript
// Avoid
eval(userExpression);
```

If you need to select behavior, use a lookup table of functions:

```javascript
var handlers = {
    close: function (gr) {
        gr.setValue('state', 7);
    },
    reassign: function (gr, groupId) {
        gr.setValue('assignment_group', groupId);
    }
};

var handler = handlers[action];

if (!handler) {
    throw new Error('Unsupported action.');
}

handler(gr);
```

This is safer, testable, and explicit about what the script can do.

## Protect secrets

Secrets include passwords, API keys, OAuth client secrets, private keys, and tokens. They do not belong in:

- Script Includes.
- Client scripts.
- System properties that ordinary users can read.
- Logs.
- Error messages.
- Source control.

Use the platform's credential and authentication profile records for outbound integrations. If a secret must be read by code, read it at the point of use and never write it to a log or a record.

```javascript
// Do not log the request headers; they may contain Authorization
gs.error('Outbound request failed for endpoint ' + endpoint);
```

When you troubleshoot, log the status, a correlation ID, and a redacted message. Do not log the full request or response body unless you have confirmed it contains no personal data or secrets.

## Do not trust the client

A client script can enforce a friendly rule:

```javascript
function onSubmit() {
    if (g_form.getValue('short_description').length < 10) {
        g_form.showFieldMsg('short_description', 'Too short', 'error');
        return false;
    }
}
```

That improves the user experience. It does not enforce the rule. A list edit, an import, a REST call, or a background script can bypass the form entirely.

Enforce the rule on the server:

```javascript
(function executeRule(current, previous) {
    var description = current.getValue('short_description') || '';

    if (description.trim().length < 10) {
        current.setAbortAction(true);
        gs.addErrorMessage('Short description must be at least 10 characters.');
    }
})(current, previous);
```

Use both: the client script for feedback, the server rule for control. Never put a secret or an authorization decision in a client script.

## Encode output for its destination

Validation checks whether input is acceptable. Encoding makes it safe for a specific output context.

- For a URL path or query value, use `encodeURIComponent()`.
- For HTML, use the platform's output-encoding helpers or a templating mechanism that escapes by default. Do not concatenate raw record values into an HTML string.
- For JSON, build an object and use `JSON.stringify()`; do not assemble JSON with string concatenation.

```javascript
var url = 'https://api.example.com/incidents/' + encodeURIComponent(number);
```

If a value is displayed in a UI page, portal widget, or email, confirm that the rendering layer escapes it. A value that is safe in a JSON response may be dangerous in HTML.

## Be careful with outbound requests

An endpoint built from user input can become a server-side request forgery (SSRF) vector: the user chooses where the instance sends a request, including internal addresses.

- Do not let a user supply an arbitrary URL.
- Use a configured REST Message record with a fixed endpoint.
- If the endpoint must vary, allowlist the hosts.
- Restrict redirects with `setAllowedRedirectURIs()` where appropriate.
- Set a timeout so a malicious or broken endpoint cannot hold the transaction open.

```javascript
var allowedBaseUrls = [
    'https://api.example.com/v1/',
    'https://status.example.com/v1/'
];

var allowed = allowedBaseUrls.some(function (base) {
    return endpoint.indexOf(base) === 0;
});

if (!allowed) {
    throw new Error('Endpoint is not in the allowed list.');
}
```

Compare against a full origin and path prefix, not a substring or a bare domain name. A check like `endpoint.indexOf('api.example.com') !== -1` accepts `https://api.example.com.evil.test/`. If you need to parse a URL, use a parser that is available and tested in your release; do not hand-roll host validation with regular expressions.

## Use the script sandbox for untrusted scripts

The script sandbox evaluator limits the APIs available to scripts that are not fully trusted. The documentation describes it as helping prevent the execution of untrusted scripts by restricting methods.

Scripts in the sandbox cannot use methods such as:

- `GlideRecord.insert()`, `update()`, `deleteRecord()`, `deleteMultiple()`, and `updateMultiple()`.
- `gs.eventQueue()`, `gs.getProperty()`, `gs.setProperty()`, and session message methods.
- Several `GlideDateTime` mutation methods.

The sandbox is not a general-purpose replacement for code review. It is a control for specific scenarios where a script must run with reduced capabilities. Do not enable sandbox access on a Script Include unless the include is designed for it; enabling it widens the surface area.

## Fail safely

Error handling is a security control when it prevents information disclosure and unsafe continuation.

- Catch expected failures and return a safe message.
- Log the detail on the server, not in the response.
- Do not continue with partial data after a failed parse.
- Do not expose stack traces, queries, or internal identifiers to an external caller.
- Abort a record operation when validation fails.

```javascript
try {
    payload = JSON.parse(raw);
} catch (e) {
    gs.warn('Rejected malformed JSON payload.');
    response.setError(new sn_ws_err.BadRequestError('Request body must be valid JSON.'));
    return;
}
```

## Use least privilege

A script runs with the permissions of its context. That context should be the least powerful identity that can do the job.

- Scheduled Jobs have a **Run as** user. Do not default to admin.
- Integration users should have only the roles and table access the integration needs.
- Client-callable Script Includes should have an ACL and should not assume the caller is trusted.
- Outbound integrations should use a dedicated credential profile, not a personal account.

Least privilege limits the damage of a bug. If a query accidentally loses a filter, a least-privileged user may see fewer rows rather than the entire table.

## Review checklist

- [ ] Is every external input validated at the boundary?
- [ ] Are queries built with `addQuery()` and allowlisted fields, not raw encoded strings?
- [ ] Are table and field names allowlisted?
- [ ] Is `eval()` or `new Function()` used? If so, why?
- [ ] Are secrets stored in credential records, not code or logs?
- [ ] Is server-side validation present for every client-side rule that matters?
- [ ] Is output encoded for its destination?
- [ ] Are outbound endpoints fixed or allowlisted, with a timeout?
- [ ] Is the script sandbox used only where appropriate?
- [ ] Do errors avoid leaking internals?
- [ ] Does the script run as a least-privileged user?
- [ ] Has the code been tested with malicious and malformed input?

## Key takeaways

- Treat request data, record fields, properties, and external responses as untrusted.
- Use `addQuery()` with allowlisted fields; never build encoded queries from raw input.
- Allowlist dynamic table and field names.
- Avoid `eval()` and `new Function()`; use explicit handler maps.
- Keep secrets in credential records and out of logs and client scripts.
- Enforce security rules on the server; client validation is only feedback.
- Encode output for its destination.
- Restrict outbound endpoints and redirects; set timeouts.
- Use the script sandbox only for scripts designed for it.
- Fail safely and avoid leaking internals.
- Run with least privilege.

## Check your understanding

1. Why is `addEncodedQuery(userInput)` dangerous even if the input is escaped?
2. Why is a client-side validation rule not a security control?
3. What is the risk of `new GlideRecord(userSuppliedTable)`?
4. Why should secrets not be stored in a system property?
5. What does the script sandbox restrict, and what does it not replace?
6. Why is an allowlist safer than a blocklist for outbound hosts?
7. What should an error response tell the caller, and what should it never tell them?

## Official documentation

- [Script sandbox evaluator](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-sandbox.html)
- [Client scripts](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-scripts.html)
- [Client script best practices](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
- [RESTMessageV2 API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_RESTMessageV2API.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
