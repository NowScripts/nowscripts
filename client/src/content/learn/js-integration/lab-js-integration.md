---
title: "Lab: Incident Integration API"
description: "Build a validated scripted REST API, test its error paths, call it from an outbound RESTMessageV2 client, and review its security."
type: "project"
difficulty: "Advanced"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "Scripted REST API", "RESTMessageV2", "Integration Security"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Incident Integration API

**Module:** Scripted REST Services, REST Design, Outbound RESTMessageV2, Integration Security  
**Time:** 90–120 minutes  
**Level:** Advanced  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access, the demo Incident table, and at least one incident number you can read. The outbound section also needs an integration user and a Basic Auth Configuration record. If your instance blocks calls to itself, complete Parts A–C and the review in Part E; the outbound code is still worth reading.

In this lab you will:

1. Put validation and record access in a reusable Script Include.
2. Expose it through GET and POST scripted REST resources.
3. Test success, validation failure, and not-found paths.
4. Call the API from server-side JavaScript with `RESTMessageV2`.
5. Review the result as a non-admin user and identify what still needs an ACL.

---

## Part A — Build the service layer

### Step 1: Create `IncidentLabService`

1. Navigate to **All > System Definition > Script Includes**.
2. Click **New**.
3. Set **Name** to `IncidentLabService`.
4. Set **Accessible from** to **All application scopes** for this lab.
5. Leave **Client callable** cleared.
6. Paste the script below.
7. Click **Submit**.

```javascript
var IncidentLabService = Class.create();

IncidentLabService.prototype = {
    initialize: function () {},

    getByNumber: function (number) {
        var gr = new GlideRecordSecure('incident');

        if (!gr.get('number', number)) {
            return null;
        }

        return this.toApiShape(gr);
    },

    createIncident: function (payload) {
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
            throw new Error('The incident insert did not return a sys_id.');
        }

        return {
            sys_id: sysId,
            number: gr.getValue('number')
        };
    },

    toApiShape: function (gr) {
        return {
            sys_id: gr.getUniqueValue(),
            number: gr.getValue('number'),
            short_description: gr.getValue('short_description'),
            state: gr.getDisplayValue('state'),
            priority: gr.getDisplayValue('priority'),
            assignment_group: gr.getDisplayValue('assignment_group'),
            active: gr.getValue('active') === 'true'
        };
    },

    type: 'IncidentLabService'
};
```

### Step 2: Test it directly

Open **System Definition > Scripts - Background** and run, replacing the number with a real incident:

```javascript
var service = new IncidentLabService();
var incident = service.getByNumber('INC0010001');

gs.info(JSON.stringify(incident));
```

**Expected result:** A JSON object with the allowlisted fields, or `null` if the number does not exist. If it returns `null` for a number you can see in the UI, check the number and the user context.

Answer:

1. Why does the service return a shaped object instead of the `GlideRecord`?
2. Why is `GlideRecordSecure` used instead of `GlideRecord`?
3. Why does `createIncident()` throw instead of returning `null` on failure?

---

## Part B — Create the scripted REST API

### Step 3: Create the service

1. Navigate to **All > System Web Services > Scripted REST APIs**.
2. Click **New**.
3. Set **Name** to `Incident Lab API`.
4. Set **API ID** to `x_myapp_incident_lab`.
5. Leave **Default ACLs** empty for the first test. You will review this in Part E.
6. Submit.

### Step 4: Create the GET resource

1. Open the `Incident Lab API` record.
2. In **Resources**, click **New**.
3. Set **Name** to `Get Incident`.
4. Set **HTTP method** to `GET`.
5. Set the resource path to `{number}` (the exact field label may be **Relative path**).
6. Paste the script below.
7. On the **Documentation** tab, add a short description: "Returns one incident by number."
8. Submit.

```javascript
(function process(request, response) {
    var number = String(request.pathParams.number || '').trim();

    if (!/^INC\d{7,}$/.test(number)) {
        response.setError(new sn_ws_err.BadRequestError(
            'The incident number must look like INC0010001.'
        ));
        return;
    }

    var service = new IncidentLabService();
    var incident = service.getByNumber(number);

    if (!incident) {
        response.setError(new sn_ws_err.NotFoundError(
            'No incident exists with number ' + number + '.'
        ));
        return;
    }

    return incident;
})(request, response);
```

### Step 5: Create the POST resource

Create a second resource:

- **Name:** `Create Incident`
- **HTTP method:** `POST`
- **Path:** leave empty or use the collection path
- **Documentation:** "Creates an incident from a JSON body."

```javascript
(function process(request, response) {
    var payload;

    try {
        payload = JSON.parse(request.body.dataString || '{}');
    } catch (e) {
        response.setError(new sn_ws_err.BadRequestError(
            'Request body must be valid JSON.'
        ));
        return;
    }

    var description = String(payload.short_description || '').trim();

    if (description.length < 10) {
        response.setError(new sn_ws_err.BadRequestError(
            'short_description is required and must be at least 10 characters.'
        ));
        return;
    }

    if (payload.priority && ['1', '2', '3', '4', '5'].indexOf(String(payload.priority)) === -1) {
        response.setError(new sn_ws_err.BadRequestError(
            'priority must be one of 1, 2, 3, 4, or 5.'
        ));
        return;
    }

    var service = new IncidentLabService();

    try {
        var created = service.createIncident({
            short_description: description,
            caller_id: payload.caller_id,
            priority: payload.priority
        });

        response.setStatus(201);
        return created;
    } catch (e) {
        gs.error('Incident Lab API create failed: ' + e.message);

        var error = new sn_ws_err.ServiceError();
        error.setStatus(500);
        error.setMessage('The incident could not be created. Check the server log for details.');
        response.setError(error);
    }
})(request, response);
```

### Step 6: Explain the layering

Answer before testing:

1. Which code handles HTTP concerns, and which code handles record access?
2. Why is the number validated in the resource script before the service query?
3. Why does the POST resource not write the entire payload to the record?
4. Why does the POST response return 201 and only two fields?

---

## Part C — Test the API

### Step 7: Use the REST API Explorer

1. Navigate to **All > System Web Services > REST API Explorer**.
2. Find `Incident Lab API`.
3. Expand the GET resource.
4. Enter a real incident number in the path parameter.
5. Send the request.

**Expected result:** HTTP 200 with the shaped incident object.

### Step 8: Test the failure paths

Record the status code and body for each:

| Test | Request | Expected |
| --- | --- | --- |
| Valid GET | Real number | 200 and the incident |
| Invalid format | `ABC123` | 400 with a validation message |
| Missing record | `INC9999999` | 404 with a not-found message |
| Valid POST | `{"short_description":"Printer offline in building 4"}` | 201 with `sys_id` and `number` |
| Malformed JSON | `{"short_description":` | 400 |
| Short description | `{"short_description":"Help"}` | 400 |
| Invalid priority | `{"short_description":"Printer offline in building 4","priority":9}` | 400 |

If a test returns 500 instead of 400, the resource script threw before calling `response.setError()`. Check the system log for the exception.

### Step 9: Inspect the documentation

In the REST API Explorer, confirm that your **Short description** appears and that the path parameter is documented. Add a query parameter or a request schema only if you have time; the goal is to see how the platform turns resource metadata into documentation.

---

## Part D — Call the API with RESTMessageV2

This part calls your own instance's API. It needs an integration user and a Basic Auth Configuration record. The exact menu path for Basic Auth Configuration varies by release and installed plugins; look under **Connections & Credentials** or **System Security** in your instance.

> [!IMPORTANT]
> Do not put an admin password in a script. Create a dedicated integration user with only the roles needed to read and create incidents, and store its credentials in a Basic Auth Configuration record. If you cannot create the profile, read this part and complete the review questions instead of running it.

### Step 10: Create the REST Message record

1. Navigate to **All > System Web Services > REST Message**.
2. Click **New**.
3. Set **Name** to `Incident Lab Self Client`.
4. Set **Endpoint** to your instance URL plus the API path, without a trailing number:

```text
https://<your-instance>/api/x_myapp_incident_lab/incident
```

5. Set **Authentication type** to the Basic Auth Configuration for the integration user.
6. Submit.
7. Open the **GET** HTTP method record and confirm it inherits the authentication.

### Step 11: Create `IncidentLabClient`

Create a Script Include named `IncidentLabClient`:

```javascript
var IncidentLabClient = Class.create();

IncidentLabClient.prototype = {
    initialize: function () {},

    getIncident: function (number) {
        var sm = new sn_ws.RESTMessageV2('Incident Lab Self Client', 'get');
        var base = sm.getEndpoint().replace(/\/+$/, '');

        sm.setEndpoint(base + '/' + encodeURIComponent(number));
        sm.setHttpTimeout(10000);

        var response;

        try {
            response = sm.execute();
        } catch (e) {
            gs.error('Incident Lab client transport failure: ' + e.message);
            return null;
        }

        var status = response.getStatusCode();
        var raw = response.haveError() ? response.getErrorMessage() : response.getBody();

        if (status === 404) {
            return null;
        }

        if (status < 200 || status >= 300) {
            gs.error('Incident Lab client returned HTTP ' + status + ': ' + raw);
            return null;
        }

        try {
            return JSON.parse(raw);
        } catch (e) {
            gs.error('Incident Lab client received invalid JSON: ' + raw);
            return null;
        }
    },

    type: 'IncidentLabClient'
};
```

### Step 12: Test the client

Run in **Scripts - Background**, replacing the number:

```javascript
var client = new IncidentLabClient();
var incident = client.getIncident('INC0010001');

gs.info(JSON.stringify(incident));
```

**Expected result:** The same shaped object the GET resource returns. If it returns `null`, check:

- The endpoint URL and API ID.
- The integration user's roles and record access.
- The outbound HTTP log under **System Logs > Outbound HTTP Requests**.
- Whether the instance blocks outbound calls to itself.

### Step 13: Review the client

Answer:

1. Why does the client set a timeout?
2. Why does it check the status before parsing JSON?
3. Why does it treat 404 as `null` rather than an exception?
4. Why does it log the status and body but not the Authorization header?
5. What would you change if the call could take 60 seconds?

---

## Part E — Review security and scope

### Step 14: Test as a non-admin user

1. Impersonate a non-admin user who should be able to read some incidents but not all.
2. Call the GET resource with the same number.
3. Compare the result with the admin result.

If the user cannot read the incident, `GlideRecordSecure` should return no record and the API should return 404. That is the correct behavior. Do not "fix" it by switching to `GlideRecord` or granting admin.

### Step 15: Identify the missing control

The lab left **Default ACLs** empty. Answer:

1. What still protects the data, even with no API-level ACL?
2. Why is that not enough for a production integration?
3. Which operations should have stricter ACLs than GET?
4. Where would you configure the ACL: on the service, the resource, or both?

For the exact procedure, see **Configure a scripted REST API to require an ACL** in the official documentation. Do not guess the ACL name; follow the platform's naming convention and test with a denied user.

### Step 16: Check scope

If you move the Script Include into a scoped application:

1. What happens to `new IncidentLabService()` in the resource script?
2. What does `global.` change?
3. Which setting on the Script Include controls cross-scope access?
4. Why should you not widen scope just to remove an error?

### Step 17: Clean up

1. Deactivate or delete the REST Message, Script Include, and scripted REST API if you do not want to keep them.
2. Delete test incidents created by the POST resource.
3. Remove the integration user and Basic Auth Configuration if they were created only for this lab.
4. Confirm that no scheduled job or Business Rule is still calling the API.

---

## Deliverables

Keep or submit:

1. The `IncidentLabService` and `IncidentLabClient` Script Includes.
2. The GET and POST resource scripts.
3. A table of test results with status codes and bodies.
4. The outbound client output, or a written explanation of why it could not run.
5. Your answers to the review questions.
6. A short note describing what still needs an ACL before production.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Service layer | 20 | Validation, `GlideRecordSecure`, shaped output, explicit failure |
| GET resource | 20 | Path validation, 400/404 handling, minimal response |
| POST resource | 20 | JSON parsing, field validation, 201, no mass assignment |
| Outbound client | 20 | Timeout, transport vs HTTP errors, safe parsing, no secrets in logs |
| Security review | 10 | Tests as a non-admin, identifies the missing ACL, explains scope |
| Testing and cleanup | 10 | Covers success and failure paths, removes test data |
| **Total** | **100** | |

---

## Stretch goals

- Add a `PATCH` resource that updates only `short_description` and `priority`, with validation and a 200 response.
- Add pagination to a `GET /incidents` collection resource with a maximum `limit`.
- Add a request schema and response schema in the platform and confirm they appear in the REST API Explorer.
- Add a version segment to the API path and create a `v2` resource that adds a field without breaking `v1`.
- Add an idempotency key to the POST resource and explain how you store and check it.
- Add an ACL to the service and test a denied user.

---

## Official documentation

- [Create a scripted REST API](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTService.html)
- [Create a scripted REST API resource](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTAPIResource.html)
- [Scripted REST service script examples](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_ScriptedRESTServiceScriptExamples.html)
- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
- [REST API HTTP response codes](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_RESTAPIHTTPResponseCodes.html)
- [RESTMessageV2 API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_RESTMessageV2API.html)
- [Create a REST message](https://www.servicenow.com/docs/r/australia/api-reference/web-services/t_ConfiguringARESTMessage.html)
- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [ACL rule types](https://www.servicenow.com/docs/r/australia/platform-security/access-control/acl-rule-types.html)
- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
