# ServiceNow Identity, Access, and Role-Based Governance: Users, Groups, and Roles

## 1. Executive Summary & Identity Mental Model

Access control and security in the ServiceNow platform are built on **Role-Based Access Control (RBAC)**. To maintain compliance, audit readiness, and security integrity across enterprise organizations, identity management strictly follows the Golden Rule of ServiceNow Access Governance:

> **Never assign roles directly to users.**
>
> **Roles are granted to Groups. Users are assigned to Groups. Users inherit Roles through their Group memberships.**

```mermaid
flowchart LR
    User[sys_user\nUser Record] -->|Member of| Group[sys_user_group\nSupport / Assignment Group]
    Group -->|Contains| Role[sys_user_role\nFunctional Privilege]
    Role -->|Grants Access to| ACL[sys_security_acl\nTable & Field Permissions]
    Role -->|Grants Access to| AppMenu[sys_app_application\nApplication Menus & Modules]

    style User fill:#e1f5fe,stroke:#0288d1
    style Group fill:#e8f5e9,stroke:#388e3c
    style Role fill:#fff3e0,stroke:#f57c00
    style ACL fill:#fce4ec,stroke:#c2185b
```

---

## 2. Core Identity Entities: Schema & Architecture

The ServiceNow security and user administration framework relies on four interrelated tables:

```mermaid
erDiagram
    sys_user ||--o{ sys_user_grmember : "has group memberships"
    sys_user_group ||--o{ sys_user_grmember : "contains users"
    sys_user_group ||--o{ sys_group_has_role : "granted roles"
    sys_user_role ||--o{ sys_group_has_role : "assigned to groups"
    sys_user ||--o{ sys_user_has_role : "inherits or directly assigned"
    sys_user_role ||--o{ sys_user_role_contains : "contains child roles"

    sys_user {
        string user_name PK "Login identifier / SSO UPN"
        string sys_id PK "32-char GUID"
        string email "Notification target"
        reference manager FK "Points to sys_user"
        boolean active "Account status"
        boolean locked_out "Login lock"
    }

    sys_user_group {
        string name PK "Group display name"
        string sys_id PK "32-char GUID"
        reference manager FK "Group manager"
        string type "Catalog / ITIL / Survey"
        boolean active "Status"
    }

    sys_user_role {
        string name PK "Role name e.g. itil"
        string sys_id PK "32-char GUID"
        boolean elevated_privilege "High-risk temporary elevation"
    }
```

### 2.1 Users (`sys_user`)
Represents any human or automated integration account that interacts with the platform.
- **Key Fields**:
  - `user_name`: Unique login identifier (usually mapped to Active Directory / Okta UPN or sAMAccountName).
  - `first_name`, `last_name`: Personal identification.
  - `email`: Address for transactional email notifications.
  - `manager`: Reference to another `sys_user` record, establishing enterprise reporting hierarchies used in approval workflows.
  - `active`: Boolean flag; setting to `false` prevents logins, suspends notifications, and removes the user from dynamic assignment queries.
  - `locked_out`: Boolean flag; prevents authentication without deactivating the profile.
  - `time_zone`, `date_format`: Localized preference formatting.

### 2.2 Groups (`sys_user_group`)
A logical set of users who perform related tasks, share assignments, or require identical permissions.
- **Key Fields**:
  - `name`: Human-readable identifier (e.g., `Database Support - Americas`, `Network Engineering L2`).
  - `manager`: Accountable owner of the group; often automatically included in approval workflows for group membership changes.
  - `email`: Group distribution list (DL) for shared notifications.
  - `type`: Multi-select list categorizing group purpose (e.g., `itil`, `catalog`, `survey`, `agile_team`).
  - `parent`: Reference to a parent group, allowing group hierarchy modeling.

### 2.3 Group Memberships (`sys_user_grmember`)
The junction table establishing many-to-many relationships between users and groups.
- `user`: Foreign key pointing to `sys_user`.
- `group`: Foreign key pointing to `sys_user_group`.

### 2.4 Roles (`sys_user_role`)
A discrete permission token granting specific privileges within the platform, such as viewing an application menu, modifying a record, or running a background script.
- **Key Fields**:
  - `name`: Technical role identifier (e.g., `itil`, `change_manager`, `admin`, `catalog_admin`).
  - `description`: Explains the business and technical purpose of the privilege.
  - `elevated_privilege`: If `true`, the role is not granted automatically upon session creation. The user must manually elevate their session security privileges (e.g., `security_admin`).

---

## 3. Role Inheritance & Containment Architecture

Roles in ServiceNow can contain other roles. This hierarchical containment model simplifies governance by allowing higher-level roles to automatically inherit lower-level capabilities:

```mermaid
flowchart TD
    Admin[admin] -->|Contains| ItilAdmin[itil_admin]
    Admin -->|Contains| SecurityAdmin[security_admin *Elevated]
    ItilAdmin -->|Contains| Itil[itil]
    
    ChangeManager[change_manager] -->|Contains| Itil[itil]
    ProblemManager[problem_manager] -->|Contains| Itil[itil]
    IncidentManager[incident_manager] -->|Contains| Itil[itil]
    
    Itil -->|Contains| TemplateEditor[template_editor]
    Itil -->|Contains| Asset[asset]
```

### How Role Containment Works (`sys_user_role_contains`)
When a role contains another role:
1. If Group **Tier 2 Service Desk** is granted the role `itil`.
2. The `itil` role contains `template_editor` and `asset`.
3. Any user added to **Tier 2 Service Desk** receives `itil`, `template_editor`, and `asset`.
4. ServiceNow writes these grants to the **User Has Role (`sys_user_has_role`)** table:
   - Direct grants: `inherited = false`.
   - Contained grants: `inherited = true`.

> [!WARNING]
> Never delete or unlink out-of-the-box (OOTB) role containment structures. Doing so can cause platform upgrades to fail or create subtle permission defects across standard modules.

---

## 4. Platform Personas & Standard Roles

Every ServiceNow implementation defines four foundational enterprise personas:

| Persona | Primary Role | Description & Typical Capabilities | Sample Tasks |
| :--- | :--- | :--- | :--- |
| **End User / Requester** | *(No role / `snc_internal`)* | Standard enterprise employees. Access is restricted to self-service portals and knowledge bases. | Browses Employee Center, submits catalog requests, logs basic incidents, views own tickets. |
| **Fulfiller / Agent** | `itil` | IT operations staff, service desk technicians, and resolver teams. Can read, update, and resolve tasks assigned to their groups. | Updates incident work notes, resolves tickets, assigns tasks to peer teams, creates known errors. |
| **Process Manager** | `incident_manager`, `change_manager`, `problem_manager` | Process owners accountable for operational governance and approval lifecycles. | Approves emergency changes, reviews major incident root causes, conducts CAB meetings. |
| **System Administrator** | `admin` | Full technical platform configuration, development, and administrative control. | Creates custom tables, configures ACLs, builds flows, pushes update sets, manages integrations. |

### Elevated Privileges: The `security_admin` Role
The `admin` role has broad platform power, but **cannot edit Access Control Lists (ACLs) by default**. 

To modify security policies:
1. An administrator must possess the `security_admin` role.
2. The administrator clicks their user avatar in the Next Experience top banner.
3. Selects **Elevate Roles**.
4. Checks the **`security_admin`** checkbox and clicks **OK**.
5. The session transitions into high-security mode, enabling create/edit/delete access on `sys_security_acl`.
6. When the user logs out or the session expires, elevated access automatically revokes.

---

## 5. Enterprise Governance & Lifecycle Management

```mermaid
flowchart TD
    IdP[Enterprise Identity Provider\ne.g. Azure AD / Okta] -->|SCIM / IntegrationHub| Sync[User & Group Sync]
    Sync --> UserTable[(sys_user)]
    Sync --> GroupTable[(sys_user_group)]
    Sync --> MemTable[(sys_user_grmember)]
    
    Governance[ITSM Governance Board] -->|Review & Approval| RoleMapping[Role-to-Group Mapping]
    RoleMapping --> GroupRoleTable[(sys_group_has_role)]
    
    GroupTable -->|Inherits Roles| AppSec[Access Granted to Application]
```

### 5.1 Automated Provisioning (SCIM / Integration Hub / LDAP)
In enterprise environments, users are rarely created manually inside ServiceNow. Instead:
- **SSO Authentication**: SAML 2.0 / OpenID Connect handles authentication.
- **SCIM (System for Cross-domain Identity Management)**: Azure AD / Okta automatically synchronizes user profiles (`sys_user`) and security groups (`sys_user_group`).
- **De-provisioning**: When an employee leaves the company, HR terminates them in Active Directory, which sets `active = false` and `locked_out = true` in ServiceNow instantly terminating active HTTP sessions.

### 5.2 Access Auditing & Separation of Duties (SoD)
Enterprise governance frameworks (SOX, ISO 27001, SOC 2) require periodic reviews of privileged access:
1. **Never assign `admin` to everyday fulfillers**.
2. **Segregation of Duties**: Developers should have `admin` in sub-production instances (Dev/Test), but **zero fulfiller or admin roles** in Production (`prod`). Only dedicated deployment service accounts or platform admins should commit update sets to Production.
3. **Delegated Development**: For business units needing to build custom apps without full platform admin privileges, assign **Delegated Development** permissions scoped to specific application repositories.

---

## 6. Step-by-Step Hands-On Configuration Walkthrough

### Scenario: Setting Up an Enterprise "Cloud Infrastructure Support" Group

#### Step 1: Create the User Group
1. Navigate to **User Administration > Groups**.
2. Click **New**.
3. Configure the group details:
   - **Name**: `Cloud Infrastructure Support`
   - **Manager**: `Beth Anglin` (Reference to `sys_user`)
   - **Description**: `Tier-2 support team responsible for AWS, Azure, and private cloud infrastructure issues.`
   - **Group email**: `cloud-support@enterprise.com`
   - **Type**: Select `itil`
4. Click **Save** from the Form Context Menu.

#### Step 2: Assign Roles to the Group
1. Scroll down to the **Roles** related list on the newly saved group form.
2. Click **Edit...**.
3. In the slushbucket:
   - Search for **`itil`**.
   - Move `itil` from the left collection to the right collection.
   - (Optional) Search for **`change_coordinator`** and move it to the right.
4. Click **Save**.
5. *Platform Action*: ServiceNow automatically populates `sys_group_has_role` and calculates all child roles (`asset`, `template_editor`).

#### Step 3: Add Members to the Group
1. Scroll to the **Group Members** related list.
2. Click **Edit...**.
3. Select engineers (e.g., `David Loo`, `Fred Luddy`, `ITIL User`) and move them to the right slushbucket.
4. Click **Save**.
5. *Verification*: Impersonate one of the newly added users. Confirm that they now have access to the **Incident**, **Change**, and **Problem** application menus, as well as the **Service Operations Workspace**.

---

## 7. Real-World Enterprise Scenario

### Enterprise Context: Global Retail Bank (TransGlobal Banking)
TransGlobal Banking faced an internal compliance audit failure:
- **Finding**: Over 250 employees possessed direct role assignments on their `sys_user` records.
- **Security Vulnerability**: When employees transferred departments (e.g., from IT Service Desk to Accounting), their Active Directory groups changed, but their ServiceNow direct role assignments (`itil`, `change_manager`) persisted indefinitely. This allowed accounting personnel to view sensitive IT incident logs and infrastructure diagrams.

### Remediation Plan Executed by the Lead Platform Architect:
1. **Audit Script**: Ran a background script identifying all records in `sys_user_has_role` where `inherited == false`.
2. **Role Migration**:
   - Mapped each direct role assignment to an appropriate Active Directory / ServiceNow group.
   - Bulk-removed all direct entries from `sys_user_has_role`.
3. **Governance Lock**:
   - Implemented an Access Control List (ACL) and Data Policy on `sys_user_has_role` preventing manual insertion unless triggered by automated group assignment routines.
   - Integrated ServiceNow Group Membership (`sys_user_grmember`) with Azure AD Security Groups via SCIM, ensuring that when an employee changes departments, stale group memberships and associated roles are revoked automatically.

---

## 8. Best Practices vs. Anti-Patterns

### Best Practices:
- [x] **Strict Group-Based Assignment**: Always assign roles exclusively to groups. Let users inherit access naturally through group membership.
- [x] **Leverage Role Containment**: Group related roles together using parent-child containment rather than adding 10 individual roles to a group.
- [x] **Manage Inactive Users**: When deactivating users (`active = false`), also clear their notifications and active assignments to avoid ticket black-holes.
- [x] **Impersonate for Testing**: Use the **Impersonate User** feature (available to admins) in Sub-Production instances to validate role-based UI policies, ACLs, and module visibility through the eyes of specific end-user personas.

### Anti-Patterns to Avoid:
- [ ] **Direct User Role Assignment**: Granting roles directly to individuals makes user access impossible to audit or scale.
- [ ] **Overuse of the `admin` Role**: Never grant `admin` to resolver teams just to bypass ACL errors. Identify the specific missing read/write role instead.
- [ ] **Using Groups Without Managers**: Every operational group must have an assigned manager to participate in automated review certifications and approval workflows.
- [ ] **Editing Production ACLs Without Elevated Role Logging**: Never make rapid-fire security edits in production without peer review and an approved change request.

---

## 9. Exam & Technical Interview Questions

### Q1: Why is it considered an architectural anti-pattern to assign roles directly to a user in `sys_user`?
**Answer:**
Assigning roles directly to users violates enterprise governance, breaks automated deprovisioning, and creates massive maintenance overhead. When an employee transfers roles, leaves the company, or changes teams, directly assigned roles are easily overlooked, leading to privilege creep and compliance audit failures (SOX, SOC 2). By assigning roles exclusively to Groups, access management remains centralized: adding or removing a user from a single group automatically provisions or revokes all required permissions.

### Q2: Explain the purpose of the `security_admin` role and how its activation differs from standard roles like `itil` or `admin`.
**Answer:**
`security_admin` is an **Elevated Privilege** role required to create, update, or delete Access Control Lists (ACLs) in `sys_security_acl` and configure high-security platform properties. Unlike standard roles, it is not active during a normal user session even if assigned to the user. An administrator must manually activate it by clicking **Elevate Roles** in the user profile menu and confirming their password/session. Elevated privileges expire when the session ends, protecting critical security rules from accidental modification or session hijacking.

### Q3: What is the technical difference between setting a user record to `active = false` versus `locked_out = true`?
**Answer:**
- **`active = false`**: Deactivates the user record across the entire platform. The user cannot log in, will not receive email notifications, and will be filtered out of reference fields and assignment lookups (e.g., cannot be selected as `assigned_to` on tickets).
- **`locked_out = true`**: Prevents the user from authenticating into the platform (e.g., following multiple failed login attempts), but leaves the user record technically active. Workflows, scheduled jobs, approvals, and reference fields referencing the user continue to function as normal.
