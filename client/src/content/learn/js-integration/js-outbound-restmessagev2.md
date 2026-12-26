---
title: "Calling External APIs with RESTMessageV2"
description: "Send outbound REST requests from server-side JavaScript, handle responses and failures, and keep credentials and timeouts under control."
difficulty: "Intermediate"
order: 3
tags: ["ServiceNow", "JavaScript", "RESTMessageV2", "Outbound REST", "Integration"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Calling External APIs with RESTMessageV2

ServiceNow can call an external REST API from server-side JavaScript with the `RESTMessageV2` class in the `sn_ws` namespace. The same class is used whether you build the request entirely in code or start from a **REST Message** record configured by an administrator.

This lesson covers the outbound side of integration: constructing a request, sending it, reading the response, and failing safely.

## Two ways to create the message

**From a REST Message record:**

```javascript
var sm = new sn_ws.RESTMessageV2('Vendor Status API', 'get');
```

The record stores the endpoint, HTTP methods, authentication, headers, and body. You supply values for its variables at runtime. The documentation warns that the constructor can throw if the message record does not exist or is not visible because of scope.

**From an empty object:**

```javascript
var sm = new sn_ws.RESTMessageV2();
sm.setHttpMethod('get');
sm.setEndpoint('https://api.example.com/v1/status');
```

With the empty constructor you must set the method and endpoint yourself. This is useful for a quick call or a dynamic endpoint, but it puts more responsibility on your script.

For production integrations, prefer a REST Message record. It keeps the endpoint and authentication out of code, gives administrators a place to update the target, and works with credential and connection records.

## Building the request

Common methods:

| Method | Purpose |
| --- | --- |
| `setHttpMethod(method)` | Sets `GET`, `POST`, `PUT`, `PATCH`, or `DELETE` |
| `setEndpoint(url)` | Sets the request URL |
| `setQueryParameter(name, value)` | Appends `name=value` to the URL |
| `setRequestHeader(name, value)` | Sets an HTTP header |
| `setRequestBody(body)` | Sets the body for POST/PUT/PATCH |
| `setStringParameter(name, value)` | Fills a variable defined on the REST Message record |
| `setStringParameterNoEscape(name, value)` | Same, without escaping XML reserved characters |
| `setHttpTimeout(ms)` | Sets the response timeout in milliseconds |
| `setBasicAuth(user, pass)` | Sets basic auth headers directly |
| `setAuthenticationProfile(type, profileId)` | Uses a stored basic or OAuth 2.0 profile |
| `setMIDServer(name)` | Routes the request through a MID Server |
| `setLogLevel(level)` | Sets outbound HTTP logging to `basic`, `elevated`, or `all` |

A record-based GET:

```javascript
var sm = new sn_ws.RESTMessageV2('Vendor Status API', 'get');
sm.setStringParameter('ticket', 'INC0010001');
sm.setHttpTimeout(10000);

var response = sm.execute();
```

An empty-object POST:

```javascript
var sm = new sn_ws.RESTMessageV2();
sm.setHttpMethod('post');
sm.setEndpoint('https://api.example.com/v1/incidents');
sm.setRequestHeader('Content-Type', 'application/json');
sm.setRequestHeader('Accept', 'application/json');
sm.setRequestBody(JSON.stringify({
    short_description: 'VPN connection drops every 10 minutes',
    priority: 3
}));
sm.setHttpTimeout(10000);

var response = sm.execute();
```

### Variables and escaping

`setStringParameter()` fills a variable defined on the REST Message record and escapes XML reserved characters. `setStringParameterNoEscape()` does not escape them. Use the escaping version for normal text, and the no-escape version only when you are deliberately sending markup and have validated it.

The documentation notes that when you use `setRequestBody()`, variables in the body are not substituted from the REST message function record. You must put the final values in the body yourself. That is usually what you want for JSON: build an object and call `JSON.stringify()`.

### Timeouts

`setHttpTimeout()` sets how long the request waits for a response. Always set one. The default may be longer than your transaction can afford, and an external service that never responds can hold the transaction open until the platform kills it.

```javascript
sm.setHttpTimeout(10000); // 10 seconds
```

Choose a timeout based on the caller. A form transaction can tolerate less waiting than a scheduled job. If the external call can take minutes, it does not belong in a synchronous Business Rule.

## Sending the request

`execute()` sends the request and waits for a response:

```javascript
var response = sm.execute();
```

The documentation warns that `execute()` can throw if the HTTP connection times out or if there is a problem sending the request, such as an encryption or decryption failure for the password. That is separate from an HTTP error response: a 404 or 500 is a response, not an exception.

Always wrap the call:

```javascript
var response;
var status = 500;
var body = '';

try {
    response = sm.execute();
    status = response.getStatusCode();
    body = response.haveError() ? response.getErrorMessage() : response.getBody();
} catch (e) {
    gs.error('Outbound request failed before a response was received: ' + e.message);
}
```

`haveError()` distinguishes a transport-level problem from a normal response. `getStatusCode()` returns the HTTP status. `getBody()` returns the response body as a string.

### Asynchronous calls

`executeAsync()` sends the request without waiting for the provider's response:

```javascript
var sm = new sn_ws.RESTMessageV2('Vendor Status API', 'get');
var response = sm.executeAsync();
```

The instance does not wait for the response. The documentation suggests processing the response body in a separate Business Rule to take advantage of the asynchronous call. That means `executeAsync()` is not a way to get a response sooner; it is a way to not block the current transaction. You still need a mechanism to handle the result.

Use asynchronous calls when the caller does not need the result immediately. Do not use them when the next line of your script depends on the response body.

## Reading and validating the response

A typical pattern:

```javascript
(function callVendorStatus() {
    var sm = new sn_ws.RESTMessageV2('Vendor Status API', 'get');
    sm.setStringParameter('ticket', 'INC0010001');
    sm.setHttpTimeout(10000);

    var response;

    try {
        response = sm.execute();
    } catch (e) {
        gs.error('Vendor status request failed: ' + e.message);
        return;
    }

    var status = response.getStatusCode();
    var raw = response.haveError() ? response.getErrorMessage() : response.getBody();

    if (status < 200 || status >= 300) {
        gs.error('Vendor status returned HTTP ' + status + ': ' + raw);
        return;
    }

    var data;

    try {
        data = JSON.parse(raw);
    } catch (e) {
        gs.error('Vendor status returned invalid JSON: ' + raw);
        return;
    }

    if (!data || !data.status) {
        gs.error('Vendor status response is missing the status field.');
        return;
    }

    gs.info('Vendor status for INC0010001: ' + data.status);
})();
```

The important habits:

- Check the HTTP status before parsing the body.
- Treat the body as untrusted input. Parse it in a try/catch.
- Validate that the fields you need exist and have the expected type.
- Log enough to debug, but never log credentials or tokens.
- Return or throw on failure so the caller does not continue with incomplete data.

### Mapping the response to a record

If the response updates a record, separate the parsing from the write:

```javascript
function applyVendorStatus(incidentSysId, payload) {
    var gr = new GlideRecord('incident');

    if (!gr.get(incidentSysId)) {
        gs.warn('Incident not found: ' + incidentSysId);
        return false;
    }

    gr.setValue('u_vendor_status', payload.status);
    gr.setValue('u_vendor_updated_at', new GlideDateTime().getValue());
    gr.update();

    return true;
}
```

Keep field mapping explicit. Do not loop over the response object and write every key to the record. That lets an external system set fields you did not intend to expose.

## Authentication and secrets

The REST Message record supports authentication at the message level, and individual HTTP methods can override it. The documentation for creating a REST Message notes that outbound REST supports basic authentication and OAuth 2.0, and that mutual authentication is supported with basic authentication only.

For code:

- `setAuthenticationProfile('basic', profileId)` uses a Basic Auth Configuration record.
- `setAuthenticationProfile('oauth2', profileId)` uses an OAuth Entity Profile record.
- `setBasicAuth(user, pass)` sets the header directly.

Prefer a stored profile over hard-coded credentials. If you must use `setBasicAuth()`, do not put the password in the script. Read it from a secure source and never log it.

`setBasicAuth()` overrides basic authentication values defined on the REST Message record. That is useful for testing but dangerous in production if it bypasses the managed credential.

## MID Server and network boundaries

If the endpoint is inside a private network, use `setMIDServer('mid_server_name')` to route the request through an active MID Server. The instance must have an active MID Server with that name. This is an infrastructure decision: the MID Server needs network access to the target, and the target must trust the MID Server's network path.

## Where to call from

Outbound REST calls are synchronous unless you use `executeAsync()`. That makes the choice of execution surface important:

| Surface | Suitability |
| --- | --- |
| Before Business Rule | Poor. It delays the save and can block on a slow vendor. |
| After Business Rule | Poor for slow calls. Acceptable for a fast, non-critical call if the transaction can tolerate it. |
| Async Business Rule | Better. The user does not wait, but async rules have their own limits. |
| Scheduled Job | Good for batch or periodic calls. |
| Script action / event | Good for decoupled follow-up work. |
| Scripted REST API (inbound) | Acceptable when the API's contract is to return the vendor result. Set a short timeout. |

The platform's own guidance for integrations is to avoid making a user wait for an external system when the result is not needed for the save. If the call is required for validation, make the timeout short and handle failure explicitly.

## Logging and troubleshooting

`setLogLevel('basic' | 'elevated' | 'all')` controls outbound HTTP logging for the message and response. The documentation notes that this may not apply if the endpoint domain is excluded or if `glide.outbound_http_log.override` is true. Outbound requests are visible under **System Logs > Outbound HTTP Requests**.

Log:

- The endpoint (without credentials or query secrets).
- The HTTP method.
- The status code.
- A request identifier or correlation ID if the vendor supports one.
- The response body on failure, truncated if necessary.

Do not log:

- Authorization headers.
- Passwords or tokens.
- Full request bodies that contain personal data.
- Entire response bodies on success when they are large.

## A review checklist

- [ ] Is the endpoint and authentication stored in a REST Message record rather than hard-coded?
- [ ] Is there an explicit timeout?
- [ ] Is the call wrapped in try/catch for transport failures?
- [ ] Is the HTTP status checked before the body is parsed?
- [ ] Is the body parsed defensively and validated?
- [ ] Are credentials kept out of logs and code?
- [ ] Is the call in the right execution surface for its latency?
- [ ] Is a retry safe, or could it create duplicates?
- [ ] Is the response mapped to an explicit allowlist of fields?
- [ ] Is outbound logging enabled at an appropriate level for troubleshooting?

## Key takeaways

- `RESTMessageV2` lives in `sn_ws` and sends outbound REST requests from server-side JavaScript.
- Prefer a REST Message record for endpoint, authentication, headers, and body.
- Use `setStringParameter()` for record variables; it escapes XML reserved characters.
- Set an explicit HTTP timeout.
- `execute()` waits; `executeAsync()` does not, and requires separate response handling.
- `execute()` can throw on transport failures; HTTP error responses are returned normally.
- Check status, parse defensively, validate fields, and log without secrets.
- Use stored authentication profiles instead of hard-coded credentials.
- Route private-network endpoints through a MID Server.
- Do not put slow external calls in a form transaction.

## Check your understanding

1. What is the difference between a transport failure and an HTTP error response?
2. Why does `setRequestBody()` not substitute variables from the REST Message record?
3. When would you use `executeAsync()`, and what must you add to handle the result?
4. Why is `setBasicAuth()` with a literal password a bad practice?
5. Why should an outbound call not run in a before Business Rule?
6. What should you check before parsing the response body as JSON?

## Official documentation

- [RESTMessageV2 API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_RESTMessageV2API.html)
- [Create a REST message](https://www.servicenow.com/docs/r/australia/api-reference/web-services/t_ConfiguringARESTMessage.html)
- [Direct RESTMessageV2 example](https://www.servicenow.com/docs/r/australia/api-reference/web-services/r_DirectRESTMessageV2Example.html)
- [REST API HTTP response codes](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_RESTAPIHTTPResponseCodes.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
