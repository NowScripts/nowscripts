# Import Sets and Transform Maps in ServiceNow ITSM

## Overview & Architecture

The **Import Set** framework is ServiceNow's premier Extract-Transform-Load (ETL) pipeline. It acts as an isolated staging buffer between external data sources (CSV files, Excel sheets, JDBC databases, REST payloads, LDAP, and Web Services) and ServiceNow's operational database tables (`incident`, `change_request`, `cmdb_ci`, `sys_user`).

```mermaid
flowchart TD
    DataSource["Data Source (File, JDBC, REST, LDAP)"] -->|1. Extract & Load| StagingTable["Import Set Staging Table\n(sys_import_set_row / u_imp_*)"]
    ImportSetRecord["Import Set Header Record\n(sys_import_set)"] -.->|Groups Rows| StagingTable
    StagingTable -->|2. Transform Map (sys_transform_map)| TransformEngine["Transform Engine & Script Lifecycle"]
    
    subgraph TransformEngine ["Transform Engine Execution"]
        direction TB
        onStart["1. onStart Script"] --> RowLoop["2. Loop each Staging Row"]
        RowLoop --> onBefore["3. onBefore Script"]
        onBefore --> CoalesceCheck{"4. Coalesce Field Match?"}
        CoalesceCheck -- Match Found --> UpdateRecord["5. Target Update"]
        CoalesceCheck -- No Match --> InsertRecord["5. Target Insert"]
        UpdateRecord --> onAfter["6. onAfter Script"]
        InsertRecord --> onAfter
        onAfter --> MoreRows{"More Rows?"}
        MoreRows -- Yes --> RowLoop
        MoreRows -- No --> onComplete["7. onComplete Script"]
    end
    
    TransformEngine --> TargetTable["Target ITSM Table\n(incident, cmdb_ci, sys_user)"]
```

---

## Core Components and Database Schema

### 1. Data Sources (`sys_data_source`)
Defines the connection parameters, file paths, credentials, and schedule for retrieving raw data.
- **Supported Formats:** CSV, Excel (.xlsx), XML, JSON, JDBC (Oracle, MySQL, SQL Server), LDAP/AD, REST (IntegrationHub stream).

### 2. Import Sets (`sys_import_set`)
The administrative header record created every time an ingestion occurs.
- Tracks execution metrics: `state` (Loaded, Processed, Error), `start_date`, `end_date`, `record_count`, `table_name`.

### 3. Staging Tables (`u_imp_*` extending `sys_import_set_row`)
A transient staging table created automatically or manually when a Data Source is configured.
- Every staging column is created as a String (default length 40 characters; best practice is expanding to 100-255 characters to avoid truncation).
- Prevents database table locking on production tables during high-volume ingestion.

### 4. Transform Maps (`sys_transform_map`)
The transformation specification that defines relationships between staging table fields and production target table fields.
- Contains Field Maps (`sys_transform_entry`), Coalesce flags, script definitions, and business rule trigger settings.

---

## The Coalesce Mechanism: Inserts vs. Updates

The **Coalesce** setting determines whether an incoming record updates an existing record in the target table or inserts a new record.

```mermaid
flowchart TD
    StagingRow["Incoming Staging Row: (u_serial_no: 'SN-9821')"] --> QueryTarget["Query Target Table where serial_number = 'SN-9821'"]
    QueryTarget --> MatchFound{"Record Found in Target?"}
    MatchFound -- Yes (1 match) --> TargetUpdate["UPDATE Target Record with Staging Values"]
    MatchFound -- No match --> TargetInsert["INSERT New Record into Target Table"]
    MatchFound -- Multiple matches found --> MultiWarning["CRITICAL RISK:\nUpdates FIRST record found or duplicates!\nMust use Compound Coalesce"]
```

### Coalesce Strategies

| Coalesce Type | Configuration | Enterprise Example |
| :--- | :--- | :--- |
| **Single-Field Coalesce** | A single field has `Coalesce = true` | Matching users by `email` or `user_name`. Matching incident tickets by `correlation_id`. |
| **Compound Coalesce (Multi-field)** | Multiple fields have `Coalesce = true` | Matching network switches by combination of `name` AND `ip_address` AND `mac_address`. |
| **Conditional Scripted Coalesce** | Run scripted query logic inside an `onBefore` script using `target.addQuery()` | Resolving ambiguous CI matches based on complex business logic. |

> [!WARNING]
> **Coalesce on Large Tables Without Indexes:**
> Always verify that target table columns used for coalescing (e.g., `u_external_id`, `correlation_id`, `serial_number`) are **indexed** in the target table. Failure to index coalesce fields causes full table scans on every row, crippling database performance during large imports.

---

## Transform Script Lifecycle & Hooks

Transform scripts execute at precise stages of the transformation lifecycle. Understanding script execution order is critical for complex logic:

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Transform Engine
    participant onStart as onStart Script
    participant onBefore as onBefore Script
    participant FieldScript as Field Level Script
    participant onForeign as onForeignInsert Script
    participant Target as Target GlideRecord
    participant onAfter as onAfter Script
    participant onComplete as onComplete Script

    Engine->>onStart: Executes ONCE before any rows are read
    loop For Every Row in Staging Table
        Engine->>onBefore: Executes before row transformation
        Note over onBefore: Can set ignore = true or status = error
        Engine->>FieldScript: Evaluates calculated source fields
        opt New Reference Record Encountered
            Engine->>onForeign: Executes if target reference doesn't exist
        end
        Engine->>Target: Inserts or Updates Target Record
        Engine->>onAfter: Executes immediately after target record written
    end
    Engine->>onComplete: Executes ONCE after all rows are finished
```

### Lifecycle Hooks Deep Dive

| Script Event | Execution Frequency | Available Global Objects | Primary Use Case |
| :--- | :--- | :--- | :--- |
| `onStart` | **Once** per Transform run | `source`, `map`, `log`, `import_set` | Initialize global variables, open network connections, set up memory caches, validate pre-conditions. |
| `onBefore` | **Once per row**, before target insertion/update | `source`, `target`, `map`, `log`, `ignore`, `status`, `action` | Sanitize and validate row data, skip unwanted rows (`ignore = true`), modify target fields dynamically. |
| `onAfter` | **Once per row**, after target record is saved | `source`, `target`, `map`, `log`, `action` | Trigger child records (tasks, work notes), update external sync status, create relationship records. |
| `onForeignInsert` | When a reference field value does **not** exist in reference table | `source`, `target`, `map`, `log`, `name`, `value` | Control auto-creation of referenced entities (e.g., auto-creating Company or Location records). |
| `onChoiceCreate` | When a choice value does **not** exist in `sys_choice` | `source`, `target`, `map`, `log`, `name`, `value` | Decide whether to allow new choice options to be created automatically. |
| `onComplete` | **Once** per Transform run | `source`, `map`, `log`, `import_set` | Post-import cleanup, send completion notification emails, trigger downstream workflow. |

---

## Production Transform Script Patterns

### 1. `onBefore` Pattern: Validation & Row Filtering
Use `ignore = true` to skip invalid, deprecated, or incomplete rows without failing the entire batch:

```javascript
(function runTransformScript(source, map, log, target /*action*/ ) {
    // 1. Skip record if mandatory external ID is missing
    if (JSUtil.nil(source.u_external_asset_tag)) {
        log.warn("Skipping row " + source.sys_row_index + ": Missing external asset tag.");
        ignore = true; // Prevents target insertion/update
        return;
    }

    // 2. Filter out decommissioned legacy records
    if (source.u_status.toString().toLowerCase() === "retired_decommissioned") {
        log.info("Ignoring retired CI: " + source.u_external_asset_tag);
        ignore = true;
        return;
    }

    // 3. Resolve Reference Field Dynamically
    if (!JSUtil.nil(source.u_assigned_user_email)) {
        var grUser = new GlideRecord("sys_user");
        if (grUser.get("email", source.u_assigned_user_email.toString().trim())) {
            target.assigned_to = grUser.getUniqueValue();
        } else {
            log.warn("User email not found: " + source.u_assigned_user_email);
            target.work_notes = "Assigned user email [" + source.u_assigned_user_email + "] could not be resolved.";
        }
    }

    // 4. Track insert vs update operation
    if (action == "insert") {
        target.description = "Imported from SAP Asset Management on " + new GlideDateTime().getDisplayValue();
    }
})(source, map, log, target);
```

### 2. `onAfter` Pattern: Creating Related Records & Audit Logs
Once the target record has been committed to the database and assigned a `sys_id`, use `onAfter` to perform child actions:

```javascript
(function runTransformScript(source, map, log, target /*action*/ ) {
    try {
        // Only run when target record was updated or inserted successfully
        if (target.isValidRecord()) {
            
            // Check if incident was resolved by external system
            if (source.u_external_state == "CLOSED" && target.state != "7") {
                // Add work note auditing the external source
                target.work_notes = "Automatically closed by DevOps Pipeline synchronization.";
                target.close_code = "Solved (Permanently)";
                target.close_notes = "Closed via external sync: " + source.u_close_summary;
                target.state = 7; // Closed
                target.update();
            }

            // Create an audit entry or correlation link
            var grAudit = new GlideRecord("u_integration_audit_log");
            grAudit.initialize();
            grAudit.u_target_record  = target.getUniqueValue();
            grAudit.u_source_table   = source.getTableName();
            grAudit.u_import_set     = source.sys_import_set;
            grAudit.u_action_taken   = action; // 'insert' or 'update'
            grAudit.u_processed_time = new GlideDateTime();
            grAudit.insert();
        }
    } catch (ex) {
        log.error("Error in onAfter transform script for row " + source.sys_row_index + ": " + ex.getMessage());
    }
})(source, map, log, target);
```

### 3. `onComplete` Pattern: Post-Transform Notification and Aggregation
```javascript
(function runTransformScript(source, map, log, target /*action*/ ) {
    var grSet = new GlideRecord("sys_import_set");
    if (grSet.get(import_set.sys_id)) {
        gs.info("Transform completed for Import Set: " + grSet.number + 
                ". Processed rows: " + grSet.records_processed + 
                ", Errors: " + grSet.errors);

        // Send email alert to Integration Team if error rate is greater than 5%
        if (grSet.errors > 0) {
            gs.eventQueue("integration.import.completed_with_errors", grSet, grSet.errors, grSet.records_processed);
        }
    }
})(source, map, log, target);
```

---

## Step-by-Step Hands-On Guide: Building an Incident Ingestion Transform Map

```mermaid
flowchart LR
    Step1["Step 1: Create Data Source\n(CSV / File / REST)"] --> Step2["Step 2: Load 20 Records\n(Create Staging Schema)"]
    Step2 --> Step3["Step 3: Create Transform Map\n(Target: incident)"]
    Step3 --> Step4["Step 4: Configure Field Maps & Coalesce\n(correlation_id)"]
    Step4 --> Step5["Step 5: Add onBefore / onAfter Scripts"]
    Step5 --> Step6["Step 6: Transform & Verify Target Rows"]
```

### Step 1: Create Data Source
1. Navigate to **System Import Sets > Administration > Data Sources**.
2. Click **New**.
3. Set:
   - **Name:** `External_Monitoring_Incidents`
   - **Import set table label:** `Imp External Incidents`
   - **Import set table name:** `u_imp_external_incidents` (auto-populated)
   - **Type:** `File`
   - **File format:** `CSV`
4. Attach your sample CSV containing columns:
   `ticket_id, title, impact_level, caller_email, server_hostname, notes`

### Step 2: Load Sample Records
1. Under **Related Links**, click **Load 20 Records**.
2. ServiceNow creates the staging table `u_imp_external_incidents` with fields corresponding to the CSV columns.

### Step 3: Create and Map Fields
1. Click **Create Transform Map**.
2. Set:
   - **Name:** `External Incidents to ITSM Incidents`
   - **Source table:** `u_imp_external_incidents`
   - **Target table:** `Incident [incident]`
   - **Run business rules:** Checked (True)
   - **Enforce mandatory fields:** Only on Insert (or No, depending on enterprise policy)
3. Under **Related Links**, click **Auto Map Matching Fields** or **Mapping Assist**:
   - `u_ticket_id` ➔ `correlation_id` (**Coalesce = True**)
   - `u_title` ➔ `short_description`
   - `u_impact_level` ➔ `impact`
   - `u_notes` ➔ `description`
4. For `caller_email` ➔ `caller_id`:
   - Set **Choice action:** `Ignore`
   - In field map entry, set **Referenced value field:** `email`

### Step 4: Execute Transformation & Review
1. Click **Transform** in Related Links.
2. Select the Transform Map and click **Transform**.
3. View the **Import Run Progress** screen. Verify:
   - Total rows: 20
   - Inserted: 20
   - Updated: 0
   - Ignored: 0
   - Errors: 0
4. Re-run the transform with an updated CSV: verify rows with matching `ticket_id` update the existing incidents without creating duplicates.

---

## Performance Optimization & Best Practices

```mermaid
mindmap
  root((Import Set Performance Tuning))
    Database Optimization
      Index Target Coalesce Columns
      Expand Staging Field Character Lengths
      Purge Staging Tables Regularly
    Engine Tuning
      Disable Business Rules on Bulk Migrations
      Concurrent Import Sets for > 100K Rows
      Set Batch Sizes Appropriately
    Scripting Hygiene
      Avoid GlideRecord Queries in Field Scripts
      Use Memory HashMaps in onStart
      Avoid Recursive Business Rules
```

### 1. Indexing Coalesce Columns
- If your target table has 2,000,000 records and you coalesce on `correlation_id`, an unindexed search requires 2,000,000 row inspections per staging row.
- Submit a request or use **System Definition > Tables** to add an index on the coalesce column.

### 2. High-Performance Caching in `onStart` (Avoiding GlideRecord in Field Maps)
**Anti-Pattern:** Calling `new GlideRecord("sys_user")` inside a field-level transform script for 100,000 rows generates 100,000 synchronous SQL queries.

**Optimized Pattern:** Pre-cache reference data into a memory lookup table in `onStart`:
```javascript
// onStart Script
(function runTransformScript(source, map, log, target /*action*/ ) {
    // Cache users into a memory object
    var userCache = {};
    var gr = new GlideRecord("sys_user");
    gr.addActiveQuery();
    gr.query();
    while (gr.next()) {
        userCache[gr.getValue("email")] = gr.getUniqueValue();
    }
    // Store in global scope for onBefore/field maps
    global.USER_CACHE = userCache;
})(source, map, log, target);
```

### 3. Concurrent Import Sets
For massive migrations (> 500,000 records):
- Use **Concurrent Import Sets**.
- ServiceNow partitions the staging table into multiple physical work tables and launches parallel worker threads across cluster nodes.

### 4. Cleaning Up Staging Tables
- Staging tables (`u_imp_*`) should be ephemeral.
- Ensure the scheduled job **Import Set Deleter** is active to automatically purge processed import sets and rows older than 7 days.

---

## Technical Interview Preparation & Architecture Scenarios

### Q1: What is the difference between `ignore = true` and `error = true` in an `onBefore` script?
> **Answer:**
> - `ignore = true`: The engine skips the current row cleanly. No insert or update occurs on the target table, and the staging row status is marked as `Ignored`. The transform process continues smoothly to the next row.
> - `error = true`: The engine marks the current row status as `Error`, logs an error message, stops processing the current row, and increments the `errors` count on the import set header.

### Q2: What happens if multiple target records match the coalesce criteria?
> **Answer:** If multiple target records match the coalesce query, ServiceNow by default updates the **first record returned by the database query**. This can result in unpredictable data overwrites. To prevent this, administrators must implement **Compound Coalescing** (combining multiple unique fields) or script custom reconciliation logic in `onBefore`.

### Q3: Why should "Run Business Rules" be used cautiously during high-volume transforms?
> **Answer:** When "Run business rules" is checked on the Transform Map, every target row insert/update triggers all synchronous Business Rules, SLA engines, notifications, and audit workflows. For bulk initial data loads (e.g., 200,000 CIs), this can cause severe database locking and memory degradation. For initial data loads, business rules are typically unchecked, and necessary defaults are handled directly inside the transform script.
