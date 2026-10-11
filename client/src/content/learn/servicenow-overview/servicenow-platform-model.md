# ServiceNow Platform Architecture & Operational Model

## 1. Executive Summary & Foundational Mental Model

ServiceNow is not merely a ticketing application; it is an enterprise-grade, cloud-native **Platform as a Service (aPaaS)** designed to automate multi-departmental workflows. At its core, the ServiceNow Platform (the Now Platform) is a unified relational application platform running on an optimized multi-instance architecture.

To master ServiceNow, you must internalize a fundamental truth:

> **Everything in ServiceNow is a record in a table, and every business interaction is a state-driven workflow moving across relational entities.**

```
+-----------------------------------------------------------------------------------+
|                              NOW PLATFORM ARCHITECTURE                            |
+-----------------------------------------------------------------------------------+
|  PRESENTATION LAYER                                                               |
|  - Next Experience UI (Unified Navigation, Polaris Theme)                         |
|  - Configurable Workspaces (Service Operations Workspace - SOW)                   |
|  - Service Portal / Employee Center (AngularJS / Portal Framework)               |
|  - Mobile Apps (Now Mobile, Mobile Agent)                                         |
+-----------------------------------------------------------------------------------+
|  APPLICATION & LOGIC LAYER                                                        |
|  - Flow Designer & Process Automation Designer (PAD)                              |
|  - Business Rules, Script Includes, Client Scripts, UI Policies                   |
|  - REST / SOAP APIs, Integration Hub, Webhooks                                    |
|  - Access Control Lists (ACLs), Data Policies                                     |
+-----------------------------------------------------------------------------------+
|  DATA & PERSISTENCE LAYER (Relational Database - MariaDB / MySQL Enterprise)      |
|  - System Dictionary (`sys_dictionary`, `sys_documentation`)                      |
|  - Base Tables (`task`, `cmdb_ci`, `sys_metadata`)                                |
|  - Extended Tables (`incident`, `change_request`, `problem`, `cmdb_ci_server`)     |
|  - System & Security (`sys_user`, `sys_user_group`, `sys_user_role`)               |
+-----------------------------------------------------------------------------------+
```

### The ServiceNow Hierarchy: From Data to User Experience

```mermaid
flowchart TD
    subgraph Data Layer
        DB[(Relational DB)] --> Tables[Tables: task, incident, sys_user]
        Tables --> Fields[Fields: Columns, Data Types, Attributes]
        Fields --> Records[Records: Rows, Unique sys_id 32-char GUID]
    end

    subgraph Interface Layer
        Records --> Forms[Form View: Single Record Detail]
        Records --> Lists[List View: Multi-Record Grid]
        Forms --> Workspace[Next Experience Workspaces]
        Lists --> Workspace
    end

    subgraph Navigation & Security
        AppMenu[Application Menu] --> Modules[Modules: Direct Links, Filters, Scripts]
        Modules --> Lists
        Modules --> Forms
        Roles[Roles: sys_user_role] -.->|Enforces Access| AppMenu
        Roles -.->|Enforces Access| Modules
        Roles -.->|Enforces CRUD via ACLs| Records
    end
```

---

## 2. Core Architectural Pillars

### 2.1 Multi-Instance Architecture vs. Multi-Tenant Architecture

Traditional SaaS applications rely on multi-tenancy, where multiple client organizations share the same database and application server instances, separated solely by row-level customer IDs. ServiceNow deviates from this with its **Multi-Instance Architecture**:

| Dimension | Multi-Tenant Architecture (Standard SaaS) | ServiceNow Multi-Instance Architecture |
| :--- | :--- | :--- |
| **Database Isolation** | Shared database; co-mingled data separated by tenant IDs. | Dedicated database and logical application nodes per customer instance. |
| **Maintenance & Upgrades** | Upgrades happen uniformly across all tenants simultaneously. | Each customer schedules instance upgrades independently according to release readiness. |
| **Customization Impact** | Highly restricted schema customization to protect noisy neighbors. | Deep schema customization, custom tables, triggers, and isolated indexes without impacting others. |
| **Data Security & Compliance** | Data co-mingling increases blast radius during query vulnerabilities. | Strict data boundaries; ideal for FedRAMP, HIPAA, PCI-DSS, and GDPR compliance. |

```mermaid
graph TD
    subgraph Customer A Instance
        AppA1[App Node A1] --> DBA[(Dedicated DB Instance A)]
        AppA2[App Node A2] --> DBA
    end
    subgraph Customer B Instance
        AppB1[App Node B1] --> DBB[(Dedicated DB Instance B)]
        AppB2[App Node B2] --> DBB
    end
```

### 2.2 Relational Data Architecture: Tables, Records, and Fields

- **Table (`sys_db_object`)**: A collection of data records representing an entity (e.g., Incident `incident`, User `sys_user`, Server `cmdb_ci_server`).
- **Record**: A single row within a table. Every record in ServiceNow is uniquely identified by a **32-character hexadecimal globally unique identifier (GUID)** stored in the system field `sys_id`.
- **Field**: A column within a table. Each field has a defined data type (String, Integer, Reference, Choice, Journal, Boolean, etc.) and attributes defined in the **System Dictionary** (`sys_dictionary`).

```mermaid
erDiagram
    sys_user ||--o{ incident : "caller_id"
    sys_user_group ||--o{ incident : "assignment_group"
    sys_user ||--o{ incident : "assigned_to"
    task ||--|{ incident : "extends"
    task ||--|{ change_request : "extends"
    task ||--|{ problem : "extends"

    task {
        string sys_id PK "32-char GUID"
        string number "Task Number (e.g. TASK001001)"
        string short_description "Brief summary"
        string state "Current operational state"
        reference assignment_group FK "Points to sys_user_group"
        reference assigned_to FK "Points to sys_user"
    }

    incident {
        reference caller_id FK "Points to sys_user"
        string severity "Impact/Urgency synthesis"
        string close_code "Resolution reason"
    }
```

---

## 3. UI Frameworks & Interaction Models

ServiceNow provides distinct user interfaces tailored to specific personas:

```mermaid
flowchart LR
    User[Enterprise Users] --> Requesters[Self-Service Employees]
    User --> Fulfillers[ITSM Agents & Engineers]
    User --> ProcessOwners[Service Managers & Leadership]
    User --> SystemAdmins[Developers & Platform Admins]

    Requesters --> ESC[Employee Center / Service Portal]
    Fulfillers --> SOW[Service Operations Workspace]
    ProcessOwners --> Dashboards[Analytics Center & Dashboards]
    SystemAdmins --> NextExp[Next Experience Unified Navigation / Studio]
```

### 3.1 Next Experience (Polaris Unified Navigation)
Introduced in the San Diego release and standard in Washington DC/Xanadu, the **Next Experience** framework provides unified top-level navigation:

1. **Header Bar Components**:
   - **Contextual App Selector**: Switch application scopes.
   - **Update Set Picker**: Select the active development update set (for admins/devs).
   - **All Menu**: Expands the complete list of Application Menus and Modules.
   - **Favorites**: Pinned bookmarks to modules, records, and filtered lists.
   - **History**: Chronological log of recently viewed records and lists (persisted in `sys_ui_navigator_history`).
   - **Workspaces**: Quick navigation to Configurable Workspaces.
   - **Global Search**: Indexed search across tasks, articles, catalog items, and CMDB.

2. **Keyboard Shortcuts for Speed Navigation (Filter Navigator)**:
   - `<table_name>.list`: Opens the list of records in the current tab (e.g., `incident.list`).
   - `<table_name>.LIST`: Opens the list of records in a **new browser tab**.
   - `<table_name>.form`: Opens a new blank form in the current tab.
   - `<table_name>.FORM`: Opens a new blank form in a **new browser tab**.
   - `<table_name>.do`: Direct access to create a record on the table.
   - `sys_properties.list`: Direct access to platform system properties.
   - `stats.do`: Displays node statistics (instance version, active node, memory, servlet status).

### 3.2 Lists & Forms Mechanics

#### The List Interface (List v3 / Modern Next Exp Grid)
A list displays tabular data matching query conditions. Key functional components:

- **Breadcrumbs (Condition Builder)**: Hierarchical filter visualization. Right-clicking breadcrumb segments allows actions like **Copy Query**, which returns the encoded query string (e.g., `active=true^priority=1^assignment_groupDYNAMICd6435e965f322200cd69b2123f465d33`).
- **Column Context Menu**:
   - **Sort (a-z / z-a)**.
   - **Group By**: Dynamically groups records by column values (e.g., group by `assignment_group`).
   - **Bar Chart / Pie Chart**: Generates instant on-the-fly visual reports.
   - **Configure**: List Layout, List Calculations, Business Rules, Client Scripts, Dictionary.
- **Record Context Menu**: Right-clicking a cell allows:
   - **Show Matching**: Appends `field=value` to the query breadcrumb.
   - **Filter Out**: Appends `field!=value` to the query breadcrumb.

#### The Form Interface
A form displays fields for a single record.

- **Form Header**:
   - **Form Context Menu (Hamburger Menu)**: Save, Reload Form, Copy URL, Configure (Form Layout, Form Design, Related Lists).
   - **Manage Attachments (Paperclip icon)**.
   - **Activity Stream / Timeline Toggle**.
   - **UI Actions**: Primary buttons (`Save`, `Update`, `Resolve`, `Assign to Me`).
- **Form Body**:
   - Form sections (tabs or flat scroll).
   - Field formatters (e.g., Process Flow formatter, Activity Formatter).
- **Related Lists**: Tables referencing the current record (e.g., "Incidents caused by Change", "Tasks", "Affected CIs"). Configured via **Configure > Related Lists**.

### 3.3 Configurable Workspaces (Service Operations Workspace - SOW)

Configurable Workspaces provide a high-velocity, single-pane-of-glass experience for tier-1 and tier-2 fulfillers:
- **Multi-Tab Architecture**: Allows agents to handle multiple incidents, interactions, and tasks concurrently without losing context.
- **Record Visual Context**: Integrates timeline views, SLA timers, Agent Assist recommendations, and GenAI summaries (Now Assist) directly into the workspace frame.
- **Configurable UI Builder (UIB)**: Built on the ServiceNow Seismic component library, allowing drag-and-drop customization of workspace pages.

---

## 4. Platform Navigation Architecture: Applications & Modules

Navigation menus are fully metadata-driven tables:
- **Application Menus (`sys_app_application`)**: Top-level headers (e.g., "Incident", "Change", "User Administration").
- **Modules (`sys_app_module`)**: Clickable child navigation links nested under application menus.

### Module Link Types (`sys_app_module.link_type`)

| Link Type | Description | Common Enterprise Use Case |
| :--- | :--- | :--- |
| **List of Records** | Displays records in a list view filtered by a static or dynamic condition. | "Open - Unassigned", "Incidents Assigned to My Group". |
| **New Record** | Directs straight to a blank record creation form for the specified table. | "Create New Incident", "Log New Problem". |
| **Single Record** | Always opens one specific record identified by `sys_id`. | "Incident Properties", "Company Profile". |
| **URL (from Arguments)** | Opens an arbitrary internal or external URL. | Linking to external KB or internal Confluence wiki. |
| **Separator** | Displays a divider line or section label in the navigation tree. | Visual categorizers like "--- ADMINISTRATION ---". |
| **Assessment / Survey** | Directly opens an assessment questionnaire. | Vendor risk questionnaire or customer satisfaction survey. |
| **Timeline** | Renders records chronologically on a Gantt-style timeline. | Change Schedule or Project Portfolio timeline. |

### Hands-On Configuration: Creating a Filtered Module

To create an enterprise-grade module "Critical Incidents Assigned to My Group":

1. Navigate to **System Definition > Modules**.
2. Click **New**.
3. Fill out the **General** tab:
   - **Title**: `Critical Incidents - My Groups`
   - **Application Menu**: `Incident`
   - **Order**: `150`
   - **Roles**: `itil`
4. In the **Link Type** tab:
   - **Link type**: `List of Records`
   - **Table**: `Incident [incident]`
   - **Filter**: `Active = true` AND `Priority = 1 - Critical` AND `Assignment group = javascript:getMyGroups()`
5. Click **Submit**.

> [!TIP]
> Always use dynamic filter functions like `javascript:getMyGroups()` or dynamic filters (`One of My Groups`) instead of hardcoded group names. This makes modules persona-agnostic and universally reusable across all support teams.

---

## 5. Security Architecture: The Defense-in-Depth Model

Security in the Now Platform is enforced at multiple layers before a user can read, create, update, or delete data:

```mermaid
flowchart TD
    Request[User Request: Read incident.priority] --> Authn{Authentication}
    Authn -->|Invalid| Deny401[401 Unauthorized / SSO Redirect]
    Authn -->|Valid: Session Established| UIEnv{UI & Navigation Roles}
    UIEnv -->|Role Missing| HideUI[Module / Form Field Hidden]
    UIEnv -->|Role Present| ContextACL{ACL Evaluation: sys_security_acl}
    
    ContextACL --> MatchRole{Roles Match?}
    MatchRole -->|No| ACLFail[403 Forbidden / Field Read-Only]
    MatchRole -->|Yes| MatchCond{Conditions Evaluate True?}
    MatchCond -->|No| ACLFail
    MatchCond -->|Yes| MatchScript{Advanced Script Returns true?}
    MatchScript -->|No| ACLFail
    MatchScript -->|Yes| DataAccess[Data Returned to User]
```

### 5.1 Authentication vs. Authorization

1. **Authentication (Who are you?)**:
   - Single Sign-On (SAML 2.0, OpenID Connect / OAuth 2.0).
   - Multi-Factor Authentication (MFA).
   - Local DB authentication (`sys_user` hashed credentials).
2. **Authorization (What are you allowed to do?)**:
   - **Roles (`sys_user_role`)**: Basic capability grants (e.g., `itil`, `admin`, `change_manager`).
   - **Access Control Lists (ACLs - `sys_security_acl`)**: Granular, contextual security rules governing CRUD operations at both the Table-level and Field-level.

---

## 6. Real-World Enterprise Scenario

### Enterprise Context: Global Financial Corporation (FinServe Global)
FinServe Global operates 24/7 across New York, London, and Singapore with over 15,000 employees and 1,200 IT fulfillers. 

### The Problem:
- Helpdesk agents were overwhelmed by an uncurated "All" menu with over 400 modules visible.
- Agents routinely left work in progress unsaved when switching between customer phone calls.
- Inexperienced agents inadvertently altered fields on closed records due to lack of strict UI and data governance.

### The Platform Architecture Solution:
1. **Workspace Implementation**: Migrated all Tier-1 and Tier-2 service desk agents from classic UI forms to the **Service Operations Workspace (SOW)**.
   - Configured tab retention so an agent can hold up to 10 simultaneous interaction and incident records active across incoming phone calls.
2. **Role & Module Hardening**:
   - Cleaned up `sys_app_module` roles. Removed generic public visibility from ITIL modules; enforced `itil` or specific group-aligned roles.
   - Introduced dynamic filtered views ("Assigned to my Tier", "SLA Breaching in < 2 Hours").
3. **Data Governance Guardrails**:
   - Enforced **Data Policies** alongside UI Policies: When an incident state reaches `Resolved` or `Closed`, resolution fields become mandatory and immutable even if modified via REST API or list-editing.

---

## 7. Best Practices & Common Anti-Patterns

### Best Practices:
- [x] **Enforce Inheritance**: Extend the `task` table for any custom business workflow requiring approvals, assignments, SLAs, and state management.
- [x] **Dynamic Query Logic**: Always use dynamic filter functions (`javascript:gs.getUserID()`, `javascript:getMyGroups()`) in modules, reports, and list views.
- [x] **Favor Workspaces for Fulfillers**: Adopt Configurable Workspaces for service desk personas to leverage modern multi-tasking, automated recommendations, and unified communications.
- [x] **Use UI Policies for Client Experience, Data Policies for Integrity**: Never rely exclusively on Client Scripts or UI Policies for data validation; always back them up with Data Policies or Business Rules to secure API and List imports.

### Anti-Patterns to Avoid:
- [ ] **Directly Assigning Roles to Users**: Assigning roles directly to `sys_user` records destroys auditability and scalability. Always assign roles to **Groups** (`sys_user_group`), then add users to groups.
- [ ] **List Editing on Audited Financial/Task Tables**: Allowing inline list-editing on critical tables bypasses Client Scripts and UI Policies, leading to missing required fields.
- [ ] **Hardcoding Sys_IDs in Modules or Filters**: Never hardcode a 32-character `sys_id` into a module filter or script; reference configuration items through system properties (`gs.getProperty()`).

---

## 8. Exam & Technical Interview Questions

### Q1: What is the exact difference between `<table_name>.list` and `<table_name>.LIST` when entered into the Filter Navigator?
**Answer:**
`<table_name>.list` opens the record list for that table in the **current** content frame or browser tab. `<table_name>.LIST` (in uppercase) forces the platform to open the list view in a **new browser tab**.

### Q2: Why is ServiceNow considered a multi-instance architecture rather than a multi-tenant architecture, and what architectural benefit does this bring to enterprise ITSM?
**Answer:**
In a multi-tenant architecture, multiple corporate customers share a single application instance and database, isolated logically by tenant IDs. In ServiceNow's multi-instance architecture, each enterprise customer receives dedicated application worker nodes and a completely isolated relational database instance. This guarantees that one customer's heavy queries, customizations, or batch imports never degrade another customer's performance ("noisy neighbor" problem), enables custom schema modifications, and allows customers to schedule release upgrades on their own schedule.

### Q3: A junior developer creates a UI Policy that makes the "Resolution Code" mandatory when an incident is set to Resolved. However, records updated via an external REST API integration are being closed without a Resolution Code. Why did this happen and how do you resolve it?
**Answer:**
UI Policies execute strictly on the client-side browser (DOM layer). When an update occurs via REST API, SOAP, or background script, the browser client does not run, so the UI Policy is completely bypassed. 
To resolve this, create a **Data Policy** based on the same conditions (`state = Resolved`), or convert the UI Policy into a Data Policy. Data Policies execute on the server side and enforce data integrity across both UI interactions and programmatic API/import set updates.
