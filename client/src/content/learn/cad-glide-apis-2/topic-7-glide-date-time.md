---
title: "GlideDateTime API: Complete Date, Time, and Time-Zone Reference"
description: "All 84 documented GlideDateTime signatures: construction, UTC vs. local values, arithmetic, DST, midnight helpers, duration math, and CAD exam traps."
difficulty: "Intermediate"
order: 7
tags: ["ServiceNow Development", "GlideDateTime", "Dates", "Time Zones", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideDateTime API: Complete Date, Time, and Time-Zone Reference

`GlideDateTime` is the server-side class for a **specific moment in time**: an SLA due date, an approval timestamp, an incident's resolution time, or the start of a maintenance window. It stores the value in UTC and gives you explicit methods for reading and changing it in UTC, the user's local time zone, or the JVM's time zone.

The class is large — **84 documented signatures in Yokohama** — because ServiceNow makes time-zone behavior explicit. Once you understand three views of the same value, the API becomes predictable:

| View | What it means | Example methods |
|---|---|---|
| **Internal/UTC** | The stored moment in `yyyy-MM-dd HH:mm:ss` | `getValue()`, `getDayOfMonthUTC()` |
| **User/local** | The same moment in the session user's time zone | `getDisplayValue()`, `getLocalDate()`, `getDayOfMonthLocalTime()` |
| **JVM/system** | The instance JVM's time zone (often UTC) | `getMonth()`, `getYear()`, `setMonth()` |

> **Scoped-app warning:** the legacy methods `addDays()`, `addWeeks()`, `addMonths()`, `addYears()`, `getDayOfWeek()`, `getMonth()`, `getYear()`, and their setters are not available in scoped applications. Use the `LocalTime` or `UTC` variants there.

---

## Key Properties and Methods

`GlideDateTime` has **no public properties**. The tables below cover all 84 documented signatures.

### 1. Construction and Value Setters

| Method | What it does | Notes |
|---|---|---|
| `new GlideDateTime()` | Creates an object for the current instant | The most common starting point |
| `new GlideDateTime(dateTime)` | Creates an object from an internal `yyyy-MM-dd HH:mm:ss` string | The string is interpreted in UTC/system time |
| `new GlideDateTime(glideDateTime)` | Copies another `GlideDateTime` | Creates an independent object |
| `setValue(dateTime)` | Sets the value; equivalent to `setInitialValue()` | Invalid input sets the underlying date to null |
| `setInitialValue(dateTime)` | Sets the initial date/time | Alias-like behavior with `setValue()` |
| `setValueUTC(dateTime, format)` | Sets a value using a UTC string and a format | Explicit about UTC |
| `setDisplayValue(asDisplayed)` | Sets from the user's display format and time zone | For user-entered values |
| `setDisplayValue(dateTime, format)` | Sets from a display string and explicit format | Use when the input format is known |
| `setDisplayValueInternal(dateTime)` | Sets from `yyyy-MM-dd HH:mm:ss` in the user's time zone | Note the time-zone difference from `setValue()` |
| `setDisplayValueInternalWithAlternates(dateTime)` | Sets from internal format and accepts alternate formats | More forgiving parsing |
| `setDisplayValueLang(dateTime, style)` | Sets from a localized styled string | Uses the current user's locale |
| `setDisplayValueLang(dateTime, style, language)` | Sets from a localized string in a language | For multilingual input |
| `setGlideDateTime(glideDateTime)` | Copies the value from another object | Separate object, same instant |
| `setNumericValue(milliseconds)` | Sets from milliseconds since 1970-01-01 UTC | Epoch-based integrations |
| `setTZ(timeZone)` | Sets the object's time zone | Accepts a Java `TimeZone` object |

```javascript
// From UTC internal format.
var gdt = new GlideDateTime('2026-12-03 14:30:00');

// From a user-entered display value.
var userDate = new GlideDateTime();
userDate.setDisplayValue('12/03/2026 14:30:00');

// From epoch milliseconds.
var epoch = new GlideDateTime();
epoch.setNumericValue(1796308200000);
```

### 2. Value Getters and Formatting

| Method | What it returns | Notes |
|---|---|---|
| `getValue()` | Internal UTC `yyyy-MM-dd HH:mm:ss` | The value to store and compare |
| `getDisplayValue()` | Display value in the user's format and time zone | For UI messages |
| `getDisplayValueInternal()` | `yyyy-MM-dd HH:mm:ss` display value | For date/time fields, not date-only fields |
| `getDisplayValueLang(style)` | Localized display value with a style | `short`, `medium`, `long`, `full` |
| `getDisplayValueLang(style, language)` | Localized display value in a language | For notifications |
| `toString()` | Internal format in the system time zone | Similar to `getValue()` |
| `getDate()` | `yyyy-MM-dd` in the system time zone (UTC by default) | Date part only |
| `getLocalDate()` | `yyyy-MM-dd` in the user's time zone | Use for user-facing date comparisons |
| `getLocalTime()` | Time in the user's time zone | Returns a `GlideTime` |
| `getInternalFormattedLocalTime()` | Local time in internal format | For debugging time-zone conversions |
| `getUserFormattedLocalTime()` | Local time in the user's format | For messages |
| `getNumericValue()` | Milliseconds since 1970-01-01 UTC | Epoch value |
| `getTime()` | Unix duration stamp as a `GlideTime` | Not a formatted clock time |
| `getErrorMsg()` | The current error message | Check after invalid input |

```javascript
var gdt = new GlideDateTime('2026-12-03 14:30:00');

gs.info('UTC: ' + gdt.getValue());                 // 2026-12-03 14:30:00
gs.info('Display: ' + gdt.getDisplayValue());       // e.g., 12/03/2026 09:30:00
gs.info('Local date: ' + gdt.getLocalDate());       // e.g., 2026-12-03
gs.info('Epoch ms: ' + gdt.getNumericValue());
```

### 3. Arithmetic: Add and Subtract

| Method | What it does | Notes |
|---|---|---|
| `add(milliseconds)` | Adds milliseconds | Negative values subtract |
| `add(glideTime)` | Adds a `GlideTime` duration | Duration-based addition |
| `addDays(days)` | Adds days (legacy) | **Not available in scoped apps**; use LocalTime/UTC |
| `addDaysLocalTime(days)` | Adds days using local date/time values | DST-aware local behavior |
| `addDaysUTC(days)` | Adds days using UTC values | Stable for global calculations |
| `addSeconds(seconds)` | Adds seconds | Useful for short SLA windows |
| `addWeeks(weeks)` | Adds weeks (legacy) | **Not available in scoped apps** |
| `addWeeksLocalTime(weeks)` | Adds weeks using local values | DST-aware |
| `addWeeksUTC(weeks)` | Adds weeks using UTC values | Stable |
| `addMonths(months)` | Adds months (legacy) | **Not available in scoped apps** |
| `addMonthsLocalTime(months)` | Adds months using local values | Month-end behavior can clamp |
| `addMonthsUTC(months)` | Adds months using UTC values | Stable |
| `addYears(years)` | Adds years (legacy) | **Not available in scoped apps** |
| `addYearsLocalTime(years)` | Adds years using local values | Leap-year aware |
| `addYearsUTC(years)` | Adds years using UTC values | Stable |
| `subtract(glideTime)` | Subtracts a `GlideTime` duration | Duration arithmetic |
| `subtract(milliseconds)` | Subtracts milliseconds | Negative values add |
| `subtract(start, end)` | Returns the duration between two objects | Static-style call: `GlideDateTime.subtract(start, end)` |

```javascript
var due = new GlideDateTime();
due.addDaysUTC(3);
due.addSeconds(30);
gs.info('Due: ' + due.getDisplayValue());

var start = new GlideDateTime('2026-12-01 08:00:00');
var end = new GlideDateTime('2026-12-03 17:30:00');
var duration = GlideDateTime.subtract(start, end);
gs.info('Days: ' + duration.getDayPart());
gs.info('Hours: ' + duration.getHourPart());
```

> **Month-end trap:** adding one month to January 31 can produce February 28/29 or March 3 depending on the method and release. Test month-end behavior explicitly; do not assume a clamp.

### 4. Component Getters

| Method | Returns | Time-zone basis |
|---|---|---|
| `getDayOfMonth()` | Day of month | UTC |
| `getDayOfMonthLocalTime()` | Day of month | User's time zone |
| `getDayOfMonthUTC()` | Day of month | UTC |
| `getDayOfWeek()` | Day of week (Monday = 1 … Sunday = 7) | User's time zone; legacy scoped restriction |
| `getDayOfWeekLocalTime()` | Day of week (Monday = 1 … Sunday = 7) | User's time zone |
| `getDayOfWeekUTC()` | Day of week (Monday = 1 … Sunday = 7) | UTC |
| `getDaysInMonth()` | Number of days in the month | JVM time zone |
| `getDaysInMonthLocalTime()` | Number of days in the month | User's time zone |
| `getDaysInMonthUTC()` | Number of days in the month | UTC |
| `getMonth()` | Month number (January = 1 … December = 12) | JVM time zone; legacy scoped restriction |
| `getMonthLocalTime()` | Month number | User's time zone |
| `getMonthUTC()` | Month number | UTC |
| `getYear()` | Year | JVM time zone; legacy scoped restriction |
| `getYearLocalTime()` | Year | User's time zone |
| `getYearUTC()` | Year | UTC |
| `getWeekOfYearLocalTime()` | Week number | User's locale/time zone |
| `getWeekOfYearUTC()` | Week number | UTC |

> Unlike JavaScript's `Date.getMonth()`, `GlideDateTime.getMonth()` returns **1 for January**, not 0.

### 5. Component Setters

| Method | What it sets | Time-zone basis |
|---|---|---|
| `setDayOfMonth(day)` | Day of month | JVM time zone |
| `setDayOfMonthLocalTime(day)` | Day of month | User's time zone |
| `setDayOfMonthUTC(day)` | Day of month | UTC |
| `setMonth(month)` | Month (1–12) | JVM time zone |
| `setMonthLocalTime(month)` | Month | User's time zone |
| `setMonthUTC(month)` | Month | UTC |
| `setYear(year)` | Year | JVM time zone |
| `setYearLocalTime(year)` | Year | User's time zone |
| `setYearUTC(year)` | Year | UTC |

```javascript
var gdt = new GlideDateTime('2026-01-31 10:00:00');
gdt.setMonthUTC(2); // February; day may normalize to the last valid day.
gs.info(gdt.getValue());
```

### 6. Comparison and Validation

| Method | What it does | Notes |
|---|---|---|
| `compareTo(dateTime)` | Compares two values | Negative if earlier, zero if equal, positive if later |
| `equals(glideDateTime)` | Checks equality | Compares the instant, not the display string |
| `hasDate()` | Reports whether a date is set | Useful after parsing |
| `isValid()` | Reports whether the value is a valid date/time | Check after user input |
| `isDST()` | Reports whether the value uses a daylight-saving offset | Time-zone aware |

```javascript
var a = new GlideDateTime('2026-12-01 08:00:00');
var b = new GlideDateTime('2026-12-01 09:00:00');

if (a.compareTo(b) < 0) {
    gs.info('A occurs before B');
}

if (!b.isValid()) {
    gs.error('Invalid date/time value');
}
```

### 7. Time Zone, Midnight, and Span Helpers

| Method | What it returns | Notes |
|---|---|---|
| `getDSTOffset()` | Daylight-saving offset | Amount of DST adjustment |
| `getTZOffset()` | Time-zone offset in milliseconds | For the object's zone at that instant |
| `getUserTimeZone()` | The current user session's time zone | Useful for display logic |
| `getUTCMidnight(dayOfWeek)` | A `GlideDateTime` at UTC midnight for a weekday | Weekday mapping follows the platform |
| `getInternalMidnight(dayOfWeek)` | Midnight of a specified day using UTC | Internal-format helper |
| `getSpanTime(dayOfWeek)` | Time elapsed since midnight of a specified day | Returns a `GlideTime` |

```javascript
var gdt = new GlideDateTime();
gs.info('TZ offset (ms): ' + gdt.getTZOffset());
gs.info('DST offset: ' + gdt.getDSTOffset());
gs.info('User time zone: ' + gdt.getUserTimeZone());
```

---

## Practical Patterns

### Pattern 1: Set an SLA due date

```javascript
var due = new GlideDateTime();
due.addDaysUTC(3); // Three calendar days in UTC.

var task = new GlideRecord('incident');
if (task.get(sysId)) {
    task.setValue('u_sla_due', due.getValue());
    task.update();
}
```

### Pattern 2: Measure resolution time

```javascript
var opened = new GlideDateTime(incident.getValue('opened_at'));
var resolved = new GlideDateTime(incident.getValue('resolved_at'));
var duration = GlideDateTime.subtract(opened, resolved);

gs.info('Resolution time: ' + duration.getDisplayValue());
```

### Pattern 3: Compare against "now" in UTC

```javascript
var now = new GlideDateTime();
var due = new GlideDateTime(task.getValue('due_date'));

if (due.compareTo(now) < 0) {
    gs.warn('Task {0} is overdue.', task.getValue('number'));
}
```

### Pattern 4: Show the user's local time

```javascript
var gdt = new GlideDateTime(record.getValue('start_date'));
gs.info('Starts for you at ' + gdt.getDisplayValue());
gs.info('UTC value: ' + gdt.getValue());
```

### Pattern 5: Business-day-style arithmetic

`GlideDateTime` does not know your business calendar. Add days in UTC, then adjust for weekends or use a schedule-aware helper.

```javascript
function addBusinessDays(startGdt, days) {
    var result = new GlideDateTime(startGdt);
    var added = 0;

    while (added < days) {
        result.addDaysUTC(1);
        var dow = result.getDayOfWeekUTC();
        if (dow !== 6 && dow !== 7) { // Saturday/Sunday
            added++;
        }
    }
    return result;
}
```

For holiday-aware calculations, use the platform's schedule/calendar APIs rather than hardcoding holidays.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| A value shifts by hours | Confused `setValue()` (UTC) with `setDisplayValue()` (user time zone) | Choose the method that matches the input source |
| `addDays()` fails in a scoped app | Legacy method is not exposed in scopes | Use `addDaysLocalTime()` or `addDaysUTC()` |
| Month is off by one | Assumed a 0-based month | `GlideDateTime` months are 1-based |
| Day of week is off by one | Assumed Sunday = 1 | Monday = 1 … Sunday = 7 |
| DST causes a one-hour drift | Added days in UTC across a DST boundary | Use the local-time variant when wall-clock time must be preserved |
| `getDate()` differs from `getLocalDate()` | Different time-zone bases | Use `getLocalDate()` for user-facing dates |
| `getTime()` is not a clock time | It returns a `GlideTime` duration stamp | Use `getDisplayValue()` or `getLocalTime()` |
| Parsing succeeds with the wrong date | Ambiguous `dd/MM` vs. `MM/dd` input | Pass an explicit format or use `setValue()` with ISO |
| An invalid date silently becomes null | `setValue()` accepts invalid input | Check `isValid()` / `getErrorMsg()` |

---

## CAD Exam Essentials

1. `GlideDateTime` stores an instant in **UTC**.
2. `getValue()` returns UTC `yyyy-MM-dd HH:mm:ss`; `getDisplayValue()` returns the user's local display.
3. `getDate()` uses the system time zone; `getLocalDate()` uses the user's time zone.
4. Months are **1-based**; weekdays are **Monday = 1 … Sunday = 7**.
5. Legacy `addDays()`/`getMonth()` methods are restricted in scoped apps; use LocalTime/UTC variants.
6. `addDaysUTC()` is stable for global calculations; `addDaysLocalTime()` preserves local wall-clock behavior.
7. `GlideDateTime.subtract(start, end)` returns a `GlideTime` duration.
8. `getNumericValue()` returns epoch milliseconds; `setNumericValue()` accepts them.
9. `isValid()` and `hasDate()` protect against bad input.
10. `getTZOffset()`, `getDSTOffset()`, and `isDST()` expose time-zone details.
11. For date-only values, use `GlideDate`, not `GlideDateTime`.
12. Do not compare formatted display strings; compare `getValue()` or use `compareTo()`.

---

## Practice

1. Create a `GlideDateTime` for `2026-12-03 14:30:00` UTC and print its display value.
2. Add three days in UTC and three days in local time; compare the results around a DST boundary.
3. Calculate the duration between an incident's `opened_at` and `resolved_at`.
4. Determine whether a due date is in the past using `compareTo()`.
5. Explain why `getMonth()` returns 12 for December while JavaScript's `Date.getMonth()` returns 11.
6. Write a helper that adds business days while skipping weekends.

---

## Recap

`GlideDateTime` is large because time zones are hard. The API gives you explicit controls: UTC for storage and global math, local time for user-facing behavior, and JVM time for legacy compatibility. Use `getValue()` for persistence, `getDisplayValue()` for people, `add*UTC()` for stable arithmetic, and `subtract()` for durations. When the business only cares about a calendar day, step down to `GlideDate`.
