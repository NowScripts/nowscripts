# Lease Management Scenarios

Theoretical knowledge of real estate concepts is only valuable when you can apply it to solve high-stakes business challenges. Corporate real estate departments operate under constant pressure to optimize portfolio costs, streamline physical square footage, and safeguard their companies against commercial liabilities.

In this lesson, we walk through four comprehensive, real-world lease management scenarios inside ServiceNow Workplace Service Delivery (WSD). You will examine step-by-step implementation procedures, configuration paths, troubleshooting techniques, and architectural best practices.

---

## Scenario 1: Exercising an Early Termination (Break Option)

```mermaid
sequenceDiagram
    autonumber
    participant System as ServiceNow Milestone Engine
    participant CRE as CRE Portfolio Manager
    participant Exec as CFO / Executive Committee
    participant Landlord as Building Landlord
    participant MoveTeam as Workplace Move Management

    System->>CRE: Alert: T-270 Days to Break Notice Deadline
    CRE->>Exec: Submit Space Rationalization Business Case
    Exec->>CRE: Approve Exercising Early Termination
    CRE->>Landlord: Transmit Formal Written Break Notice & $150k Penalty
    CRE->>System: Update Lease Status to "Pending Surrender"
    System->>MoveTeam: Trigger Employee Relocation & Space Decommissioning Flow
```

### Business Context
An enterprise software organization occupies five floors (Floors 10 through 14) totaling 100,000 RSF in downtown Chicago. Post-hybrid adoption, average in-office attendance sits at 42%. An operational audit reveals that Floors 13 and 14 are largely unoccupied.

### Contract Terms
- **Master Lease Expiration:** December 31, 2028.
- **Early Break Option:** The tenant has a one-time option to terminate the lease for Floors 13 and 14 effective December 31, 2026.
- **Notice Covenant:** Written notice must be delivered to the landlord **at least 180 days prior** (no later than July 4, 2026).
- **Penalty Fee:** A one-time early termination fee of $150,000.

### Step-by-Step Implementation in ServiceNow:

1. **Configure Lease Clause Record:**
   - Navigate to `Workplace Lease Administration > Leases > Open Chicago Lease (LSE0001042)`.
   - In the **Clauses & Options** related list, click **New**.
   - **Clause Type:** `Option to Terminate (Early Break)`
   - **Exercise Deadline:** `2026-07-04`
   - **Effective Termination Date:** `2026-12-31`
   - **Penalty Amount:** `$150,000.00`
   - **Requires Executive Approval:** `True`

2. **Automated Notification Trigger:**
   - Configure a notification flow in Flow Designer triggering at `T-90 days` prior to the exercise deadline (April 5, 2026).
   - Generates an approval task routed to the Chief Financial Officer and VP of Real Estate.

3. **Executing the Decision:**
   - Upon CFO approval in Workplace Central, the lease state updates to **Pending Surrender**.
   - ServiceNow automatically creates a record in `sn_wsd_move_request` to relocate the 65 employees currently assigned to Floors 13 and 14 down to available desks on Floors 10 through 12.
   - Core spaces on Floors 13 and 14 are flagged as **Decommissioning In Progress**, preventing new reservation bookings in the Workplace Reservation Management portal.

---

## Scenario 2: Year-End CAM Reconciliation Audit

### Business Context
A manufacturing headquarters in Charlotte, NC, pays an estimated $18,500 per month ($222,000 annually) for Common Area Maintenance (CAM) and operating expenses. At the end of Q1, the landlord issues an annual true-up invoice demanding an additional $64,200 due to *"extraordinary building maintenance and snow removal costs."*

### The Audit Process in ServiceNow WSD:

```mermaid
flowchart TD
    Invoice[Landlord CAM True-Up Invoice: +$64,200] --> Import[Attach Invoice to sn_wsd_lease_contract]
    Import --> AuditQuery[Run WLA Expense Discrepancy Report]
    AuditQuery --> Check1[Check 1: Compare logged snow events vs billed hours]
    AuditQuery --> Check2[Check 2: Review logged landlord work order SLA breaches]
    AuditQuery --> Check3[Check 3: Validate CAM Controllable Expense Cap at 5%]
    Check1 & Check2 & Check3 --> Findings[Audit Finding: Controllable cap breached; $38,400 invalid]
    Findings --> Dispute[Generate Formal Dispute Package in Workplace Central]
```

### Configuration & Resolution:
1. **Clause Enforcement:** Under the lease terms, controllable operating expenses are capped at a **5.0% maximum annual increase**. The landlord’s invoice represented a 28.9% increase.
2. **Work Order Cross-Check:** The lease manager queries `sn_wsd_maint_task` where `lease == LSE0002100` and filters for landlord service failures. The records show three prolonged HVAC outages where the tenant had to purchase portable spot coolers.
3. **Dispute Generation:** The system compiles the logged SLA failures and cap calculations into an automated **CAM Audit Summary Document**.
4. **Result:** The landlord accepts the audit findings and reduces the true-up invoice from $64,200 to $12,800, saving the company **$51,400**.

---

## Scenario 3: Subleasing Surplus Space to an External Tenant

### Business Context
A healthcare provider in Denver holds an active 10-year lease on an 80,000 RSF building. Due to administrative consolidation, the entire second floor (20,000 RSF) is vacant. The organization secures a subtenant (a clinical research non-profit) to occupy Floor 2 for a 4-year term.

### Implementation Procedure:

1. **Verify Master Lease Sublease Covenants:**
   - Open the Master Lease record `LSE0003011`.
   - Check the **Assignment and Subletting Clause**. Confirm that landlord consent cannot be "unreasonably withheld or delayed."

2. **Create the Sublease Record:**
   - Navigate to `Workplace Lease Administration > Subleases > Create New`.
   - **Sublease Number:** `SBL0000045`
   - **Master Lease Reference:** `LSE0003011 - Denver Tech Center`
   - **Sublandlord:** `Internal Healthcare Entity (Our Org)`
   - **Subtenant:** `Apex Research Foundation (core_company)`
   - **Sublease Rentable Area:** `20,000 RSF`
   - **Subtenant Monthly Rent:** `$42,000.00 / month`

3. **Space Segregation & Security Partitioning:**
   - In `sn_wsd_lease_space`, reassign all space records on Floor 2 to Sublease `SBL0000045`.
   - In the floor plan mapping, mark Floor 2 as **Subleased - External Access Only**.
   - Configure **Workplace Visitor Management** so that reception staff can check in visitors specifically for Apex Research Foundation without exposing internal employee directories.

---

## Scenario 4: M&A Portfolio Ingestion using Otto AI

### Business Context
A financial services conglomerate acquires a regional retail bank, instantly inheriting 85 leased bank branches and two regional administrative centers. All lease agreements exist only as scanned legacy PDFs of varying print quality.

```mermaid
flowchart LR
    PDFs[85 Scanned Legacy Lease PDFs] --> DocumentIntelligence[Otto AI Document Intelligence]
    DocumentIntelligence --> ExtractedJSON[Structured Payload: Terms, Rent, Notice Dates]
    ExtractedJSON --> StagingTable[u_wsd_lease_import_staging]
    StagingTable --> TransformMap[WSD Robust Import Engine]
    TransformMap --> LiveLeases[Live sn_wsd_lease_contract Records]
    LiveLeases --> ReviewQueue[Workplace Central Human-in-the-Loop Review]
```

### Ingestion Workflow:
1. **Batch Upload:** Administrator uploads the 85 PDF documents into the Document Intelligence intake queue.
2. **GenAI Extraction:** **Otto AI** extracts:
   - Landlord legal entity name
   - Premises address and square footage
   - Commencement and expiration dates
   - Current annual base rent and escalation rate
   - Critical notice deadlines for upcoming options
3. **Data Validation:** Extracted fields are populated into a staging table. Confidence scores below 85% are highlighted for human review.
4. **Approval & Activation:** A junior lease analyst reviews and validates all records in Workplace Central in under 3 days—a project that previously would have taken 4 months of manual legal transcription.

---

## Troubleshooting Common Implementation Pitfalls

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Milestone alerts are not firing.** | The notification engine relies on a user reference field, but the `assigned_to` field on the lease is empty or points to an inactive user. | Implement a system rule requiring both an `assigned_to` user and an `assignment_group` (e.g., *CRE Portfolio Managers*) on every active lease. |
| **Notice dates fire in the wrong timezone.** | Expiration dates configured as `GlideDate` vs. `GlideDateTime` causing notification triggers to run at midnight UTC rather than local property time. | Use `GlideDateTime` and store the property's local IANA timezone on the building record (`sn_wsd_core_building`). |
| **Physical floor plan area doesn't match lease area.** | Architectural CAD/BIM polylines calculate net carpet area (USF), whereas the lease is billed on gross rentable area (RSF). | Always maintain both the `rentable_area` on the contract and `usable_area` on the space record, calculating the load factor automatically. |
| **Unapproved amendments altering active financial metrics.** | Administrators editing baseline lease fields directly instead of creating child amendment records. | Lock base rent, expiration date, and area fields on active leases; enforce changes via the `sn_wsd_lease_amendment` workflow. |

---

## Best Practice Architecture Checklist

Before moving your Workplace Lease Administration instance into production, ensure the following foundational controls are in place:

- [ ] **RBAC Segregation:** Ensure non-real-estate personnel (general employees, IT agents) cannot view confidential lease contracts or financial terms.
- [ ] **Escalation Notification Redundancy:** Milestone alerts must always notify a distribution group, not solely an individual user.
- [ ] **Mandatory Attachment Rule:** Enforce a business rule requiring at least one signed PDF attachment before a lease can transition from *Draft* to *Active*.
- [ ] **ERP Integration Alignment:** Synchronize vendor company records (`core_company`) with your ERP vendor master (SAP/Oracle) to avoid duplicate landlord entries.
- [ ] **Annual Audit Schedule:** Schedule an automated recurring task at Q4 of each year to review CAM statements and dispute deadlines.

---

## Summary and Next Steps

By applying structured workflows to real-world scenarios—early breaks, CAM audits, subleasing, and rapid M&A portfolio ingestion—Workplace Lease Administration turns complex legal liabilities into controlled, transparent business processes.

This concludes **Module 11: Workplace Lease Administration**. In **Module 12**, we transition to **Workplace Central**, the unified command center for workplace operations, space planning, maintenance visibility, and badging-driven occupancy analytics.
