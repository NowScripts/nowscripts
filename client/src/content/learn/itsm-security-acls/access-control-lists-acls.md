# Access Control Lists (ACLs) in ServiceNow ITSM

Access Control Lists (ACLs) are ServiceNow's primary server-side security mechanism. Unlike UI Policies and Client Scripts—which only enforce behavior in the user's browser—ACLs are enforced directly at the database and application tier. Every query, form render, REST API invocation, or background script execution must pass ACL evaluation.

---

## 1. The Core ACL Architecture & Evaluation Sequence

Whenever a user attempts to access any table, record, or field, ServiceNow evaluates security rules using a strict, multi-stage hierarchy.

### Two-Stage Evaluation Flow: Table-Level First, Then Field-Level

```mermaid
flowchart TD
    Start(["User Requests Record/Field (e.g., incident.short_description)"]) --> Step1["Stage 1: Evaluate Table-Level ACL (incident.None)"]
    
    Step1 --> CheckTable{"Does Table ACL Pass?\n(Role + Condition + Script)"}
    CheckTable -- "NO (Deny)" --> DenyAll["DENY ACCESS\nUser cannot view/edit record\n(Security constraints prevent viewing)"]
    
    CheckTable -- "YES (Allow)" --> Step2["Stage 2: Evaluate Field-Level ACL\n(incident.short_description or incident.*)"]
    
    Step2 --> CheckField{"Does Field ACL Pass?\n(Role + Condition + Script)"}
    CheckField -- "NO (Deny)" --> DenyField["DENY FIELD ACCESS\nField is hidden (Read) or read-only (Write)"]
    CheckField -- "YES (Allow)" --> GrantAccess["GRANT ACCESS\nField displayed / edited"]

    classDef start fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef step fill:#f5f5f5,stroke:#424242,stroke-width:2px;
    classDef decision fill:#fff9c4,stroke:#fbc02d,stroke-width:2px;
    classDef allow fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef deny fill:#ffebee,stroke:#d32f2f,stroke-width:2px;

    class Start start;
    class Step1,Step2 step;
    class CheckTable,CheckField decision;
    class GrantAccess allow;
    class DenyAll,DenyField deny;
```

> [!IMPORTANT]
> If a user **fails** the Table-Level ACL (`table.None`), the platform immediately rejects the request. Field-level ACLs are never even evaluated. Access to the entire record is denied.

---

## 2. Anatomy of an ACL Rule: The 3-Tier Validation

Within any single Access Control record (`sys_security_acl`), up to three distinct checks can be configured. **All configured criteria must evaluate to TRUE** for the ACL rule to pass:

```mermaid
flowchart LR
    A["Role Check\n(Requires Roles list)"] -->|AND| B["Condition Builder\n(e.g., state != Closed)"]
    B -->|AND| C["Advanced Script\n(answer = true/false)"]
    C --> Result{"All Active Checks Passed?"}
    Result -- Yes --> PASS["ACL Evaluates TRUE"]
    Result -- No --> FAIL["ACL Evaluates FALSE"]

    classDef gate fill:#e0f2fe,stroke:#0369a1,stroke-width:2px;
    classDef outcome fill:#dcfce7,stroke:#15803d,stroke-width:2px;
    classDef fail fill:#fee2e2,stroke:#b91c1c,stroke-width:2px;

    class A,B,C gate;
    class PASS outcome;
    class FAIL fail;
```

### The 3 Evaluation Gates:
1. **Roles:** If one or more roles are listed in the `Requires role` related list, the user must hold **at least one** of those roles (logical OR among the listed roles).
2. **Conditional Expression:** A standard condition builder expression (e.g., `active=true^category!=security`). Evaluated against the `current` record.
3. **Advanced Script:** A JavaScript snippet executed on the server. The script must set the global variable `answer` to boolean `true` or `false`:
   ```javascript
   // Inside sys_security_acl script field
   if (current.caller_id == gs.getUserID() || gs.hasRole('itil')) {
       answer = true;
   } else {
       answer = false;
   }
   ```

> [!NOTE]
> If multiple ACL rules exist matching the same target and operation, ServiceNow evaluates them with logical **OR** semantics across rules. If **ANY** matching rule evaluates to `true`, access is granted.

---

## 3. Wildcards and Resolution Precedence: `.None` vs `.*`

ServiceNow uses a two-part naming convention for ACL targets: `<Table>.<Field>`.

| Target Suffix | Description | Scope |
|:---|:---|:---|
| **`<Table>.None`** | Record/Table-Level ACL. | Controls access to the record as a whole. Mandatory prerequisite for accessing any field. |
| **`<Table>.*`** | Field-level Wildcard ACL. | Applies as a default rule to **all fields** on that table that do not have an explicit field ACL. |
| **`<Table>.<field_name>`** | Explicit Field-level ACL. | Applies strictly to the designated field (e.g., `incident.short_description`). Overrides `*`. |

### Evaluation Precedence for Fields

When a user requests a field (for example, reading `incident.comments`), the platform checks from **most specific to least specific**:

```mermaid
flowchart TD
    Req["Requesting access to incident.comments"] --> Q1{"Explicit table.field rule exists?\n(incident.comments)"}
    
    Q1 -- "Yes (Matches)" --> EvaluateExplicit["Evaluate incident.comments ACL\n(Ignores wildcard rules)"]
    
    Q1 -- "No" --> Q2{"Wildcard rule exists on table?\n(incident.*)"}
    
    Q2 -- "Yes (Matches)" --> EvaluateWildcard["Evaluate incident.* ACL"]
    
    Q2 -- "No" --> Q3{"Check Parent Table Explicit?\n(task.comments)"}
    
    Q3 -- "Yes" --> EvaluateParentField["Evaluate task.comments ACL"]
    Q3 -- "No" --> Q4{"Check Parent Table Wildcard?\n(task.*)"}
    Q4 -- "Yes" --> EvaluateParentWildcard["Evaluate task.* ACL"]
    Q4 -- "No" --> DefaultDeny["Default Platform Rule / Deny"]
```

### Field Precedence Table

```
1. Explicit Child Field:     incident.comments
2. Child Wildcard:           incident.*
3. Explicit Parent Field:    task.comments
4. Parent Wildcard:          task.*
```

> [!WARNING]
> **The Wildcard Lockout Trap:** If you create an `incident.*` read ACL requiring the `itil` role, non-itil users (like End Users / ESS) will immediately lose read access to **every field** on the incident form unless you provide explicit field ACLs (e.g., `incident.short_description`, `incident.number`) granting them access!

---

## 4. Supported ACL Operations

ACLs govern much more than just database reads and writes. The platform provides granular operation types:

| Operation | Trigger Event / Use Case |
|:---|:---|
| **`read`** | Querying records via list, viewing records on forms, fetching via REST/SOAP APIs. |
| **`write`** | Updating existing records or modifying field values. |
| **`create`** | Inserting new records (table-level) or setting fields during creation. |
| **`delete`** | Deleting records from list or form (UI Action "Delete" checks this). |
| **`execute`** | Executing UI Pages, Scripted Web Services, Processors, or Client Callable Script Includes. |
| **`edit_task_relations`** | Modifying relationships in task relationship formatters. |
| **`edit_ci_relations`** | Adding or removing upstream/downstream CI links in CMDB. |
| **`personalizer`** | Personalizing form layouts or list columns. |
| **`report_on`** | Creating reports against the target table. |
| **`report_view`** | Viewing reports or dashboards that pull data from the table. |

---

## 5. Table Inheritance in ACLs: `incident` Extends `task`

ServiceNow tables follow an inheritance model. Because `incident` extends `task`:
1. If no `incident.None` read ACL exists, the system falls back to `task.None`.
2. As soon as you create an `incident.None` read ACL, it takes precedence over `task.None` for all incident queries.
3. If both child and parent rules exist, ServiceNow evaluates the child first.

```mermaid
flowchart TD
    subgraph TaskTable ["task (Parent Table)"]
        T_None["task.None (Read: role=task_reader)"]
        T_Wild["task.* (Read: role=task_reader)"]
    end

    subgraph IncidentTable ["incident (Child Table)"]
        I_None["incident.None (Read: role=itil)"]
        I_CloseCode["incident.close_code (Write: role=incident_manager)"]
    end

    IncidentTable -->|Extends| TaskTable

    Note1["When reading incident.short_description:\n1. Evaluates incident.None (PASS)\n2. Checks incident.short_description (None found)\n3. Checks incident.* (None found)\n4. Checks task.short_description (Found -> Evaluates)\n5. If not found, falls back to task.*"]
```

---

## 6. Hands-On Step-by-Step: Creating a Restricted Field ACL

### Business Requirement:
*Only users with the role `incident_manager` can edit the `close_notes` and `close_code` once an incident is set to `Resolved` or `Closed`.*

### Step 1: Elevate to `security_admin`
1. Log in with an administrator account.
2. In the top-right user menu, click **Elevate role**.
3. Check **security_admin** and click **OK**.

### Step 2: Create Field-Level Write ACL
1. Navigate to **System Security > Access Control (ACL)**.
2. Click **New**.
3. Configure the header fields:
   - **Type:** `record`
   - **Operation:** `write`
   - **Name:** Select `Incident [incident]`, then select `Close notes [close_notes]`.
4. Configure the **Requires role** related list:
   - Add `incident_manager`.
5. Configure the **Condition**:
   - `Incident state` is one of `Resolved`, `Closed`.
6. Configure the **Advanced Script** (Optional extra verification):
   ```javascript
   (function executeRule(current, previous /*null when async*/ ) {
       // Ensure user cannot modify close notes if locked by an active legal hold
       if (current.u_legal_hold == true && !gs.hasRole('legal_admin')) {
           answer = false;
       } else {
           answer = true;
       }
   })(current, previous);
   ```
7. Click **Submit**.

---

## 7. Performance Best Practices & Anti-Patterns

### 1. Avoid Complex GlideRecord Queries in Scripts
- ACL scripts are executed for **every single record in a list view**.
- If a list displays 100 incidents, an ACL script running a synchronous `GlideRecord` query will execute 100 extra database queries, resulting in high latency.
- **Remedy:** Cache calculated values or use Condition Builder filters instead of scripted GlideRecord lookups.

### 2. Never Use ACLs for Visual UI Niceties
- Do not use ACLs to hide fields conditionally based on form view or client interaction (e.g., showing a field only when a checkbox is clicked).
- Use **UI Policies** or **Client Scripts** for dynamic form behavior, and reserve ACLs for enforcing data integrity and security boundaries.

### 3. Handle Admin Overrides
- The `Admin Overrides` checkbox on the ACL record allows users with the `admin` role to bypass the ACL automatically.
- For sensitive compliance records (e.g., HR Confidential, Audit Logs, Medical Privacy), uncheck `Admin Overrides` to require even admins to have specific explicit roles.

---

## 8. Real-World Interview Questions & Answers

### Q1: In what exact order does ServiceNow evaluate the three parts of an ACL (Roles, Condition, Script)?
**Answer:** The platform evaluates **Roles first**. If the user does not possess the required role, evaluation immediately halts with `false`, skipping the database condition check and the script. If the role check passes, it evaluates the **Condition**. If the condition passes, it finally executes the **Script**. All three must evaluate to `true` for access to be granted.

### Q2: What happens if a table has an `incident.*` read rule requiring `itil`, but no `incident.None` rule?
**Answer:** The system checks parent tables for a `.None` rule (such as `task.None`). If `task.None` passes, the user proceeds to field evaluation, where `incident.*` requires `itil`. Non-itil users will see empty rows or cannot read any fields on the incident form.

### Q3: How do you allow End Users to see only their own Incidents while Service Desk agents can see all Incidents?
**Answer:** 
Create a read ACL on `incident.None`:
- Under **Requires role**, add `itil`.
- Create a second read ACL on `incident.None` without roles, with the Condition: `Caller is javascript:gs.getUserID()`.
Because multiple matching ACLs evaluate with logical **OR**, an `itil` agent passes the first ACL, while an end user passes the second ACL when viewing their own tickets.
