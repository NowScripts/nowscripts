# GlideDate API in ServiceNow

The `GlideDate` class is a core server-side API used to manipulate date objects without time components. In enterprise workflows, many business entities require strict calendar dates rather than timestamps—such as contract end dates, employee hire dates, license expiration dates, and project milestones. Using `GlideDate` ensures that date operations remain free from timezone shifts and time-of-day offsets.

## Key Concepts and Methods

`GlideDate` stores date values internally in standard UTC database format (`yyyy-MM-dd`). ServiceNow provides methods to instantiate, format, and compare dates:

- `new GlideDate()`: Instantiates a date object initialized to the current date in UTC.
- `getValue()`: Returns the internal date value formatted as `yyyy-MM-dd`.
- `setValue(String date)`: Sets the internal value using the standard `yyyy-MM-dd` format.
- `getDisplayValue()`: Returns the date formatted according to the current user's session preferences.
- `setDisplayValue(String date)`: Sets the date based on user-supplied regional format.
- `getByFormat(String format)`: Formats the date string using custom format patterns (e.g., `dd/MM/yyyy`).
- `subtract(GlideDate start, GlideDate end)`: Calculates the duration between two dates and returns a `GlideDuration` object.

## Working with GlideRecord

When querying or updating records with Date fields (as opposed to DateTime fields), `GlideDate` pairs directly with `GlideRecord`.

```javascript
// Example: Querying hardware assets expiring within the next 30 days
var today = new GlideDate();
var assetGr = new GlideRecord('alm_hardware');
assetGr.addQuery('install_status', 1); // In use
assetGr.addNotNullQuery('warranty_expiration');
assetGr.query();

while (assetGr.next()) {
    var warrantyDate = new GlideDate();
    warrantyDate.setValue(assetGr.getValue('warranty_expiration'));

    // Calculate difference
    var duration = GlideDate.subtract(today, warrantyDate);
    var daysRemaining = duration.getDayPart();

    if (daysRemaining >= 0 && daysRemaining <= 30) {
        gs.info('Asset {0} warranty expires in {1} days on {2}', [
            assetGr.getValue('asset_tag'),
            daysRemaining,
            warrantyDate.getDisplayValue()
        ]);
    }
}
```

In the example above, `assetGr.getValue('warranty_expiration')` extracts the raw UTC date string, avoiding time-zone adjustments that could shift the calendar day.

## Best Practices

1. **Always Use `getValue()` for Database Operations:** Store and retrieve date values using `getValue()` and `setValue()`. This avoids conversion bugs caused by user locale differences (such as `MM/dd/yyyy` vs `dd/MM/yyyy`).
2. **Use `getDisplayValue()` Only for Presentation:** Restrict `getDisplayValue()` to notifications, log messages, and UI representations where the user's localized format is required.
3. **Choose `GlideDate` over `GlideDateTime` for Date-Only Fields:** If a table column is configured as a `Date` field (e.g., birthdate, warranty date), using `GlideDateTime` introduces accidental midnight time offsets that can shift calendar days when converted across timezones.
4. **Leverage `GlideDuration` for Comparisons:** When determining intervals between two `GlideDate` instances, use `GlideDate.subtract()` rather than converting date strings to JavaScript timestamps.
5. **Scoped Application Safety:** `GlideDate` is fully supported in Scoped Applications (`sn_glide.GlideDate`), making it ideal for certified application development on the ServiceNow platform.
