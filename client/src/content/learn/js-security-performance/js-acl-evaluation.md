---
title: "How ACLs Are Evaluated"
description: "Trace ACL matching, roles, conditions, scripts, pre-query and post-query checks, and the mistakes that silently expose or hide data."
difficulty: "Advanced"
order: 1
tags: ["ServiceNow", "JavaScript", "ACLs", "Security", "Access Control"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-07"
verifiedRelease: "Australia"
---

# How ACLs Are Evaluated

Access Control Lists decide whether a user can read, create, update, or delete an object. They are the platform's main record-level security mechanism, and they are evaluated far more often than most developers realize: every list, form, API call, and script that touches a protected record can trigger them.

This lesson explains the evaluation model. The goal is not to memorize every field on the ACL form. The goal is to predict whether a given user will pass a given check, and to recognize when a rule is doing something different from what its author intended.

## What an ACL contains

An ACL identifies:

- **Type** — record, field, REST endpoint, processor, UI page, and so on.
- **Name** — the object being protected, such as `incident` or `incident.assignment_group`.
- **Operation** — `read`, `write`, `create`, `delete`, `execute`, and other operation-specific values.
- **Requires role** — one or more roles the user must have.
- **Condition** — a data condition that must evaluate to true.
- **Script** — a server-side script that must evaluate to true or set `answer` to true.
- **Applies-to** — an optional restriction that determines whether the ACL applies to a specific record.

A record ACL protects the table. A field ACL protects one field. For a record operation, the documentation states that both the matching table-level ACL and the matching field-level ACL must evaluate to true.

## The evaluation rule

The documentation's summary is worth reading slowly:

> An ACL only grants a user access to an object if the user meets all conditions required by the matching ACL.

Those conditions are:

- The condition must evaluate to true.
- The script must evaluate to true or return an `answer` variable with the value `true`.
- The user must have one of the roles in the required roles list. If the list is empty, this condition evaluates to true.
- For record ACLs, both the table-level and field-level ACLs must evaluate to true.

If the ACL has more than one condition, the user must satisfy all of them. Failing any one check prevents access through that ACL.

If the user fails the first matching ACL, the system evaluates the next matching ACL in the processing order. If the user fails every matching ACL, access is denied.

## The "no matching ACL" exception

If there are no matching ACLs for the requested object and operation, the system grants access. That sounds alarming, and it is why the documentation immediately adds the qualification: in practice, it is rare for the system to find no matching ACLs because the platform ships default ACLs that protect record operations.

Do not build a security model that depends on the absence of an ACL. Treat "no matching ACL" as an edge case, not as a design pattern.

## Deny by default for empty or invalid ACLs

The platform also denies access when an ACL is empty or invalid. The documentation defines empty ACLs as ACLs without one or more of:

- A defined role.
- A security attribute.
- A data condition.
- A script.

Invalid ACLs include ACLs whose roles or security attributes do not exist, and scripts that do not express a real condition.

The practical lesson: an ACL that looks like it grants access but contains no actual requirement is not a shortcut. It is a rule that can deny everything or behave unpredictably. Give every ACL a meaningful role, condition, or script.

## Pre-query and post-query checks

The platform checks ACLs twice, and the two checks see different information.

**Pre-query check**

Before the database query runs, the platform checks the ACLs for each field in the queried table to determine which fields the user may access. This check only looks at the user's roles. It does not have record context, so conditions and scripts that depend on the record's contents are not evaluated.

If the user fails here, the field value is not shown.

**Post-query check**

After the query, the platform checks each returned record. Now there is record context, so the role, condition, and script portions of the ACL are evaluated. If the user fails at this point, the field value is not shown, but the field label may still appear if the user's roles allow access to the field.

This distinction explains a common surprise: a script ACL that depends on `current` cannot filter rows during the pre-query phase. It can hide a value after the row is fetched, but it cannot prevent the row from being returned by the query. If the requirement is "this user must not receive these rows at all," use query ACLs or a query that honors the user's access, not only a read ACL script.

## A simple ACL script

An ACL script runs on the server and sets `answer`:

```javascript
answer = gs.hasRole('itil') && current.getValue('active') === 'true';
```

A more explicit form:

```javascript
(function evaluateAcl() {
    if (!gs.hasRole('itil')) {
        answer = false;
        return;
    }

    answer = current.getValue('assignment_group') === gs.getUser().getID();
})();
```

Two cautions:

- `gs.hasRole()` in an ACL is usually redundant if the role is already in the **Requires role** list. Duplicating the check makes the rule harder to reason about.
- The script runs for every record in the post-query check. A query inside an ACL script multiplies the cost by the number of rows. Keep ACL scripts cheap and avoid `GlideRecord` queries unless there is no alternative.

## Create ACLs and empty fields

The documentation warns that a create ACL with a condition requiring a field value may evaluate as false. Fields on new records are considered empty until the record is saved.

If a create rule depends on a field, either:

- Move the requirement to a before Business Rule that validates the record after values are set, or
- Design the ACL around roles or attributes that are available before the insert.

Do not assume that a field populated on the form is visible to the create ACL.

## Multiple ACLs at the same point

If two or more ACLs match at the same point in the processing order, the user must pass any one of the ACL conditions to access the object. For example, if two field ACLs exist for `incident.number`, passing one is enough, even if the other fails.

That is an OR, not an AND. It is easy to create a second ACL intending to tighten access, only to find that it gives another path in. Before adding an ACL, check whether an existing ACL at the same point already grants access.

## Wildcards

The platform has wildcard ACLs:

- `*` for table-level rules.
- `*.*` for field-level rules.

The documentation notes that wildcard table rules exist for create, read, write, and delete, and wildcard field rules exist for several operations. When you create a table, create explicit ACLs for it unless you intend to rely on the wildcard rules.

The `glide.sm.default_mode` property determines whether users can access objects that only match wildcard table ACLs. When it is set to deny, only administrators can access objects that match only the wildcard rules.

Wildcards are a safety net, not a substitute for a deliberate table ACL.

## ACLs in scoped applications

Scope limits what an ACL can do:

- You can create an ACL for an object in the same scope as the ACL.
- You can create an ACL for a field in the same scope.
- If the table is in the same scope, you can use a script condition. If the table is in a different scope, you cannot.
- You cannot create or modify ACLs for objects in another scope, including adding a role.
- Wildcard table rules can be created only in the global scope.
- Wildcard field rules can be created only for tables in the same scope as the ACL.

If an ACL script is not allowed, the fix is usually to move the rule to the table's owning application or to secure the behavior through an API, not to widen scope.

## Client-side checks are not ACLs

A client script can hide a field, make it read-only, or show a message. None of that is security. A user can call the same record through a list, an API, an import, or a background script, and the client script will not run.

The platform's own guidance is consistent: enforce access on the server. Use ACLs, `GlideRecordSecure`, and server-side validation. Client scripts are for user experience.

## ACL-aware code

`GlideRecord` does not automatically enforce record ACLs. `GlideRecordSecure` does.

```javascript
var gr = new GlideRecordSecure('incident');

if (gr.get('number', 'INC0010001')) {
    gs.info(gr.getValue('short_description'));
}
```

Two limits:

- `GlideRecordSecure` enforces standard read/write ACLs, not query ACLs by default.
- When writing through `GlideRecordSecure`, fields the user cannot write may be set to `NULL`. Check the result if a field is required.

For queries that must honor query ACLs, use `addUserEncodedQuery()` instead of `addEncodedQuery()`:

```javascript
var gr = new GlideRecord('incident');
gr.addUserEncodedQuery('active=true^priority=1');
gr.query();
```

`addEncodedQuery()` adds the query without enforcing query access. `addSystemEncodedQuery()` bypasses query access checks. Choosing the wrong method is a security bug, not a performance tweak.

## Testing ACLs

A useful test sequence:

1. **Admin.** Confirm the feature works. This proves the code, not the security.
2. **Intended user.** Impersonate a user with the role the ACL requires and confirm access.
3. **User without the role.** Confirm denial.
4. **User with the role but the wrong record.** Confirm that record-level conditions are enforced.
5. **API path.** Repeat the same checks through the REST API, not only the form.
6. **List path.** Confirm that rows are hidden, not only fields.

If a test passes as admin and fails as a normal user, the ACL is probably working. If it passes for a user who should be denied, check for a second ACL at the same point that grants access, a wildcard rule, or a client-side check that the server path bypasses.

## A review checklist

- [ ] Does every ACL have a meaningful role, condition, or script?
- [ ] Is the operation correct: read, write, create, delete, or execute?
- [ ] Are both the table ACL and the field ACL correct?
- [ ] Does the script depend on `current`, and is that available at the phase where it runs?
- [ ] Is the ACL script cheap enough to run per row?
- [ ] Is there a second ACL at the same point that grants access unintentionally?
- [ ] Does the create ACL rely on a field that is empty before insert?
- [ ] Is the wildcard ACL appropriate, or does the table need an explicit rule?
- [ ] Is the ACL in the same scope as the object?
- [ ] Has the rule been tested as the intended user, a denied user, and through the API?

## Key takeaways

- An ACL grants access only when all of its conditions pass.
- If the first matching ACL fails, the next matching ACL is evaluated; if all fail, access is denied.
- No matching ACL normally grants access, but default platform ACLs make that rare.
- Empty or invalid ACLs deny by default.
- Pre-query checks use roles only; post-query checks evaluate conditions and scripts with record context.
- Create ACLs cannot rely on field values that are empty before insert.
- Multiple ACLs at the same point are ORed: passing any one grants access.
- Wildcard rules are a safety net, not a substitute for explicit ACLs.
- Scoped ACLs are limited to objects in the same scope.
- Client-side checks are not security; enforce access on the server.
- Use `GlideRecordSecure` and `addUserEncodedQuery()` when access must be honored.

## Check your understanding

1. What must be true for an ACL to grant access?
2. What happens when no ACL matches an object and operation?
3. Why can a read ACL script fail to hide a row from a query?
4. Why might a create ACL with a field condition evaluate false?
5. If two ACLs match at the same point, is access granted by passing one or both?
6. Why is a client script that hides a field not a security control?
7. What is the difference between `addEncodedQuery()` and `addUserEncodedQuery()`?

## Official documentation

- [Access control lists (ACLs)](https://www.servicenow.com/docs/r/australia/platform-security/access-control/access-control-rules.html)
- [Explore ACLs](https://www.servicenow.com/docs/r/australia/platform-security/access-control/exploring-access-control-list.html)
- [ACL rule types](https://www.servicenow.com/docs/r/australia/platform-security/access-control/acl-rule-types.html)
- [Create an ACL rule](https://www.servicenow.com/docs/r/australia/platform-security/access-control/t_CreateAnACLRule.html)
- [GlideRecord API](https://www.servicenow.com/docs/r/australia/api-reference/server-api-reference/c_GlideRecordAPI.html)
