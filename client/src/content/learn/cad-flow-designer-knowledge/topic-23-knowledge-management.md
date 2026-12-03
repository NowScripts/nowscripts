---
title: "Knowledge Management: Articles, Lifecycle, and User Criteria"
description: "Understand the Knowledge Management data model, article lifecycle, publishing workflows, user criteria security, contextual search, and programmatic article creation."
difficulty: "Beginner"
order: 23
tags: ["ServiceNow Development", "Knowledge Management", "Knowledge Base", "CAD Exam", "User Criteria"]
author: "NowScripts Technical Team"
lastUpdated: "2026-12-03"
verifiedRelease: "Yokohama / Xanadu"
---

# Knowledge Management: Articles, Lifecycle, and User Criteria

**Knowledge Management (KM)** is the ServiceNow application for creating, reviewing, publishing, and retiring knowledge articles. It powers self-service, agent-assisted support, and contextual article suggestions on records.

For a developer, KM matters in three ways:

1. **The data model** — where articles, categories, feedback, and versions live.
2. **The lifecycle** — how an article moves from draft to published to retired.
3. **The security model** — why a user can see one knowledge base but not another.

This lesson covers all three, plus the scripting patterns for creating articles from records.

---

## The Knowledge Data Model

| Table | What it stores |
|---|---|
| **`kb_knowledge_base`** | The top-level container: owners, managers, publishing workflow, retirement workflow, and default settings |
| **`kb_category`** | A hierarchical taxonomy inside a knowledge base |
| **`kb_knowledge`** | The article itself: number, short description, body, article type, state, author, validity dates, source record |
| **`kb_feedback`** | User feedback: rating, useful flag, comments |
| **`kb_version`** | Version history for revised articles (where versioning is enabled) |
| **`kb_use`** | Usage tracking: views, inserts, and article reuse |

An article belongs to one **knowledge base** and optionally to a **category** within it. Categories are not shared across knowledge bases.

### Key `kb_knowledge` fields

| Field | Meaning |
|---|---|
| `number` | The article number, such as `KB0012345` |
| `short_description` | The title shown in search and lists |
| `text` | The article body (HTML/rich text) |
| `article_type` | The template/type, such as "How to" or "FAQ" |
| `kb_knowledge_base` | The owning knowledge base |
| `kb_category` | The category within the base |
| `author` | The article author |
| `workflow_state` | Draft, review, published, pending retirement, retired |
| `valid_to` | The date after which the article should be reviewed or retired |
| `source` | The record that inspired the article, such as an incident or problem |
| `meta` | Search synonyms and metadata |

---

## Article Lifecycle

A typical knowledge workflow moves an article through these states:

```text
Draft → Review → Published → Pending Retirement → Retired
```

| State | What it means |
|---|---|
| **Draft** | Author is still writing; not visible to end users |
| **Review** | Submitted for technical or editorial review |
| **Published** | Approved and searchable by eligible users |
| **Pending Retirement** | Flagged as out of date; awaiting approval to retire |
| **Retired** | No longer active; excluded from normal search |

### Publishing workflows

| Workflow | Behavior |
|---|---|
| **Knowledge - Instant Publish** | Publishes on submission, often used for trusted authors |
| **Knowledge - Approval Publish** | Routes the article for approval before publishing |
| **Knowledge - Retire** | Handles retirement approval |

The workflow is configured on the **knowledge base**, not on each article. A base with an approval workflow will not let an author publish directly.

> **Workflow state is controlled by the workflow.** Inserting an article with `workflow_state = 'published'` may still be moved back to Draft or Review by the publishing workflow. Test the behavior in your instance before automating publication.

---

## User Criteria: The KM Security Model

Knowledge access is primarily controlled by **User Criteria**, not only by table ACLs. User criteria can match users, groups, roles, departments, companies, or locations.

| Criteria type | Controls |
|---|---|
| **Can Read** | Who can search and read articles |
| **Cannot Read** | Who is explicitly denied |
| **Can Contribute** | Who can create or edit articles |
| **Cannot Contribute** | Who is explicitly denied contribution |

### The precedence rule

**"Cannot" always overrides "Can."** If a user matches both a Can Read and a Cannot Read criterion, access is denied.

```text
Can Read:  All users in the IT department
Cannot Read: Contractors
→ An IT contractor is denied.
```

### Where criteria are applied

- On the **knowledge base** (the broadest control).
- On a **category** (narrower).
- On an **article** (where supported).

A user must pass every applicable layer. A category cannot grant access that the knowledge base denies.

> **User criteria vs. ACLs:** User criteria decide knowledge visibility for search and reading. ACLs still protect the underlying records and fields. Do not assume one replaces the other.

---

## Contextual Search

**Contextual search** suggests knowledge articles while a user works on a record. On an incident, it can search the attached knowledge bases using the short description and other fields.

Configuration typically involves:

1. Attaching one or more knowledge bases to the table (for example, Incident).
2. Defining which fields feed the search.
3. Choosing the display and ranking behavior.

The result is a "Suggested articles" panel that can reduce resolution time and deflect tickets.

```text
Incident short description: "VPN keeps disconnecting"
        ↓
Contextual search across attached knowledge bases
        ↓
Suggested articles: "Reconnect the corporate VPN", "VPN troubleshooting"
```

Contextual search is a configuration feature, not a Client Script. Do not build a custom search panel unless the standard behavior cannot meet the requirement.

---

## Creating an Article from a Record

A common pattern is to generate a knowledge article from a resolved incident or a problem's known error.

```javascript
function createArticleFromProblem(problemGr) {
    var kb = new GlideRecord('kb_knowledge');
    kb.initialize();

    // Configure these values for your instance.
    kb.setValue('kb_knowledge_base', 'YOUR_KB_SYS_ID');
    kb.setValue('article_type', 'text');
    kb.setValue('short_description',
        'Known error: ' + problemGr.getValue('short_description'));
    kb.setValue('author', gs.getUserID());
    kb.setValue('source', problemGr.getUniqueValue());

    // Body: root cause and workaround.
    var body = '<h2>Root cause</h2><p>' +
        problemGr.getValue('cause_notes') + '</p>' +
        '<h2>Workaround</h2><p>' +
        problemGr.getValue('work_around') + '</p>';
    kb.setValue('text', body);

    // Let the knowledge base workflow decide the state.
    // Setting 'published' directly may be overridden by the workflow.
    kb.setValue('workflow_state', 'draft');

    var kbSysId = kb.insert();
    if (kbSysId) {
        gs.info('[KM] Created article {0} from problem {1}',
            kb.getValue('number'), problemGr.getValue('number'));

        problemGr.setValue('work_notes',
            'Knowledge article created: ' + kb.getValue('number'));
        problemGr.update();
    }

    return kbSysId;
}
```

### Should you set `workflow_state` directly?

| Approach | When to use |
|---|---|
| Insert as **Draft** | Let the normal review workflow run |
| Insert as **Published** with workflow disabled | Only for controlled imports where review is not required |
| Insert as **Published** with workflow enabled | Test carefully; the workflow may change the state |

```javascript
// Controlled import: bypass the publishing workflow deliberately.
kb.setWorkflow(false);
kb.setValue('workflow_state', 'published');
kb.insert();
```

Document why workflow is disabled. In most business processes, articles should go through review.

---

## Feedback and Quality

`kb_feedback` captures user ratings and comments. A healthy knowledge process uses feedback to trigger review.

| Field | Meaning |
|---|---|
| `article` | The article being rated |
| `rating` | Numeric rating |
| `useful` | Whether the article was helpful |
| `comments` | Free-text feedback |
| `user` | Who submitted the feedback |

A common automation: when an article receives several negative ratings, create a review task or set `valid_to` earlier.

```javascript
var feedback = new GlideAggregate('kb_feedback');
feedback.addQuery('article', articleSysId);
feedback.addQuery('useful', 'no');
feedback.addAggregate('COUNT');
feedback.query();

if (feedback.next() && parseInt(feedback.getAggregate('COUNT'), 10) >= 3) {
    // Flag for review.
}
```

---

## Versioning and Review

When versioning is enabled, editing a published article creates a new version while the published version remains visible. The new version goes through Draft and Review; when approved, it becomes the active version.

Practical rules:

- Do not edit a published article directly if the workflow requires review.
- Use **Checkout** to create a new draft version.
- Keep the change summary meaningful.
- Retire or update articles when the underlying product or process changes.

---

## Practical Patterns

### Pattern 1: Suggest articles on an incident

Use contextual search configuration rather than a custom Client Script. Attach the relevant knowledge bases to Incident and test with real short descriptions.

### Pattern 2: Create a draft from a resolved incident

```javascript
var kb = new GlideRecord('kb_knowledge');
kb.initialize();
kb.setValue('kb_knowledge_base', KB_SYS_ID);
kb.setValue('short_description', incident.getValue('short_description'));
kb.setValue('text', '<p>' + incident.getValue('close_notes') + '</p>');
kb.setValue('author', gs.getUserID());
kb.setValue('source', incident.getUniqueValue());
kb.setValue('workflow_state', 'draft');
kb.insert();
```

The draft enters the normal review process.

### Pattern 3: Retire stale articles

```javascript
var stale = new GlideRecord('kb_knowledge');
stale.addQuery('workflow_state', 'published');
stale.addQuery('valid_to', '<', gs.nowDate());
stale.setLimit(100);
stale.query();

while (stale.next()) {
    stale.setValue('workflow_state', 'pending_retirement');
    stale.update();
}
```

Use a scheduled job and a bounded batch. Do not retire automatically without an owner review unless policy allows it.

### Pattern 4: Search eligible articles

```javascript
var kb = new GlideRecord('kb_knowledge');
kb.addQuery('workflow_state', 'published');
kb.addQuery('kb_knowledge_base', KB_SYS_ID);
kb.addQuery('short_description', 'CONTAINS', searchTerm);
kb.setLimit(10);
kb.query();
```

This is a server-side search, not a substitute for the platform's contextual search ranking.

---

## Common Pitfalls and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Users cannot see a published article | User criteria deny access | Check Can Read/Cannot Read on base, category, and article |
| Author cannot publish | The base uses an approval workflow | Submit for review instead of forcing the state |
| Article reverts to Draft | Workflow overrode the inserted state | Let the workflow run or disable it deliberately |
| Search returns nothing | Article not published or not indexed yet | Check state, knowledge base attachment, and index time |
| Contextual search shows no suggestions | Knowledge bases not attached to the table | Configure contextual search for Incident |
| Category is missing | Categories are scoped to a knowledge base | Create the category in the correct base |
| Duplicate articles | No review or search before authoring | Add a review step and search existing content |
| Feedback is ignored | No process to act on ratings | Automate review tasks for low ratings |
| Retired article still appears | Cached search or state not saved | Verify the state and reindex if needed |

---

## CAD Exam Essentials

1. **`kb_knowledge_base`** is the top-level container; **`kb_category`** is a category inside a base.
2. **`kb_knowledge`** stores the article; **`kb_feedback`** stores ratings and comments.
3. Article lifecycle: **Draft → Review → Published → Pending Retirement → Retired**.
4. Publishing workflows are configured on the **knowledge base**.
5. **User Criteria** control knowledge access: Can Read, Cannot Read, Can Contribute, Cannot Contribute.
6. **"Cannot" overrides "Can."**
7. User criteria are not a replacement for ACLs.
8. **Contextual search** suggests articles based on record content.
9. Articles can be created programmatically with `GlideRecord` on `kb_knowledge`.
10. The publishing workflow may override a directly set `workflow_state`.
11. **Versioning/checkout** keeps the published version visible while a new draft is reviewed.
12. Use a scheduled job for stale-article review; do not retire content unreviewed.

---

## Practice

1. Create a knowledge base and a category, then write a draft article.
2. Publish the article through the base's workflow.
3. Add a Can Read user criterion for a group and a Cannot Read criterion for a contractor; test both users.
4. Configure contextual search on Incident and test with a real short description.
5. Write a script that creates a draft article from a resolved incident.
6. Query `kb_feedback` for articles with negative ratings and propose a review workflow.
7. Explain why "Cannot Read" wins over "Can Read."

---

## Recap

Knowledge Management is a content lifecycle plus a security model. Articles live in `kb_knowledge`, belong to a base and category, and move through Draft, Review, Published, Pending Retirement, and Retired. User Criteria decide who can read and contribute, with "Cannot" always winning. Contextual search connects articles to the records where they are useful, and scripting can create drafts from incidents and problems — as long as the review workflow still does its job.
