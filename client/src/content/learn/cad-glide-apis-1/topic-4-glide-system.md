---
title: "GlideSystem (gs) API: Complete Server-Side Reference"
description: "All 110 documented GlideSystem methods: user context, properties, logging, events, date/time helpers, translation, XML, and navigation, with production examples and CAD exam notes."
difficulty: "Intermediate"
order: 4
tags: ["ServiceNow Development", "GlideSystem", "gs", "Server-Side", "CAD Exam"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# GlideSystem (`gs`): The Complete Server-Side Reference

`gs` is the global helper object for server-side JavaScript. It answers questions about the current user and session, reads and writes system properties, writes logs and session messages, queues events, performs date arithmetic, translates messages, and inspects XML. You will use it in Business Rules, Script Includes, Scheduled Jobs, Flow Designer script steps, Scripted REST APIs, and Background Scripts.

This lesson covers **all 110 documented Global GlideSystem methods** plus the **20 scoped-only additions** in the Yokohama API reference, organized by the job you are doing. It is a reference you can keep open while writing production scripts.

> **Scope check:** `gs` is server-side. It does not exist in Client Scripts. On the client, use `g_form`, `g_user`, and `g_scratchpad`; use `GlideAjax` when you need server data.

---

## What `gs` Is and Is Not

| `gs` is | `gs` is not |
|---|---|
| A server-side utility object available in every server script | A client-side object |
| A way to read the current user/session context | A replacement for ACLs |
| A logging and event helper | A message bus with guaranteed delivery |
| A date/time convenience layer | A full date library (use `GlideDateTime` for precision work) |
| A system-property accessor | A high-frequency configuration store |

`gs` has **no public properties**. Everything is a method call.

---

## Key Properties and Methods

### 1. User, Session, and Identity

| Method | What it does | Notes |
|---|---|---|
| `getUser()` | Returns the server-side `GlideUser` for the current user | Gives access to `getFullName()`, `isMemberOf()`, and role methods |
| `getUserID()` | Returns the current user's `sys_id` | The standard choice in server scripts |
| `getUserName()` | Returns the current user's login name | Not the display name |
| `getUserDisplayName()` | Returns the current user's display name | Use for messages and audit text |
| `getUserNameByUserID(user_id)` | Returns a user's display name from a login name | Despite the name, the parameter is the login name; returns the input if not found |
| `userID()` | Deprecated alias for `getUserID()` | Use `getUserID()` in new code |
| `getAvatar()` | Returns the file path to the current user's avatar | May be empty when no avatar is configured |
| `getInitials()` | Returns the current user's initials | Useful for compact UI text |
| `getImpersonatingUserName()` | Returns the impersonating user's name, or `null` | Detects admin impersonation |
| `getImpersonatingUserDisplayName()` | Returns the impersonating user's display name | Pair with the previous method |
| `hasRole(roleName)` | True if the user has at least one of the comma-separated roles, or is an admin | Admin always passes |
| `hasRoleInGroup(roleName, group)` | True if the user has a role within a specific group | `group` can be a group `GlideRecord` or `sys_id` |
| `isInteractive()` | True for a browser/user session | False for background jobs, REST, and scheduled work |
| `isLoggedIn()` | True when a user is authenticated | False for public/guest contexts |
| `isMobile()` | True when the request came from a mobile device | Do not use it for authorization |
| `getSession()` | Returns the `GlideSession` object | For client data, language, roles, and session diagnostics |
| `getSessionID()` | Returns the current session ID | Useful for correlation and diagnostics |
| `getCurrentScopeName()` | Returns the current application scope name | Helpful in shared libraries and logs |

```javascript
// Restrict a closure operation to interactive, authorized users.
if (!gs.hasRole('incident_manager') && !gs.getUser().isMemberOf('Network Support')) {
    gs.addErrorMessage('Only Incident Managers or Network Support can close this record.');
    current.setAbortAction(true);
} else if (gs.isInteractive()) {
    gs.addInfoMessage('Closure authorized for ' + gs.getUserDisplayName() + '.');
}
```

> **`hasRole()` accepts a list.** `gs.hasRole('itil, change_manager')` returns true when the user has either role. Like `g_user.hasRole()`, an admin passes automatically. If you need an exact assignment check, query the role model or use `g_user.hasRoleExactly()` on the client.

### 2. Properties, Preferences, Formats, and Metadata

| Method | What it does | Notes |
|---|---|---|
| `getProperty(key, alt)` | Returns a system property value | Returns `alt` when the property is missing; always provide a safe default |
| `getEscapedProperty(key, substituteObject)` | Returns a property value escaped for XML parsing | Use when embedding values in XML |
| `setProperty(key, value, description)` | Creates or updates a system property | Causes a system-wide cache flush; do not use for frequently changing values |
| `getPreference(key, default)` | Returns a user preference | Per-user, unlike a system property |
| `getDateFormat()` | Returns the user's date format | Useful for display strings |
| `getDateTimeFormat()` | Returns the user's date-time format | Display format, not internal UTC format |
| `getTimeFormat()` | Returns the user's time format | Display format |
| `getDisplayColumn(tableName)` | Returns the display column for a table | For example, `number` or `short_description` |
| `getDisplayValueFor(tableName, recordID, fieldName)` | Returns a field's display value for a record | Convenient for messages; avoid in large loops |
| `getStyle(tableName, fieldName, fieldValue)` | Returns the style defined for a field value | Used by choice-list styling |
| `tableExists(tableName)` | Checks whether a table exists | Essential when the table name is dynamic |

```javascript
var threshold = parseInt(gs.getProperty('x_cad.approval_threshold', '1000'), 10);
var amount = parseFloat(current.getValue('total'));

if (amount <= threshold) {
    current.setValue('approval', 'approved');
    gs.addInfoMessage('Auto-approved within the configured threshold.');
}
```

**Property anti-pattern:** do not call `gs.setProperty()` inside a record loop. Each write flushes the property cache and can degrade the whole instance. Store stable configuration in `sys_properties`; store fast-changing state in a table.

### 3. Logging and Session Messages

| Method | What it does | Notes |
|---|---|---|
| `log(message, source)` | Writes an informational message to the system log | Legacy Global-scope style; prefer `gs.info()` |
| `logError(message, source)` | Writes an error to the system log | Legacy; prefer `gs.error()` |
| `logWarning(message, source)` | Writes a warning to the system log | Legacy; prefer `gs.warn()` |
| `print(message)` | Writes a message to the system log | Global scope/background scripts; not for production scoped code |
| `addErrorMessage(message)` | Adds a red error message to the current session | Displayed at the top of the form |
| `addInfoMessage(message)` | Adds a blue info message to the current session | Displayed at the top of the form |
| `addMessage(type, message)` | Adds a message of a specified type | Type controls the presentation |
| `flushMessages()` | Clears messages added with `addErrorMessage()`/`addInfoMessage()` | Useful before replacing a message |
| `getErrorMessages()` | Returns the session's error messages | For diagnostics and tests |
| `getInfoMessages()` | Returns the session's info messages | For diagnostics and tests |

```javascript
try {
    var result = doWork();
    gs.info('[CAD][NightlySync] Completed. Processed={0}', result.count);
} catch (ex) {
    gs.error('[CAD][NightlySync] Failed: ' + ex.getMessage());
    if (gs.isInteractive()) {
        gs.addErrorMessage('The sync failed. Contact the platform team.');
    }
}
```

> **Scoped applications:** use `gs.info()`, `gs.warn()`, `gs.error()`, and `gs.debug()`. `gs.log()` and `gs.print()` are legacy Global-scope methods and are not available in scoped scripts.

### 4. Current Date and Time Snapshots

| Method | What it returns | Notes |
|---|---|---|
| `now()` | Current date in UTC | Date only, not a formatted user timestamp |
| `nowDateTime()` | Current date/time in the user's display format | Good for messages; not the internal storage format |
| `nowGlideDateTime()` | A `GlideDateTime` for the current instant | Best when you need date arithmetic |
| `nowNoTZ()` | Current date/time in UTC format without time-zone conversion | For internal comparisons |

```javascript
gs.info('User-facing now: ' + gs.nowDateTime());
gs.info('UTC now: ' + gs.nowNoTZ());

var gdt = gs.nowGlideDateTime();
gdt.addDaysUTC(7);
gs.info('One week from now: ' + gdt.getValue());
```

### 5. Period Boundaries

These methods return a UTC timestamp representing a boundary in the **current user's session time zone**. They are designed for query filters such as `sys_created_on >= beginningOfThisMonth()`.

| Beginning | End |
|---|---|
| `beginningOfLastMonth()` | `endOfLastMonth()` |
| `beginningOfLastWeek()` | `endOfLastWeek()` |
| `beginningOfNextWeek()` | `endOfNextWeek()` |
| `beginningOfNextMonth()` | `endOfNextMonth()` |
| `beginningOfNextYear()` | `endOfNextYear()` |
| `beginningOfThisMonth()` | `endOfThisMonth()` |
| `beginningOfThisQuarter()` | `endOfThisQuarter()` |
| `beginningOfThisWeek()` | `endOfThisWeek()` |
| `beginningOfThisYear()` | `endOfThisYear()` |
| `beginningOfToday()` | `endOfToday()` |
| `beginningOfTomorrow()` | `endOfTomorrow()` |
| `beginningOfYesterday()` | `endOfYesterday()` |
| — | `endOfLastYear()` |

```javascript
// Incidents created this quarter.
var gr = new GlideRecord('incident');
gr.addQuery('sys_created_on', '>=', gs.beginningOfThisQuarter());
gr.addQuery('sys_created_on', '<=', gs.endOfThisQuarter());
gr.query();
```

> **Time-zone trap:** these boundaries use the session time zone but return UTC timestamps. A scheduled job running as a different user, or a user in another time zone, can produce different boundaries. For global reporting, be explicit about the time zone or use `GlideDateTime` with a chosen zone.

### 6. Relative Date and Time Helpers

| Method | What it returns | Notes |
|---|---|---|
| `daysAgo(days)` | Date/time N days ago | Session time zone, returned as UTC |
| `daysAgoStart(days)` | Start of the day N days ago | Best for `>=` filters |
| `daysAgoEnd(days)` | End of the day N days ago | Best for `<=` filters |
| `daysAgoLocal(days)` | Start of the day N days ago in local time | Local-time variant |
| `hoursAgo(hours)` | Date/time N hours ago | Instance-time-zone adjusted |
| `hoursAgoStart(hours)` | Start of the hour N hours ago | For precise ranges |
| `hoursAgoEnd(hours)` | End of the hour N hours ago | For precise ranges |
| `minutesAgo(minutes)` | Date/time N minutes ago | For short windows |
| `minutesAgoStart(minutes)` | Start of the minute N minutes ago | For precise ranges |
| `minutesAgoEnd(minutes)` | End of the minute N minutes ago | For precise ranges |
| `monthsAgo(months)` | Date/time N months ago | Session time zone, UTC result |
| `monthsAgoStart(months)` | Start of the month N months ago | Monthly reports |
| `monthsAgoEnd(months)` | Last day of the month N months ago | Monthly reports |
| `quartersAgo(quarters)` | Date/time N quarters ago | Quarterly reporting |
| `quartersAgoStart(quarters)` | First day of the quarter N quarters ago | Quarterly reporting |
| `quartersAgoEnd(quarters)` | Last day of the quarter N quarters ago | Quarterly reporting |
| `yearsAgo(years)` | Date/time N years ago | Annual reporting |
| `yesterday()` | 24 hours ago | Time-of-day preserved |
| `lastWeek()` | One week ago | Time-of-day preserved |

```javascript
// Records from the previous calendar month.
var gr = new GlideRecord('incident');
gr.addQuery('sys_created_on', '>=', gs.beginningOfLastMonth());
gr.addQuery('sys_created_on', '<', gs.beginningOfThisMonth());
gr.query();

// Records from the last 24 hours.
var recent = new GlideRecord('syslog');
recent.addQuery('sys_created_on', '>=', gs.yesterday());
recent.setLimit(100);
recent.query();
```

### 7. Date Math and Calendar Predicates

| Method | What it does | Notes |
|---|---|---|
| `dateDiff(startDate, endDate, numericValue)` | Calculates the difference between two dates | Earlier date first; pass user/system format. `numericValue = true` returns seconds |
| `calDateDiff(startDate, endDate, numericValue)` | Difference using the default calendar | Legacy calendar behavior; returns seconds or `ddd hh:mm:ss` |
| `dateGenerate(date, range)` | Builds a date/time from a `yyyy-mm-dd` date and a `start`, `end`, or `hh:mm:ss` range | Returns a UTC timestamp |
| `isFirstDayOfMonth(date)` | True if the date is the first of its month | Accepts a date object |
| `isFirstDayOfWeek(date)` | True if the date is the first day of the week | ISO: Monday |
| `isFirstDayOfYear(date)` | True if the date is January 1 | Accepts a date object |
| `isLastDayofMonth(date)` | True if the date is the last day of its month | Note the lowercase `of` in the API name |
| `isLastDayOfWeek(date)` | True if the date is the last day of the week | ISO: Sunday |
| `isLastDayOfYear(date)` | True if the date is December 31 | Accepts a date object |

```javascript
// Build an exact day range for a query.
var start = gs.dateGenerate('2026-11-01', 'start'); // 2026-11-01 00:00:00
var end = gs.dateGenerate('2026-11-01', 'end');     // 2026-11-01 23:59:59

// Difference in seconds between two display-format timestamps.
var seconds = gs.dateDiff('2026-11-01 08:00:00', '2026-11-01 09:30:00', true);
```

> **Prefer `GlideDateTime` for object math.** `gs.dateDiff()` expects display-format strings and returns a string. `GlideDateTime.subtract()` is safer when you already have date objects.

### 8. Events, Navigation, and Workflow Cleanup

| Method | What it does | Notes |
|---|---|---|
| `eventQueue(name, glideRecord, parm1, parm2, queue)` | Queues an event for the event manager | Optional params are stored with the event; `queue` selects the event queue |
| `eventQueueScheduled(name, glideRecord, parm1, parm2, expiration)` | Queues an event for a future date/time | `expiration` is a `GlideDateTime` |
| `setRedirect(URI)` | Sets the redirect URI for the transaction | Common in UI Actions and Scripted REST flows |
| `setReturn(URI)` | Sets the return URI for the transaction | Determines where the user goes after the next form |
| `workflowFlush(glideRecord)` | Deletes open `sys_trigger` jobs for a record | Use when canceling a record's pending workflow timers |

```javascript
// Notify the event manager after a high-priority update.
if (current.priority.changesTo('1')) {
    gs.eventQueue(
        'incident.p1.created',
        current,
        current.getValue('assignment_group'),
        gs.getUserName()
    );
}

// Schedule an event for a future follow-up.
gs.eventQueueScheduled(
    'incident.followup.due',
    current,
    current.getValue('number'),
    gs.getUserID(),
    new GlideDateTime('2026-12-15 09:00:00')
);
```

### 9. Translation, XML, and Utility Methods

| Method | What it does | Notes |
|---|---|---|
| `getMessage(messageID, args)` | Reads a translated message from `sys_ui_message` | Supports argument substitution |
| `getMessageS(messageID, args)` | Same, with single quotes escaped | For UI strings that must not break markup |
| `getMessageLang(message, language, args)` | Translates a message into a specific language | Useful for multilingual notifications |
| `getXMLNodeList(xml)` | Returns all nodes and values in an XML document | Legacy XML helper |
| `getXMLText(xml, xpathQuery)` | Returns the text of the first node matching an XPath query | Legacy XML helper |
| `getNodeName(obj, index)` | Returns the node name at an index | Low-level XML helper |
| `getNodeValue(obj, index)` | Returns the node value at an index | Low-level XML helper |
| `getScriptError(script)` | Returns the script error, if any | Useful for validation tooling |
| `nil(obj)` | True for `null`, `undefined`, or an empty string | Does **not** treat `0` or `false` as nil |

```javascript
// Translation with substitution.
var msg = gs.getMessage('Incident {0} has been assigned to {1}.', [
    current.getValue('number'),
    current.getDisplayValue('assigned_to')
]);
gs.addInfoMessage(msg);

// Safe empty checks.
if (gs.nil(current.getValue('assignment_group'))) {
    gs.warn('Incident {0} has no assignment group.', current.getValue('number'));
}
```

### 10. Scoped-Only GlideSystem Additions

Scoped applications get a different GlideSystem class. These 20 documented methods are available in scoped scripts but do not appear on the Global page. Several of them are the methods you will actually use every day (`info`, `warn`, `error`, `debug`).

| Method | What it does | Notes |
|---|---|---|
| `info(message, parm1…parm5)` | Writes an informational log entry | The standard scoped logging method |
| `warn(message, parm1…parm5)` | Writes a warning | For recoverable problems |
| `error(message, parm1…parm5)` | Writes an error | For failed operations |
| `debug(message, parm1…parm5)` | Writes a debug entry | Only emitted when debugging is enabled |
| `isDebugging()` | Reports whether debug logging is active | Use to guard expensive debug payloads |
| `generateGUID()` | Generates a GUID string | Useful for correlation IDs |
| `base64Encode(source)` | Base64-encodes a string | For transport encoding, not encryption |
| `base64Decode(source)` | Decodes a Base64 string | Validate input before decoding |
| `urlEncode(url)` | URL-encodes a value | For query-string parameters |
| `urlDecode(url)` | Decodes a URL-encoded value | For inbound parameters |
| `xmlToJSON(xmlString)` | Converts XML to a JSON object | Modern replacement for manual XML walking |
| `getEscapedMessage(id, args)` | Returns a translated, escaped message | For safe UI output |
| `getSessionToken()` | Returns the session token | Treat it as sensitive |
| `getTimeZoneName()` | Returns the session time zone name | For display and boundary logic |
| `getUrlOnStack()` | Returns the previous URL on the navigation stack | Useful for return navigation |
| `getCurrentApplicationId()` | Returns the current application's `sys_id` | Scope diagnostics |
| `getCallerScopeName()` | Returns the caller's application scope | Cross-scope debugging |
| `getCssCacheVersionString()` | Returns the CSS cache version | Theme/cache diagnostics |
| `executeNow(job)` | Executes a scheduled job immediately | Pass the job's `GlideRecord`; use with care |
| `include(name)` | Loads a Script Include into the current scope | Legacy include pattern; prefer `Class.create()` |

```javascript
// Scoped logging that is safe in production.
var runId = gs.generateGUID();
gs.info('[x_cad.sync][{0}] Starting', runId);

try {
    // ... work ...
    gs.info('[x_cad.sync][{0}] Complete', runId);
} catch (ex) {
    gs.error('[x_cad.sync][{0}] Failed: {1}', runId, ex.getMessage());
}
```

> **Global vs. scoped:** If a method works in one scope but not the other, check which class page you are reading. `gs.log()` and `gs.print()` are Global-scope legacy methods; `gs.info()` and `gs.error()` are the scoped-safe standards.

---

## Complete A–Z Method Index

### Global methods (110)

Every documented Global GlideSystem method is listed below. If a method is missing from your mental model, this is the checklist to search.

`addErrorMessage` · `addInfoMessage` · `addMessage` · `beginningOfLastMonth` · `beginningOfLastWeek` · `beginningOfNextMonth` · `beginningOfNextWeek` · `beginningOfNextYear` · `beginningOfThisMonth` · `beginningOfThisQuarter` · `beginningOfThisWeek` · `beginningOfThisYear` · `beginningOfToday` · `beginningOfTomorrow` · `beginningOfYesterday` · `calDateDiff` · `dateDiff` · `dateGenerate` · `daysAgo` · `daysAgoEnd` · `daysAgoLocal` · `daysAgoStart` · `endOfLastMonth` · `endOfLastWeek` · `endOfLastYear` · `endOfNextMonth` · `endOfNextWeek` · `endOfNextYear` · `endOfThisMonth` · `endOfThisQuarter` · `endOfThisWeek` · `endOfThisYear` · `endOfToday` · `endOfTomorrow` · `endOfYesterday` · `eventQueue` · `eventQueueScheduled` · `flushMessages` · `getAvatar` · `getCurrentScopeName` · `getDateFormat` · `getDateTimeFormat` · `getDisplayColumn` · `getDisplayValueFor` · `getErrorMessages` · `getEscapedProperty` · `getImpersonatingUserDisplayName` · `getImpersonatingUserName` · `getInfoMessages` · `getInitials` · `getMessage` · `getMessageLang` · `getMessageS` · `getNodeName` · `getNodeValue` · `getPreference` · `getProperty` · `getScriptError` · `getSession` · `getSessionID` · `getStyle` · `getTimeFormat` · `getUser` · `getUserDisplayName` · `getUserID` · `getUserName` · `getUserNameByUserID` · `getXMLNodeList` · `getXMLText` · `hasRole` · `hasRoleInGroup` · `hoursAgo` · `hoursAgoEnd` · `hoursAgoStart` · `isFirstDayOfMonth` · `isFirstDayOfWeek` · `isFirstDayOfYear` · `isInteractive` · `isLastDayOfWeek` · `isLastDayOfYear` · `isLastDayofMonth` · `isLoggedIn` · `isMobile` · `lastWeek` · `log` · `logError` · `logWarning` · `minutesAgo` · `minutesAgoEnd` · `minutesAgoStart` · `monthsAgo` · `monthsAgoEnd` · `monthsAgoStart` · `nil` · `now` · `nowDateTime` · `nowGlideDateTime` · `nowNoTZ` · `print` · `quartersAgo` · `quartersAgoEnd` · `quartersAgoStart` · `setProperty` · `setRedirect` · `setReturn` · `tableExists` · `userID` · `workflowFlush` · `yearsAgo` · `yesterday`

### Scoped-only additions (20)

`base64Decode` · `base64Encode` · `debug` · `error` · `executeNow` · `generateGUID` · `getCallerScopeName` · `getCssCacheVersionString` · `getCurrentApplicationId` · `getEscapedMessage` · `getSessionToken` · `getTimeZoneName` · `getUrlOnStack` · `include` · `info` · `isDebugging` · `urlDecode` · `urlEncode` · `warn` · `xmlToJSON`

---

## Practical Patterns

### Pattern 1: Externalize configuration

```javascript
var maxAutoApprove = parseInt(
    gs.getProperty('x_cad.procurement.auto_approve_limit', '1000'),
    10
);

if (parseFloat(current.getValue('price')) <= maxAutoApprove) {
    current.setValue('approval', 'approved');
    gs.addInfoMessage('Auto-approved within policy.');
}
```

### Pattern 2: Log with a consistent prefix

```javascript
var LOG = '[x_cad.invoice_sync]';
gs.info(LOG + ' Starting run as ' + gs.getUserName());
gs.info(LOG + ' Instance: ' + gs.getCurrentScopeName());
```

A consistent prefix makes `syslog` searches and alerting far easier.

### Pattern 3: Filter by a real date boundary

```javascript
// Bad: string comparison that ignores time zone.
gr.addQuery('sys_created_on', '>', '2026-11-01');

// Good: a UTC boundary generated from the session time zone.
gr.addQuery('sys_created_on', '>=', gs.beginningOfThisMonth());
```

### Pattern 4: Do not notify from inside a loop

```javascript
// Bad: one event per row, thousands of notifications.
while (gr.next()) {
    gs.eventQueue('record.processed', gr);
}

// Better: aggregate and queue one summary event, or let the event manager batch.
gs.eventQueue('batch.processed', null, String(count));
```

### Pattern 5: Use `gs.nil()` for empty checks

```javascript
if (gs.nil(current.getValue('assigned_to'))) {
    current.setValue('assignment_group', defaultGroupSysId);
}
```

Remember that `gs.nil(0)` is false, and `gs.nil(false)` is false.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `gs.log()` fails in a scoped app | Legacy Global-only method | Use `gs.info()` / `gs.warn()` / `gs.error()` |
| Property change causes a performance spike | `setProperty()` flushes the system property cache | Do not write properties frequently; use a table for dynamic state |
| Date filter misses records near midnight | Used `daysAgo()` instead of `daysAgoStart()`/`daysAgoEnd()` | Use the boundary helpers |
| Report boundaries differ by user | Boundary helpers use the session time zone | Specify the time zone or use `GlideDateTime` |
| `dateDiff()` returns a negative value | Arguments are in the wrong order | Earlier date first |
| Admin passes a role check unexpectedly | `gs.hasRole()` grants admins every role | Use an exact check when admin must not pass |
| Background job adds a UI message that nobody sees | `gs.isInteractive()` is false | Gate UI messages on `isInteractive()` |
| `gs.nil(0)` returns false | `nil()` only covers null/undefined/empty string | Check numeric zero explicitly |
| Event never fires a notification | Event is not registered or has no active notification | Check the Event Registry and notification conditions |

---

## CAD Exam Essentials

1. `gs` is **server-side only**; it is not available in Client Scripts.
2. `gs.getUserID()`, `gs.getUserName()`, and `gs.getUserDisplayName()` are the standard identity calls.
3. `gs.hasRole()` accepts a comma-separated list and returns true for admins.
4. `gs.getProperty(key, default)` is the correct way to avoid hardcoded configuration.
5. `gs.setProperty()` is expensive because it flushes the property cache.
6. `gs.info()`/`gs.warn()`/`gs.error()` are the scoped-safe logging methods.
7. `gs.now()` is UTC date; `gs.nowDateTime()` is display format; `gs.nowGlideDateTime()` gives an object.
8. `gs.daysAgoStart()` and `gs.daysAgoEnd()` are the correct pair for day-based filters.
9. `gs.eventQueue()` hands work to the event manager; it does not send the notification itself.
10. `gs.isInteractive()` distinguishes a browser session from background/REST execution.
11. `gs.nil()` checks null, undefined, and empty string, but not `0` or `false`.
12. `gs.tableExists()` protects dynamic table names.

---

## Practice

1. Write a Business Rule that reads an approval threshold from a system property and falls back to `1000`.
2. Write a query for incidents created in the previous quarter using `beginningOfLastMonth()`/`endOfThisMonth()` or the quarter helpers.
3. Write a Scheduled Job that logs a start line, a count, and a completion line with a consistent prefix.
4. Queue an event only when the priority changes to P1, and pass the assignment group and current user as parameters.
5. Explain why `gs.setProperty()` inside a `while (gr.next())` loop is a production risk.

---

## Recap

`gs` is the Swiss Army knife of server-side ServiceNow. The high-value methods are a small subset: identity, `getProperty`, logging, date boundaries, events, and `nil`. The rest of the 110-method surface is there when you need translation, XML, formatting, or navigation. Use `gs` for system context, use `GlideDateTime` for serious date math, and keep security decisions in ACLs rather than in role checks alone.
