---
title: "GlideDate API: Complete Date-Only Reference"
description: "Work with calendar dates without time-of-day drift. Covers every documented GlideDate method, UTC vs. display behavior, locale parsing, and safe date-only patterns."
difficulty: "Intermediate"
order: 6
tags: ["ServiceNow Development", "GlideDate", "Dates", "CAD Exam", "Server-Side"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideDate API: Complete Date-Only Reference

`GlideDate` represents a **calendar date without a time component**. It is the right tool for contract end dates, hire dates, license expirations, project milestones, and any field where "April 21" matters but "April 21 at 14:37:08" does not.

Using `GlideDateTime` for a date-only value invites time-zone drift: a date stored as midnight UTC can display as the previous day for a user west of UTC. `GlideDate` avoids that class of bug by keeping the value in the internal `yyyy-MM-dd` format.

This lesson covers every documented GlideDate method in the Yokohama API reference, plus `getValue()`, which appears throughout the official examples even though it is not given its own heading.

---

## Internal Value vs. Display Value

`GlideDate` has two representations:

| Representation | Example | Used by |
|---|---|---|
| Internal value | `2026-12-03` | Database storage and `getValue()` |
| Display value | `12/03/2026` or `3 Dec 2026` | The user's locale, `getDisplayValue()` and `getDisplayValueLang()` |

The internal format is fixed. The display format depends on the user's locale and the style you request.

```javascript
var gd = new GlideDate();
gd.setValue('2026-12-03');

gs.info(gd.getValue());                 // 2026-12-03
gs.info(gd.getDisplayValue());          // Locale/UTC display
gs.info(gd.getDisplayValueInternal());  // 2026-12-03 in the user's time zone
gs.info(gd.getByFormat('dd-MM-yyyy'));  // 03-12-2026
```

---

## Key Properties and Methods

`GlideDate` has **no public properties**. The complete method surface is small and focused.

| Method | Returns | What it does | Notes |
|---|---|---|---|
| `new GlideDate()` | GlideDate | Creates an object for the current date | Uses the current instant, then stores a date |
| `getValue()` | String | Returns the internal `yyyy-MM-dd` value | Present in official examples; not a separate Yokohama heading |
| `setValue(date)` | Void | Sets the date in internal `yyyy-MM-dd` format | Interprets the value in the system time zone, UTC by default |
| `getDisplayValue()` | String | Returns the date in the UTC time zone | Useful for stable, locale-independent output |
| `getDisplayValueInternal()` | String | Returns `yyyy-MM-dd` in the current user's time zone | The user-facing internal representation |
| `getDisplayValueLang(style)` | String | Returns the date in the user's locale using a style | Styles such as `short`, `medium`, `long`, `full` |
| `getDisplayValueLang(style, language)` | String | Same, for a specified language | Useful for multilingual notifications |
| `getByFormat(format)` | String | Formats the date with a Java `SimpleDateFormat` pattern | For example, `dd-MM-yyyy` or `EEEE` |
| `getYearNoTZ()` | Number | Returns the year in UTC | No time-zone conversion |
| `getMonthNoTZ()` | Number | Returns the month in UTC | Confirm whether your release is 0-based or 1-based before math |
| `getDayOfMonthNoTZ()` | Number | Returns the day of the month in UTC | No time-zone conversion |
| `parseDate(date, language, country)` | GlideDate | Parses a date for a language/country locale | Useful for inbound localized data |
| `setDisplayValue(asDisplayed)` | Void | Sets the date from the user's display format | Interprets it in the current user's time zone |
| `setDisplayValueLang(date, style)` | Void | Sets the date from a styled, localized string | Uses the current user's locale |
| `setDisplayValueLang(date, style, language)` | Void | Sets the date from a styled string in a specified language | For example, a French `long` date |

### A note on `getMonthNoTZ()`

Different JavaScript and platform APIs use different month numbering. Before doing arithmetic, verify the value your release returns (for example, log January and December). Do not assume `0` or `1` without checking.

---

## Creating and Setting Dates

### Current date

```javascript
var today = new GlideDate();
gs.info('Today (internal): ' + today.getValue());
```

### From an internal date string

```javascript
var contractEnd = new GlideDate();
contractEnd.setValue('2026-12-31');
gs.info(contractEnd.getValue()); // 2026-12-31
```

### From a user-displayed date

```javascript
var renewal = new GlideDate();
renewal.setDisplayValue('31/12/2026'); // Interpreted in the user's format/time zone.
gs.info(renewal.getValue());
```

### From a record field

```javascript
var gr = new GlideRecord('ast_contract');
if (gr.get(sysId)) {
    var endDate = new GlideDate();
    endDate.setValue(gr.getValue('end_date'));
    gs.info('Contract ends: ' + endDate.getByFormat('dd MMM yyyy'));
}
```

---

## Formatting Dates

`getByFormat()` accepts Java `SimpleDateFormat` patterns:

| Pattern | Meaning | Example output |
|---|---|---|
| `yyyy-MM-dd` | ISO date | `2026-12-03` |
| `dd/MM/yyyy` | Day-first date | `03/12/2026` |
| `MM/dd/yyyy` | Month-first date | `12/03/2026` |
| `dd MMM yyyy` | Short month name | `03 Dec 2026` |
| `EEEE` | Full weekday name | `Thursday` |
| `MMMM` | Full month name | `December` |

```javascript
var gd = new GlideDate();
gd.setValue('2026-12-03');

gs.info(gd.getByFormat('EEEE, MMMM d, yyyy')); // Thursday, December 3, 2026
```

> **Do not use `getByFormat()` to write to the database.** Store the internal `yyyy-MM-dd` value with `getValue()`. Formatting is for display, notifications, and exports.

---

## Localized Dates

### User's locale and language

```javascript
var gd = new GlideDate();
gd.setValue('2026-12-03');

gs.info(gd.getDisplayValueLang('long'));          // User's locale
gs.info(gd.getDisplayValueLang('long', 'fr'));    // French
```

### Parsing a localized date

```javascript
var gd = new GlideDate();
gd.parseDate('03/12/2026', 'en', 'GB'); // Day-first interpretation.
gs.info(gd.getValue());
```

Localized parsing is easy to get wrong. If you control the input format, prefer `setValue()` with ISO `yyyy-MM-dd`. Use `parseDate()` only for genuinely localized input.

---

## Practical Patterns

### Pattern 1: Days until a contract expires

```javascript
var end = new GlideDate();
end.setValue(contract.getValue('end_date'));

var today = new GlideDate();

// Convert both to GlideDateTime at midnight UTC for a stable difference.
var endGdt = new GlideDateTime(end.getValue() + ' 00:00:00');
var todayGdt = new GlideDateTime(today.getValue() + ' 00:00:00');
var days = GlideDateTime.subtract(todayGdt, endGdt).getDayPart();

gs.info('Days remaining: ' + days);
```

### Pattern 2: Store a date-only value without time drift

```javascript
// Good: date-only field and GlideDate.
var license = new GlideRecord('u_license');
license.initialize();
license.setValue('u_expiration_date', new GlideDate().getValue());
license.insert();
```

### Pattern 3: Build a date range for a query

```javascript
var gd = new GlideDate();
gd.setValue('2026-11-01');

var start = gd.getValue() + ' 00:00:00';
var end = gd.getValue() + ' 23:59:59';

var gr = new GlideRecord('incident');
gr.addQuery('sys_created_on', '>=', start);
gr.addQuery('sys_created_on', '<=', end);
gr.query();
```

### Pattern 4: Compare dates without time zones

```javascript
function isSameDate(dateA, dateB) {
    var a = new GlideDate();
    var b = new GlideDate();
    a.setValue(dateA);
    b.setValue(dateB);
    return a.getValue() === b.getValue();
}
```

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| A date shows one day earlier for some users | Used a date-time field or midnight UTC | Use a date-only field and `GlideDate` |
| `setValue()` shifts the date | Expected local-time interpretation; it uses the system time zone (UTC by default) | Use `setDisplayValue()` for user-local input |
| `getDisplayValue()` differs from `getDisplayValueInternal()` | One is UTC-oriented, the other uses the user's time zone | Choose deliberately; log both when debugging |
| Formatting produces the wrong language | Used the default locale | Use `getDisplayValueLang(style, language)` |
| Month arithmetic is off by one | Assumed a month index base | Verify `getMonthNoTZ()` in your release |
| A date-only field contains a time | Used `GlideDateTime` or a date-time field | Store `yyyy-MM-dd` only |
| `parseDate()` misreads `03/04/2026` | Day-first vs. month-first ambiguity | Prefer ISO input; pass explicit language/country |

---

## CAD Exam Essentials

1. `GlideDate` stores a **date only**, internally as `yyyy-MM-dd`.
2. Use it for date-only fields to avoid time-zone drift.
3. `setValue()` uses the internal format and system time zone.
4. `setDisplayValue()` uses the current user's display format and time zone.
5. `getValue()` returns the internal date; `getDisplayValue()` returns a display form.
6. `getByFormat()` uses Java `SimpleDateFormat` patterns.
7. `getYearNoTZ()`, `getMonthNoTZ()`, and `getDayOfMonthNoTZ()` read UTC components.
8. `getDisplayValueLang()` localizes output; `parseDate()` localizes input.
9. For date arithmetic across days, convert to `GlideDateTime` and use `subtract()`.
10. Do not use `GlideDate` when the time of day matters; use `GlideDateTime`.

---

## Practice

1. Create a `GlideDate` for `2026-12-31` and print it in ISO, day-first, and long localized formats.
2. Read a contract's `end_date` and calculate the days remaining.
3. Store today's date in a date-only custom field without a time component.
4. Parse `31/12/2026` as a UK date and print the internal value.
5. Explain why a date-only field is safer than a date-time field for a birthday.

---

## Recap

`GlideDate` is intentionally small: create it, set an internal date, format it for display, and read its components. Its value is precision of intent. Use it whenever the business cares about a calendar day, not a moment in time. When you need hours, minutes, time zones, or differences, move up to `GlideDateTime`.
