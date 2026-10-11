# Project 3: Facility Maintenance Management

Physical facility breakdowns directly undermine employee productivity and organizational safety. When a conference room display fails, a restroom plumbing line overflows, or a laboratory fume hood malfunctions, teams need a frictionless way to report issues, while facility technicians require mobile-first tools to triage, execute, and document repairs.

In this project, you will build an enterprise **Facility Maintenance Management System** in ServiceNow **Workplace Service Delivery (WSD)** and **Integrated Facilities Management (IFM)**.

---

## 1. Project Overview & Business Scenario

### The Client Scenario
**St. Jude Medical Research Center** operates 6 buildings comprising 850,000 square feet of laboratories, administrative offices, and research auditoriums. 

### Key Business Requirements
1. **Multi-Channel Issue Intake:** Allow researchers and employees to report facility defects via the Employee Center, Now Mobile app, or by scanning asset QR codes on broken equipment.
2. **Intelligent Routing & Assignment:** Automatically route work orders to the correct trade team (HVAC, Electrical, Plumbing, AV/IT) based on building location, technician skills, and on-call shifts.
3. **Rigorous Priority & SLA Matrix:** Enforce a 30-minute response SLA for safety hazards (chemical spills, water leaks) and a 48-hour resolution SLA for routine cosmetic issues.
4. **Mobile Field Technician Workflow:** Equip technicians with the **Workplace Mobile Agent** app to view queues, update statuses, scan asset barcodes, log replacement parts, and take before/after photos.
5. **Scheduled Preventive Maintenance (PM):** Automate recurring quarterly inspection work orders for critical air-handling and emergency power assets.

---

## 2. Technical Architecture & Lifecycle Flow

```mermaid
flowchart TD
    A["Employee Reports Issue\n(Portal / Mobile / QR)"] --> B["Workplace Case Created\n(sn_wsd_oper_workplace_case)"]
    B --> C["Intelligent Triage & Skill Match"]
    C --> D["Workplace Task Created\n(sn_wsd_oper_workplace_task)"]
    D --> E["Dispatched to Field Tech\n(Workplace Mobile Agent)"]
    E --> F["Tech Executes Work,\nAttaches Photos & Replaces Part"]
    F --> G["Task Closed Complete\n-> SLA Met -> User Survey Sent"]
```

### Core WSD Tables Involved
- **`sn_wsd_oper_workplace_case`**: The employee-facing umbrella record capturing the issue description, submitter, and location.
- **`sn_wsd_oper_workplace_task`**: The operational work order assigned to technicians with specific checklist steps and SLAs.
- **`sn_wsd_core_workplace_service`**: The catalog definition that maps workplace services (e.g., "Plumbing Repair", "Temperature Adjustment") to fulfillment workflows.
- **`sn_wsd_maint_plan`**: Stores recurring preventive maintenance schedules and checklists.

---

## 3. Step-by-Step Implementation Guide

```mermaid
flowchart TD
    S1["Step 1: Configure Workplace Services\n& Service Activities"] --> S2["Step 2: Build Routing & Assignment Rules"]
    S2 --> S3["Step 3: Establish Priority & SLA Definitions"]
    S3 --> S4["Step 4: Configure Preventive Maintenance Plan"]
    S4 --> S5["Step 5: Configure Workplace Mobile Agent UI"]
```

### Step 1: Create Workplace Services and Activities
1. Navigate to **Workplace Safety Management > Administration > Workplace Services**.
2. Click **New** and configure:
   - **Name:** `HVAC & Temperature Issue`
   - **Category:** `Facilities & Climate`
   - **Fulfillment Type:** `Workplace Task`
   - **Requires Approval:** `false`
   - **Default Assignment Group:** `Campus HVAC Specialists`
3. Add a secondary Workplace Service: `Plumbing & Restroom Malfunction` (Assignment Group: `Plumbing Team`).

### Step 2: Establish Dynamic Assignment Rules
Under **Workplace Administration > Assignment Rules**, configure location-aware routing:
```javascript
// Rule: Route Medical Lab 1 electrical tasks to specialized cleanroom group
(function executeRule(current, previous /*null when async*/) {
    if (current.location.getDisplayValue().indexOf('Lab 1') > -1) {
        if (current.category == 'Electrical') {
            current.assignment_group = 'c8d7e6f5a4b3210987654321fedcba09'; // Cleanroom Certified Electricians
        }
    }
})(current, previous);
```

### Step 3: Define Service Level Agreements (SLAs)
Navigate to **Service Level Management > SLA > SLA Definitions**:
1. **Critical Safety Hazard SLA:**
   - **Table:** `sn_wsd_oper_workplace_task`
   - **Start Condition:** `Priority = 1 (Critical) AND State = 1 (Open)`
   - **Stop Condition:** `State IN (2, 3, 4) (In Progress, Closed Complete, Cancelled)`
   - **Duration:** `30 Minutes` (24x7 Schedule)
2. **Routine Maintenance Resolution SLA:**
   - **Table:** `sn_wsd_oper_workplace_task`
   - **Start Condition:** `Priority = 4 (Low) AND State = 1 (Open)`
   - **Stop Condition:** `State = 3 (Closed Complete)`
   - **Duration:** `48 Business Hours` (8x5 Business Schedule)

### Step 4: Configure a Preventive Maintenance (PM) Plan
1. Navigate to **Workplace Maintenance > Maintenance Plans**.
2. Create: `Quarterly HVAC Chiller Coil Inspection`.
   - **Asset Filter:** `cmdb_ci_facility_hardware` where `subcategory = Chiller`.
   - **Trigger:** Schedule-based (Every 90 days).
   - **Task Template:**
     - Short Description: `Inspect & Chemically Clean Chiller Condenser Coils`
     - Priority: `3 - Moderate`
     - Estimated Duration: `2 Hours`
     - Required Checklist:
       - [ ] Lockout/Tagout (LOTO) verification
       - [ ] Measure entering & leaving water temperatures
       - [ ] Inspect fan belt tension and bearing lubrication
       - [ ] Upload photo of clean coil face

```mermaid
gantt
    title Preventive Maintenance Lifecycle
    dateFormat YYYY-MM-DD
    section PM Execution
    System Generates PM Task    :2026-10-01, 1d
    Technician Assigned         :2026-10-02, 1d
    Inspection & Cleaning       :2026-10-03, 1d
    Supervisor Sign-Off & Close :2026-10-04, 1d
```

### Step 5: Configure the Workplace Mobile Agent App
1. Open **App Engine Studio / Mobile Studio**.
2. Select the **Workplace Mobile Agent** application scope.
3. Configure the technician's primary applet:
   - **My Open Workplace Tasks:** Displays tasks assigned to the logged-in technician filtered by `state IN (1, 2)`.
   - **Action Items:**
     - *Start Work (Flips state to In Progress, starts timer)*
     - *Scan Asset Barcode (Validates serial number against CMDB)*
     - *Attach Photo (Direct camera capture)*
     - *Close Complete (Requires resolution code and notes)*

---

## 4. Testing & Verification Scenarios

| Test Case | Execution Steps | Expected Outcome | Verification |
| :--- | :--- | :--- | :--- |
| **Emergency Water Leak** | Submit case for "Water pipe leaking in Lab 2" with Priority = 1. | System creates Workplace Task; Critical 30-min SLA attaches; alerts on-call plumber mobile phone. | [ ] |
| **Asset QR Code Reporting** | Scan QR code on Air Handler #4 using mobile phone camera. | Pre-populates case form with Asset SysID, Building, and Room number automatically. | [ ] |
| **Mobile Task Closure** | Technician clicks "Start Work", uploads photo, sets state to "Closed Complete". | Task closes; Case state moves to Closed; SLA registers as "Met"; requester notified. | [ ] |
| **Preventive Maintenance Trigger** | Advance schedule timer to test PM generation. | Generates PM tasks for all 12 chillers with standardized inspection checklists. | [ ] |

---

## 5. Architectural Recommendations

> [!TIP]
> **Integrate with Asset Management (`sn_itam`):** Link replacement parts logged on workplace tasks to inventory stockrooms. When a technician uses an air filter or ballast, inventory levels should automatically decrement.

- **Enforce Geo-Verification:** For high-security environments, verify technician mobile GPS coordinates when they click "Start Work" to confirm physical presence at the asset.
- **Implement Case-to-Task Bundling:** If five employees on Floor 3 submit tickets saying *"It's freezing in the office"*, enable dispatchers to merge them into a single parent Case and work order to prevent redundant dispatches.
