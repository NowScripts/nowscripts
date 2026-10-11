# ServiceNow ITSM Security Model: Users, Groups, and Roles

In enterprise IT Service Management (ITSM), securing data, segregating operational duties, and enforcing compliance are paramount. ServiceNow’s underlying security architecture is built on a structured **Role-Based Access Control (RBAC)** model layered over an identity framework.

Understanding the relationship between **Users**, **Groups**, and **Roles**—and adhering strictly to the **Principle of Least Privilege (PoLP)**—forms the foundation of enterprise platform governance, data confidentiality, and audit readiness.

---

## 1. Architectural Philosophy: The Security Triad

ServiceNow separates access governance into three distinct dimensions:

```mermaid
flowchart LR
    subgraph Identity ["1. Identity (Who)"]
        U["User Record\n(sys_user)"]
    end

    subgraph Organization ["2. Organization & Responsibility (What/Where)"]
        G["Group Record\n(sys_user_group)"]
        GM["Group Membership\n(sys_user_grmember)"]
        U -->|Member Of| GM
        GM --> G
    end

    subgraph Capability ["3. Capability & Privilege (How/Action)"]
        R["Role Record\n(sys_user_role)"]
        GHR["Group Has Role\n(sys_group_has_role)"]
        G -->|Inherits Permissions| GHR
        GHR --> R
    end

    subgraph DataAccess ["Effective Access"]
        ACL["Access Control Lists (ACLs)"]
        UI["UI Policies & Modules"]
        API["REST / Scripted APIs"]
        R -->|Authorizes| ACL
        R -->|Exposes| UI
        R -->|Permits| API
    end

    classDef identity fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef org fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef cap fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef data fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;

    class U identity;
    class G,GM org;
    class R,GHR cap;
    class ACL,UI,API data;
```

### Core Tenets

1. **Identity Answers "Who":** A user account (`sys_user`) uniquely identifies a human, service account, or automated integration endpoint.
2. **Groups Organize Responsibility:** Groups (`sys_user_group`) organize collections of users based on functional discipline, geographic location, tier support level, or operational management.
3. **Roles Determine Access and Capability:** Roles (`sys_user_role`) define what actions, tables, fields, business rules, catalog items, and UI elements an authenticated actor can execute or view.
4. **Least Privilege Principle:** A user must only possess the baseline permissions required to fulfill their specific operational role—no more, no less.

> [!IMPORTANT]
> **Golden Architecture Rule:** Never assign roles directly to individual users in production (`sys_user_has_role`). Always assign roles to **Groups**, and place users within those groups. Direct user-role assignments bypass group governance, complicate compliance audits, and inevitably lead to security drift.

---

## 2. Core Tables and Schema Relationships

ServiceNow manages RBAC using a set of core relational tables in the system dictionary:

| Table Display Name | System Table Name | Purpose | Key Attributes |
|:---|:---|:---|:---|
| **User** | `sys_user` | Represents individuals and service accounts. | `user_name`, `email`, `active`, `locked_out`, `department`, `manager`, `vip` |
| **Group** | `sys_user_group` | Represents a functional team, queue, or organizational unit. | `name`, `type`, `manager`, `parent`, `email`, `active`, `roles` |
| **Role** | `sys_user_role` | Defines a discrete permission or entitlement persona. | `name`, `elevated_privilege`, `requires_subscription`, `can_delegate` |
| **Group Member** | `sys_user_grmember` | Many-to-many junction binding Users to Groups. | `user`, `group` |
| **Group Has Role** | `sys_group_has_role` | Many-to-many junction assigning Roles to Groups. | `group`, `role`, `inherits` |
| **User Has Role** | `sys_user_has_role` | Junction tracking effective and direct user roles. | `user`, `role`, `inherited`, `included_in_role` |
| **Role Contains Role** | `sys_user_role_contains` | Hierarchical containment: Parent roles inheriting child roles. | `role` (parent), `contains` (child) |

### Entity-Relationship Diagram

```mermaid
erDiagram
    sys_user ||--o{ sys_user_grmember : "joins"
    sys_user_group ||--o{ sys_user_grmember : "contains"
    sys_user_group ||--o{ sys_group_has_role : "granted"
    sys_user_role ||--o{ sys_group_has_role : "assigned_to"
    sys_user ||--o{ sys_user_has_role : "possesses"
    sys_user_role ||--o{ sys_user_has_role : "granted_to"
    sys_user_role ||--o{ sys_user_role_contains : "parent_role"
    sys_user_role ||--o{ sys_user_role_contains : "child_role"

    sys_user {
        string user_name PK
        string email
        boolean active
        boolean locked_out
        reference manager
    }

    sys_user_group {
        string name PK
        string type
        reference manager
        reference parent
    }

    sys_user_role {
        string name PK
        boolean elevated_privilege
        boolean can_delegate
    }

    sys_user_grmember {
        reference user FK
        reference group FK
    }

    sys_group_has_role {
        reference group FK
        reference role FK
        boolean inherits
    }

    sys_user_has_role {
        reference user FK
        reference role FK
        boolean inherited
        reference included_in_role FK
    }
```

---

## 3. Role Hierarchy and Inheritance Mechanics

### Containment (`sys_user_role_contains`)

Roles in ServiceNow are composable. A higher-level role can contain multiple lower-level roles. When a group or user is granted the parent role, the platform automatically grants all nested child roles.

For instance, the ITSM baseline role hierarchy for `itil_admin` looks like this:

```mermaid
flowchart TD
    ADMIN["itil_admin\n(ITSM Administrator)"]
    ITIL["itil\n(Standard ITIL Fulfiller)"]
    APPROVER["approver_user\n(Approval Granter)"]
    INC_ADMIN["incident_manager\n(Incident Process Manager)"]
    PRB_ADMIN["problem_coordinator\n(Problem Process Manager)"]
    TEMPLATE["template_editor\n(Can create shared templates)"]

    ADMIN -->|contains| ITIL
    ADMIN -->|contains| INC_ADMIN
    ADMIN -->|contains| PRB_ADMIN
    ITIL -->|contains| APPROVER
    ITIL -->|contains| TEMPLATE
```

### How Flattening Works in `sys_user_has_role`

When User `john.doe` is added to a group with `itil_admin`:
1. ServiceNow creates a record in `sys_user_has_role` for `itil_admin` with `inherited = false` (or inherited from group).
2. The platform's business logic synchronously flattens the role hierarchy, creating records for `itil`, `incident_manager`, `problem_coordinator`, `approver_user`, and `template_editor` where:
   - `inherited = true`
   - `included_in_role = itil_admin`
3. If `john.doe` is removed from the group, ServiceNow cascades through `sys_user_has_role` and purges all inherited entries tied to that group and parent role.

> [!WARNING]
> Circular role containment dependencies (e.g., Role A contains Role B, which contains Role C, which contains Role A) will degrade role-synchronization performance and cause unexpected evaluation loops. Always maintain a strict directed acyclic graph (DAG) for role containment.

---

## 4. Elevated Privilege: The `security_admin` Role

Standard administrative roles (`admin`) have broad access to modify application configuration, create business rules, and alter workflows. However, modifying security controls—specifically **Access Control Lists (ACLs)**—requires an additional layer of verification.

### Elevated Privilege Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Admin as System Administrator
    participant UI as ServiceNow Workspace/UI
    participant Session as User Session Cache
    participant DB as sys_security_acl

    Admin->>UI: Logs in (Granted 'admin' role)
    UI->>Session: Session initialized (hasRole('admin') = true, elevated = false)
    Admin->>UI: Navigates to Access Control (ACL) table
    UI->>Admin: Displays ACLs in Read-Only Mode (Edit controls hidden)
    Admin->>UI: Clicks Profile -> Elevate Roles -> Selects 'security_admin'
    UI->>Session: Prompts 2FA / Re-authenticates -> elevated = true (Duration: Session lifetime)
    Session-->>UI: Role cache updated with 'security_admin'
    Admin->>UI: Modifies or creates Access Control rule
    UI->>DB: Validates session has active elevated 'security_admin'
    DB-->>UI: Commit successful
    Admin->>UI: Closes browser or logs out -> Elevated status automatically revoked
```

### Characteristics of `security_admin`:
- **Elevated Privilege Flag:** In `sys_user_role`, the field `elevated_privilege` is set to `true`.
- **Not Active by Default:** It is **not** active upon initial login. The administrator must explicitly elevate their session via the user banner menu.
- **Session-Bound:** Once the browser session expires or the user logs out, the elevation is revoked immediately.
- **Audit Logging:** Every elevation event is written to `sys_audit` and transaction logs (`syslog_transaction`), tracking who elevated, from what IP address, and at what timestamp.

---

## 5. Group Types and Dynamic Filtering

In production ITSM environments, `sys_user_group` records serve different operational purposes:
1. **Assignment Groups:** Teams that work tickets (`incident`, `change_request`, `problem`).
2. **Approval Groups:** Governance bodies (e.g., `CAB Approval`, `Finance Approvers`).
3. **Security/Access Groups:** Bundles of roles used strictly for provisioning permissions.

### The `type` Field on `sys_user_group`
The `type` field is a glide_list referencing `sys_user_group_type`. Standard values include:
- `itil`
- `catalog`
- `survey`
- Custom values such as `security_role_bundle`, `cab_approver`

### Dynamic Reference Qualifiers using `javascript:getMyGroups()`
To ensure fulfillers only see tickets assigned to their groups without hardcoding group sys_ids, ServiceNow provides dynamic session functions:

```javascript
// Simple filter on incident list:
// Assignment group is one of my groups
assignment_groupDYNAMICd6435e965f510100a9ad2572f2b47744

// In JavaScript Reference Qualifier / Scripts:
var myGroups = gs.getUser().getMyGroups(); // Returns Java ArrayList of sys_ids
```

---

## 6. Enterprise Implementation: Least Privilege Design Pattern

### Scenario: Tier 1 Service Desk vs. Tier 2 Network Engineering

| Persona | Functional Group | Assigned Roles | Granted Capabilities | Prohibited Capabilities |
|:---|:---|:---|:---|:---|
| **Tier 1 Agent** | `Service Desk - Global` | `itil`, `sn_incident_read`, `sn_incident_write` | Log incidents, triage, resolve basic tickets, read Knowledge. | Cannot delete incidents, cannot close Problem records, cannot approve Changes. |
| **Tier 2 Network Admin** | `Network Support - Tier 2` | `itil`, `sn_problem_read`, `sn_problem_write` | Investigate Network incidents, link incidents to Problem tickets, author workarounds. | Cannot alter system properties, cannot delete CI records in CMDB. |
| **CAB Manager** | `Change Advisory Board` | `itil`, `approver_user`, `change_manager` | Review standard/normal changes, chair CAB meetings, transition change states. | Cannot elevate to `security_admin`, cannot modify catalog workflow scripts. |

### Anti-Patterns to Avoid

```
❌ ANTI-PATTERN 1: Giving "admin" to developers or fulfillers to fix permission issues.
   Consequence: Destroys audit compliance (SOX/SOC2/HIPAA) and allows accidental deletion of core schemas.

❌ ANTI-PATTERN 2: Assigning roles directly to sys_user records via background script.
   Consequence: Offboarding a user fails to revoke orphan roles; access reviews cannot trace why user has the role.

❌ ANTI-PATTERN 3: Creating one mega-group ("IT All") with 40 roles for all technical staff.
   Consequence: Breaks separation of duties (SoD); Level 1 agents can delete production changes and CMDB assets.
```

---

## 7. Useful GlideSystem APIs for Identity and Access

When writing Business Rules, Script Includes, or Reference Qualifiers, use the built-in `GlideSystem` (`gs`) and `GlideUser` APIs:

```javascript
// Check if the current logged-in user possesses a specific role
if (gs.hasRole('itil')) {
    // Fulfiller logic
}

// Check if user has role explicitly (ignoring admin override)
if (gs.hasRoleExactly('security_admin')) {
    // Explicit security check
}

// Fetch current user details
var currentUser = gs.getUser();
var userId      = gs.getUserID();          // Returns sys_id
var userName    = gs.getUserName();        // Returns user_name (e.g., 'abel.tuter')
var myGroups    = currentUser.getMyGroups(); // Returns ArrayList of Group sys_ids

// Check if current user is member of a specific group
if (currentUser.isMemberOf('Service Desk Tier 1')) {
    gs.addInfoMessage('Welcome Service Desk Agent');
}
```

---

## 8. Common Mistakes and Troubleshooting

1. **User belongs to group, but role is missing:**
   - *Cause:* The `inherits` checkbox on `sys_group_has_role` is set to `false`, or the background role calculation job (`sys_user_has_role` generation) was stalled.
   - *Fix:* Ensure `inherits` is checked. If needed, trigger a role synchronization by removing and re-adding the role to the group.
2. **User logged in but doesn't see new group permissions:**
   - *Cause:* User session cached old roles upon initial authentication.
   - *Fix:* Have the user log out and log back in, or run cache flush in non-production (`cache.do`).
3. **Inactive User still showing in Group filters:**
   - *Cause:* User was deactivated (`active = false`), but group membership record (`sys_user_grmember`) was not cleaned up.
   - *Fix:* Enforce offboarding workflow that inactivates user and removes group memberships and direct role allocations.

---

## 9. Real-World Interview Questions & Answers

### Q1: What is the exact difference between `gs.hasRole()` and `gs.hasRoleExactly()`?
**Answer:** `gs.hasRole('some_role')` returns `true` if the user has that specific role **OR** if the user has the `admin` role (because `admin` bypasses standard role checks). In contrast, `gs.hasRoleExactly('some_role')` checks strictly for that role and returns `false` for `admin` unless the `admin` user has also been directly or via group granted that explicit role.

### Q2: Why is the `security_admin` role elevated rather than permanently active?
**Answer:** Elevated privilege protects against accidental or malicious modifications to Access Control Lists (ACLs). Even if an administrator's browser session is compromised via Cross-Site Scripting (XSS) or session hijacking, the attacker cannot alter security policies unless they explicitly elevate the session, which typically prompts for step-up multi-factor authentication (MFA).

### Q3: A user is a member of Group A, which contains the `itil` role. How does ServiceNow reflect this in the database?
**Answer:**
1. Group A is linked to `itil` in `sys_group_has_role`.
2. The user is linked to Group A in `sys_user_grmember`.
3. The platform engine automatically inserts a record into `sys_user_has_role` with:
   - `user = [User sys_id]`
   - `role = itil [sys_id]`
   - `inherited = true`
   - `included_in_role = NULL` (or reference to parent role if via role containment).
