# Knowledge Bases, User Criteria & Workflows

> **2026 Enterprise Edition | ServiceNow ITSM Advanced Guide**

Knowledge Bases (`kb_knowledge_base`) represent the fundamental security and governance boundaries within the ServiceNow Knowledge ecosystem. Every article published in ServiceNow lives inside a designated Knowledge Base that dictates who can access it, who can contribute to it, how articles are categorized, and what workflow logic governs their review and retirement.

---

## 1. Architectural Anatomy of a Knowledge Base (`kb_knowledge_base`)

A Knowledge Base is not merely a folder; it is an independent administrative partition with its own security, taxonomy, and approval rules.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   KNOWLEDGE BASE: IT INTERNAL SUPPORT                  │
├────────────────────────────────────────────────────────────────────────┤
│  Owner: Director of Global Infrastructure                              │
│  Managers: Service Desk Lead, IAM Lead, DevOps Architect               │
│  Publish Workflow: Knowledge - Approval Publish (Flow Designer)        │
│  Retire Workflow: Knowledge - Approval Retire                          │
├────────────────────────────────────────────────────────────────────────┤
│  SECURITY (User Criteria)                                              │
│  ├── Can Read: IT Support All (Roles: itil, itil_admin)                │
│  ├── Cannot Read: Contractors, Offshore Tier 0 Vendor                  │
│  ├── Can Contribute: Knowledge Authors (Group: IT Knowledge Authors)   │
│  └── Cannot Contribute: Suspended Users                                │
├────────────────────────────────────────────────────────────────────────┤
│  TAXONOMY (Nested Categories)                                          │
│  ├── Hardware > Laptops > macOS > Apple Silicon Troubleshooting        │
│  └── Network > VPN & Zero Trust > Cloudflare Access Gateway            │
└────────────────────────────────────────────────────────────────────────┘
```

### Key Fields on `kb_knowledge_base`

| Field Name | Column Name | Type | Purpose & Impact |
|---|---|---|---|
| **Title** | `title` | String (100) | Public label shown in portals, workspaces, and navigation menus. |
| **Owner** | `owner` | Reference (`sys_user`) | Primary accountable stakeholder. Receives high-level escalations and approval fallbacks. |
| **Managers** | `kb_managers` | GlideList (`sys_user`) | Group of authorized administrators who can approve articles, edit categories, and manage settings. |
| **Publish Workflow** | `publish_workflow` | Reference (`wf_workflow` or Flow) | The workflow or flow that executes when an author clicks **Submit** on a draft article. |
| **Retire Workflow** | `retire_workflow` | Reference (`wf_workflow` or Flow) | The approval flow triggered when someone requests article retirement. |
| **Default Category** | `default_category` | Reference (`kb_category`) | Category pre-selected when an author creates a draft in this KB. |
| **Disable Suggesting** | `disable_suggesting` | Boolean | Disables the "Suggest an Edit" feedback option for users. |
| **Disable Rating** | `disable_rating` | Boolean | Removes 1-5 star rating and helpfulness buttons on articles in this KB. |

---

## 2. User Criteria: Advanced Access Control Matrix

In ServiceNow, access to Knowledge Bases and Service Catalog items is controlled through **User Criteria** (`user_criteria`), not standard Access Control Lists (ACLs). User Criteria evaluate real-time attributes of the logged-in user session.

```mermaid
flowchart TD
    A[User attempts to access Knowledge Base or Article] --> B{Matches Cannot Read?}
    B -- Yes --> Z[Access Denied 403 / Hidden from Search]
    B -- No --> C{Matches Can Read?}
    C -- Yes --> D[Access Granted: User Can View]
    C -- No --> E{Any Can Read rules defined on KB?}
    E -- No (List is Empty) --> F[Access Granted: Public to all authenticated users]
    E -- Yes (Rules Exist) --> Z
```

### The Four Security Boundaries
Every Knowledge Base provides four distinct related lists for User Criteria:
1. **Can Read (`kb_uc_can_read`):** Defines users who are permitted to search, browse, view, and read articles in this Knowledge Base.
2. **Cannot Read (`kb_uc_cannot_read`):** Overrides `Can Read`. Any user matching this criteria is strictly blocked from seeing the KB or its articles, even if they match a `Can Read` rule.
3. **Can Contribute (`kb_uc_can_contribute`):** Defines users who are permitted to create drafts, edit existing articles, check out revisions, and import articles into this Knowledge Base.
4. **Cannot Contribute (`kb_uc_cannot_contribute`):** Overrides `Can Contribute`. Blocks users from authoring or revising articles in this Knowledge Base.

> [!IMPORTANT]
> **The Golden Rule of User Criteria Evaluation:**
> `Cannot` **always evaluates first and wins over** `Can`.
> If an engineer belongs to group *IT Support* (in `Can Read`) but is also tagged as *Third-Party Contractor* (in `Cannot Read`), the engineer is **strictly denied access**.

### Anatomy of a User Criteria Record (`user_criteria`)
A single User Criteria record can evaluate multiple criteria with logical `OR` / `AND` combinations:
* **Users:** Direct user references (`sys_user`).
* **Groups:** User group memberships (`sys_user_group`).
* **Roles:** Assigned roles (`sys_user_role`), including inherited roles.
* **Companies:** Employer company record (`core_company`).
* **Departments:** User department (`cmn_department`).
* **Locations:** Geographical sites, countries, or campus buildings (`cmn_location`).
* **Advanced Script:** A server-side script returning `true` or `false` for dynamic, programmatic evaluation:

```javascript
// Example: Advanced User Criteria Script
// User must be a full-time employee and have completed Security Clearance Level 2
(function() {
    if (gs.getUser().getDepartmentID() === 'b083b4820a0a0b5a004b3cf4d2091444') {
        var grUser = new GlideRecord('sys_user');
        if (grUser.get(gs.getUserID())) {
            return grUser.getValue('u_security_clearance') >= 2;
        }
    }
    return false;
})();
```

---

## 3. Categories & Navigation Taxonomy (`kb_category`)

Categories provide the hierarchical navigation tree used in portals and agent workspaces.

```mermaid
graph TD
    Root[IT Knowledge Base] --> Hard[Hardware]
    Root --> Soft[Software]
    Root --> Net[Networking]
    
    Hard --> Lap[Laptops & Desktops]
    Hard --> Mob[Mobile & Handheld]
    
    Lap --> Mac[macOS Workstations]
    Lap --> Win[Windows 11 Enterprise]
    
    Soft --> SaaS[SaaS & Cloud Applications]
    Soft --> Sec[Security & Identity]
```

### Key Operational Rules for Categories
* **Parent-Child Hierarchy:** A category can have a parent category via the `parent_id` reference field, allowing infinite nesting depth (though 2-3 levels is optimal for UX).
* **Base Specificity:** Unlike Service Catalog categories which can sometimes be shared, Knowledge Categories are strictly bound to their parent `kb_knowledge_base`.
* **Category Visibility:** If a category contains zero published articles accessible to the logged-in user, the category tree dynamically collapses or hides to prevent empty navigation paths.

---

## 4. Approval & Publishing Workflows

When an author finishes drafting an article and clicks **Submit**, ServiceNow executes the workflow referenced in the Knowledge Base's `publish_workflow` field.

```
       [ Draft Article Submitted ]
                    │
                    ▼
     Is KB set to "Instant Publish"?
       ├── YES ──► State = Published (Instant)
       └── NO  ──► State = Review
                    │
                    ▼
       Trigger Approval Workflow
       ├── Group Approval: KB Managers / SMEs
       │
       ├── Approved ──► State = Published
       │                • Indexed by AI Search
       │                • Live in Portals
       │
       └── Rejected ──► State = Draft
                        • Notification sent to author
                        • Rejection comments recorded
```

### Out-of-the-Box (OOTB) Workflows

| Workflow Name | Publishing Behavior | Approval Routing | Best Suited For |
|---|---|---|---|
| **Knowledge - Instant Publish** | Direct to Published | None. As soon as author submits, state transitions directly to `Published`. | Trusted internal teams, agile KCS Tier 3 notes, internal developer runbooks. |
| **Knowledge - Approval Publish** | Submits to `Review` | Approvals generated for all users listed in the Knowledge Base's `kb_managers` list. Once any manager approves, state becomes `Published`. | General IT Knowledge, company-wide HR policies, compliance guides. |
| **Knowledge - Instant Retire** | Direct to Retired | None. Article immediately transitions to `Retired` upon request. | Fast-moving internal documentation with frequent deprecation. |
| **Knowledge - Approval Retire** | Submits to `Pending Retirement` | Approvals sent to Knowledge Base Managers. Once approved, state transitions to `Retired`. | Regulatory SOPs, public customer-facing technical advisories. |

### Modern Implementation: Flow Designer for Knowledge
In current releases (Washington DC, Xanadu, Zurich), ServiceNow provides pre-built Flow Designer flows replacing legacy legacy graphical Workflow Editor workflows:
* **Flow: Knowledge Management - Publish Knowledge:** Uses modern Flow logic, supporting parallel approval actions, Slack/Teams notifications, and dynamic assignment based on category SMEs.
* **Flow: Knowledge Management - Retire Knowledge:** Automates retirement approvals with SLA escalation timers if a manager does not review within 5 business days.

---

## 5. Hands-On Configuration Guide: Enterprise Knowledge Base Setup

Follow these verified steps to create an isolated, secure Knowledge Base for **IT Infrastructure & Security Runbooks**.

### Step 1: Create the Knowledge Base Record
1. Navigate to **Knowledge > Administration > Knowledge Bases**.
2. Click **New**.
3. Populate fields:
   * **Title:** `IT Security & Infrastructure Runbooks`
   * **Owner:** `Alex Morgan (CISO)`
   * **Managers:** `David Kim (SecOps Lead), Rachel Green (IT Infrastructure Lead)`
   * **Publish Workflow:** `Knowledge - Approval Publish`
   * **Retire Workflow:** `Knowledge - Approval Retire`
4. Click **Submit** (or right-click header and **Save**).

### Step 2: Configure Category Taxonomy
1. In the newly created Knowledge Base record, scroll down to the **Categories** related list.
2. Click **New**.
3. Create parent category: `Incident Response Playbooks` (Value: `ir_playbooks`).
4. Save the category record.
5. In the **Categories** related list under `Incident Response Playbooks`, click **New** to create a subcategory:
   * **Label:** `Ransomware & Malware Containment` (Value: `malware_containment`).
   * **Parent Category:** `Incident Response Playbooks`.
6. Click **Submit**.

### Step 3: Define User Criteria Boundaries
1. Under the **Can Read** related list, click **Edit...**:
   * Add User Criteria: `IT Security Operations Team` (requires role `security_admin` or `sn_si.analyst`).
   * Add User Criteria: `Enterprise Core IT Infrastructure` (requires group `IT Network Operations`).
2. Under the **Cannot Read** related list, click **Edit...**:
   * Add User Criteria: `External Vendors and Contractors`.
3. Under the **Can Contribute** related list:
   * Add User Criteria: `SecOps Senior Engineers` (only Tier 3 analysts and managers can author runbooks).
4. Click **Save**.

### Step 4: Verification via Impersonation
1. Impersonate a standard employee (e.g., *Beth Anglin* - regular user without IT roles).
   * Navigate to Employee Center search and query `"Ransomware Runbook"`.
   * **Result:** Zero results returned. Access blocked by User Criteria.
2. Impersonate a contractor who has the `itil` role.
   * Search for the same runbook.
   * **Result:** Zero results returned because `External Vendors and Contractors` is in `Cannot Read`.
3. Impersonate *David Kim* (SecOps Lead).
   * Verify ability to view, checkout, author, and approve draft runbooks.

---

## 6. Real-World Enterprise Scenario: Segregated Security Knowledge Base

### The Challenge
**Global Health Logistics** maintains standard IT help articles on hardware and email alongside highly sensitive **HIPAA Security & Incident Response Runbooks**. 

During an internal security audit, auditors discovered that standard help desk contractors could view the internal incident response guide for *"Containment and Isolation of Hospital Medical Devices during a Cyber Breach"*, which contained privileged administrative credentials, subnet VLAN maps, and emergency failover protocols.

### Remediation Architecture
1. **Physical KB Decoupling:**
   * Split the monolithic "Corporate IT" Knowledge Base into two separate records:
     * `General Corporate IT Knowledge` (Broad access).
     * `Restricted HIPAA SecOps Runbooks` (Strictly segregated).
2. **User Criteria Lockdown:**
   * Attached `Cannot Read: Any user without Active Directory Security Group "SecOps-FullTime"`.
   * Advanced scripted User Criteria attached to check whether the viewing user is accessing via a managed corporately encrypted laptop with an active ZTNA posture check.
3. **Approval Gating:**
   * Changed `Publish Workflow` to a custom Flow Designer flow requiring dual approval:
     1. Technical Approval: Infrastructure Manager.
     2. Compliance Approval: Healthcare Information Security Officer (HISO).
4. **Audit Logging:**
   * Activated audit logging on `kb_knowledge` and `kb_use` so every read event of a restricted runbook writes an immutable record to the SIEM.

---

## 7. Best Practices & Common Pitfalls

### Best Practices
* **Keep User Criteria Modular:** Create granular User Criteria records (e.g., `Employees - North America`, `Role - itil`) and stack them in related lists, rather than writing giant hardcoded scripts inside one User Criteria record.
* **Assign Multiple KB Managers:** Never assign a single manager to a Knowledge Base. If that individual is on leave, publishing approval queues stall indefinitely.
* **Use Category Values, Not Just Labels:** Ensure category values (`value`) are clean alphanumeric identifiers to facilitate programmatic API querying and script lookups.
* **Audit Inactive User Criteria:** Regularly run reports on `user_criteria` to prune references to defunct groups or departed personnel.

### Common Pitfalls
* **Confusing `Can Contribute` with `Can Publish`:** Adding a user to `Can Contribute` only allows them to create and edit drafts. It does *not* bypass the Knowledge Base approval workflow unless `Instant Publish` is selected.
* **Empty `Can Read` Misunderstanding:** Leaving the `Can Read` list completely empty makes the Knowledge Base accessible to **all authenticated users**. If the intention is to restrict access, at least one User Criteria record must be attached.
* **Placing User Criteria on Articles Instead of KBs:** Managing User Criteria at the individual article level creates an administrative maintenance nightmare. Always govern access at the Knowledge Base level.

---

## 8. Enterprise Interview Questions & Expert Answers

### Q1: If a user satisfies both a `Can Read` and a `Cannot Read` User Criteria on the same Knowledge Base, what access is granted and why?
**Expert Answer:**
The user is **strictly denied access**. In ServiceNow's security evaluation engine for User Criteria, `Cannot Read` (and `Cannot Contribute`) evaluates with highest precedence. If a user record matches any criteria defined in the `Cannot Read` related list, evaluation terminates immediately with a rejection, completely overriding any matches in the `Can Read` list.

---

### Q2: What is the technical mechanism by which User Criteria are applied to Knowledge Articles versus Knowledge Categories?
**Expert Answer:**
User Criteria are applied directly at the `kb_knowledge_base` root level and inherited by all child articles (`kb_knowledge`). While individual articles can have article-level User Criteria defined in related lists (`Can Read` / `Cannot Read` on the article form), this practice is discouraged for enterprise maintainability.

Categories (`kb_category`) do not hold direct User Criteria records. Instead, dynamic category visibility is derived: if all articles within a category are inaccessible to a user based on article or KB User Criteria, ServiceNow automatically hides that category from the user's portal hierarchy to prevent dead-end browsing.

---

### Q3: How do you migrate Knowledge Bases and User Criteria across environments (Dev to Test to Prod)?
**Expert Answer:**
Knowledge Bases (`kb_knowledge_base`) and User Criteria (`user_criteria`) are stored as data records, not system configuration, which means they are **not automatically captured in Update Sets**.

To migrate them reliably across instances:
1. **XML Export/Import:** Export the `user_criteria` records first via XML to preserve their `sys_id`s, then import into the target instance.
2. **Export `kb_knowledge_base`:** Export the Knowledge Base record via XML, along with the relationship tables:
   * `kb_uc_can_read`
   * `kb_uc_cannot_read`
   * `kb_uc_can_contribute`
   * `kb_uc_cannot_contribute`
3. **Categories:** Export `kb_category` records via XML.
4. **Alternative / Best Practice:** Use an automated ServiceNow Import Set or ServiceNow CLI / Instance Data Replication (IDR) to maintain relational data integrity without orphan references.
