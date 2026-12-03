# ServiceNow Tables, Records, and Fields: The Enterprise Data Architecture

## 1. Relational Data Mental Model

At its foundational layer, ServiceNow operates on an optimized enterprise relational database (MariaDB / MySQL Enterprise engine). Every business artifact—from an IT incident to an employee's profile, a script include, or an automated workflow—is stored as a **record** within a **table**, structured by **fields**.

```mermaid
classDiagram
    class sys_db_object {
        +string name "e.g. incident"
        +string label "e.g. Incident"
        +reference super_class "Points to parent table"
        +boolean is_extendable
    }

    class sys_dictionary {
        +string name "Table name"
        +string element "Field name"
        +reference internal_type "Data type"
        +integer max_length
        +boolean mandatory
        +boolean read_only
        +string reference "Target table for FK"
    }

    class Record {
        +GUID sys_id "Primary Key (32 hex characters)"
        +datetime sys_created_on
        +string sys_created_by
        +datetime sys_updated_on
        +string sys_updated_by
        +integer sys_mod_count
    }

    sys_db_object "1" -- "*" sys_dictionary : defines schema
    sys_db_object "1" -- "*" Record : contains instances
```

### The Universal Anatomic Elements

1. **Table (`sys_db_object`)**: A logical entity containing rows and columns.
   - Example: `task`, `incident`, `sys_user`, `cmdb_ci`.
2. **Record (Row)**: An individual transactional instance of the table entity.
   - Identified globally by a 32-character hexadecimal **`sys_id`** (e.g., `9d385031c611228701e21b0895d46a80`).
3. **Field (Column / `sys_dictionary`)**: A defined attribute belonging to the table.
   - Has an internal technical name (`element`), a display name (`sys_documentation`), a data type (`sys_glide_object`), and constraints (length, mandatory, read-only, reference qualifiers).

---

## 2. Table Architecture: Base, Core, Extended, and Custom Tables

Understanding ServiceNow's table hierarchy is critical for designing scalable enterprise workflows.

```mermaid
flowchart TD
    BaseTask["task (Base Table / Core Table)"]
    
    BaseTask --> Incident["incident (Extended Core Table)"]
    BaseTask --> Change["change_request (Extended Core Table)"]
    BaseTask --> Problem["problem (Extended Core Table)"]
    BaseTask --> ScReq["sc_request (Extended Core Table)"]
    BaseTask --> CustomTask["u_facilities_task (Extended Custom Table)"]

    Incident --> IncMajor["u_major_incident (Child Table)"]

    CMDB["cmdb (Base Table for Configuration Management)"]
    CMDB --> CMDBCI["cmdb_ci (Configuration Item)"]
    CMDBCI --> CMDBServer["cmdb_ci_server"]
    CMDBServer --> CMDBWin["cmdb_ci_win_server"]
    CMDBServer --> CMDBLinux["cmdb_ci_linux_server"]
```

### Table Classifications

| Classification | Definition | Examples | Naming Convention |
| :--- | :--- | :--- | :--- |
| **Core Tables** | Out-of-the-Box (OOTB) tables provided natively with the base platform installation. | `task`, `sys_user`, `sys_user_group`, `cmn_location` | Standard names (no prefix) |
| **Base Tables** | A table that is the root of a hierarchy and does not extend any other table, yet is extended by other tables. | `task`, `cmdb`, `sys_metadata` | Standard names |
| **Extended Tables** | A child table that inherits all fields, business rules, client scripts, and ACLs from its parent table. | `incident` extends `task`; `cmdb_ci_server` extends `cmdb_ci` | Inherits parent prefix |
| **Custom Tables** | Tables created by developers/administrators to satisfy unique business requirements. | `u_travel_request`, `x_acme_corp_asset` | `u_` (global scope) or `x_vendor_scope_` (scoped apps) |

### Table Inheritance Mechanics: The Power of `task`
When a table extends `task`:
- It **automatically inherits over 60 standard enterprise fields**, including:
  - `number`: Auto-generated unique ticket number.
  - `state`: Universal lifecycle tracker.
  - `priority`, `impact`, `urgency`: Matrix calculation fields.
  - `assigned_to`, `assignment_group`: Ownership and routing fields.
  - `short_description`, `description`: Contextual issue summaries.
  - `work_notes`, `comments`: Journal audit tracking fields.
  - `opened_at`, `closed_at`, `active`: Timestamp and status metrics.
- It integrates seamlessly with native platform engines:
  - **SLA Engine (`contract_sla`)**: Calculates response and resolution deadlines automatically.
  - **Assignment Rules**: Automatically assigns tickets based on category or CI.
  - **Activity Stream**: Audits field changes and team communications.
  - **Flow Designer / Approval Engines**: Standardized task lifecycle actions.

---

## 3. Deep Dive: Key Platform System Tables

Every enterprise engineer must know these critical system tables by heart:

| Table Technical Name | Label | Role / Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| **`task`** | Task | Root table for all operational work items across ITSM, ITOM, CSM, HRSD. | `number`, `state`, `assigned_to`, `assignment_group`, `priority` |
| **`incident`** | Incident | Unplanned interruption to an IT service or reduction in service quality. | `caller_id`, `category`, `subcategory`, `close_code`, `close_notes` |
| **`change_request`** | Change Request | Addition, modification, or removal of anything that could affect IT services. | `type` (Normal/Standard/Emergency), `risk`, `start_date`, `end_date`, `cab_required` |
| **`problem`** | Problem | Cause or potential cause of one or more incidents. | `known_error`, `root_cause`, `workaround`, `resolution_code` |
| **`sys_user`** | User | Master user identity directory (employees, contractors, system accounts). | `user_name`, `first_name`, `last_name`, `email`, `active`, `manager` |
| **`sys_user_group`** | Group | Logical collection of users sharing responsibilities or skills. | `name`, `manager`, `description`, `email`, `type` |
| **`sys_user_role`** | Role | Granular permission sets granted to users or groups. | `name`, `description`, `elevated_privilege` |
| **`cmn_location`** | Location | Physical sites, buildings, data centers, and floor designations. | `name`, `city`, `state`, `country`, `lat_long` |
| **`cmdb_ci`** | Configuration Item | Master table for all managed hardware, software, services, and cloud assets. | `name`, `asset_tag`, `serial_number`, `ip_address`, `operational_status` |
| **`sys_db_object`** | Tables | System metadata table cataloging all database tables in the instance. | `name`, `label`, `super_class`, `is_extendable`, `access` |
| **`sys_dictionary`** | Dictionary Entry | System metadata defining every field and column definition. | `name`, `element`, `internal_type`, `reference`, `mandatory` |
| **`sys_audit`** | Audit | Low-level database transaction audit table recording changes to audited fields. | `tablename`, `documentkey`, `fieldname`, `oldvalue`, `newvalue` |

---

## 4. The Data Dictionary: `sys_dictionary` & `sys_documentation`

ServiceNow decouples the technical data model from its user-facing presentation through two fundamental system tables:

```mermaid
flowchart LR
    Schema[sys_dictionary\nTechnical Definition] -->|name = 'incident'\nelement = 'caller_id'| Engine[Platform Engine]
    Doc[sys_documentation\nLabels & Help text] -->|language = 'en'\nlabel = 'Caller'| Engine
    Doc2[sys_documentation\nLabels & Help text] -->|language = 'es'\nlabel = 'Solicitante'| Engine
    Engine --> Presentation[UI Rendering: Form & List]
```

### 4.1 System Dictionary (`sys_dictionary`)
Defines the backend schema configuration for each column:
- `name`: Target table technical name (e.g., `incident`).
- `element`: Field column technical name (e.g., `caller_id`).
- `internal_type`: Data type representation.
- `max_length`: Maximum character storage capacity.
- `mandatory`: Enforces whether field is required at the database level.
- `read_only`: Restricts writes across all UIs.
- `reference`: Foreign key target table (if type is `Reference`).
- `reference_qual`: Query filter limiting which records can be selected (Reference Qualifier).

### 4.2 Field Documentation / Labels (`sys_documentation`)
Defines how fields are labeled for humans across multiple languages:
- `name`: Table name.
- `element`: Field technical name.
- `language`: Two-letter ISO language code (`en`, `fr`, `de`, `es`, `ja`).
- `label`: Human-readable label displayed on forms and list column headers (e.g., "Caller").
- `plural`: Pluralized form (e.g., "Callers").
- `hint`: Tooltip text displayed on mouse hover.

### 4.3 Dictionary Overrides (`sys_dictionary_override`)
When Table B extends Table A, Table B inherits all fields from Table A. What if you want the `short_description` to be mandatory on `change_request` but **optional** on `incident`?

> **Rule:** Never modify the base table dictionary entry directly if the change only applies to one child table! Modifying `task.short_description` affects Incident, Change, Problem, Request, and all custom task tables globally.

Instead, use a **Dictionary Override**:
1. Open the dictionary entry for `task.short_description`.
2. Scroll to the **Dictionary Overrides** related list.
3. Click **New**.
4. Select table: `change_request`.
5. Check **Override mandatory** and set **Mandatory** to `true`.
6. Supported overrides include:
   - Override Mandatory
   - Override Read Only
   - Override Default Value
   - Override Reference Qualifier
   - Override Calculation
   - Override Display Value

---

## 5. Comprehensive Field Data Types

ServiceNow supports over 30 distinct field types. The most common in ITSM development include:

| Data Type | Internal Name | Description & Enterprise Use Case | Database Storage |
| :--- | :--- | :--- | :--- |
| **String** | `string` | Text field. Can be single-line or multi-line (if max length > 255). | `VARCHAR` / `MEDIUMTEXT` |
| **Integer** | `integer` | 32-bit whole number. Used for counters, quantities, priority integers. | `INT` |
| **Boolean** | `boolean` | True/False checkbox or flag (e.g., `active`, `knowledge`). | `TINYINT(1)` (0 or 1) |
| **Reference** | `reference` | Foreign Key pointing to a record in another table. Stores a 32-character `sys_id`. | `CHAR(32)` |
| **Choice** | `choice` | Drop-down list of predefined options stored in `sys_choice`. | `VARCHAR` |
| **Date / Date/Time** | `glide_date_time` | Stores ISO timestamp normalized to UTC; automatically formatted to user timezone in UI. | `DATETIME` (UTC) |
| **Journal** | `journal` | Append-only text field where each entry is timestamped with author identity (e.g., `work_notes`, `comments`). | Stored in `sys_journal_field` |
| **Journal Input** | `journal_input` | The input text box on a form that accepts text destined for a journal field. | Transient UI input |
| **Glide List** | `glide_list` | Comma-delimited list of multiple reference `sys_ids` (e.g., `watch_list`). | `VARCHAR(4000)` |
| **HTML** | `html` | Rich-text WYSIWYG editor supporting fonts, images, tables, and links. | `LONGTEXT` |
| **Price / Currency** | `price` / `currency` | Decimal monetary amount paired with a currency code. | Decimal + Currency code |

### Visualizing Reference Fields vs. Journal Fields

```mermaid
sequenceDiagram
    autonumber
    actor Agent as Support Agent
    participant Form as Incident Form (UI)
    participant Engine as Glide Engine
    participant DB as MariaDB Instance

    Agent->>Form: Selects Caller "John Doe" (Reference)
    Form->>Engine: Resolves John Doe's sys_id (32-char hex)
    Agent->>Form: Enters Work Notes "Replaced switch port" (Journal)
    Agent->>Form: Clicks Save / Update
    Engine->>DB: Updates incident.caller_id = 'a8f9c2...33'
    Engine->>DB: Inserts new row into sys_journal_field: [element=work_notes, value='Replaced switch port', sys_created_by=Agent]
    DB-->>Engine: Commit successful
    Engine-->>Form: Form reloads with new entry displayed in Activity Stream
```

---

## 6. Step-by-Step Hands-On Configuration Walkthrough

### Scenario: Creating a Custom Hardware Request Sub-Task Table
You must create a custom sub-task table extending `task` with a reference to a configuration item, a cost center, and a target deployment date.

#### Step 1: Create the Table
1. Navigate to **System Definition > Tables**.
2. Click **New**.
3. Fill in the header fields:
   - **Label**: `Hardware Provisioning Task`
   - **Name**: `u_hardware_provisioning_task` (auto-populated with prefix `u_`)
   - **Extends table**: `Task [task]`
4. Check **Create module** and **Create mobile module** if desired.
5. In the **Controls** tab:
   - Check **Auto-number**.
   - Prefix: `HWP`
   - Number of digits: `7`
   - Start at: `10001`
   - Role required: `itil`
6. Click **Save** (from the form context menu).

#### Step 2: Add Custom Columns (Fields)
In the **Columns** related list, click **Insert a new row...**:
1. **Column Label**: `Target Deployment Date` | **Column Name**: `u_target_deployment_date` | **Type**: `Date/Time`
2. **Column Label**: `Provisioned CI` | **Column Name**: `u_provisioned_ci` | **Type**: `Reference` | **Reference**: `Configuration Item [cmdb_ci]`
3. **Column Label**: `Requires Disposal` | **Column Name**: `u_requires_disposal` | **Type**: `True/False`
4. Click **Update** to save the table schema.

---

## 7. Enterprise Real-World Scenario

### Enterprise Context: Multimarket Retail Corporation (OmniRetail)
OmniRetail manages 2,400 retail store locations. When store hardware fails (barcode scanners, POS terminals, receipt printers), incident reports are submitted.

### Architectural Mistake:
A development agency created a completely isolated standalone custom table (`u_store_pos_tickets`) **without extending `task`**. 
- They manually created custom fields for `status`, `assigned_user`, `assigned_team`, `priority`.
- Within 6 months, store leadership demanded:
  - SLAs for POS outages.
  - Automated ticket routing based on support schedules.
  - Integration with the centralized IT Service Operations Workspace.
- Because the table was isolated, none of ServiceNow's native Task SLA engines, Workspaces, or Assignment engines functioned. The team was forced to write thousands of lines of custom JavaScript to recreate basic platform functionality.

### Remediation & Architectural Redesign:
1. Deprecated `u_store_pos_tickets`.
2. Created `u_pos_incident` properly **extending `task`**.
3. Inherited native SLA management, activity streams, and assignment rules out-of-the-box with zero custom script overhead.
4. Leveraged **Dictionary Overrides** to set POS-specific categories, choice lists, and closure codes without impacting global IT incidents.

---

## 8. Best Practices vs. Anti-Patterns

### Best Practices:
- [x] **Extend `task` for Work Entities**: If an entity involves an assignment, state transitions, SLAs, or approvals, always extend `task`.
- [x] **Extend `cmdb_ci` for Physical/Logical Assets**: If an entity has an IP, serial number, location, or relationship to services, place it in the CMDB hierarchy.
- [x] **Use Dictionary Overrides for Polymorphic Behavior**: Override defaults, reference qualifiers, or mandatory flags at the child level rather than altering base parent dictionaries.
- [x] **Reference Over String**: Never use string fields for users, groups, or servers; always use Reference fields to preserve relational integrity.

### Anti-Patterns to Avoid:
- [ ] **Altering OOTB Core Table Fields Directly**: Changing core fields on `task` or `incident` can break platform upgrades and standard workflows.
- [ ] **Over-indexing Tables**: Adding excessive custom indexes on large transactional tables like `sys_audit` or `task` degrades write performance.
- [ ] **Creating Standalone Tables for Work Management**: Building standalone tables from scratch instead of extending `task` wastes license entitlements and requires extensive custom logic.

---

## 9. Exam & Technical Interview Questions

### Q1: What is a Dictionary Override, and in what specific architectural scenario must you implement one?
**Answer:**
A Dictionary Override allows an administrator to define different field behavior (such as default value, mandatory status, read-only status, reference qualifier, or display value) for an extended child table without altering the field definition on the parent base table.
**Scenario:** The `task` table has a field `assigned_to` that is optional by default. For `incident`, it should remain optional, but for `change_request`, enterprise governance requires `assigned_to` to be mandatory. Using a Dictionary Override on `change_request` enforces mandatory behavior strictly on changes without impacting incidents or problems.

### Q2: What happens under the hood when a field is marked as a "Journal" or "Journal Input" type?
**Answer:**
Unlike standard fields that store their latest value directly in the table row (e.g., `incident.short_description`), Journal fields do not store text history directly in the table record. When a user enters text into a `journal_input` field (such as `work_notes` or `comments`) and saves, the platform writes an individual audit record to the `sys_journal_field` table, containing the table name, document `sys_id`, field element name, author, and timestamp. The UI then reconstructs these entries chronologically inside the Activity Stream Formatter.

### Q3: How does ServiceNow represent many-to-many (M2M) relationships between two tables?
**Answer:**
ServiceNow represents many-to-many relationships using **Many-to-Many Definition tables (`sys_m2m`)** or custom junction tables. An M2M table contains two primary Reference fields pointing to the two parent tables, allowing multiple records on Table A to be associated with multiple records on Table B (e.g., linking multiple Incidents to multiple Problems, or multiple Change Requests to multiple Affected CIs in `task_ci`).
