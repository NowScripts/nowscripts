# What is Lease Administration?

In any enterprise, real estate is almost always one of the top three operational expenses—standing alongside payroll and core IT infrastructure. Yet historically, corporate real estate (CRE), legal teams, finance departments, and facility managers operated in completely disconnected silos. Legal stored lease agreements in file cabinets or document management drives; finance tracked payments in spreadsheets; facility managers maintained floor plans in CAD software; and workplace managers had zero visibility into whether physical spaces were actually adhering to contractual terms.

**ServiceNow Workplace Lease Administration (WLA)** bridges this gap. Part of the **Workplace Service Delivery (WSD)** suite, Lease Administration connects contractual real estate obligations directly to your physical CMDB locations, campus buildings, operational services, and employee space experiences.

In this lesson, you will discover why modern organizations rely on Workplace Lease Administration, explore its core data model, understand key personas, and learn how ServiceNow's 2026 releases (featuring **Otto AI** and **Integrated Facilities Management**) revolutionize the way enterprises manage global real estate portfolios.

---

## Why Modern Organizations Need Workplace Lease Administration

The post-pandemic shift to hybrid work permanently altered how companies utilize office space. Real estate executives no longer lock into rigid 15-year leases without flexibility. Organizations need agility: downsizing surplus square footage, negotiating flexible terms, subleasing underutilized floors, and tracking critical decision dates with zero margin for error.

Consider the consequences of poor lease administration:
- **Missed Renewal/Notice Deadlines:** Missing a 180-day non-renewal notification window can trigger an automatic 3-to-5-year lease extension, costing millions of dollars in unwanted commitments.
- **Overpaying Operating Expenses:** Landlords bill Common Area Maintenance (CAM), insurance, and property taxes. Without centralized tracking of agreed caps and audit rights, tenants routinely overpay by 5% to 15% annually.
- **Inaccurate Space Accounting (ASC 842 / IFRS 16):** Global accounting standards mandate that all operating leases appear on corporate balance sheets as Right-of-Use (ROU) assets and corresponding lease liabilities. Inaccurate lease data directly risks audit failure.
- **Disconnected Employee Operations:** When workplace operations teams don't know when a building lease expires, they risk scheduling major facility renovations or onboarding teams onto spaces scheduled for surrender.

> 💡 **Key Takeaway:** ServiceNow Workplace Lease Administration is not merely a digital filing cabinet for PDF agreements; it is an active operational engine that aligns legal contracts with physical spaces, service providers, financial schedules, and daily facilities workflows.

---

## Core Pillars of Workplace Lease Administration

ServiceNow structures Lease Administration across five foundational pillars:

```mermaid
flowchart TD
    A[Workplace Lease Administration] --> B[Contract Management]
    A --> C[Physical Space Mapping]
    A --> D[Asset & Service Alignment]
    A --> E[Financial & Critical Dates]
    A --> F[Otto AI & Automation]
    
    B --> B1[Master Leases, Amendments & Clauses]
    C --> C1[Campuses, Buildings, Floors & Rooms]
    D --> D1[Base Building vs Tenant FF&E & Utilities]
    E --> E1[Rent Escalations, CAM, Renewal Deadlines]
    F --> F1[GenAI Lease Abstraction & Predictive Alerts]
```

### 1. Contract & Amendment Centralization
Centralizes full lease agreements, exhibits, side letters, commencement certificates, and amendments. Every modification preserves a complete audit trail of what was agreed, who authorized it, and when terms took effect.

### 2. Granular Physical Space Mapping
Unlike generic contract repositories, ServiceNow links lease records directly to the physical workplace location hierarchy:
- **Campus / Property** (`sn_wsd_core_campus`)
- **Building** (`sn_wsd_core_building`)
- **Floor** (`sn_wsd_core_floor`)
- **Space / Room / Desk** (`sn_wsd_core_space`)

This allows workplace planners to compare **Rentable Area (RSF)** vs. **Usable Area (USF)** vs. **Allocated Space** across business units in real time.

### 3. Asset & Service Alignment
Leases specify who owns and maintains equipment within the premises. ServiceNow tracks:
- **Base Building Assets:** Chiller plants, passenger elevators, roof membranes (Landlord maintained).
- **Tenant Improvements (TI):** Specialty lighting, boardroom AV systems, kitchenettes (Tenant maintained).
- **Lease Services:** Janitorial, waste management, security patrols, and HVAC operation hours.

### 4. Critical Dates & Milestone Notification Engine
Proactively tracks commencement dates, rent step increases, option notification windows, and expiration dates. Automated alerts prevent missed options to renew, expand, or terminate.

### 5. Otto AI & Xanadu Intelligent Document Processing
In the 2026 releases, **Otto AI** (powered by Now Assist GenAI) can ingest 100-page unstructured lease PDFs, automatically extract key terms (commencement, base rent, escalation percentages, notification windows, security deposits), and draft ServiceNow lease records for manager approval.

---

## Core Roles and Permissions

Access to Lease Administration is governed by role-based access control (RBAC) to protect sensitive commercial and financial information:

| Role Name | Role Identifier | Responsibilities |
| :--- | :--- | :--- |
| **Lease Administrator** | `sn_wsd_lease.admin` | Full control: configures lease settings, notification triggers, clause templates, integration connectors, and system properties. |
| **Lease Manager** | `sn_wsd_lease.manager` | Day-to-day management: creates and edits leases, inputs amendments, reconciles financial terms, and reviews milestones. |
| **Lease Viewer** | `sn_wsd_lease.viewer` | Read-only access: allows corporate real estate planners, auditors, and finance analysts to view lease terms without edit rights. |
| **Workplace Core Manager** | `sn_wsd_core.manager` | Manages physical spaces, buildings, and floors linked to the lease contracts. |

---

## Essential Data Model & Table Architecture

Workplace Lease Administration is built upon standard tables in the `sn_wsd_lease` scope, tightly integrated with the core Workplace Service Delivery tables:

| Table Name | Description | Key Relationships |
| :--- | :--- | :--- |
| `sn_wsd_lease_contract` | Primary lease record containing contract terms, parties, dates, and status. | Extends `ast_contract` or standalone lease contract base. |
| `sn_wsd_lease_space` | Junction table mapping specific leased areas to physical spaces. | Links `sn_wsd_lease_contract` to `sn_wsd_core_space` or `sn_wsd_core_floor`. |
| `sn_wsd_lease_asset` | Tracks assets included under or bound to the lease agreement. | Links `sn_wsd_lease_contract` to `alm_asset` or `sn_wsd_core_workplace_asset`. |
| `sn_wsd_lease_service` | Captures operational services (cleaning, HVAC, security) tied to the lease. | References `sn_wsd_lease_contract` and vendor companies (`core_company`). |
| `sn_wsd_lease_clause` | Stores specific legal clauses (Option to Renew, ROFR, Early Termination). | Child of `sn_wsd_lease_contract`. |
| `sn_wsd_lease_milestone` | Tracks critical milestone dates and notification triggers. | Driven by Flow Designer and Scheduled Script Executions. |

---

## Real-World Implementation Scenario

### Context
A global technology consultancy leases a 5-floor regional headquarters in Chicago comprising 125,000 RSF. The lease contract has an expiration date of December 31, 2027, with a critical **Option to Terminate early** at the end of Year 5 (December 31, 2026), subject to giving the landlord **at least 270 days prior written notice**.

### The Challenge
If the CRE team misses the notice deadline of April 5, 2026, the early break option lapses, binding the company to an additional two years of rent totaling $6.2 million.

### The ServiceNow WLA Solution
1. **Contract Ingestion:** The Chicago lease is stored in `sn_wsd_lease_contract`, with spaces mapped across floors 10 through 14.
2. **Clause Tracking:** An **Early Termination Clause** record is configured with a Notice Due Date calculated as `2026-04-05`.
3. **Automated Milestone Flow:**
   - **T-365 Days:** Notification sent to the Corporate Real Estate Director and VP of Workplace.
   - **T-270 Days (Critical):** High-priority governance task generated in Workplace Central for the Executive CRE committee to confirm whether to exercise the break.
   - **Space Scenario Link:** If the break option is selected, ServiceNow Space Planning automatically flags floors 10–14 as scheduled for decommissioning, blocking future permanent employee seat allocations.

---

## Technical Example: Server-Side Lease Milestone Audit

The following scoped script demonstrates how a developer or system administrator can query active leases approaching critical notification dates to generate proactive system alerts:

```javascript
// Scoped GlideRecord script: Audit Upcoming Lease Renewal & Break Milestones
(function auditUpcomingLeaseMilestones() {
    var notificationWindowDays = 90;
    var gdtToday = new GlideDateTime();
    var gdtFuture = new GlideDateTime();
    gdtFuture.addDaysUTC(notificationWindowDays);

    var leaseGr = new GlideRecord('sn_wsd_lease_contract');
    leaseGr.addQuery('state', 'active');
    leaseGr.addQuery('notice_date', '>=', gdtToday.getDate());
    leaseGr.addQuery('notice_date', '<=', gdtFuture.getDate());
    leaseGr.query();

    var alertCount = 0;
    while (leaseGr.next()) {
        gs.info('[WLA Audit] Lease {0} ({1}) notice deadline is approaching: {2}', 
            leaseGr.getValue('number'), 
            leaseGr.getValue('short_description'), 
            leaseGr.getValue('notice_date')
        );

        // Fire event to trigger notification or Flow Designer action
        gs.eventQueue('sn_wsd_lease.notice_approaching', leaseGr, leaseGr.getValue('assigned_to'), leaseGr.getValue('notice_date'));
        alertCount++;
    }

    gs.info('[WLA Audit Completed] Total leases flagged for urgent review: ' + alertCount);
})();
```

---

## Summary and Next Steps

Workplace Lease Administration shifts real estate management from reactive spreadsheet firefighting into an automated, data-driven discipline. By anchoring contractual terms directly to CMDB physical entities, organizations protect capital, streamline audits, and empower workplace leaders to make proactive portfolio decisions.

In the next lesson, we will explore **Workplace Leases** in depth, examining how leases connect to complex property hierarchies and multi-tenant structures.
