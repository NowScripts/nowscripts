---
title: "Objects, Arrays, and JSON"
description: "Use JavaScript collections and JSON safely in client scripts, Script Includes, and Scripted REST APIs."
difficulty: "Beginner"
order: 3
tags: ["ServiceNow", "JavaScript", "JSON", "Arrays", "Objects"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Objects, Arrays, and JSON

Most ServiceNow scripts move data between three shapes:

- A **record**, represented by a `GlideRecord` and its fields.
- An **object** or **array** in JavaScript.
- A **JSON string** crossing a boundary, such as a Scripted REST request or response.

If you can move confidently between those shapes, you can write integrations, reusable Script Includes, and client-side helpers without guessing. This lesson covers the patterns you will use repeatedly.

## Objects

An object is a collection of named properties. Use an object literal when you need to group related values.

```javascript
var incidentSummary = {
    number: 'INC0010001',
    priority: 1,
    active: true,
    assignmentGroup: 'Service Desk'
};
```

Read a property with dot notation when the name is known:

```javascript
gs.info(incidentSummary.number);
```

Use bracket notation when the property name is stored in a variable, or when the name is not a valid identifier:

```javascript
var fieldName = 'priority';
gs.info(incidentSummary[fieldName]);
```

Objects can be nested. A Scripted REST response often has this shape:

```javascript
var responseBody = {
    result: {
        number: 'INC0010001',
        caller: {
            name: 'Fred Luddy',
            department: 'IT'
        }
    }
};
```

In ES12 mode, optional chaining lets you read a nested property without a chain of `if` checks:

```javascript
var department = responseBody.result?.caller?.department;
```

In ES5 mode, guard each level explicitly:

```javascript
var department = null;

if (responseBody.result && responseBody.result.caller) {
    department = responseBody.result.caller.department;
}
```

Do not assume that a property exists just because the object exists. External systems omit fields, return `null`, and change shapes between versions. Validate before you use a value in a query or a `setValue()` call.

## Arrays

An array is an ordered list. Arrays are the natural shape for a result set, a list of selected checkboxes, or a collection of parsed JSON records.

```javascript
var priorities = [1, 2, 3, 4, 5];
var incidents = [
    { number: 'INC0010001', priority: 1 },
    { number: 'INC0010002', priority: 3 },
    { number: 'INC0010003', priority: 1 }
];
```

Common methods you will use in ServiceNow scripts:

| Method | Purpose | Example |
| --- | --- | --- |
| `push()` | Add an item to the end | `rows.push(item);` |
| `forEach()` | Run a function for each item | `rows.forEach(function (row) { ... });` |
| `map()` | Build a new array from each item | `var numbers = rows.map(function (row) { return row.number; });` |
| `filter()` | Keep items that match a condition | `var p1 = rows.filter(function (row) { return row.priority === 1; });` |
| `join()` | Combine items into a string | `gs.info(numbers.join(', '));` |
| `indexOf()` | Find the position of a value | `if (numbers.indexOf('INC0010001') !== -1) { ... }` |

`forEach()`, `map()`, `filter()`, `join()`, and `indexOf()` are ES5-era methods and are widely used in ServiceNow scripts. Arrow-function callbacks require ES12 mode; use `function` callbacks when you need ES5 compatibility.

```javascript
var rows = [];
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.setLimit(10);
gr.query();

while (gr.next()) {
    rows.push({
        number: gr.getValue('number'),
        priority: parseInt(gr.getValue('priority'), 10),
        shortDescription: gr.getValue('short_description')
    });
}

var highPriority = rows.filter(function (row) {
    return row.priority === 1;
});

gs.info('Returned ' + rows.length + ' rows; ' + highPriority.length + ' are priority 1.');
```

## JSON

JSON is a text format for objects and arrays. It is the standard payload format for REST integrations and Scripted REST APIs.

- `JSON.stringify(value)` converts a JavaScript value into a JSON string.
- `JSON.parse(text)` converts a JSON string into a JavaScript value.

The platform documentation notes that ES5 Standards mode includes native JSON support. Compatibility mode still supports the legacy `new JSON().encode()` and `new JSON().decode()` forms, but those should only be used when legacy behavior is required. New code should use `JSON.stringify()` and `JSON.parse()`.

```javascript
var payload = {
    number: 'INC0010001',
    priority: 1,
    active: true
};

var text = JSON.stringify(payload);
gs.info(text);

var parsed = JSON.parse(text);
gs.info(parsed.number);
```

### JSON at a Scripted REST boundary

A Scripted REST resource receives the request body as text. Parse it before using it, and return a plain object so the platform can serialize the response.

```javascript
(function process(request, response) {
    var body = request.body.dataString;

    if (!body) {
        response.setError(new sn_ws_err.BadRequestError('A JSON body is required.'));
        return;
    }

    var payload;

    try {
        payload = JSON.parse(body);
    } catch (e) {
        response.setError(new sn_ws_err.BadRequestError('The request body is not valid JSON.'));
        return;
    }

    if (!payload.short_description) {
        response.setError(new sn_ws_err.BadRequestError('short_description is required.'));
        return;
    }

    var gr = new GlideRecord('incident');
    gr.initialize();
    gr.setValue('short_description', payload.short_description);
    gr.setValue('priority', payload.priority || 3);
    var sysId = gr.insert();

    return {
        result: {
            sys_id: sysId,
            number: gr.getValue('number')
        }
    };
})(request, response);
```

This example demonstrates three habits worth copying:

1. **Check for missing input before parsing or querying.** A missing body is different from invalid JSON.
2. **Catch parse errors and return a client error.** Do not let a malformed payload produce a generic 500 response.
3. **Return only the fields the caller needs.** Do not serialize an entire internal record by default.

## Moving from GlideRecord to JSON

A `GlideRecord` is not a plain JavaScript object. If you stringify it directly, you may get an empty object or an unexpected structure. Build a plain object explicitly.

```javascript
function toSummary(gr) {
    return {
        sys_id: gr.getValue('sys_id'),
        number: gr.getValue('number'),
        short_description: gr.getValue('short_description'),
        priority: gr.getDisplayValue('priority'),
        assignment_group: gr.getDisplayValue('assignment_group')
    };
}

var results = [];
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.setLimit(5);
gr.query();

while (gr.next()) {
    results.push(toSummary(gr));
}

gs.info(JSON.stringify(results));
```

Use `getValue()` for stored values such as a choice value or a sys_id. Use `getDisplayValue()` for labels that a human will read. Mixing the two is a common source of confusing API responses.

## Parsing JSON from an external system

External payloads often use different field names, optional values, and nested structures. Normalize the payload into your own shape before touching the database.

```javascript
function normalizeTicket(payload) {
    return {
        shortDescription: payload.title || payload.subject || 'Imported ticket',
        priority: payload.priority ? parseInt(payload.priority, 10) : 3,
        callerEmail: payload.caller && payload.caller.email ? payload.caller.email : ''
    };
}

var ticket = normalizeTicket({
    title: 'Printer is offline',
    priority: '2',
    caller: { email: 'fred.luddy@example.com' }
});

gs.info(JSON.stringify(ticket));
```

This is also a good place to enforce limits. Do not accept an unbounded array and loop over it without a maximum. Do not trust a client-supplied sys_id or role.

## Key takeaways

- Objects group named values; arrays hold ordered values.
- Use dot notation for known property names and bracket notation for dynamic names.
- Use `getValue()` for stored field values and `getDisplayValue()` for labels.
- `JSON.stringify()` and `JSON.parse()` are the supported modern JSON methods.
- Build plain objects before serializing a record; do not stringify a `GlideRecord` directly.
- Validate and normalize external JSON before writing it to the database.
- Optional chaining and arrow functions require ES12 mode.

## Check your understanding

1. Why might `JSON.stringify(gr)` produce an unhelpful result when `gr` is a `GlideRecord`?
2. What is the difference between `gr.getValue('priority')` and `gr.getDisplayValue('priority')`?
3. A REST request contains malformed JSON. Which HTTP status family should the resource return, and why?

## Official documentation

- [JavaScript modes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_JS_modes.html)
- [JavaScript engine feature support](https://www.servicenow.com/docs/r/australia/api-reference/scripts/javascript-engine-feature-support.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [Scripted REST API example - script samples](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/r_ScriptedRESTServiceScriptExamples.html)
