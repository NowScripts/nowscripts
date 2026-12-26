---
title: "Building Scripted REST APIs"
description: "Create a scripted REST service and resource, read path, query, and body data, and return correct status codes and errors."
difficulty: "Intermediate"
order: 1
tags: ["ServiceNow", "JavaScript", "Scripted REST API", "REST", "Integration"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Building Scripted REST APIs

A Scripted REST API lets you expose custom endpoints from a ServiceNow instance. You define a service, add resources to it, and write a server-side script for each HTTP method. Inbound integrations call your endpoint; your script reads the request, queries or writes records, and returns a response.

This is the inbound half of integration. The outbound half, calling someone else's API, is covered in the RESTMessageV2 lesson.

## Service and resource

A scripted REST API has two levels:

- **Service** — the container. It has a name, an API ID, a base path, and optional default ACLs.
- **Resource** — an endpoint inside the service. It has an HTTP method, a relative path, and a script.

The documentation describes the service as the definition of the web service endpoints, and the resource as the definition of the HTTP method, processing script, and any overrides of the parent service settings.

To create one:

1. Navigate to **All > System Web Services > Scripted REST APIs**.
2. Click **New**, enter a **Name**, and submit. The **API ID** is generated from the name and can be changed.
3. In the **Resources** related list, click **New**.
4. Enter a **Name**, choose the **HTTP method**, and write the **Script**.
5. Submit.

The resource name affects the URI. A resource named `incident` under a service with API ID `x_myapp_incident_api` is reachable at a path like:

```text
/api/x_myapp_incident_api/incident
```

Add a path parameter to the resource path when the endpoint identifies a specific record, for example `{number}`. The exact base path depends on the API ID and any version segment. Use the **REST API Explorer** to see the generated documentation and try a request.

## The resource script signature

Every resource script receives two objects:

```javascript
(function process(request, response) {
    // read request, write response
})(request, response);
```

The documentation's examples use `RESTAPIRequest` and `RESTAPIResponse` as the conceptual types. The names in your function signature are up to you; `request` and `response` are conventional.

### Reading the request

| Need | Property or method |
| --- | --- |
| Path parameters | `request.pathParams` |
| Query parameters | `request.queryParams` |
| Request body as a string | `request.body.dataString` |
| Request body as binary data | `request.body.data` |
| Request header | `request.getHeader('X-Custom')` |
| Full URI | `request.uri` |
| Full URL | `request.url` |

A GET example:

```javascript
(function process(request, response) {
    return {
        uri: request.uri,
        url: request.url,
        queryParams: request.queryParams,
        customHeader: request.getHeader('X-Custom')
    };
})(request, response);
```

A POST example that reads a JSON string:

```javascript
(function process(request, response) {
    var raw = request.body.dataString;
    var payload;

    try {
        payload = JSON.parse(raw);
    } catch (e) {
        response.setError(new sn_ws_err.BadRequestError('Request body must be valid JSON.'));
        return;
    }

    return {
        received: payload
    };
})(request, response);
```

Parsing is your responsibility. A malformed body should produce a 400, not a 500 with a stack trace. Wrap `JSON.parse()` in a try/catch and return a useful message.

### Writing the response

The simplest response is a returned object. The platform serializes it to JSON (or XML, depending on the negotiated content type):

```javascript
(function process(request, response) {
    return {
        number: 'INC0010001',
        short_description: 'VPN connection drops'
    };
})(request, response);
```

For control over the status code, set it explicitly:

```javascript
(function process(request, response) {
    response.setStatus(201);

    return {
        sys_id: '...',
        number: 'INC0010002'
    };
})(request, response);
```

For a streamed response, use `response.getStreamWriter()`, set the status and headers, and write the body yourself. Streaming is useful when the payload is large or its size varies. The documentation notes that with streaming you are responsible for formatting the response, setting the status, and setting the `Content-Type` header. For a simple, consistent JSON object, return the object and let the platform serialize it.

### Returning errors

The platform provides preconfigured error classes in the `sn_ws_err` namespace:

```javascript
(function process(request, response) {
    response.setError(new sn_ws_err.NotFoundError(
        'The specified incident does not exist. Check the number and try again.'
    ));
})(request, response);
```

The documented error types used in the examples include:

- `sn_ws_err.BadRequestError` — the request syntax is wrong.
- `sn_ws_err.NotAcceptableError` — the `Accept` header is not supported.
- `sn_ws_err.ConflictError` — conflicting requests, such as concurrent updates.
- `sn_ws_err.NotFoundError` — the resource does not exist or is unavailable.
- `sn_ws_err.UnsupportedMediaTypeError` — the request `Content-Type` is not supported.

Use the error class that matches the HTTP status you want. Do not return `{ "error": "not found" }` with a 200 status. A client should be able to branch on the status code without parsing the body first.

## A complete GET resource

The following resource returns one incident by number. Assume the resource path includes `{number}`.

```javascript
(function process(request, response) {
    var number = request.pathParams.number;

    if (!number) {
        response.setError(new sn_ws_err.BadRequestError('An incident number is required.'));
        return;
    }

    var gr = new GlideRecordSecure('incident');

    if (!gr.get('number', number)) {
        response.setError(new sn_ws_err.NotFoundError(
            'No incident exists with number ' + number + '.'
        ));
        return;
    }

    return {
        sys_id: gr.getUniqueValue(),
        number: gr.getValue('number'),
        short_description: gr.getValue('short_description'),
        state: gr.getDisplayValue('state'),
        priority: gr.getDisplayValue('priority'),
        assignment_group: gr.getDisplayValue('assignment_group'),
        active: gr.getValue('active') === 'true'
    };
})(request, response);
```

Design notes:

- `GlideRecordSecure` applies record ACLs for the requesting user. The good-practices documentation explicitly recommends it in scripted REST scripts.
- The response returns only the fields the client needs, not the entire record.
- Display values are used for labels such as state and priority; raw values are used for identifiers.
- A missing record is a 404, not an empty 200.
- The path parameter is validated before the query.

## A complete POST resource

The following resource creates an incident from a JSON body.

```javascript
(function process(request, response) {
    var payload;

    try {
        payload = JSON.parse(request.body.dataString || '{}');
    } catch (e) {
        response.setError(new sn_ws_err.BadRequestError('Request body must be valid JSON.'));
        return;
    }

    if (!payload.short_description || String(payload.short_description).trim().length < 10) {
        response.setError(new sn_ws_err.BadRequestError(
            'short_description is required and must be at least 10 characters.'
        ));
        return;
    }

    var gr = new GlideRecordSecure('incident');
    gr.initialize();
    gr.setValue('short_description', payload.short_description);

    if (payload.caller_id) {
        gr.setValue('caller_id', payload.caller_id);
    }

    if (payload.priority) {
        gr.setValue('priority', payload.priority);
    }

    var sysId = gr.insert();

    if (!sysId) {
        var createError = new sn_ws_err.ServiceError();
        createError.setStatus(400);
        createError.setMessage('The incident could not be created. Check the field values and try again.');
        response.setError(createError);
        return;
    }

    response.setStatus(201);

    return {
        sys_id: sysId,
        number: gr.getValue('number')
    };
})(request, response);
```

Notes:

- Validate before writing. A missing short description should not reach the database.
- `GlideRecordSecure` also applies write ACLs. If the user cannot write a field, the platform may null it rather than store the value. Check the result if a field is required.
- A successful create returns 201 and the new record's identifiers.
- `sn_ws_err.ServiceError` is the documented customizable error object for cases the preconfigured error classes do not cover. Set its status, message, and optional detail before passing it to `response.setError()`.

## Status codes that mean something

The REST API response-code reference lists the codes an instance can return. The ones you control directly:

| Code | When to use |
| --- | --- |
| `200` | Successful read or update with a body |
| `201` | A record was created |
| `204` | Success with no response body, often after a delete |
| `400` | Invalid syntax, missing required field, bad JSON |
| `401` | The user is not authenticated |
| `403` | The user is authenticated but not permitted |
| `404` | The record or resource does not exist, or an ACL hides it |
| `405` | The HTTP method is not allowed for the resource |
| `406` | The requested response format is not supported |
| `415` | The request body format is not supported |
| `500` | An unexpected server error |

A 404 can mean "does not exist" or "you cannot see it." That ambiguity is intentional in some security models. Do not leak the existence of records a user cannot read.

## ACLs and access control

Requests to scripted REST APIs respect platform ACLs. The requesting user must satisfy any table ACLs required to access the data. You can also configure the API, or an individual resource, to require a specific ACL.

Two levels matter:

- **Default ACLs on the service** apply to all resources in the API.
- **ACLs on a resource** override the parent API settings.

The good-practices documentation recommends:

- Require authentication to access the API.
- Require authorization to access data, not just authentication.
- Use `GlideRecordSecure` so the underlying data ACLs apply to the requesting user.
- Require stricter ACLs for POST, PUT, and DELETE than for GET.
- Test both authentication and authorization before release.

A common mistake is to test only as an administrator. An admin bypasses many ACL checks, so the endpoint appears to work while a real integration user gets a 403 or an empty result. Test with the actual integration user and with a user who should be denied.

## Content types and versioning

The service and resource can control which request and response content types are allowed. If a client sends a body type the endpoint does not support, return 415. If it asks for a response type the endpoint cannot produce, return 406.

Version your API when you make breaking changes. The documentation recommends creating a new version rather than changing behavior in a published one, so existing clients can upgrade at their own pace. Clients should call a version-specific path.

## Designing the resource script

A resource script should be a thin HTTP layer over reusable server logic:

```javascript
(function process(request, response) {
    var incidentService = new IncidentApiService();

    try {
        var result = incidentService.getByNumber(request.pathParams.number);
        return result;
    } catch (e) {
        if (e.name === 'NotFound') {
            response.setError(new sn_ws_err.NotFoundError(e.message));
            return;
        }

        gs.error('Incident API failed: ' + e.message);

        var serviceError = new sn_ws_err.ServiceError();
        serviceError.setStatus(500);
        serviceError.setMessage('The request could not be completed. Reference the server log for details.');
        response.setError(serviceError);
    }
})(request, response);
```

Put query logic, validation, and field mapping in a Script Include. The resource script handles HTTP concerns: path and query parameters, status codes, and error shapes. That keeps the same logic reusable from a Business Rule, a Scheduled Job, or another API version.

## Testing checklist

- [ ] Call the endpoint with a valid request and confirm the status and body.
- [ ] Call it with a missing path parameter.
- [ ] Call it with malformed JSON.
- [ ] Call it with a missing required field.
- [ ] Call it with a record that does not exist.
- [ ] Call it as the integration user, not only as admin.
- [ ] Call it as a user who should be denied.
- [ ] Confirm the response does not include fields the client should not see.
- [ ] Confirm errors do not expose stack traces or internal sys_ids.
- [ ] Check the transaction time for a realistic payload.

## Key takeaways

- A scripted REST API has a service (container) and resources (HTTP methods and scripts).
- Resource scripts receive `request` and `response`; return an object for automatic serialization.
- Read `request.pathParams`, `request.queryParams`, `request.body.dataString`, and headers.
- Set status codes explicitly and use `sn_ws_err` error classes.
- Use `GlideRecordSecure` so record ACLs apply to the requesting user.
- Service-level default ACLs apply to all resources; resource ACLs override them.
- Test as the integration user and as a denied user, not only as admin.
- Version the API for breaking changes and validate content types.
- Keep HTTP handling in the resource and reusable logic in a Script Include.

## Check your understanding

1. What is the difference between a scripted REST service and a resource?
2. How do you read a path parameter and a query parameter?
3. Why should malformed JSON return 400 instead of 500?
4. Why is `GlideRecordSecure` recommended in resource scripts?
5. What does a 404 potentially hide, and why is that acceptable?
6. Why should POST and DELETE require stricter ACLs than GET?

## Official documentation

- [Create a scripted REST API](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTService.html)
- [Create a scripted REST API resource](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTAPIResource.html)
- [Scripted REST service script examples](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_ScriptedRESTServiceScriptExamples.html)
- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
- [REST API HTTP response codes](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_RESTAPIHTTPResponseCodes.html)
- [Streaming vs object serialization](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_ScriptedRESTExampleStreamVsLO.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
