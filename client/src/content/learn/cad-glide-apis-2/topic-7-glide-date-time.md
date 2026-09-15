# GlideDateTime API in ServiceNow

The `GlideDateTime` class is the primary server-side API for managing, calculating, and formatting date and time values in ServiceNow. Unlike simple date objects, `GlideDateTime` handles timestamps with millisecond precision, handles timezone offsets, and accounts for Daylight Saving Time (DST). It is essential for managing Service Level Agreements (SLAs), task due dates, audit logs, and scheduled workflows.

## Internal Storage vs. Display Format

ServiceNow stores all date/time fields in the relational database in UTC using the standard format: `yyyy-MM-dd HH:mm:ss`. When interacting with records, developers must distinguish between the internal UTC representation and the session's localized time.

- `getValue()`: Retrieves the database value in UTC (`yyyy-MM-dd HH:mm:ss`).
- `getDisplayValue()`: Formats the date and time according to the active user's timezone and regional settings.
- `getNumericValue()`: Returns the epoch time in milliseconds.
- `addSeconds(Number seconds)` / `addDaysLocalTime(Number days)`: Performs arithmetic shifts.
- `before(GlideDateTime other)` / `after(GlideDateTime other)`: Evaluates chronological sequence.
- `subtract(GlideDateTime start, GlideDateTime end)`: Computes time difference as a `GlideDuration`.

## Implementation with GlideRecord

`GlideDateTime` integrates seamlessly with `GlideRecord` for updating milestones and calculating task durations.

```javascript
// Calculate resolution time when an Incident is resolved
(function calculateTurnaround(incidentGr) {
    var openedAt = new GlideDateTime(incidentGr.getValue('opened_at'));
    var resolvedAt = new GlideDateTime(); // Current timestamp
    
    // Set resolution time in the record
    incidentGr.setValue('resolved_at', resolvedAt.getValue());

    // Compute duration between opened and resolved
    var diffDuration = GlideDateTime.subtract(openedAt, resolvedAt);
    var durationDisplay = diffDuration.getDisplayValue();

    incidentGr.work_notes = 'Incident resolved in: ' + durationDisplay;
    
    // Add 5 business days for automated closure
    var autoCloseTime = new GlideDateTime(resolvedAt);
    autoCloseTime.addDaysLocalTime(5);
    incidentGr.setValue('due_date', autoCloseTime.getValue());

    incidentGr.update();
})(current);
```

In the script above, `opened_at` is retrieved using `getValue()` in UTC, ensuring the duration subtraction remains mathematically accurate regardless of the timezone of the engineer resolving the incident.

## Best Practices

1. **Persist Values in UTC via `getValue()`:** Always assign dates to `GlideRecord` fields using UTC values (`gdt.getValue()`). Using `getDisplayValue()` when setting database values can corrupt timestamps due to double-timezone conversions.
2. **Never Perform Date Math via String Parsing:** Avoid splitting date strings or using JavaScript's native `Date` object for platform timestamps. JavaScript `Date` relies on the JVM host system clock, ignoring ServiceNow user profiles and schedule rules.
3. **Use Platform Comparison Methods:** Compare timestamps using `gdt.before()`, `gdt.after()`, or `gdt.compareTo()`. Comparing raw strings can lead to incorrect logic due to formatting discrepancies.
4. **Leverage `GlideSchedule` for Business Calendars:** When calculating business hours or SLA deadlines (e.g., 8 to 5 weekdays), combine `GlideDateTime` with `GlideSchedule` to exclude weekends and platform holidays.
5. **Memory Management in Loops:** When processing large record sets inside loops, re-use existing `GlideDateTime` instances using `setValue()` rather than creating thousands of new instances with `new GlideDateTime()`.
