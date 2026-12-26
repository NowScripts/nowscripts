---
title: "Lab: Security and Performance Review"
description: "Build a small ACL-protected table, test it as different users, harden a vulnerable lookup service, and measure an N+1 query against a batched version."
type: "project"
difficulty: "Advanced"
order: 5
tags: ["ServiceNow", "JavaScript", "Lab", "ACLs", "Security", "Performance", "Application Scope"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# Lab: Security and Performance Review

**Module:** ACL Evaluation, Application Scope, Performance Patterns, Secure Scripting  
**Time:** 120–150 minutes  
**Level:** Advanced  
**What you need:** A ServiceNow Personal Developer Instance (PDI) with admin access and permission to create a table, roles, users, ACLs, and Script Includes. You will create test data, so use a personal developer instance rather than a shared production instance.

In this lab you will:

1. Create a small table and protect it with record and field ACLs.
2. Test the ACLs as a reader, a writer, and a user with no role.
3. Replace a vulnerable lookup service with a validated, ACL-aware version.
4. Seed test data and compare an N+1 query with a batched query.
5. Review what would change if the service moved into a scoped application.

---

## Part A — Create the table, roles, and users

### Step 1: Create the table

1. Navigate to **All > System Definition > Tables**.
2. Click **New**.
3. Set **Label** to `Lab Note`.
4. Set **Name** to `x_myapp_lab_note`.
5. Leave **Extends table** empty.
6. Submit.
7. Open the new table and add these columns:

| Column label | Column name | Type | Max length |
| --- | --- | --- | --- |
| Title | `title` | String | 100 |
| Body | `body` | String | 1000 |
| Owner | `owner` | Reference | `sys_user` |
| Active | `active` | True/False | — |

8. Confirm that the table has the standard `sys_id`, `sys_created_on`, and `sys_updated_on` fields.

### Step 2: Create two roles

1. Navigate to **All > User Administration > Roles**.
2. Create `x_myapp_lab_reader`.
3. Create `x_myapp_lab_writer`.
4. Do not give either role any other roles.

### Step 3: Create three test users

Create users with these roles:

| User ID | Roles |
| --- | --- |
| `lab.reader` | `x_myapp_lab_reader` |
| `lab.writer` | `x_myapp_lab_reader`, `x_myapp_lab_writer` |
| `lab.none` | none |

Set a password you can remember, or use impersonation from your admin account. Do not use a real employee account.

### Step 4: Add sample records as admin

Open **Scripts - Background** and run:

```javascript
(function seedNotes() {
    var titles = [
        'Network outage follow-up',
        'Printer queue cleanup',
        'VPN certificate renewal',
        'Database maintenance window',
        'On-call schedule update'
    ];

    titles.forEach(function (title, index) {
        var gr = new GlideRecord('x_myapp_lab_note');
        gr.initialize();
        gr.setValue('title', title);
        gr.setValue('body', 'Sample body for ' + title + '.');
        gr.setValue('owner', gs.getUserID());
        gr.setValue('active', true);
        gr.insert();
        gs.info('Created: ' + title);
    });
})();
```

**Expected result:** Five records in the Lab Note table, all owned by your admin user.

---

## Part B — Add the ACLs

> [!IMPORTANT]
> Creating or changing ACLs requires the `security_admin` role. Elevate your privileges before you start. If you do not see the ACL module, you are probably not elevated.

### Step 5: Record read ACL

1. Navigate to **All > System Security > Access Control (ACL)**.
2. Click **New**.
3. Set **Type** to `record`.
4. Set **Name** to `x_myapp_lab_note`.
5. Set **Operation** to `read`.
6. In **Requires role**, add `x_myapp_lab_reader`.
7. Leave **Active** selected.
8. Submit.

### Step 6: Record write, create, and delete ACLs

Create three more record ACLs on `x_myapp_lab_note`:

| Operation | Requires role |
| --- | --- |
| `write` | `x_myapp_lab_writer` |
| `create` | `x_myapp_lab_writer` |
| `delete` | `x_myapp_lab_writer` |

### Step 7: Field read ACL

Create a field ACL:

- **Type:** `record`
- **Name:** `x_myapp_lab_note.body`
- **Operation:** `read`
- **Requires role:** `x_myapp_lab_reader`

This means a reader needs both the table read ACL and the field read ACL. A user with no reader role should see neither the rows nor the body.

### Step 8: Test the matrix

Impersonate each user and open the Lab Note table. Record what you see:

| User | Rows visible? | Body visible? | Can create? | Can edit? | Can delete? |
| --- | --- | --- | --- | --- | --- |
| `lab.reader` | | | | | |
| `lab.writer` | | | | | |
| `lab.none` | | | | | |

Expected:

- **Reader:** sees rows and body, cannot create, edit, or delete.
- **Writer:** sees rows and body, can create, edit, and delete.
- **None:** sees no rows and cannot create.

If a user sees more than expected, check for a second ACL at the same point, a wildcard rule, or a role inherited from another group.

### Step 9: Experiment with a script condition

Add a script to the field read ACL:

```javascript
answer = current.getValue('owner') === gs.getUserID();
```

Impersonate `lab.reader` and open the list. Answer:

1. Are the rows still visible?
2. Is the body visible for notes the reader does not own?
3. Why does the pre-query check not hide the rows?
4. What would you use instead if the requirement is "do not return other users' rows at all"?

Remove the script when you are finished. Do not leave an experimental ACL active.

### Step 10: Test create ACL behavior

Create a temporary create ACL on `x_myapp_lab_note` with a condition that requires `title` to be `Seeded`. Then try to create a record as `lab.writer` through the form.

Answer:

1. Does the condition see the title value the user typed?
2. Why are fields on new records considered empty until the record is saved?
3. Where should a create-time field requirement live instead?

Delete the temporary ACL.

---

## Part C — Harden the service

### Step 11: Review the vulnerable version

The following Script Include is intentionally bad. Read it before replacing it:

```javascript
var LabNoteService = Class.create();

LabNoteService.prototype = {
    initialize: function () {},

    getNotes: function (table, query, limit) {
        var gr = new GlideRecord(table);
        gr.addEncodedQuery(query);
        gr.setLimit(limit);
        gr.query();

        var results = [];

        while (gr.next()) {
            var owner = new GlideRecord('sys_user');
            owner.get(gr.getValue('owner'));

            results.push({
                title: gr.getValue('title'),
                body: gr.getValue('body'),
                owner: owner.getValue('name')
            });
        }

        return results;
    },

    type: 'LabNoteService'
};
```

List every problem you can find. At minimum, consider:

- The caller chooses the table.
- The caller controls the encoded query.
- `GlideRecord` is not ACL-aware.
- The query is unbounded except for the caller's limit.
- One owner query per row.
- The response includes fields without checking field-level access.
- The limit is not validated.
- The method returns everything it reads.

### Step 12: Replace it with a safe version

Create a new Script Include named `LabNoteService` (or update the existing one) with:

```javascript
var LabNoteService = Class.create();

LabNoteService.prototype = {
    initialize: function () {},

    MAX_LIMIT: 50,

    getVisibleNotes: function (limit) {
        var requested = parseInt(limit, 10);
        var max = isNaN(requested) ? 20 : Math.min(Math.max(requested, 1), this.MAX_LIMIT);

        var gr = new GlideRecordSecure('x_myapp_lab_note');
        gr.addQuery('active', true);
        gr.orderByDesc('sys_created_on');
        gr.setLimit(max);
        gr.query();

        var rows = [];

        while (gr.next()) {
            rows.push({
                sys_id: gr.getUniqueValue(),
                title: gr.getValue('title'),
                body: gr.getValue('body'),
                owner: gr.getDisplayValue('owner'),
                created: gr.getValue('sys_created_on')
            });
        }

        return rows;
    },

    createNote: function (title, body) {
        var cleanTitle = String(title || '').trim();
        var cleanBody = String(body || '').trim();

        if (cleanTitle.length < 3 || cleanTitle.length > 100) {
            throw new Error('Title must be between 3 and 100 characters.');
        }

        if (cleanBody.length < 1 || cleanBody.length > 1000) {
            throw new Error('Body must be between 1 and 1000 characters.');
        }

        var gr = new GlideRecordSecure('x_myapp_lab_note');
        gr.initialize();
        gr.setValue('title', cleanTitle);
        gr.setValue('body', cleanBody);
        gr.setValue('owner', gs.getUserID());
        gr.setValue('active', true);

        var sysId = gr.insert();

        if (!sysId) {
            throw new Error('The note could not be created.');
        }

        return {
            sys_id: sysId,
            title: cleanTitle
        };
    },

    type: 'LabNoteService'
};
```

### Step 13: Test the safe version

As admin, run:

```javascript
var service = new LabNoteService();
gs.info(JSON.stringify(service.getVisibleNotes(5), null, 2));
```

Then impersonate `lab.reader` and run the same script in a scoped context or through a client-callable wrapper. If the user cannot read the table, the result should be empty. That is correct.

Answer:

1. Why is the table no longer a parameter?
2. Why is the limit clamped instead of trusted?
3. Why does `GlideRecordSecure` matter for both read and insert?
4. Why does the method return a shaped object rather than the record?
5. Why is the title/body validation still necessary on the server?

---

## Part D — Measure the N+1 problem

### Step 14: Seed more data

Run this as admin. It creates 300 notes owned by up to 10 active users.

```javascript
(function seedManyNotes() {
    var owners = [];
    var users = new GlideRecord('sys_user');
    users.addQuery('active', true);
    users.setLimit(10);
    users.query();

    while (users.next()) {
        owners.push(users.getUniqueValue());
    }

    if (owners.length === 0) {
        gs.error('No active users found.');
        return;
    }

    for (var i = 1; i <= 300; i++) {
        var gr = new GlideRecord('x_myapp_lab_note');
        gr.initialize();
        gr.setValue('title', 'Seed note ' + i);
        gr.setValue('body', 'Seed body ' + i);
        gr.setValue('owner', owners[i % owners.length]);
        gr.setValue('active', true);
        gr.insert();
    }

    gs.info('Seeded 300 notes across ' + owners.length + ' owners.');
})();
```

### Step 15: Run the N+1 version

```javascript
(function measureNPlusOne() {
    var start = new GlideDateTime();
    var count = 0;

    var notes = new GlideRecord('x_myapp_lab_note');
    notes.addQuery('active', true);
    notes.setLimit(200);
    notes.query();

    while (notes.next()) {
        var owner = new GlideRecord('sys_user');
        owner.get(notes.getValue('owner'));
        count++;
    }

    var end = new GlideDateTime();
    gs.info('N+1: ' + count + ' notes in ' +
        GlideDateTime.subtract(start, end).getNumericValue() + ' ms');
})();
```

### Step 16: Run the batched version

```javascript
(function measureBatched() {
    var start = new GlideDateTime();
    var count = 0;

    var notes = new GlideRecord('x_myapp_lab_note');
    notes.addQuery('active', true);
    notes.setLimit(200);
    notes.query();

    var ownerIds = [];
    var rows = [];

    while (notes.next()) {
        var ownerId = notes.getValue('owner');

        if (ownerId) {
            ownerIds.push(ownerId);
        }

        rows.push({
            title: notes.getValue('title'),
            ownerId: ownerId
        });
    }

    var names = {};

    if (ownerIds.length > 0) {
        var owners = new GlideRecord('sys_user');
        owners.addQuery('sys_id', 'IN', ownerIds.join(','));
        owners.query();

        while (owners.next()) {
            names[owners.getUniqueValue()] = owners.getValue('name');
        }
    }

    rows.forEach(function (row) {
        count++;
        // names[row.ownerId] is available here
    });

    var end = new GlideDateTime();
    gs.info('Batched: ' + count + ' notes in ' +
        GlideDateTime.subtract(start, end).getNumericValue() + ' ms');
})();
```

### Step 17: Compare and explain

Run both scripts more than once. Record the times.

Answer:

1. How many queries did the N+1 version issue?
2. How many did the batched version issue?
3. Why do the times vary between runs?
4. Which version would you ship, and why?
5. What would you change if the result set had 10,000 notes instead of 200?

---

## Part E — Scope and final review

### Step 18: Answer the scope questions

The service currently lives in the global scope.

1. If you move it to a scoped application, what changes about `GlideRecordSecure`?
2. What changes about `gs.getUserID()`?
3. What would you need to do to call the service from another application?
4. Why is `global.` required for some APIs in a scoped app?
5. Why should you not widen the table's scope just to make a query work?

### Step 19: Review the ACL matrix

Look back at Step 8 and explain:

1. Which ACL denied `lab.none`?
2. Why did `lab.reader` pass both the table and field ACLs?
3. What would happen if you added a second read ACL at the same point that granted `lab.none` access?
4. Why is the field ACL not a substitute for the table ACL?

### Step 20: Clean up

1. Delete the test users or deactivate them.
2. Delete the roles if they are not used elsewhere.
3. Delete the Lab Note records, ACLs, and table if you do not want to keep them.
4. Deactivate or delete `LabNoteService`.
5. Confirm that no experimental ACL remains active.

---

## Deliverables

Keep or submit:

1. The ACL matrix from Step 8 with actual results.
2. Your list of problems in the vulnerable service.
3. The final `LabNoteService` code.
4. The timing output from Steps 15 and 16.
5. Your answers to the scope, ACL, and performance questions.
6. A short note describing what you would change before using this pattern in production.

---

## Rubric

| Criterion | Points | What good looks like |
| --- | ---: | --- |
| Table and ACL setup | 20 | Correct roles, record ACLs, field ACL, least privilege |
| ACL testing | 20 | Tests reader, writer, none, and explains the results |
| Secure service | 25 | Allowlisted inputs, `GlideRecordSecure`, bounded query, validation, shaped output |
| Performance measurement | 20 | Correct N+1 and batched versions, measured, explained |
| Scope and review | 10 | Accurate answers about scope, `global.`, and ACL matching |
| Cleanup | 5 | Removes test users, data, ACLs, and experimental code |
| **Total** | **100** | |

---

## Stretch goals

- Add a `getNoteCount()` method that uses `GlideAggregate` instead of loading records.
- Add a client-callable Script Include that calls `getVisibleNotes()` through GlideAjax, and add an ACL for the Script Include.
- Add a field write ACL on `body` and test whether `GlideRecordSecure` nulls the field for a reader.
- Add a scripted REST resource that exposes `getVisibleNotes()` and test it as each user.
- Add a create ACL with a condition and observe the empty-field behavior described in Step 10.
- Move the service into a scoped application and document every change required.

---

## Official documentation

- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [Explore ACLs](https://www.servicenow.com/docs/r/australia/platform-security/access-control/exploring-access-control-list.html)
- [ACL rule types](https://www.servicenow.com/docs/r/australia/platform-security/access-control/acl-rule-types.html)
- [Create an ACL rule](https://www.servicenow.com/docs/r/australia/platform-security/access-control/t_CreateAnACLRule.html)
- [Application scope](https://www.servicenow.com/docs/r/australia/application-development/c_ApplicationScope.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
- [GlideAggregate API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideAggregateAPI.html)
- [Script sandbox evaluator](https://www.servicenow.com/docs/r/australia/api-reference/scripts/script-sandbox.html)
- [Scripted REST good practices](https://www.servicenow.com/docs/r/australia/api-reference/rest-api-explorer/scripted-rest-good-practices.html)
