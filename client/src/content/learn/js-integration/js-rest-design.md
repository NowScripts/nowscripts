---
title: "Designing REST APIs That Clients Can Use"
description: "Apply REST conventions, predictable URLs, status codes, pagination, error shapes, and versioning to scripted REST APIs."
difficulty: "Intermediate"
order: 2
tags: ["ServiceNow", "JavaScript", "REST", "API Design", "Integration"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Designing REST APIs That Clients Can Use

A scripted REST API is easy to create and hard to design well. The platform gives you an endpoint and a script; it does not decide what your URLs mean, which status code a failure should return, or how a client pages through 10,000 records. Those decisions are the API contract, and changing them later breaks integrations.

This lesson is about that contract. The examples use ServiceNow records, but the principles apply to any REST API.

## Start with the consumer

Before writing a resource script, answer:

- Who calls this API: an internal service, a partner, a mobile app, or a reporting tool?
- What does the consumer need to do: read one record, search, create, update, delete, or run an action?
- How much data will it request at once?
- How will it authenticate, and which user should its permissions come from?
- What happens when the call fails, and can the consumer retry safely?

An API designed around the consumer's tasks is usually smaller and clearer than one designed around the database tables.

## Follow HTTP method semantics

The good-practices documentation gives a direct mapping:

| Method | Meaning | Must not do |
| --- | --- | --- |
| **GET** | Query data | Modify data |
| **POST** | Create a new record | Modify an existing record |
| **PUT** | Replace or update an existing record | Create a different resource as a side effect |
| **PATCH** | Partially modify an existing record | Replace the whole record unexpectedly |
| **DELETE** | Destroy a record | Return a success body that implies the record still exists |

Two habits follow from this:

- A GET that writes an audit record, increments a counter, or sends an email is not a GET. A client, proxy, or retry mechanism may call it more than once.
- A POST that updates an existing record is a hidden PUT. Clients will not know whether retrying is safe.

If an operation does not fit CRUD, model it as a sub-resource or an action with a clear method. For example, `POST /incidents/{id}/comments` creates a comment; `POST /incidents/{id}/close` performs a state transition. Do not overload `GET /closeIncident`.

## Use nouns, not verbs, in paths

Prefer:

```text
GET    /api/x_myapp_incident_api/incidents
GET    /api/x_myapp_incident_api/incidents/{number}
POST   /api/x_myapp_incident_api/incidents
PATCH  /api/x_myapp_incident_api/incidents/{number}
DELETE /api/x_myapp_incident_api/incidents/{number}
```

Over:

```text
GET  /api/x_myapp_incident_api/getIncident?number=...
POST /api/x_myapp_incident_api/createIncident
POST /api/x_myapp_incident_api/updateIncident
```

The noun identifies the resource. The HTTP method identifies the operation. That is what lets a client, gateway, and documentation tool reason about the API without special cases.

Use a stable identifier in the path. A sys_id is stable but opaque. A number such as `INC0010001` is human-readable but can change if the record is renumbered. Pick one, document it, and be consistent. If clients need both, accept one in the path and return both in the body.

## Return the right status code

The documented response codes give you a shared vocabulary:

| Situation | Code |
| --- | --- |
| Read succeeded | `200` |
| Created | `201` |
| Deleted, no body | `204` |
| Invalid input, missing field, malformed JSON | `400` |
| Not authenticated | `401` |
| Authenticated but not allowed | `403` |
| Record or resource not found | `404` |
| Method not supported for this resource | `405` |
| Unsupported `Accept` format | `406` |
| Unsupported request body type | `415` |
| Unexpected server failure | `500` |

Do not return 200 for a failure with an error message in the body. Do not return 500 for a client mistake that the client can fix. A caller should be able to decide whether to retry, fix the request, or alert someone based on the status code alone.

## Design a consistent error body

Status codes tell the client what happened. The body should tell the developer why.

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "short_description is required and must be at least 10 characters.",
    "details": [
      {
        "field": "short_description",
        "issue": "too_short"
      }
    ],
    "request_id": "8f14e45fceea167a5a36dedd4bea2543"
  }
}
```

Guidelines:

- Use one error shape for every endpoint.
- Include a stable machine-readable `code` and a human-readable `message`.
- Put field-level problems in `details` so a form can highlight them.
- Include a request identifier that also appears in the server log. That is how support correlates a client report with a log line.
- Never include stack traces, SQL, credentials, or internal URLs.

The platform's `sn_ws_err` classes produce standard error responses. If you need a custom shape, build it deliberately and keep it consistent across resources.

## Paginate every collection

An endpoint that returns "all matching records" works in a demo and fails in production. Define pagination in the contract from the first version.

A simple, explicit pattern:

```text
GET /incidents?limit=50&offset=0
```

```json
{
  "results": [
    { "number": "INC0010001", "short_description": "VPN drops" }
  ],
  "page": {
    "limit": 50,
    "offset": 0,
    "returned": 1,
    "has_more": true,
    "next_offset": 50
  }
}
```

Rules:

- Cap `limit` at a documented maximum. Reject a larger value with 400 or clamp it, but do not silently return everything.
- Default to a sensible page size, such as 25 or 50.
- Return `has_more` or a next-page token so the client does not have to guess.
- Order by a stable field. Without an explicit order, pages can repeat or skip records when data changes.
- Document whether `offset` is a row count or a cursor. They behave differently when records are inserted during paging.

For large exports, consider an asynchronous job that produces a file instead of forcing a client to page through hundreds of requests.

## Filter and sort deliberately

Support only the filters the consumer needs. Each filter is part of the contract and must be tested.

```text
GET /incidents?state=in_progress&priority=1&limit=25
```

- Validate field names against an allowlist. Do not pass user input directly into an encoded query.
- Validate operators. If the API only supports equality, reject `priority>2` instead of guessing.
- Document the default sort and the allowed sort fields.
- Use the same field names in requests and responses where possible.

A common mistake is to accept an arbitrary encoded query:

```text
GET /incidents?sysparm_query=active=true^ORpriority=1
```

That is flexible, but it exposes the platform's query syntax, bypasses your validation, and makes the API hard to secure and document. If you need that power, restrict it to a trusted internal consumer and document the risk.

## Make writes idempotent where it matters

A client that times out does not know whether the write succeeded. If it retries, a non-idempotent POST can create a duplicate.

Options:

- Accept a client-supplied idempotency key and store it with the created record.
- Use a natural unique key, such as an external ticket number, and check for an existing record before inserting.
- Design PUT so repeating the same request produces the same state.
- Return the existing record with 200 instead of creating a duplicate when the request is a repeat.

Idempotency is a design decision, not a platform default. Document which endpoints are safe to retry.

## Version the API

The documentation recommends versioning for significant changes and warns against changing behavior in a published version. A version in the path is easy for clients to see and for you to route:

```text
/api/x_myapp_incident_api/v1/incidents
/api/x_myapp_incident_api/v2/incidents
```

Rules:

- Additive, optional changes can stay in the same version.
- Removing a field, changing its type, changing a status code, or changing validation is a breaking change.
- Publish a new version, keep the old one running long enough for clients to migrate, and document the deprecation date.
- Do not silently change the meaning of an existing field.

## Use consistent data formats

- **Dates and times:** use ISO 8601 with an explicit offset, or document that values are UTC. ServiceNow stores date/time values internally in UTC; `getValue()` returns that internal string. Be explicit about what the API returns.
- **Booleans:** return real JSON booleans, not `"true"` strings, when you control the response shape.
- **Nulls:** decide whether a missing value is `null`, an empty string, or omitted. Be consistent.
- **References:** return both the sys_id and a display value when the consumer needs to show a label.
- **Choice fields:** return the stored value and the display label if the client needs both.

Example:

```json
{
  "sys_id": "9f2a...",
  "number": "INC0010001",
  "state": {
    "value": "2",
    "display": "In Progress"
  },
  "opened_at": "2026-12-07T14:30:00Z",
  "assignment_group": {
    "sys_id": "287ee6fea9fe198100ada501d2a5f15f",
    "display": "Service Desk"
  }
}
```

That shape is more verbose than a raw record, but it is unambiguous. A client should not have to know that `2` means "In Progress" or that a reference field is a sys_id.

## Document the contract

The platform can store request and response schemas, headers, and query parameters with the API, and the REST API Explorer uses that metadata to document the resource. Use it:

- Add a **Short description** on each resource explaining how to access it.
- Define request headers and query parameters.
- Define request and response schemas.
- Include example requests and responses.
- Document error cases, not only the happy path.

Documentation that lives next to the API is more likely to stay current than a separate wiki page.

## A design review checklist

- [ ] Does each resource use the HTTP method that matches its behavior?
- [ ] Are paths noun-based and stable?
- [ ] Is the identifier in the path documented and consistent?
- [ ] Does every outcome return a meaningful status code?
- [ ] Is the error body the same shape across resources?
- [ ] Are collections paginated with a documented maximum?
- [ ] Are filters validated against an allowlist?
- [ ] Is the default sort stable?
- [ ] Are retry-safe endpoints documented as idempotent?
- [ ] Is the version in the path, and are breaking changes handled with a new version?
- [ ] Are dates, booleans, nulls, references, and choice fields consistent?
- [ ] Is the API documented in the platform and tested as the real consumer?

## Key takeaways

- Design around consumer tasks, not database tables.
- Follow HTTP method semantics: GET reads, POST creates, PUT/PATCH modify, DELETE removes.
- Use noun-based paths and a stable identifier.
- Return meaningful status codes and one consistent error shape.
- Paginate collections with a documented maximum and a stable order.
- Validate filters and never pass user input straight into an encoded query.
- Make writes idempotent where clients may retry.
- Version breaking changes and document deprecations.
- Be explicit about dates, booleans, nulls, references, and choice values.
- Store schemas and examples with the API so the documentation stays accurate.

## Check your understanding

1. Why is a GET that modifies data a design problem even if it works?
2. What is wrong with returning 200 and `{ "error": "..." }` for a failed request?
3. Why must a paginated collection have a stable sort order?
4. What makes a change breaking enough to require a new API version?
5. Why is accepting an arbitrary encoded query risky?
6. How would you make a create endpoint safe to retry?

## Official documentation

- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
- [Create a scripted REST API](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTService.html)
- [Create a scripted REST API resource](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/t_CreateAScriptedRESTAPIResource.html)
- [REST API HTTP response codes](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_RESTAPIHTTPResponseCodes.html)
- [Scripted REST service script examples](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_ScriptedRESTServiceScriptExamples.html)
