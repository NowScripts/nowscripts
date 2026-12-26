---
title: "Integration Security and Scope"
description: "Secure inbound and outbound integrations with least-privilege users, ACLs, credential profiles, validated input, and scope-aware code."
difficulty: "Advanced"
order: 4
tags: ["ServiceNow", "JavaScript", "Security", "Integration", "ACLs", "Application Scope"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Integration Security and Scope

An integration is a trust boundary. Data crosses from a system you control to one you may not, and requests arrive from clients you may not be able to identify. Most integration incidents are not caused by a broken API call. They are caused by an integration that was given too much access, trusted its input, or leaked data in an error message.

This lesson covers the security decisions on both sides of the boundary, plus the application-scope rules that determine whether your code can even see the records it needs.

## Authentication is not authorization

Two questions are often conflated:

- **Authentication:** who is making the request?
- **Authorization:** what is that identity allowed to do?

A valid token or password proves identity. It does not prove that the caller should read a specific incident, update a specific field, or delete a record. Both inbound and outbound integrations need an authorization model.

For inbound scripted REST APIs, the platform applies ACLs based on the requesting user. For outbound calls, the remote system decides what your integration user may do. In both cases, the integration should run as a dedicated, least-privileged identity, not as an administrator.

## Inbound: secure the scripted REST API

### Require authentication and authorization

The scripted REST good-practices documentation is direct:

- Require authentication to access the API.
- Require authorization to access data.
- Use `GlideRecordSecure` so the data ACLs apply to the requesting user.
- Require stricter ACLs for POST, PUT, and DELETE than for GET.
- Test both authentication and authorization before release.

A scripted REST API can define **default ACLs** that apply to all resources. Individual resources can override the parent settings. Use the service-level ACL for the common requirement, and a stricter resource ACL for write operations.

```text
Service: Incident API
  Default ACL: x_myapp_api_read

Resource: GET /incidents/{number}
  ACL: inherits x_myapp_api_read

Resource: POST /incidents
  ACL: x_myapp_api_create

Resource: DELETE /incidents/{number}
  ACL: x_myapp_api_delete
```

The exact ACL names are yours to define. The point is that reading, creating, and deleting are separate permissions, not one blanket "API access" role.

### Use GlideRecordSecure

`GlideRecord` does not automatically enforce record ACLs. `GlideRecordSecure` is a subclass that performs the same operations while enforcing ACLs.

```javascript
var gr = new GlideRecordSecure('incident');

if (!gr.get('number', number)) {
    response.setError(new sn_ws_err.NotFoundError('Incident not found.'));
    return;
}

return {
    number: gr.getValue('number'),
    short_description: gr.getValue('short_description')
};
```

Two limits to remember:

- `GlideRecordSecure` enforces standard read/write ACLs, not query ACLs by default. If the query itself must honor query ACLs, use the documented query-access methods in addition.
- When writing through `GlideRecordSecure`, fields the user cannot write may be set to `NULL`. Check the result if a field is required.

### Validate every input

An API parameter is untrusted input, even when the caller is a trusted partner. Validate:

- **Path parameters:** expected format, length, and characters.
- **Query parameters:** allowed field names and operators.
- **Body:** content type, JSON syntax, required fields, field types, and size.
- **Headers:** required headers, content types, and any correlation IDs.

```javascript
(function process(request, response) {
    var number = String(request.pathParams.number || '').trim();

    if (!/^INC\d{7,}$/.test(number)) {
        response.setError(new sn_ws_err.BadRequestError(
            'The incident number must look like INC0010001.'
        ));
        return;
    }

    // ...
})(request, response);
```

Do not build an encoded query from raw input:

```javascript
// Dangerous: the caller controls the query
gr.addEncodedQuery(request.queryParams.sysparm_query);
```

A caller can add conditions, change the sort, or exploit the documented behavior where invalid encoded query terms are dropped. If the API supports filtering, map named parameters to known fields:

```javascript
var allowedStates = ['1', '2', '3', '6', '7'];

if (request.queryParams.state && allowedStates.indexOf(request.queryParams.state) === -1) {
    response.setError(new sn_ws_err.BadRequestError('Unsupported state filter.'));
    return;
}

if (request.queryParams.state) {
    gr.addQuery('state', request.queryParams.state);
}
```

### Limit what you return

Return the fields the consumer needs, not the whole record. A full record can expose internal notes, personal data, assignment details, or fields the consumer has no business seeing.

```javascript
return {
    number: gr.getValue('number'),
    short_description: gr.getValue('short_description'),
    state: gr.getDisplayValue('state'),
    priority: gr.getDisplayValue('priority')
};
```

If a field is sensitive, do not include it by default. Add a separate, more strictly authorized endpoint if the consumer genuinely needs it.

### Fail without leaking

An error message should help the caller fix the request without revealing internals. Avoid:

- Stack traces.
- SQL or encoded queries.
- Internal sys_ids the caller should not know.
- The existence of records the caller cannot read.
- Server paths, class names, or credentials.

A 404 for a record the user cannot read is safer than a 403 that confirms the record exists. That is a deliberate trade-off in many security models; document it so support staff do not treat it as a bug.

### Control request size and content type

The platform lets you control allowed content types and maximum request size for a scripted REST API. Use those settings. A JSON endpoint does not need to accept multipart uploads, and an endpoint that expects a small payload should not accept an arbitrarily large one.

### Protect write operations

For POST, PUT, PATCH, and DELETE:

- Require a stricter ACL than GET.
- Validate that the caller may modify the specific record, not just the table.
- Check state transitions. Do not let an API move a closed incident back to new without a rule.
- Use idempotency keys or natural unique keys for create operations that may be retried.
- Log who changed what, when, and through which integration.

## Outbound: protect credentials and data

### Use credential and authentication profiles

Prefer a stored authentication profile over hard-coded credentials:

```javascript
var sm = new sn_ws.RESTMessageV2('Vendor API', 'post');
sm.setAuthenticationProfile('oauth2', 'oauth_profile_sys_id');
```

The documentation supports basic and OAuth 2.0 profiles. `setBasicAuth()` overrides the record's basic authentication values, which is useful for testing but easy to misuse in production.

If you must handle a secret in code, read it from a secure store, use it immediately, and never log it. Do not put it in a script, a system property visible to users, or an error message.

### Set a timeout and handle failure

A security control that is often overlooked is availability. An outbound call without a timeout can hold a transaction open, consume a worker, and degrade the instance. Set `setHttpTimeout()` and handle both transport failures and HTTP errors.

```javascript
sm.setHttpTimeout(10000);

try {
    var response = sm.execute();

    if (response.haveError()) {
        gs.error('Outbound call failed: ' + response.getErrorMessage());
        return;
    }

    if (response.getStatusCode() >= 400) {
        gs.error('Outbound call returned HTTP ' + response.getStatusCode());
        return;
    }
} catch (e) {
    gs.error('Outbound call threw before a response: ' + e.message);
}
```

### Validate the response

The remote system is also untrusted. Validate:

- The HTTP status.
- The content type, if it matters.
- The JSON structure and required fields.
- Field lengths and value ranges before writing to a record.
- That references point to records the integration user can actually access.

Do not write arbitrary response keys to a record. Map an explicit allowlist of fields.

### Control redirects

`setAllowedRedirectURIs()` restricts the URIs an outbound REST message may be redirected to. The documentation describes it as reducing security concerns and helping prevent URL redirect attacks that send users to malicious sites. Use it when the endpoint or its redirects are not fully under your control.

### Route private endpoints through a MID Server

For endpoints inside a private network, use `setMIDServer()`. The MID Server becomes the network boundary. The instance does not need direct access to the private network, and the target only needs to trust the MID Server's network path.

### Do not log secrets

Outbound HTTP logs can include headers and bodies. Before enabling `setLogLevel('all')`, confirm that the request does not contain tokens, passwords, or personal data. Use `basic` or `elevated` for routine troubleshooting and turn verbose logging off when you are done.

## Application scope

Application scope controls which application owns a script and which other applications can see it. It is a security and maintainability boundary, not just a packaging detail.

Key rules:

- A scoped application cannot see another application's tables or scripts unless they are explicitly accessible.
- Global APIs are reached from scoped code with the `global.` prefix. For example, `global.GlideQuery`, `global.AbstractAjaxProcessor`.
- A Script Include has an **Accessible from** setting: **All application scopes** or **This application scope only**.
- Tables and database views used by an event must be in the same scope as the event.
- A REST Message record that is not visible because of scope causes the `RESTMessageV2` constructor to throw.

When an integration works in a global scope but fails in a scoped app, check:

1. Is the table accessible from the current scope?
2. Is the Script Include marked **Accessible from: All application scopes**?
3. Does the code use the `global.` prefix for global APIs?
4. Is the REST Message record in a scope the caller can see?
5. Is the event registry entry in the same scope as its table?

Do not widen scope just to make an error disappear. Widening access increases the attack surface and makes upgrades harder. Fix the dependency instead.

## A security review checklist

**Inbound**

- [ ] Is the API authenticated?
- [ ] Is each resource authorized separately, with stricter ACLs for writes?
- [ ] Does the script use `GlideRecordSecure`?
- [ ] Are path, query, and body inputs validated?
- [ ] Are filters mapped to an allowlist instead of raw encoded queries?
- [ ] Does the response include only necessary fields?
- [ ] Are errors free of stack traces and internal identifiers?
- [ ] Are content type and request size limited?
- [ ] Are create operations safe to retry?

**Outbound**

- [ ] Are credentials stored in an authentication profile?
- [ ] Is the timeout explicit?
- [ ] Are transport failures and HTTP errors handled separately?
- [ ] Is the response validated before it is written to a record?
- [ ] Are redirects restricted where appropriate?
- [ ] Is private traffic routed through a MID Server?
- [ ] Are secrets excluded from logs?

**Scope and testing**

- [ ] Does the code work in its intended scope?
- [ ] Are cross-scope dependencies explicit and minimal?
- [ ] Has the integration been tested as its real user?
- [ ] Has it been tested as a user who should be denied?
- [ ] Is there an audit trail for writes?

## Key takeaways

- Authentication proves identity; authorization decides what the identity may do.
- Scripted REST APIs respect platform ACLs; use service and resource ACLs and `GlideRecordSecure`.
- Validate all input and never build encoded queries from raw caller input.
- Return only the fields the consumer needs and keep errors free of internals.
- Use stricter ACLs for write operations and make creates safe to retry.
- Store outbound credentials in authentication profiles, not in code.
- Set timeouts, handle transport and HTTP failures separately, and validate responses.
- Restrict redirects and route private endpoints through a MID Server.
- Application scope limits what code can see; fix dependencies instead of widening scope.
- Test as the real integration user and as a denied user.

## Check your understanding

1. Why is authentication not enough to authorize an API call?
2. What does `GlideRecordSecure` enforce, and what does it not enforce by default?
3. Why is `addEncodedQuery(request.queryParams.sysparm_query)` dangerous?
4. Why should an outbound integration not run as an administrator?
5. What does `setAllowedRedirectURIs()` protect against?
6. Why might a scoped app fail to see a table or Script Include that works in global scope?
7. Why is a 404 sometimes safer than a 403?

## Official documentation

- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
- [Create a scripted REST API](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTService.html)
- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [ACL rule types](https://www.servicenow.com/docs/r/australia/platform-security/access-control/acl-rule-types.html)
- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
- [RESTMessageV2 API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_RESTMessageV2API.html)
- [REST API HTTP response codes](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_RESTAPIHTTPResponseCodes.html)
