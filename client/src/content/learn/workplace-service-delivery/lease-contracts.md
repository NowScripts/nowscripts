# Lease Contracts

In corporate real estate, the lease contract is the legally binding instrument that defines the financial, operational, and physical boundaries between an organization and its landlords. In ServiceNow Workplace Service Delivery (WSD), **Lease Contracts** provide the structured data model and digital repository necessary to transform complex, multi-hundred-page legal documents into actionable, automated workflows.

Instead of locking contracts in legal file repositories where critical clauses are forgotten, ServiceNow's lease contract framework continuously monitors contractual commitments, tracks renewals, safeguards expansion options, and leverages **Otto AI** to abstract dense legal text automatically.

---

## The Contract Architecture: `ast_contract` and `sn_wsd_lease_contract`

ServiceNow leverages the enterprise-grade foundation of the **Contract Management** application. The Workplace Lease Contract table (`sn_wsd_lease_contract`) extends or tightly integrates with `ast_contract`:

```mermaid
classDiagram
    class ast_contract {
        +String number
        +String vendor
        +Date starts
        +Date ends
        +String state
        +Currency total_cost
    }
    class sn_wsd_lease_contract {
        +String lease_type
        +Decimal rentable_area_rsf
        +Decimal usable_area_usf
        +Date rent_commencement_date
        +Date possession_date
        +Date notice_deadline
        +Decimal annual_base_rent
        +Decimal escalation_rate
        +String accounting_classification
    }
    class sn_wsd_lease_clause {
        +String clause_type
        +String title
        +Date exercise_deadline
        +String financial_terms
        +String terms_summary
    }
    class sn_wsd_lease_amendment {
        +String amendment_number
        +Date effective_date
        +String scope_change
        +String financial_impact
    }

    ast_contract <|-- sn_wsd_lease_contract : "Specializes"
    sn_wsd_lease_contract "1" *-- "many" sn_wsd_lease_clause : "Contains"
    sn_wsd_lease_contract "1" *-- "many" sn_wsd_lease_amendment : "Modified by"
```

By leveraging this inheritance:
- Real estate contracts share the same foundational auditing, workflow approvals, signature integration (e.g., DocuSign, Adobe Sign), and vendor tracking as IT hardware, software licenses, and general vendor services.
- Real estate teams gain specialized fields: Rentable Square Feet (RSF), Usable Square Feet (USF), core load factor, tenant improvement allowances, rent escalations, and CAM audit rights.

---

## Contract Hierarchy: Master Contracts, Exhibits, and Amendments

Commercial real estate agreements are rarely static. Over a 10-year lease term, businesses grow, downsize, or negotiate temporary terms. ServiceNow models this reality through a strict hierarchical structure:

### 1. Master Lease Agreement
The foundational document establishing the primary business relationship, default mechanisms, governing jurisdiction, and overarching definitions.

### 2. Exhibits & Schedules
Specific attachments that detail floor boundaries, parking stall allocations, base building specifications, and rules of conduct. In ServiceNow, these are stored as related attachment records and linked to specific space configurations.

### 3. Amendments & Addendums
Formal legal updates executed after the original lease. Examples include:
- Expanding into an adjacent suite on Floor 3.
- Extending the lease term by an additional 36 months.
- Restructuring base rent in exchange for tenant improvement allowances.

> 💡 **Best Practice:** Never overwrite existing contract dates or base rent amounts directly on the primary lease record when terms change. Always create a child record in `sn_wsd_lease_amendment`. ServiceNow preserves the baseline historical record for financial and audit compliance while activating the amended terms on the effective date.

---

## Critical Real Estate Clauses & Options Tracking

A single missed notification date can cost an organization millions of dollars. ServiceNow Workplace Lease Administration provides specialized tracking for the four most vital commercial lease options:

| Clause / Option Type | Purpose in Commercial Real Estate | How ServiceNow Automates It |
| :--- | :--- | :--- |
| **Option to Renew** | Grants the tenant the legal right to extend the lease term (e.g., one 5-year extension at 95% of Fair Market Value) if notice is given within a specific window (e.g., 9 to 12 months prior to expiry). | Automated milestone triggers alerts at T-365, T-270, and T-180 days. Generates an evaluation task in Workplace Central. |
| **Option to Terminate (Early Break)** | Allows the tenant to terminate the lease prior to the natural expiration date, usually at a specific anniversary (e.g., end of Year 5) with an agreed penalty fee. | Calculates the precise deadline for written notice and tracks the termination penalty fee in financial liability reports. |
| **Right of First Refusal (ROFR)** | If an adjacent tenant vacates, the landlord must offer that space to your organization on matching commercial terms before marketing to the public. | When space notifications are received from the landlord, managers can quickly launch a space planning scenario to test feasibility. |
| **Right of First Offer (ROFO)** | Requires the landlord to notify your organization before offering vacant space on the floor or campus to outside third parties. | Linked directly to space scenario planning to model projected department expansion. |
| **Make-Good / Restoration Obligation** | Obligates the tenant to remove interior architectural modifications (e.g., demolish internal executive offices, remove custom server room cooling) before vacating. | Automatically generates workplace decommissioning tasks and asset surrender work orders prior to the lease end date. |

---

## Financial Schedules and Escalations

ServiceNow tracks both primary and ancillary financial commitments associated with real estate contracts:

### 1. Base Rent & Step Escalations
Commercial leases rarely have flat rent across their entire duration. Common escalation structures include:
- **Fixed Percentage Increase:** Annual bump (e.g., 3.0% every January 1st).
- **Stepped Dollar Increases:** Rent increases from $42/RSF in Year 1 to $45/RSF in Year 2 and $48/RSF in Year 3.
- **Index-Linked (CPI):** Increases pegged to national inflation indexes (Consumer Price Index), often subject to agreed minimum floors and maximum caps.

### 2. Operating Expenses & Additional Rent (CAM)
Tenants pay their pro-rata share of building expenses:
- **Common Area Maintenance (CAM):** Cleaning of public lobbies, elevator maintenance, snow removal, security personnel.
- **Real Estate Taxes & Insurance:** Reimbursing the property owner's local municipal tax levies.
- **Audit Rights:** Most commercial contracts give tenants a 60-to-90-day window to audit the landlord's annual CAM reconciliation statement. ServiceNow tracks this audit window to prevent overpayments.

### 3. Security Instruments
Tracks whether capital is tied up in Cash Deposits, Letters of Credit (LOC), or Corporate Guaranties, including reduction schedules (e.g., "burn-down" clauses where the deposit reduces by $50,000 every two years of good payment history).

---

## 2026 AI Innovation: Otto AI Lease Abstraction

Historically, extracting structured data from 80-to-120-page legal lease documents required costly outside legal consultants or tedious manual data entry taking 40+ hours per contract.

In the **Xanadu and Otto AI releases**, ServiceNow introduces **Now Assist GenAI Lease Abstraction**:

```mermaid
flowchart LR
    A[PDF Commercial Lease Document] --> B[Otto AI Document Ingestion Engine]
    B --> C[Entity & Clause Extraction]
    C --> D1[Parties & Legal Entity]
    C --> D2[Rent & Escalation Tables]
    C --> D3[Critical Notice Windows]
    C --> D4[Restoration Obligations]
    D1 & D2 & D3 & D4 --> E[Draft sn_wsd_lease_contract Record]
    E --> F[Human-in-the-Loop Review in Workplace Central]
```

### Capabilities of Otto AI in Lease Administration:
1. **Clause Detection:** Automatically detects and tags complex renewal, expansion, and early exit covenants.
2. **Date Extraction:** Normalizes ambiguous phrasing (e.g., *"not later than two hundred and seventy (270) days prior to the fifth (5th) anniversary of the Rent Commencement Date"*) into precise ISO calendar dates.
3. **Financial Table Parsing:** Extracts multi-year rent matrices and translates them into structured financial schedule records.
4. **Confidence Scoring & Review:** Highlights extracted fields in an interactive side-by-side PDF viewer inside Workplace Central, enabling the lease manager to approve or refine values with a single click.

---

## Real-World Scenario: Pharmaceutical Expansion & Amendment Control

### Background
A multinational biotechnology company leases Floors 2 and 3 in a life sciences campus in Boston. As clinical trials ramp up, the research division needs 25,000 RSF of additional laboratory and office space.

### The Action
1. The landlord provides a First Amendment expanding the premises to include Floor 4, extending the entire campus lease by an additional 3 years, and granting a $1,200,000 Tenant Improvement Allowance (TIA).
2. The Lease Administrator uploads the PDF amendment into ServiceNow.
3. **Otto AI** parses the amendment, flags the adjusted expiration date, captures the new rent schedule, and identifies that the landlord is providing a 6-month rent holiday on Floor 4 while construction occurs.
4. An amendment record (`sn_wsd_lease_amendment`) is created and routed through ServiceNow approvals (Legal, VP of Real Estate, CFO).
5. Upon final signature verification, ServiceNow automatically:
   - Updates the parent lease record expiration date.
   - Adjusts the active space mapping to encompass Floor 4.
   - Schedules the rent commencement alert for Floor 4 exactly 6 months post-handover.

---

## Developer / Administrator Script: Automated Renewal Notification Task Generator

The following Flow Designer custom script action or Scheduled Script generates high-priority governance tasks in Workplace Central when a lease renewal notification deadline is within 180 days:

```javascript
// Scoped Server Script: Lease Renewal Alert & Governance Task Dispatcher
(function dispatchLeaseRenewalTasks() {
    var lookaheadDays = 180;
    var gdtTarget = new GlideDateTime();
    gdtTarget.addDaysUTC(lookaheadDays);
    var targetDateString = gdtTarget.getDate();

    var leaseGr = new GlideRecord('sn_wsd_lease_contract');
    leaseGr.addQuery('state', 'active');
    leaseGr.addQuery('renewal_notice_deadline', '<=', targetDateString);
    leaseGr.addQuery('renewal_notice_deadline', '>=', new GlideDateTime().getDate());
    leaseGr.addNullQuery('renewal_task_created'); // Prevent duplicate task generation
    leaseGr.query();

    var tasksCreated = 0;
    while (leaseGr.next()) {
        var leaseId = leaseGr.getUniqueValue();
        var leaseNum = leaseGr.getValue('number');
        var deadline = leaseGr.getValue('renewal_notice_deadline');
        var assignedManager = leaseGr.getValue('assigned_to');

        // Create a critical Governance Task for the CRE Team
        var taskGr = new GlideRecord('sn_wsd_core_task');
        taskGr.initialize();
        taskGr.setValue('short_description', 'URGENT: Lease Renewal Decision Window Open - ' + leaseNum);
        taskGr.setValue('description', 'The legal notice deadline for exercising the renewal option on Lease ' + leaseNum + 
            ' is ' + deadline + '. Convene CRE, Finance, and Business Unit leads to decide on renewal vs relocation.');
        taskGr.setValue('priority', 1); // Critical Priority
        taskGr.setValue('assigned_to', assignedManager);
        taskGr.setValue('due_date', deadline);
        taskGr.setValue('parent', leaseId);
        var taskId = taskGr.insert();

        if (taskId) {
            // Flag the lease so duplicate tasks are not generated tomorrow
            leaseGr.setValue('renewal_task_created', true);
            leaseGr.update();
            tasksCreated++;

            gs.info('[WLA Workflow] Generated Renewal Governance Task {0} for Lease {1}', taskGr.getValue('number'), leaseNum);
        }
    }

    gs.info('[WLA Workflow Completed] Total Renewal Tasks Dispatched: ' + tasksCreated);
})();
```

---

## Summary and Next Steps

Lease Contracts in ServiceNow transform static legal documents into active operational systems. By structuring amendments, automating critical option deadlines, tracking complex escalation formulas, and utilizing Otto AI for automated abstraction, enterprises avoid costly lapses and gain total portfolio visibility.

In the next lesson, we will explore **Lease Spaces & Lease Assets**, detailing how contractual boundaries map to physical rooms, desks, tenant equipment, and building systems.
