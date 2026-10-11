# Update Sets and Source Control Integration

## Executive Overview & Objectives

In ServiceNow, moving code and configuration metadata between instances historically relies on **Update Sets**. In modern enterprise development, this is complemented by **Git-based Source Control Integration** via ServiceNow Studio and App Engine Studio.

Understanding how metadata is tracked, batched, resolved for conflicts, and integrated into modern DevOps CI/CD pipelines is essential for any ServiceNow administrator or architect.

This lesson covers:
1. The internal architecture of Update Sets (`sys_update_set` and `sys_update_xml`).
2. Captured configurations versus non-captured transactional/runtime data.
3. Update Set Batching hierarchy and best practices.
4. The complete Retrieved Update Set lifecycle and Preview Error resolution.
5. Studio Git Source Control integration (branching, commits, stashing, and tags).
6. Enterprise governance, conflict mitigation, and interview preparations.

---

## 1. Update Set Architecture and Mechanism

An Update Set is an XML container record that tracks configuration changes made by developers so that those changes can be moved as a unit from one instance to another.

```mermaid
flowchart TD
    DEV_ACTION["Developer creates/modifies artifact\n(e.g., Business Rule, Client Script)"] --> ENGINE["GlideUpdateManager2 Engine"]
    ENGINE --> CHECK{"Is table marked with\nupdate_synch=true attribute\nor dictionary attribute?"}
    CHECK -->|Yes| CAPTURE["Insert / Update Record in\nsys_update_xml (Customer Update)"]
    CHECK -->|No| SKIP["Not Captured automatically\n(Treated as Data)"]
    CAPTURE --> SET["Linked to User's Current Active\nsys_update_set"]
```

### Key Core Tables

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sys_update_set` | Update Set | Container header defining name, state (`In progress`, `Complete`, `Ignore`), release notes, and parent link. |
| `sys_update_xml` | Customer Update | Individual XML payload for every captured change. Stores the target table name, record sys_id, XML payload (`payload`), action (`INSERT_OR_UPDATE` or `DELETE`), and replace rule. |
| `sys_remote_update_set` | Retrieved Update Set | The imported version of an update set on a target instance awaiting preview and commit. |
| `sys_update_preview_problem` | Update Set Preview Problem | Detailed log of conflicts, missing dependencies, or newer collision warnings identified during preview. |

---

## 2. What is Captured vs. What is NOT Captured

Understanding the boundary between **Configuration** (tracked by update sets) and **Data** (not tracked) prevents unexpected deployment failures.

### Captured Automatically (`update_synch=true`)
- Business Rules (`sys_script`)
- Client Scripts (`sys_script_client`)
- Script Includes (`sys_script_include`)
- Flow Designer Flows and Subflows (`sys_hub_flow`)
- UI Policies and Actions (`sys_ui_policy`, `sys_ui_policy_action`)
- Tables, Columns, and Dictionary Overrides (`sys_dictionary`, `sys_dictionary_override`)
- Access Control Lists (ACLs - `sys_security_acl`, `sys_security_acl_role`)
- Service Portal Widgets, Pages, and Themes (`sp_widget`, `sp_page`)
- System Properties (`sys_properties` - *when updated in studio or matching rules*)

### NOT Captured Automatically (Requires Manual Export or Data Loader)
- Users, Groups, and User-Group Memberships (`sys_user`, `sys_user_group`, `sys_user_grmember`)
- Operational records (Incidents, Changes, Requests, Tasks)
- Schedules and Holidays (`cmn_schedule`, `cmn_schedule_span`)
- Live Data / CMDB Configuration Items (`cmdb_ci`)
- Surveys and Assessment results
- Standard Service Catalog categories (unless explicitly exported as XML)

> [!TIP]
> To capture arbitrary data records (such as lookup choice tables or custom seed configuration tables) in an update set, you can use the UI Action **"Add to Update Set"** (created via a utility script) or export records manually via right-click **Export > XML (This Record)** and import them on the target instance via **Import XML**.

---

## 3. Update Set Batching (Parent-Child Hierarchy)

Prior to batching, deploying 30 related update sets required admins to manually sort and commit them in strict chronological sequence. **Update Set Batching** resolves this by grouping child update sets under a single parent.

```mermaid
graph TD
    PARENT["Parent Batch: REL-2026-ITSM-Sprint14 (State: Complete)"]
    CHILD1["Child 1: US-INC-FormLayouts (Order: 100)"]
    CHILD2["Child 2: US-CHG-ApprovalWorkflow (Order: 200)"]
    CHILD3["Child 3: US-SR-CatalogItems (Order: 300)"]
    CHILD4["Child 4: US-HOTFIX-IncidentSLA (Order: 400)"]

    PARENT --> CHILD1
    PARENT --> CHILD2
    PARENT --> CHILD3
    PARENT --> CHILD4
```

### Rules & Benefits of Batching
1. **Single Preview & Commit**: Moving the parent automatically pulls all child update sets across remote instances. You preview and commit **only the Parent**; ServiceNow computes dependencies and commits all children in a single transaction.
2. **Conflict Resolution at Batch Level**: If Child 1 modifies a script and Child 3 modifies the same script later, the engine reconciles the changes using the chronological order within the batch without throwing false collisions.
3. **Rollback Simplicity**: If a deployment fails, rolling back the parent rolls back the entire batch atomically.

### How to Configure a Batch
1. Create a parent record in `sys_update_set` (e.g., `BATCH-RELEASE-2026.04-ITSM`).
2. In child update sets, set the **Parent** reference field to the newly created parent update set.
3. Ensure all child sets and the parent are set to state **Complete**.

---

## 4. Retrieved Update Set Lifecycle & Collision Resolution

The end-to-end lifecycle on the target instance follows four sequential phases:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Release Manager
    participant Source as DEV Instance
    participant Target as TEST / PROD Instance
    participant DB as Target Database

    Admin->>Source: Mark Update Set / Batch as "Complete"
    Admin->>Target: System Update Sets > Update Sources > "Retrieve Completed"
    Source-->>Target: Transfer XML records (sys_remote_update_set)
    Admin->>Target: Click "Preview Update Set"
    Target->>Target: Check schema, sys_id dependencies & conflicts
    alt Preview Problems Found
        Target-->>Admin: Show sys_update_preview_problem list
        Admin->>Target: Resolve Problems (Accept / Skip / Resolve)
    else Preview Clean
        Target-->>Admin: 100% Preview Clean
    end
    Admin->>Target: Click "Commit Update Set"
    Target->>DB: Apply XML changes to live tables
    DB-->>Target: Commit Complete
```

### Common Preview Problems & Remediation

| Preview Problem Type | Cause | Correct Resolution Strategy | Danger / Risk |
| :--- | :--- | :--- | :--- |
| **Missing Dependency** | The update set references a field, table, or script that does not exist in target. | Deploy the prerequisite update set first. If not applicable, verify if the missing item exists in a separate uncommitted set. | Skipping may cause script runtime exceptions (`ReferenceError`). |
| **Collision (Local update is newer)** | The record in target was modified *after* the update set was exported from DEV. | Compare XML diff using **Compare to Current**. If target has hotfix, manually merge or select **Skip Remote Update**; if DEV is desired, select **Accept Remote Update**. | Overwriting unmerged emergency hotfixes on target. |
| **Table Schema Conflict** | Field length in DEV is smaller or type mismatch with target. | Align dictionary definition in sub-production first or alter dictionary via separate verified patch. | Silent data truncation or conversion failures. |

---

## 5. Git Source Control Integration in ServiceNow Studio

For scoped applications, ServiceNow provides native **Source Control Integration** with enterprise Git repositories (GitHub, GitLab, Bitbucket, Azure DevOps).

```mermaid
flowchart LR
    STUDIO["ServiceNow Studio / App Engine"] -->|Git Protocol / Personal Access Token| REPO["Enterprise Git Repo\n(GitHub / GitLab / Bitbucket)"]
    REPO -->|Branching| FEATURE["feature/SR-2026-hardware"]
    REPO -->|Main Trunk| MAIN["main / master"]
    REPO -->|Tags / Releases| TAGS["v1.4.0 (Production Release)"]
    TAGS -->|Application Repo / Pipeline| PROD["Production Instance"]
```

### Key Git Operations in Studio

1. **Link to Source Control**:
   - Navigate to **Studio > Source Control > Link to Source Control**.
   - URL: `https://github.com/organization/itsm-custom-app.git`
   - Authentication: Service account username and **Personal Access Token (PAT)** with repository read/write scopes.
   - Target Branch: `main` or `develop`.

2. **Branching Strategy**:
   - `main`: Reflects current Production code.
   - `develop`: Ongoing sprint integration branch.
   - `feature/STORY-ID`: Individual developer work branches created off `develop`.

3. **Committing Changes**:
   - Developers commit metadata artifacts directly to the active feature branch with descriptive commit messages referencing Jira/Agile story IDs.

4. **Stashing**:
   - Used when switching between branches or pulling remote updates when local uncommitted changes exist.
   - **Studio > Source Control > Stash Local Changes**.

5. **Publishing / Tagging**:
   - Releases are tagged (e.g., `v2.1.0`).
   - The ServiceNow **Application Repository** (or CI/CD Pipeline via GitHub Actions / Azure Pipelines) deploys the tagged version to downstream instances (TEST -> UAT -> PROD).

---

## 6. Update Sets vs. App Engine / Source Control

| Feature | Update Sets | Source Control / App Repo |
| :--- | :--- | :--- |
| **Primary Scope** | Global Scope customizations, base ITSM form tweaks, dictionary modifications. | Custom Scoped Applications, Portal widgets, App Engine workflows. |
| **Version History** | Linear XML history inside instance tables (`sys_update_version`). | Distributed Git commit trees, pull requests, automated code reviews. |
| **Branching / Merging** | Manual (Batching, parenting, merge update sets). | Native Git branches (`git merge`, PR approval gates). |
| **Deployment Method** | Retrieved Update Sets via Remote Sources or XML exports. | Published via ServiceNow App Repo or CI/CD API pipeline. |
| **Rollback Mechanism** | Update Set Back Out feature. | Revert commit or install previous version from App Repo. |

---

## 7. Enterprise Best Practices & Common Pitfalls

### Best Practices
- **Do Not Leave Default Active**: Never make customizations inside the `Default` update set. Always switch to an assigned, named update set before editing.
- **One Story = One Update Set**: Adhere to a strict 1:1 relationship between an Agile Story and an Update Set.
- **Close Update Sets Upon Completion**: Immediately change the state to `Complete` once development is finalized to prevent accidental capture of unrelated changes.
- **Never Re-Open a Committed Update Set**: If a defect is found after committing an update set in TEST, **do not reopen** the original update set in DEV. Create a new "Fix" update set (`US-STORY-123-Fix`) and batch it with the release.
- **Reconcile Conflicts Early**: Compare preview versions before blindly clicking "Accept Remote Update" on collision warnings.

### Common Pitfalls
- **Merging Update Sets**: Avoid the legacy "Merge Update Sets" tool whenever possible; it flattens history and creates difficult-to-trace payloads. **Use Batching instead**.
- **Accidental Deletions**: Deleting a record in DEV captures a `<sys_update_xml action="DELETE">`. If committed in PROD, it will permanently delete the live record.
- **Capturing User Preferences or Filters**: Changing personal list column layouts while an update set is active captures personal preferences (`sys_user_preference`), which may overwrite other users' defaults in target environments.

---

## 8. Real-World Interview Scenarios

### Question 1: What is the exact difference between "Merge Update Sets" and "Update Set Batching", and why does ServiceNow recommend Batching?
**Answer**:
- **Merge Update Sets**: Takes multiple completed update sets and combines all `sys_update_xml` entries into one single new update set, resolving conflicts by taking the most recent change. This permanently destroys the individual story traceability, makes partial rollbacks impossible, and discards historical metadata.
- **Update Set Batching**: Maintains all child update sets as independent records linked under a parent update set. ServiceNow evaluates dependencies across the entire batch during a single preview and commit operation. If an issue occurs, the individual sets retain full authoring attribution, and the entire batch can be cleanly inspected or backed out.

### Question 2: You preview an update set in UAT and receive the preview problem: "Could not find a record in sys_ui_policy for sys_ui_policy_action...". What does this mean, and what is your remediation procedure?
**Answer**:
- **Root Cause**: The update set contains a UI Policy Action, but the parent UI Policy record itself is missing on the target instance (e.g., the UI Policy was created in another update set that has not been deployed to UAT yet).
- **Remediation**:
  1. Inspect the source DEV instance to locate the update set containing the missing UI Policy.
  2. Retrieve and preview the prerequisite update set in UAT first.
  3. Re-run the preview on the failing update set; the preview error will automatically resolve.
  4. Never choose "Skip" without understanding the dependency, as doing so leaves an orphaned child record that will malfunction.
