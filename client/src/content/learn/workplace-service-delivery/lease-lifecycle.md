# Lease Lifecycle Management

Commercial real estate leases represent long-term organizational commitments spanning anywhere from three to fifteen years. Over such extended timeframes, market conditions fluctuate, business units restructure, headcount expands or contracts, and leadership teams change. Managing a lease is therefore not a one-time transaction, but a continuous, multi-year lifecycle.

In ServiceNow Workplace Service Delivery (WSD), **Lease Lifecycle Management** coordinates every phase of a lease's journey—from initial site selection and contract drafting to tenant improvement fit-outs, ongoing operational management, critical decision windows, and final facility surrender.

---

## The Six Stages of the Real Estate Lease Lifecycle

ServiceNow models the lease lifecycle through six distinct, interconnected phases:

```mermaid
flowchart LR
    Phase1[1. Planning & Selection] --> Phase2[2. Negotiation & Signing]
    Phase2 --> Phase3[3. Fit-Out & Move-In]
    Phase3 --> Phase4[4. Active Tenancy]
    Phase4 --> Phase5[5. Critical Decision Window]
    Phase5 -->|Renew / Expand| Phase2
    Phase5 -->|Exit / Surrender| Phase6[6. Decommission & Exit]
```

### Stage 1: Planning & Site Selection
- **Objectives:** Business units identify space deficits or market expansion goals.
- **ServiceNow Alignment:** Space Planners in **Workplace Central** model projected headcount requirements against current portfolio capacity. Corporate Real Estate (CRE) generates Requests for Proposals (RFPs) and letters of intent (LOI) to evaluate potential properties.

### Stage 2: Negotiation & Execution
- **Objectives:** Commercial terms, rent steps, tenant improvement allowances (TIA), and covenants are finalized.
- **ServiceNow Alignment:** Contracts are ingested using **Otto AI Document Intelligence**. Automated approval workflows route the contract through Legal, Corporate Risk, Facilities, and Financial Controllers. Electronic signatures (DocuSign/Adobe Sign) are tracked directly on the record.

### Stage 3: Fit-Out & Move-In
- **Objectives:** Tenant takes possession, contractors perform architectural build-outs, and IT installs networking and AV gear.
- **ServiceNow Alignment:** 
  - **Possession Date:** Logged to start the construction clock.
  - **Workplace Move Management:** Employee relocation plans are coordinated.
  - **Rent Commencement Date:** Monitored to verify that rent abatement periods are honored before the first invoice is approved.

### Stage 4: Active Tenancy & Operations
- **Objectives:** Day-to-day operations, maintenance, space reservations, and billing reconciliations.
- **ServiceNow Alignment:**
  - Automated annual rent escalation processing.
  - Common Area Maintenance (CAM) reconciliations and audit disputes.
  - Space utilization tracking (connecting desk reservations to actual badge swipes).

### Stage 5: Critical Decision Windows (Options & Milestones)
- **Objectives:** Evaluating whether to exercise options to renew, expand, downsize, or terminate early.
- **ServiceNow Alignment:** Automated milestone engines alert stakeholders months before notice deadlines, triggering feasibility studies in Space Planning.

### Stage 6: Decommissioning, Surrender & Exit
- **Objectives:** Space restoration ("make-good"), asset relocation, final walkthrough, and security deposit return.
- **ServiceNow Alignment:** Automated generation of decommissioning tasks, physical asset unlinking, and space status updating to archived/surrendered.

---

## Automated Milestones and Timeline Trigger Engine

The most critical operational failure in corporate real estate is the **missed notice deadline**. Commercial leases stipulate that if a tenant intends to renew, break, or expand, they must deliver written notice to the landlord within a narrow legal window.

ServiceNow utilizes automated milestone triggers based on days prior to key dates:

```mermaid
flowchart TD
    Expiry[Lease Expiration / Notice Deadline]
    
    T365[T-365 Days: Strategy Formulation] --> T270[T-270 Days: Space Planning Study]
    T270 --> T180[T-180 Days: Executive Decision Task]
    T180 --> T90[T-90 Days: Legal Notice Served]
    T90 --> T30[T-30 Days: Move & Make-Good Preparation]
    T30 --> Expiry
```

### Breakdown of Automated Notification Windows:

| Milestone Trigger | Primary Audience | Automated Actions Triggered in ServiceNow |
| :--- | :--- | :--- |
| **T-365 Days (1 Year Out)** | CRE Director, VP of Workplace | Email notification sent; automated high-level portfolio review meeting task generated. |
| **T-270 Days (9 Months Out)** | Space Planners, Department Heads | Triggers **Workplace Central Space Scenario** to model whether the team should remain, consolidate, or relocate. |
| **T-180 Days (6 Months Out)** | CFO, Legal Counsel, CRE Committee | High-priority governance task created requiring formal decision: **Exercise Option** vs. **Let Expire**. |
| **T-90 Days (3 Months Out)** | Lease Administrator, Property Manager | Generates written notice documentation packet; sets reminder for formal courier delivery proof. |
| **T-30 Days (1 Month Out)** | Facilities Operations, Move Team | Triggers **Workplace Move Management** project and asset make-good restoration work orders. |

---

## Financial Compliance: ASC 842 & IFRS 16 Alignment

Under modern accounting standards (**ASC 842** in the United States and **IFRS 16** internationally), virtually all corporate real estate leases must be capitalized onto corporate balance sheets.

ServiceNow Workplace Lease Administration captures the exact data parameters required by Enterprise Resource Planning (ERP) systems (such as SAP, Oracle, and Workday) to calculate:
- **Right-of-Use (ROU) Asset Value:** The initial measurement of the lease liability plus any initial direct costs.
- **Lease Liability:** The present value of all remaining unpaid lease payments discounted using the company's incremental borrowing rate (IBR).
- **Lease Modifications & Remeasurements:** When an amendment changes the lease term or square footage, ServiceNow automatically logs the effective date, area delta, and revised payment stream, enabling instant export to corporate financial ledgers.

> 💡 **Compliance Note:** ServiceNow's immutable audit history records every user modification, timestamp, and attachment upload, providing external auditors with complete evidentiary compliance.

---

## Real-World Scenario: Global Tech Enterprise Managing 120 Leases

### Context
A cloud computing enterprise operates 120 leased office facilities across 28 countries. Prior to adopting ServiceNow WLA, lease dates were tracked across 14 regional spreadsheets managed by local facility coordinators.

### The Catastrophe Prevented
In their Singapore regional hub (45,000 RSF, $3.8M annual rent), the lease contained an **Automatic Extension Clause**: if non-renewal notice was not submitted exactly 180 days prior to expiry, the lease automatically renewed for 3 years at a 15% rent premium.
- The local coordinator resigned 8 months before expiry.
- In a spreadsheet-based model, this milestone would have been completely missed.
- Because the portfolio was managed in ServiceNow WSD:
  1. At **T-270 days**, the system detected no activity on the Singapore lease review.
  2. An automated escalation triggered, alerting the Global CRE Vice President.
  3. Space utilization data from badge swipes revealed average occupancy was under 30%.
  4. The enterprise served timely notice to vacate at T-180 days, relocated to an agile co-working suite, and saved **$11.4 million in avoided lease liability**.

---

## Developer Script: Milestone Escalation & Overdue Notice Scanner

The following Scheduled Script Execution scans all active leases daily, identifying any critical decision windows that are overdue for executive action and triggering immediate incident escalation:

```javascript
// Scheduled Script Execution: Scan & Escalate Overdue Lease Milestones
(function scanOverdueLeaseMilestones() {
    var todayGdt = new GlideDateTime();
    var todayStr = todayGdt.getDate();

    // Query active leases where notice deadline is within 60 days but decision is still pending
    var leaseGr = new GlideRecord('sn_wsd_lease_contract');
    leaseGr.addQuery('state', 'active');
    leaseGr.addQuery('notice_deadline', '<=', todayStr);
    leaseGr.addQuery('decision_status', 'pending_review');
    leaseGr.query();

    var escalationCount = 0;
    while (leaseGr.next()) {
        escalationCount++;
        var leaseNumber = leaseGr.getValue('number');
        var leaseTitle = leaseGr.getValue('short_description');
        var deadline = leaseGr.getValue('notice_deadline');

        gs.error('[WLA CRITICAL ESCALATION] Lease {0} ({1}) has passed or reached its notice deadline of {2} with no formal decision logged!',
            leaseNumber, leaseTitle, deadline
        );

        // Fire urgent event to trigger executive notification matrix
        gs.eventQueue('sn_wsd_lease.notice_overdue_escalation', leaseGr, leaseGr.getValue('assigned_to'), deadline);

        // Create an emergency high-visibility case in Workplace Central
        var caseGr = new GlideRecord('sn_wsd_core_case');
        caseGr.initialize();
        caseGr.setValue('short_description', 'CRITICAL OVERDUE: Lease Notice Expiring - ' + leaseNumber);
        caseGr.setValue('priority', 1); // P1 Critical
        caseGr.setValue('description', 'Immediate executive intervention required. The notice deadline (' + deadline + 
            ') for Lease ' + leaseNumber + ' is imminent or passed without an approved strategy.');
        caseGr.insert();
    }

    gs.info('[WLA Milestone Scan Completed] Identified {0} overdue lease decisions.', escalationCount);
})();
```

---

## Summary and Next Steps

Managing the lease lifecycle through structured stages, automated milestone alerts, and financial compliance tracking turns real estate from a passive liability into an active strategic advantage.

In the final lesson of Module 11, we will explore **Lease Management Scenarios**, providing comprehensive hands-on walkthroughs for early terminations, CAM reconciliations, and subleasing surplus space.
