# ITSM Quick Reference Cheat Sheet

> **Module Reference:** `itsm-final-summary-quick-reference`  
> **Topic:** `itsm-cheat-sheet`  
> **Course Track:** ServiceNow IT Service Management (ITSM) 2026 Edition  
> **Audience:** ITSM Administrators, Technical Consultants, Implementation Specialists, and Developers

---

## 1. Core ITSM Practice Matrix

A consolidated reference of all core ServiceNow ITSM tables, roles, state models, and default workflows.

| Practice Area | Primary Table | Parent Table | Core Out-of-the-Box Roles | Typical State Flow | Primary Fulfillment Engine |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Incident Management** | `incident` | `task` | `itil`, `itil_admin`, `incident_manager` | New (1) &rarr; In Progress (2) &rarr; On Hold (3) &rarr; Resolved (6) &rarr; Closed (7) &rarr; Canceled (8) | Business Rules, Flow Designer, SLA Engine |
| **Problem Management** | `problem`, `problem_task` | `task` | `problem_coordinator`, `problem_manager`, `problem_task_analyst` | New (101) &rarr; Assess (102) &rarr; Root Cause Analysis (103) &rarr; Fix in Progress (104) &rarr; Resolved (106) &rarr; Closed (107) | Problem State Flow, Flow Designer |
| **Change Management** | `change_request`, `change_task` | `task` | `itil`, `change_manager`, `approver_user` | New (-5) &rarr; Assess (-4) &rarr; Authorize (-3) &rarr; Scheduled (-2) &rarr; Implement (-1) &rarr; Review (0) &rarr; Closed (3) | Change State Model Script Includes, Flow Designer |
| **Request Management** | `sc_request`, `sc_req_item`, `sc_task` | `task` | `sn_request_write`, `itil`, `catalog_admin` | Draft &rarr; Approved &rarr; Processing &rarr; Complete (or Closed Incomplete / Skipped) | Flow Designer / Workflow Editor |
| **Knowledge Management** | `kb_knowledge`, `kb_knowledge_base` | Direct Table | `knowledge`, `knowledge_admin`, `knowledge_manager` | Draft &rarr; Review &rarr; Published &rarr; Retired | Knowledge Workflows / Flows |
| **Service Level Management** | `contract_sla`, `task_sla` | `task_sla` extends none | `sla_admin`, `itil` | In Progress &rarr; Paused &rarr; Breached &rarr; Achieved &rarr; Cancelled | SLA Engine (`2026 SLA Condition Rules`) |
| **Configuration (CMDB)** | `cmdb_ci`, `cmdb_rel_ci` | Root CMDB | `itil`, `asset`, `ecmps_admin` | Installed &rarr; In Service &rarr; In Maintenance &rarr; Retired | Identification and Reconciliation Engine (IRE) |

---

## 2. Table & Field Cheatsheet

### 2.1 Essential Incident Fields (`incident`)

| Field Name | API Name | Type | Key Purpose & Notes |
| :--- | :--- | :--- | :--- |
| **Caller** | `caller_id` | Reference (`sys_user`) | Person experiencing the service issue. |
| **Configuration Item** | `cmdb_ci` | Reference (`cmdb_ci`) | CI impacted by the incident. Automatically links upstream services. |
| **Business Service** | `business_service` | Reference (`cmdb_ci_service`) | High-level business capability impacted. |
| **Service Offering** | `service_offering` | Reference (`service_offering`) | Specific SLA subscription tier affected. |
| **Category / Subcategory**| `category`, `subcategory` | Choice | Functional classification for routing and reporting. |
| **State** | `state` / `incident_state` | Choice | Tracks operational lifecycle. Kept in sync via Business Rule. |
| **On Hold Reason** | `hold_reason` | Choice | Mandatory when `state == 3` (Awaiting Caller, Change, Problem, Vendor). |
| **Assignment Group** | `assignment_group` | Reference (`sys_user_group`)| Group responsible for resolving ticket. Filtered by `type == itil`. |
| **Assigned To** | `assigned_to` | Reference (`sys_user`) | Group member actively working the record. Dependent on `assignment_group`. |
| **Close Code** | `close_code` | Choice | Mandatory on Resolution (e.g., Solved (Work Around), Solved (Permanently)). |
| **Close Notes** | `close_notes` | String | Mandatory on Resolution documenting how the incident was solved. |
| **Problem Reference** | `problem_id` | Reference (`problem`) | Links root cause problem investigation to this incident. |
| **Change Reference** | `rfc` | Reference (`change_request`) | Links RFC that caused or will resolve this incident. |

---

### 2.2 Essential Change Fields (`change_request`)

| Field Name | API Name | Type | Key Purpose & Notes |
| :--- | :--- | :--- | :--- |
| **Type** | `type` | Choice | `standard`, `normal`, `emergency`. Governs state transitions & approvals. |
| **Risk** | `risk` | Choice | Calculated via Risk Calculator or Risk Assessment survey. |
| **Impact** | `impact` | Choice | Business blast radius (1-High, 2-Medium, 3-Low). |
| **Phase / State** | `state` | Choice | Governed by Change State Model script includes. |
| **Planned Start / End** | `start_date`, `end_date` | GlideDateTime | Window for implementation. Used by Collision Detection. |
| **Conflict Status** | `conflict_status` | Choice | `Conflict`, `No Conflict`, `Not Run`. Computed against blackout/maintenance. |
| **Backout Plan** | `backout_plan` | String | Step-by-step remediation if the change fails during maintenance window. |
| **Implementation Plan**| `change_plan` | String | Detailed execution checklist. |
| **Test Plan** | `test_plan` | String | Pre- and post-implementation validation test steps. |
| **Justification** | `justification` | String | Business rationale for performing this change. |

---

## 3. Scripting Patterns & Snippets Cheatsheet

### 3.1 Asynchronous GlideAjax (Client-Side Standard)

```javascript
// Client Script (onChange or onSubmit)
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var ga = new GlideAjax('ITSMUserHelper'); // Script Include name
    ga.addParam('sysparm_name', 'getUserDetails'); // Method name
    ga.addParam('sysparm_user_id', newValue);

    ga.getXMLAnswer(function(answer) {
        if (answer) {
            var userData = JSON.parse(answer);
            g_form.setValue('u_department', userData.department);
            g_form.setValue('u_phone', userData.phone);
            g_form.setValue('u_vip', userData.isVip);
            if (userData.isVip) {
                g_form.showFieldMsg('caller_id', 'VIP Caller: Priority Handling Required', 'info');
            }
        }
    });
}
```

```javascript
// Script Include: ITSMUserHelper (Client Callable: TRUE)
var ITSMUserHelper = Class.create();
ITSMUserHelper.prototype = Object.extendsObject(AbstractAjaxProcessor, {

    getUserDetails: function() {
        var userId = this.getParameter('sysparm_user_id');
        var result = {
            department: '',
            phone: '',
            isVip: false
        };

        if (!userId) {
            return JSON.stringify(result);
        }

        var grUser = new GlideRecordSecure('sys_user');
        if (grUser.get(userId)) {
            result.department = grUser.department.getDisplayValue();
            result.phone = grUser.getValue('phone') || '';
            result.isVip = grUser.getValue('vip') == '1';
        }

        return JSON.stringify(result);
    },

    type: 'ITSMUserHelper'
});
```

---

### 3.2 High-Performance Server Query (GlideRecord / GlideRecordSecure)

```javascript
// Best Practice: Always limit fields with addQuery, avoid broad scans
var grInc = new GlideRecordSecure('incident');
grInc.addQuery('active', true);
grInc.addQuery('priority', 1);
grInc.addNullQuery('assigned_to');
grInc.setLimit(50);
grInc.query();

while (grInc.next()) {
    gs.info('Unassigned P1 Incident Found: ' + grInc.getValue('number'));
    // Post work note
    grInc.work_notes = 'Automated Escalation: Critical Incident pending assignment.';
    grInc.update();
}
```

> [!CAUTION]
> **Scripting Anti-Patterns to Avoid:**
> 1. **`current.update()` inside a `before` Business Rule**: Triggers a recursive execution cascade that can crash the application node.
> 2. **`g_form.getReference()` with callback in high-volume tables**: Causes performance degradation compared to `g_scratchpad` or `GlideAjax`.
> 3. **Synchronous REST / HTTP requests in `before` rules**: Freezes the end-user's browser while waiting for external server responses. Use `async` Business Rules or Flow Designer instead!

---

## 4. Priority Calculation Matrix Reference

The ITIL priority matrix standard implemented in ServiceNow via Data Lookup Rules (`dl_u_priority`):

| Impact \ Urgency | 1 - High | 2 - Medium | 3 - Low |
| :--- | :--- | :--- | :--- |
| **1 - High** | **1 - Critical** | **2 - High** | **3 - Moderate** |
| **2 - Medium** | **2 - High** | **3 - Moderate** | **4 - Low** |
| **3 - Low** | **3 - Moderate** | **4 - Low** | **5 - Planning** |

---

## 5. Pre-Production Readiness Checklist

Before promoting any ITSM application, update set, or scoped app to Production, execute this systematic verification checklist.

### Category A: Data & Schema Integrity
- [ ] **Table Inheritance Check:** Custom fulfiller tables extend `task` properly; no duplicate baseline fields (`short_description`, `state`) created on child tables.
- [ ] **Database Indexing:** Composite or single indexes added for frequently filtered and sorted fields (e.g., `cmdb_ci`, `category`, `assignment_group`, custom references).
- [ ] **Choice List Sync:** State model values are integer-aligned; choice values have corresponding labels for all supported language packs.
- [ ] **Cascade Rules:** Reference fields have appropriate delete rules (`Cascade`, `Clear`, `None`) configured on the dictionary.

### Category B: Security & Access Control (ACLs)
- [ ] **Read/Write/Create/Delete ACL Audit:** Verify that end-users (`snc_external`, `snc_internal`, `requester`) cannot view internal technical work notes or update restricted fields.
- [ ] **High Security Settings:** `glide.security.use_glide_rules` is active; table-level `*.none` and field-level `*.*` wildcard rules behave properly.
- [ ] **Role Separation:** Sensitive tables (`sys_user`, `sys_user_group`, `cmn_cost_center`) cannot be updated by standard `itil` users.
- [ ] **Client Callable Script Includes:** All Ajax Script Includes validate session roles and do not expose unauthenticated GlideRecord queries.

### Category C: Business Logic & Performance
- [ ] **Zero Synchronous Client Queries:** No `gr.query()` or `g_form.getReference()` without callbacks in any Client Script.
- [ ] **Before Business Rule Cleanliness:** Verified that no `before` Business Rules contain `current.update()`.
- [ ] **Condition Filters:** Every Business Rule has robust execution conditions in the "When to run" tab so it only evaluates when relevant fields change.
- [ ] **Async Long-Running Tasks:** Heavy integrations, mass notification dispatches, and external REST calls execute asynchronously.

### Category D: Workflows, Flows & Approvals
- [ ] **Flow Execution Contexts:** Verified that Flows execute as "System User" or "Initiating User" according to security requirements.
- [ ] **Approval Routing & Rejections:** Confirmed that catalog requests handle approval cancellations, timeouts, and rejections gracefully.
- [ ] **SLA Triggers & Pause Conditions:** SLA definitions tested against all schedule variations (8x5, 24x7, holidays). Verified that `On Hold` states pause the SLA clock correctly.

### Category E: Service Portal & Workspace Readiness
- [ ] **Service Operations Workspace (SOW):** List views, ribbon components, form header icons, and contextual search helpers verified.
- [ ] **Catalog Builder & Variables:** All Record Producers and Catalog Items have search keywords, meta tags, and validated client scripts.
- [ ] **Mobile Responsiveness:** Forms render cleanly on Employee Center Mobile and standard web viewports.

---

## 6. High-Yield Revision Flashcards

### Flashcard 1: Incident vs. Problem vs. Change
- **Question:** An unknown software glitch causes 50 users to lose network access. What records should be generated and how are they linked?
- **Answer:** 
  1. Incidents are logged for the affected users to track restoration.
  2. A **Problem** record is created and linked to the incidents (`problem_id`) to analyze the root cause.
  3. Once the root cause is identified as a firmware defect, a **Normal Change** (`change_request`) is created and linked to the Problem to deploy the firmware patch during the scheduled maintenance window.

### Flashcard 2: Standard Change vs. Normal Change
- **Question:** What differentiates a Standard Change from a Normal Change in ServiceNow?
- **Answer:** 
  - A **Standard Change** is low risk, recurring, and pre-approved by the CAB. It is instantiated from a pre-authorized template in the Standard Change Catalog and transitions directly from *New* to *Scheduled*.
  - A **Normal Change** follows the full approval lifecycle, requires risk assessment, technical review, and CAB authorization before scheduling.

### Flashcard 3: Client Script Types
- **Question:** When does each Client Script type execute?
  - `onLoad()`: Fires when the form is rendered in the browser.
  - `onChange()`: Fires when a specific monitored field changes value.
  - `onSubmit()`: Fires when the user clicks Save, Update, or Submit; return `false` to abort submission.
  - `onCellEdit()`: Fires when a user updates a cell value directly from a list view.

---

## 7. Emergency Diagnostic Commands & System Tables

| System Resource | URL Path / Shortcut | Diagnostic Utility |
| :--- | :--- | :--- |
| **System Diagnostics** | `/stats.do` | View JVM memory, node name, build tag, semaphore locks. |
| **Active Transactions** | `v_ui_transaction.list` | Kill long-running or frozen user queries. |
| **Slow Queries** | `sys_query_pattern.list` | Identify unindexed queries degrading instance response times. |
| **System Logs** | `syslog.list` | Filter by `Source` or `Level == Error` to inspect runtime exceptions. |
| **Email Logs** | `sys_email.list` | Check outbound email queue status (`send-ready`, `sent`, `error`). |
| **Scheduled Jobs** | `sys_trigger.list` | Monitor queued background events and asynchronous engine runners. |
| **Script Tracer** | Next Experience UI &rarr; Script Tracer | Trace real-time execution of Business Rules, Client Scripts, and Data Policies. |
