# Knowledge Management

**Knowledge Management (KM)** in ServiceNow provides a centralized repository for creating, categorizing, reviewing, and distributing organizational information. For application developers, understanding the underlying table schema, article lifecycle states, User Criteria security model, and programmatic creation of knowledge articles is critical for both the CAD exam and enterprise implementations.

---

## Data Model and Platform Architecture

Knowledge Management operates on a hierarchical table structure:

- **Knowledge Base (`kb_knowledge_base`)**: The highest-level container. Defines operational parameters including the publishing workflow, retirement workflow, managers, and default category structure.
- **Knowledge Category (`kb_category`)**: Provides nested taxonomy within a Knowledge Base, organizing articles into logical topic hierarchies.
- **Knowledge Article (`kb_knowledge`)**: The core record containing article content (`text`), metadata, validity dates, short description, article number (`KBxxxxxxx`), and lifecycle state.
- **Knowledge Feedback (`kb_feedback`)**: Captures user ratings (1 to 5 stars), helpful flags (`useful = yes/no`), and feedback comments for continuous content quality assessment.
- **Knowledge Version (`kb_version`)**: Tracks versioning history when articles are revised or checked out.

---

## Article Lifecycle and Workflow States

Articles transition through a structured state model governed by platform workflows:
1. **Draft (`workflow_state = 'draft'`)**: Initial authoring state.
2. **Review (`workflow_state = 'review'`)**: Submitted for technical review or peer approval.
3. **Published (`workflow_state = 'published'`)**: Approved and searchable across the Service Portal and Workspace.
4. **Pending Retirement (`workflow_state = 'pending_retirement'`)**: Flagged for obsolescence pending manager sign-off.
5. **Retired (`workflow_state = 'retired'`)**: Inactive and excluded from general search queries.

Standard publishing workflows include **Knowledge - Instant Publish** (auto-publishes upon submission) and **Knowledge - Approval Publish** (routes approval requests to Knowledge Base managers or designated ownership groups).

---

## Security Architecture: User Criteria

Unlike standard platform tables that rely primarily on Table ACLs, Knowledge Management enforces access control using **User Criteria**:
- **Can Read / Cannot Read**: Determines which users, groups, roles, or departments can search and read articles.
- **Can Contribute / Cannot Contribute**: Controls who can create, edit, or submit articles within a Knowledge Base or Category.
- **Evaluation Precedence**: "Cannot" criteria always override "Can" criteria. If a user matches both a *Can Read* and a *Cannot Read* definition, access is denied.

---

## Programmatic Article Creation via `GlideRecord`

Developers frequently automate knowledge creation when resolving Incidents or closing Problems. The following server-side script creates a published knowledge article directly from a resolved Problem record:

```javascript
// Server-side script: Auto-generate Known Error Knowledge Article from Problem
function createKnowledgeFromProblem(problemGr) {
    var kbGr = new GlideRecord('kb_knowledge');
    kbGr.initialize();

    // Set Knowledge Base (IT Knowledge Base sys_id) and Category
    kbGr.setValue('kb_knowledge_base', 'dfc19531bf2021003f07e2c1ac0739ab');
    kbGr.setValue('short_description', 'Known Error: ' + problemGr.getValue('short_description'));
    
    // Construct rich text body incorporating root cause and workaround
    var bodyHtml = '<p><strong>Root Cause:</strong></p><p>' + problemGr.getValue('cause_notes') + '</p>' +
                   '<p><strong>Workaround:</strong></p><p>' + problemGr.getValue('work_around') + '</p>';
    kbGr.setValue('text', bodyHtml);
    
    // Associate source record and author
    kbGr.setValue('source', problemGr.getUniqueValue());
    kbGr.setValue('author', gs.getUserID());
    kbGr.setValue('workflow_state', 'published');
    
    var kbSysId = kbGr.insert();
    if (kbSysId) {
        gs.info('Knowledge Article created successfully: ' + kbGr.getValue('number'));
        problemGr.setValue('work_notes', 'Knowledge article generated: ' + kbGr.getValue('number'));
        problemGr.update();
    }
}
```

---

## Best Practices & CAD Exam Essentials

- **Contextual Search Integration**: Attach Knowledge Bases to incident form fields via Contextual Search configuration. This triggers real-time search queries as callers or agents type the Short Description, maximizing incident deflection.
- **Article Versioning & Checkout**: In KM v3 and later, editing a published article triggers a "Checkout" action. This creates a new version in Draft state while keeping the active version visible to fulfillers until the revision is approved and published.
- **Avoid Hardcoded System IDs**: When routing articles to specific Knowledge Bases or Categories in scripts, store target `sys_id` values in System Properties (`sys_properties`) rather than hardcoding strings.
- **Search Optimization**: Maintain descriptive titles, populate the **Meta** field with common search synonyms, and ensure rich text formatting does not contain invalid markup.
