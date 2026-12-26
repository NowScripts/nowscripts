---
title: "GlideSystem and GlideDateTime"
description: "Use gs for user, session, and property access, and handle time zones and date arithmetic correctly with GlideDateTime."
difficulty: "Intermediate"
order: 3
tags: ["ServiceNow", "JavaScript", "GlideSystem", "GlideDateTime", "Time Zones"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# GlideSystem and GlideDateTime

Two server-side APIs show up in almost every ServiceNow script: `GlideSystem`, which is available as the global `gs` object, and `GlideDateTime`, which represents a date and time value. One gives you information about the current user and session; the other gives you correct time arithmetic. Both are easy to use badly.

This lesson covers the methods you will actually call, and the time-zone rules that cause the most production bugs.

## What GlideSystem provides

`gs` is the `GlideSystem` API. It is server-side only. Use it to:

- Write log and status messages.
- Read the current user and session.
- Check roles.
- Read system properties.
- Work with dates and events.

A quick orientation:

```javascript
gs.info('Running as: ' + gs.getUserName());
gs.info('Display name: ' + gs.getUserDisplayName());
gs.info('Session time zone: ' + gs.getSession().getTimeZone());
gs.info('Interactive session: ' + gs.getSession().isInteractive());
```

`gs.getUser()` returns a `GlideUser` object for the current user. That object is useful for role and profile checks:

```javascript
var user = gs.getUser();

if (user.hasRole('itil')) {
    gs.info('User has the itil role');
}
```

Do not confuse `gs.getUser()` with a `GlideRecord` on `sys_user`. It is a user object with methods such as `hasRole()`, `getID()`, `getName()`, and `getDisplayName()`. If you need to query user fields, use `GlideRecord` or `GlideQuery`.

## Logging and messages

Use `gs.info()`, `gs.warn()`, and `gs.error()` for logs. They write to the system log and are the right tool for background scripts, Scheduled Jobs, and debugging.

```javascript
gs.info('Processed ' + count + ' records');
gs.warn('No assignment group found for ' + number);
gs.error('Integration failed: ' + e.message);
```

`gs.addInfoMessage()` and `gs.addErrorMessage()` are different. They add messages to the **current session**, which usually means the user's form or UI. They are not a logging mechanism.

```javascript
gs.addErrorMessage('Short description is required.');
```

Two documented limits matter:

- `gs.addInfoMessage()` is not supported for asynchronous Business Rules.
- It cannot be used within transform scripts.

If you are in an async rule, a Scheduled Job, or an import, use a log method or write to a record. A session message may go nowhere.

## Roles and properties

`gs.hasRole()` checks whether the current user has a role:

```javascript
if (!gs.hasRole('admin')) {
    gs.info('This script is running as a non-admin user');
}
```

`gs.getProperty()` reads a system property, with an optional default:

```javascript
var batchSize = parseInt(gs.getProperty('x_myapp.batch.size', '100'), 10);
```

Use a property for values that operations may need to change without editing code, such as batch sizes, feature flags, and endpoint URLs. Validate the value after reading it. A property is a string, even when it looks like a number or a boolean.

```javascript
var enabled = gs.getProperty('x_myapp.integration.enabled', 'false') === 'true';
```

## GlideDateTime basics

`GlideDateTime` represents a specific date and time. Create one from a string, from another `GlideDateTime`, or with no arguments for the current time:

```javascript
var now = new GlideDateTime();
var fromString = new GlideDateTime('2026-12-07 14:30:00');
var copy = new GlideDateTime(now);
```

The constructor tries to match the internal system format first, then a documented list of fallback formats such as `yyyy-MM-dd HH:mm:ss`, `MM/dd/yyyy HH:mm:ss`, and `dd-MM-yyyy`. That flexibility is convenient, but it is also why ambiguous strings are risky. Prefer the internal `yyyy-MM-dd HH:mm:ss` format when you construct a value in code.

## The three representations of a date

A `GlideDateTime` value has three common representations, and they are not interchangeable:

| Method | Returns | Time zone |
| --- | --- | --- |
| `getValue()` | Internal string, `yyyy-MM-dd HH:mm:ss` | UTC |
| `getDisplayValue()` | User's display format | User's time zone |
| `getNumericValue()` | Milliseconds since 1970-01-01 00:00:00 GMT | Absolute instant |

```javascript
var gdt = new GlideDateTime('2026-12-07 14:30:00');

gs.info('Internal: ' + gdt.getValue());          // UTC
gs.info('Display: ' + gdt.getDisplayValue());    // user's zone
gs.info('Numeric: ' + gdt.getNumericValue());    // epoch milliseconds
```

The documentation notes that referring to the `GlideDateTime` object directly returns the value in GMT, and that `getDisplayValue()` may return different formats for different users. That is not a bug. It is the point of a display value.

This has a direct consequence for comparisons:

```javascript
// Avoid: compares strings in different formats and zones
if (gdt1.getDisplayValue() === gdt2.getDisplayValue()) {
    // ...
}
```

```javascript
// Prefer: compares the actual instants
if (gdt1.equals(gdt2)) {
    // ...
}

if (gdt1.compareTo(gdt2) < 0) {
    gs.info('gdt1 is earlier than gdt2');
}
```

`compareTo()` returns a number that indicates whether one value occurs before the other or whether they are equivalent. Use it instead of string comparison.

## Date arithmetic

`GlideDateTime` provides add methods for milliseconds, seconds, days, weeks, months, and years. There are three variants for calendar units:

- `addDays()`, `addWeeks()`, `addMonths()`, `addYears()` — the classic methods.
- `addDaysLocalTime()`, `addWeeksLocalTime()`, `addMonthsLocalTime()`, `addYearsLocalTime()` — add using the local date and time values.
- `addDaysUTC()`, `addWeeksUTC()`, `addMonthsUTC()`, `addYearsUTC()` — add using the UTC date and time values.

The documentation states that `addDays()` is **not available in scoped applications** and directs scoped code to `addDaysLocalTime()` or `addDaysUTC()`. The same pattern applies to the other calendar units. If you write a Script Include that may run in a scoped app, choose the local or UTC variant deliberately.

```javascript
var due = new GlideDateTime('2026-12-07 09:00:00');

// Scoped-safe, preserves the local wall-clock time across DST
due.addDaysLocalTime(3);

// Scoped-safe, adds exactly 72 hours of UTC time
due.addDaysUTC(3);
```

The difference matters around daylight saving transitions. `addDaysLocalTime(1)` usually keeps the same wall-clock time the next day. `addDaysUTC(1)` adds exactly 24 hours, which may display as a different wall-clock time.

For differences, use the static `subtract()`:

```javascript
var start = new GlideDateTime('2026-12-01 08:00:00');
var end = new GlideDateTime('2026-12-07 17:30:00');

var duration = GlideDateTime.subtract(start, end);

gs.info('Display: ' + duration.getDisplayValue());
gs.info('Milliseconds: ' + duration.getNumericValue());
```

`GlideDateTime.subtract(start, end)` returns a `GlideDuration`. `getNumericValue()` on the duration returns milliseconds, which is useful for timing code or computing an SLA.

## Time zones in practice

A common bug is treating a stored date as if it were local time. Date/time fields store an instant; the platform displays it in the viewer's time zone.

```javascript
var gr = new GlideRecord('incident');

if (gr.get('number', 'INC0010001')) {
    var created = gr.getValue('sys_created_on'); // internal UTC string

    var gdt = new GlideDateTime(created);
    gs.info('Stored (UTC): ' + gdt.getValue());
    gs.info('Shown to this user: ' + gdt.getDisplayValue());
}
```

If a report must group by the user's local day, do the conversion explicitly:

```javascript
var gdt = new GlideDateTime(gr.getValue('sys_created_on'));
gs.info('Local date: ' + gdt.getLocalDate());
gs.info('User time zone: ' + gdt.getUserTimeZone());
```

`getUserTimeZone()` is equivalent to `gs.getSession().getTimeZone()`. `setTZ()` changes the time zone of the object itself:

```javascript
var gdt = new GlideDateTime();
gdt.setTZ(gs.getSession().getTimeZone());
```

Be careful with `setTZ()`. It changes how the object interprets and displays the value. It does not change the underlying instant. If you set the time zone and then read `getValue()`, you are still reading UTC.

For Scheduled Jobs and reports that must run consistently across users, use UTC arithmetic and document the choice. For user-facing deadlines, use local time and test around daylight saving changes.

## A worked example: SLA-style due date

The following Script Include method calculates a due date from a start time and a number of business hours, using only documented behavior:

```javascript
var DueDateCalculator = Class.create();

DueDateCalculator.prototype = {
    initialize: function () {},

    addBusinessHours: function (startValue, hours) {
        var due = new GlideDateTime(startValue);
        var remaining = Number(hours);

        if (isNaN(remaining) || remaining <= 0) {
            return due.getValue();
        }

        // Simplified: add whole hours as milliseconds.
        // A real SLA also needs a schedule and business calendar.
        due.add(remaining * 60 * 60 * 1000);

        return due.getValue();
    },

    type: 'DueDateCalculator'
};
```

Call it from a Business Rule:

```javascript
(function executeRule(current, previous) {
    var calculator = new DueDateCalculator();

    current.setValue(
        'u_due_at',
        calculator.addBusinessHours(current.getValue('sys_created_on'), 8)
    );
})(current, previous);
```

Two honest limitations:

- Adding milliseconds ignores business hours, holidays, and time zones. A production SLA uses the platform's SLA engine or a business calendar.
- `add()` takes milliseconds and is not a substitute for `addDaysLocalTime()` when calendar days are what the requirement means.

The example is useful because it shows the shape of the code: parse the stored value, do arithmetic in a `GlideDateTime`, and write back the internal value with `getValue()`.

## Common mistakes

- **Comparing display strings.** Different users see different formats. Compare with `equals()` or `compareTo()`.
- **Using `addDays()` in a scoped app.** Use `addDaysLocalTime()` or `addDaysUTC()`.
- **Assuming `gs.now()` is local time.** The documentation says it returns the current date in UTC. Use `gs.nowDateTime()` for the user-formatted date and time, or `gs.nowGlideDateTime()` for an object.
- **Using `gs.addInfoMessage()` in async or import code.** It is not supported there.
- **Reading a property as a number or boolean.** Properties are strings; parse and validate them.
- **Ignoring daylight saving.** Local and UTC arithmetic differ by an hour twice a year.

## Key takeaways

- `gs` is the server-side `GlideSystem` API for logs, users, sessions, roles, and properties.
- `gs.addInfoMessage()` and `gs.addErrorMessage()` are session messages, not logs, and are not supported in async rules or transform scripts.
- `gs.now()` returns the current date in UTC; `gs.nowDateTime()` returns the user-formatted date and time; `gs.nowGlideDateTime()` returns a `GlideDateTime` object.
- `getValue()` is UTC, `getDisplayValue()` is the user's zone and format, and `getNumericValue()` is epoch milliseconds.
- Use `equals()` and `compareTo()` for comparisons, not display strings.
- `addDays()` is unavailable in scoped applications; use `addDaysLocalTime()` or `addDaysUTC()`.
- `GlideDateTime.subtract(start, end)` returns a `GlideDuration`; its numeric value is milliseconds.
- Choose local or UTC arithmetic deliberately and test around daylight saving transitions.

## Check your understanding

1. What is the difference between `gs.now()` and `gs.nowDateTime()`?
2. Why should you not compare two `getDisplayValue()` results?
3. Which `GlideDateTime` add method would you use in a scoped application, and why?
4. What does `GlideDateTime.subtract()` return, and how do you get milliseconds from it?
5. Why is `gs.addInfoMessage()` the wrong choice in an async Business Rule?

## Official documentation

- [GlideSystem API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideSystemAPI.html)
- [GlideDateTime API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideDateTimeAPI.html)
- [Glide server APIs](https://www.servicenow.com/docs/r/australia/api-reference/scripts/p_GlideServerAPIs.html)
- [Date and date/time fields](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/r_UseDateAndTimeFields.html)
- [Set a system time zone](https://www.servicenow.com/docs/r/australia/platform-administration/time-configuration/t_SetASystemTimeZone.html)
