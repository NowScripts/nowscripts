---
title: "Language Foundations & JavaScript Modes"
description: "Write reliable ServiceNow JavaScript using the right language mode, scoping rules, data types, and error handling."
difficulty: "Beginner"
order: 2
tags: ["ServiceNow", "JavaScript", "ECMAScript", "Language Basics"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Language Foundations & JavaScript Modes

ServiceNow runs JavaScript through its own engine, and the engine supports more than one language mode. Before you use `let`, `const`, arrow functions, or template literals in a shared script, you need to know which mode the script will run in. A feature that works in a scoped application can fail in a global application that is still on ES5 Standards mode.

This lesson covers the language rules that matter most in ServiceNow: modes, variable scope, types, functions, and error handling. It deliberately stays close to the platform documentation rather than treating ServiceNow like a generic browser project.

## JavaScript modes on the platform

The platform documentation defines three JavaScript modes:

| Mode | Default for | What it means in practice |
| --- | --- | --- |
| ECMAScript 2021 (ES12) | New scoped applications | Supports a subset of ES12 and ES13 syntax, including `let`, `const`, arrow functions, template literals, destructuring, `for...of`, and optional chaining |
| ES5 Standards | New global applications | Supports ECMAScript 5 syntax and features; no `let`, `const`, arrow functions, or template literals |
| Compatibility | Scripts written before ES5 Standards mode | Preserves some legacy behaviors; third-party libraries are not supported |

The mode is a design and runtime setting. For a scoped application, ES12 is the default. For a global application, ES5 Standards is the default. The documentation also notes that new scripts can have ES12 mode turned on individually, even when the application uses ES5 Standards or Compatibility mode.

The practical rule is simple: **check the mode before using modern syntax in code that must run in an existing global application.** If you are writing a reusable Script Include that will be called from both scoped and global code, ES5-compatible syntax is the safest common denominator.

> [!TIP]
> The platform publishes a feature-support matrix that compares ES12 and ES5 modes. Use it when you are unsure whether a specific method or syntax form is supported. Do not assume that a feature available in your browser is available in the server-side engine.

## Variables and scope

In ES5 mode, use `var`. In ES12 mode, prefer `const` for values that do not change and `let` for values that do. Avoid creating accidental globals.

```javascript
// ES5-compatible
var maxRows = 10;
var total = 0;

// ES12 mode
const maxRows = 10;
let total = 0;
```

A variable declared without `var`, `let`, or `const` becomes a global. On the client, that can collide with another client script. The platform's client-script guidance recommends enclosing client-side code in a function specifically to prevent variable scope collisions.

```javascript
// Avoid: state leaks into the global client scope
var state = '6';

function onSubmit() {
    if (g_form.getValue('state') === state) {
        return false;
    }
}
```

```javascript
// Prefer: state is local to the function
function onSubmit() {
    var state = '6';

    if (g_form.getValue('state') === state) {
        return false;
    }
}
```

The same discipline applies on the server. A Script Include should expose a class or function, not a pile of global variables.

## Data types and coercion

JavaScript has primitive types (string, number, boolean, `null`, `undefined`, and symbol) and objects. ServiceNow field values add another layer: a field read through `GlideRecord` is often a `GlideElement` object, not a plain string. Use `getValue()` when you need the stored value and `getDisplayValue()` when you need the label the user sees.

```javascript
var gr = new GlideRecord('incident');
if (gr.get('number', 'INC0010001')) {
    gs.info('Stored priority: ' + gr.getValue('priority'));
    gs.info('Display priority: ' + gr.getDisplayValue('priority'));
}
```

Two coercion habits prevent many bugs:

- Use `===` and `!==` instead of `==` and `!=`. Strict equality avoids surprising conversions such as `'0' == false`.
- Convert intentionally. If a field value should be a number, use `parseInt(value, 10)` or `Number(value)` and handle `NaN`.

```javascript
var priority = parseInt(gr.getValue('priority'), 10);

if (isNaN(priority)) {
    gs.logWarning('Incident has a non-numeric priority: ' + gr.getValue('priority'));
}
```

Remember that an empty field and a missing field are not the same thing. A field that exists but has no value commonly returns an empty string. A reference field that does not resolve may behave differently. Test both cases.

## Functions, parameters, and return values

Functions are the main unit of reuse. In ES5 mode, use function declarations or function expressions. In ES12 mode, arrow functions are also available, but they capture `this` differently and are usually a poor fit for Script Include methods that rely on `this`.

```javascript
// ES5-compatible function
function buildLabel(number, shortDescription) {
    return number + ' - ' + shortDescription;
}

// ES12 arrow function
const buildLabel = (number, shortDescription) => number + ' - ' + shortDescription;
```

For a one-off server script, an immediately invoked function expression (IIFE) keeps helper functions out of the global namespace. The platform documentation recommends IIFEs for scripts that run in a single context, and Script Includes for functions that run from multiple contexts.

```javascript
(function summarizeIncidents() {
    function countActive() {
        var gr = new GlideRecord('incident');
        gr.addActiveQuery();
        gr.query();
        return gr.getRowCount();
    }

    gs.info('Active incidents: ' + countActive());
})();
```

## Control flow

The standard constructs are available: `if`/`else`, `switch`, `while`, `do...while`, `for`, and `for...of` in ES12 mode. Two ServiceNow-specific cautions are worth remembering.

First, **do not use a loop to run one query per record** when a single query can return the records you need. Query once, then iterate the result set.

```javascript
var gr = new GlideRecord('incident');
gr.addQuery('active', true);
gr.addQuery('priority', 1);
gr.query();

while (gr.next()) {
    gs.info(gr.getValue('number'));
}
```

Second, **guard against empty values before calling methods on them.** A reference field that is empty does not have the same shape as a populated one. Check `gr.getValue('assignment_group')` before dot-walking or converting.

## Error handling

Use `try...catch` when a failure is expected and recoverable, such as parsing JSON from an external system or calling an API that may time out. Do not use an empty `catch` block to hide a problem.

```javascript
try {
    var payload = JSON.parse(requestBody);
    gs.info('Received priority: ' + payload.priority);
} catch (e) {
    gs.logError('Unable to parse request body: ' + e.message);
}
```

On the client, an uncaught error can stop the rest of the form logic. Keep the `try...catch` narrow, and show a useful message with `g_form.showFieldMsg()` or `g_form.addErrorMessage()` when the user needs to act.

```javascript
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) {
        return;
    }

    try {
        var data = JSON.parse(newValue);
        g_form.setValue('short_description', data.title || '');
    } catch (e) {
        g_form.showFieldMsg('description', 'The supplied JSON is not valid.', 'error');
    }
}
```

## Platform-specific language boundaries

Some globals exist only on one side of the platform:

| Global | Available on | Use it for |
| --- | --- | --- |
| `gs` | Server | Logging, properties, user information, events |
| `g_form` | Client | Reading and changing form fields |
| `g_user` | Client | Information about the signed-in user |
| `g_scratchpad` | Client | Data passed from a display Business Rule |
| `GlideRecord` | Server (and a limited client API) | Database queries and record operations |
| `console` | Client (and some server contexts) | Browser or server console debugging |

Do not write a Script Include that references `g_form`, and do not write a client script that calls `gs.info()`. The names may look similar, but they belong to different runtimes.

## Key takeaways

- ES12 is the default for new scoped applications; ES5 Standards is the default for new global applications.
- Use `var` in ES5-compatible code; use `const` and `let` only when the script runs in ES12 mode.
- Prefer strict equality and explicit type conversion.
- Use `getValue()` for stored values and `getDisplayValue()` for labels.
- Enclose client code in functions to avoid global collisions.
- Use `try...catch` for recoverable failures, not to hide errors.
- Server globals such as `gs` and client globals such as `g_form` are not interchangeable.

## Check your understanding

1. A Script Include uses `const` and arrow functions. It works in a scoped app but fails in a global app. What is the most likely cause?
2. Why does `gr.priority` sometimes behave differently from `gr.getValue('priority')`?
3. What is the difference between `try...catch` on the client and a server-side validation rule?

## Official documentation

- [JavaScript modes](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_JS_modes.html)
- [JavaScript engine feature support](https://www.servicenow.com/docs/r/australia/api-reference/scripts/javascript-engine-feature-support.html)
- [Scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_Script.html)
- [Server-side scripting](https://www.servicenow.com/docs/r/australia/api-reference/scripts/c_ServerScripting.html)
- [Client-side scripting design and processing](https://www.servicenow.com/docs/r/australia/api-reference/scripts/client-script-best-practices.html)
