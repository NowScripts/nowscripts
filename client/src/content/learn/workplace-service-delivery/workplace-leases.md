# Workplace Leases

In ServiceNow Workplace Service Delivery (WSD), a **Workplace Lease** is the foundational entity that bridges legal real estate contracts with physical spaces in your enterprise. While a legal department views a lease as a binding contract full of indemnities and financial stipulations, a Workplace Manager views a lease as the governing container that dictates which buildings, floors, rooms, and desks the company can occupy, maintain, and assign to employees.

Understanding how to model workplace leases accurately is essential for calculating cost per seat, tracking occupancy densities, planning space relocations, and ensuring compliance across your global real estate portfolio.

---

## Conceptual Model: Contract vs. Physical Lease

To master Workplace Lease Administration, it is important to distinguish between the **Contract Document** and the **Workplace Lease Instance**:

- **The Contract (`ast_contract` / `sn_wsd_lease_contract`):** The legal document detailing the parties (Lessor/Landlord and Lessee/Tenant), governing law, insurance requirements, default clauses, and signature blocks.
- **The Workplace Lease:** The operational manifestation of that contract inside ServiceNow. It details how square footage is carved out across buildings and floors, who pays the utility bills, which cost centers absorb the real estate costs, and how daily workplace services are delivered.

```mermaid
erDiagram
    LEGAL_CONTRACT ||--o{ WORKPLACE_LEASE : "governs"
    WORKPLACE_LEASE ||--o{ LEASE_SPACE : "allocates"
    WORKPLACE_LEASE ||--o{ LEASE_ASSET : "includes"
    WORKPLACE_LEASE ||--o{ LEASE_SERVICE : "provides"
    LEASE_SPACE }|--|| CORE_BUILDING : "situated in"
    LEASE_SPACE }|--|| CORE_FLOOR : "spans"
    LEASE_SPACE }|--o{ CORE_SPACE : "contains"
```

---

## Common Types of Workplace Leases

ServiceNow supports diverse commercial lease structures commonly encountered across enterprise portfolios:

### 1. Full Service Gross (FSG) Leases
In a Full Service Gross lease, the tenant pays a lump sum base rent. The landlord is responsible for paying all building operating expenses, including property taxes, building insurance, structural repairs, common area cleaning, and base utilities.
- **ServiceNow Impact:** Few separate lease service records needed; operating expenses are bundled directly into the primary lease line item.

### 2. Triple Net (NNN) Leases
Common in freestanding corporate campuses or single-tenant buildings. The tenant pays a lower base rent, but is directly responsible for all three "nets":
1. Property taxes
2. Property and casualty insurance
3. Common Area Maintenance (CAM) and building maintenance
- **ServiceNow Impact:** Granular lease service and maintenance tracking is required. Tenant facilities teams manage maintenance schedules, vendor contracts, and utility metering directly inside ServiceNow.

### 3. Modified Gross Leases
A hybrid model where the tenant and landlord negotiate an agreed split of operating expenses. For example, the landlord covers exterior maintenance and taxes, while the tenant pays electric, janitorial, and routine interior maintenance.

### 4. Subleases
When a company leases space from an existing primary tenant rather than the building owner. 
- In ServiceNow, your organization can be either:
  - **The Subtenant:** Leasing surplus space from another enterprise.
  - **The Sublandlord:** Leasing out your own unused floors to generate revenue and offset holding costs.

### 5. Flexible & Coworking Agreements
With the rise of on-demand workspace providers (such as WeWork or Regus), companies often hold flexible short-term memberships (1 to 12 months) for remote hubs. ServiceNow models these as agile workplace leases with rolling review milestones.

---

## Key Lease Space Metrics: RSF vs. USF and the Loss Factor

Real estate square footage is not measured like a simple room. ServiceNow tracks both **Rentable** and **Usable** metrics:

| Metric | Full Name | Definition in ServiceNow WSD |
| :--- | :--- | :--- |
| **USF** | Usable Square Feet | The actual physical space occupied by the tenant, bounded by the interior walls of office suites, private conference rooms, and private corridors. |
| **RSF** | Rentable Square Feet | The USF plus the tenant’s pro-rata share of shared building core spaces (lobbies, public restrooms, mechanical shafts, elevator banks). Rent is calculated on RSF. |
| **Loss Factor (Load Factor)** | Core Load Ratio | The percentage difference between RSF and USF: `Loss Factor = (RSF - USF) / RSF`. A typical commercial building has a loss factor between 12% and 18%. |

> ⚠️ **Important:** When linking physical spaces (`sn_wsd_core_space`) to a lease, the sum of room areas represents **USF**, while your lease contract specifies **RSF**. ServiceNow Lease Administration prevents confusion by allowing both metrics to coexist without skewing desk capacity ratios.

---

## Anatomy of a Workplace Lease Record

When you open a lease record in ServiceNow, the following key attributes govern its behavior:

1. **Identification & Parties:**
   - **Lease Number:** Auto-generated unique identifier (e.g., `LSE0001042`).
   - **Landlord / Lessor:** Reference to the vendor company (`core_company`).
   - **Tenant Entity:** The internal legal entity or operating subsidiary holding the lease.
   - **Primary Contact / Property Manager:** Direct contact information for landlord notices.

2. **Critical Milestones & Timeline:**
   - **Lease Execution Date:** The date the agreement was formally signed.
   - **Possession / Handover Date:** The date the tenant gained physical keys to begin tenant improvements (TI).
   - **Rent Commencement Date:** The date monthly rent payments officially begin (often 3 to 6 months after handover due to rent-free abatement periods).
   - **Lease Expiration Date:** The legal termination date of the current term.

3. **Financial Summary:**
   - **Base Rent & Escalation:** Monthly base rent with automated annual increases (e.g., fixed 3.0% annual increase or CPI-indexed).
   - **Security Deposit / Letter of Credit (LOC):** Escrowed capital held by the landlord.
   - **Cost Center / Business Unit Allocation:** Primary financial cost center debited for monthly obligations.

4. **Associated Physical Assets and Spaces:**
   - Related lists containing all linked buildings, floors, rooms, and landlord-provided equipment.

---

## The Workplace Lease State Machine

A workplace lease flows through a standardized lifecycle within ServiceNow:

```mermaid
stateDiagram-v2
    [*] --> Draft : Created manually or via Otto AI
    Draft --> UnderReview : Submitted for Legal/Finance review
    UnderReview --> Approved : All stakeholder approvals received
    Approved --> Active : Commencement date reached
    Active --> UnderRenegotiation : Amendment or option exercised
    UnderRenegotiation --> Active : Amendment executed
    Active --> PendingSurrender : Notice to vacate served
    PendingSurrender --> Expired : Term ended & space surrendered
    Active --> Terminated : Early break option exercised
    Expired --> [*]
    Terminated --> [*]
```

- **Draft:** Lease data is being entered, uploaded, or parsed by AI.
- **Under Review:** Routed to Legal, Corporate Real Estate, and Financial Controllers for approval.
- **Approved / Ready:** Contract is fully executed; waiting for the physical possession date.
- **Active:** The space is occupied, rent is active, and facilities operations are running.
- **Pending Surrender / Renewal:** The critical decision window is open; options to renew or vacate are in progress.
- **Expired / Terminated:** All financial reconciliation is complete, the make-good inspection is passed, and space records are archived.

---

## Real-World Scenario: Space Rationalization in Austin, TX

### The Scenario
A fast-growing fintech company leases 3 full floors (Floors 4, 5, and 6) totaling 60,000 RSF in Austin, Texas, under a single master lease. Following a company-wide shift to a 3-day hybrid schedule, badging data reveals that Floor 6 has an average occupancy of only 14%.

### The Strategy
The CRE team decides to:
1. Retain Floors 4 and 5 for core operations.
2. Sublease Floor 6 (20,000 RSF) to an external logistics software startup for a 3-year term.

### Implementation in ServiceNow:
1. **Master Lease Setup:** Master Lease `LSE000980` remains active, with the company as the primary Lessee.
2. **Sublease Record Creation:** A child Sublease record `SBL0000102` is created, linking the fintech company as Sublandlord and the logistics startup as Subtenant.
3. **Space Re-allocation:** In `sn_wsd_lease_space`, Floor 6 is detached from the primary internal cost center and reassigned to the Sublease record.
4. **Access & Visitor Integration:** Floor 6 badge readers are partitioned in the physical access control system (PACS) integration, and visitor check-in flows in Workplace Central are segregated to maintain tenant privacy and building security.

---

## Developer Script: Space Allocation & RSF Discrepancy Checker

When configuring leases, administrators often need to verify that the physical usable area mapped in ServiceNow matches the contractual expectations from the lease agreement. The following background script validates RSF vs. USF totals across leased floors:

```javascript
// Scoped Script: Check RSF vs Total Mapped USF for Active Leases
(function checkLeaseSpaceAlignment() {
    var leaseGr = new GlideRecord('sn_wsd_lease_contract');
    leaseGr.addQuery('state', 'active');
    leaseGr.query();

    while (leaseGr.next()) {
        var leaseId = leaseGr.getValue('sys_id');
        var leaseNum = leaseGr.getValue('number');
        var contractedRsf = parseFloat(leaseGr.getValue('rentable_area') || 0);

        // Sum the usable area of all spaces mapped to this lease
        var spaceJunctionGr = new GlideRecord('sn_wsd_lease_space');
        spaceJunctionGr.addQuery('lease', leaseId);
        spaceJunctionGr.query();

        var totalUsf = 0;
        var spaceCount = 0;

        while (spaceJunctionGr.next()) {
            var spaceGr = spaceJunctionGr.space.getRefRecord();
            if (spaceGr.isValidRecord()) {
                totalUsf += parseFloat(spaceGr.getValue('usable_area') || 0);
                spaceCount++;
            }
        }

        var lossFactor = contractedRsf > 0 ? (((contractedRsf - totalUsf) / contractedRsf) * 100).toFixed(2) : 0;

        gs.info('[Lease Audit] Lease: {0} | Spaces: {1} | Contract RSF: {2} sq ft | Mapped USF: {3} sq ft | Calc Load Factor: {4}%',
            leaseNum, spaceCount, contractedRsf, totalUsf, lossFactor
        );

        if (totalUsf > contractedRsf) {
            gs.warn('[Lease Discrepancy] Lease {0} has USF greater than contracted RSF! Verify floor plan polylines.', leaseNum);
        }
    }
})();
```

---

## Summary and Next Steps

Workplace Leases serve as the critical architectural bridge between commercial real estate obligations and everyday workplace management. By capturing lease types, area calculations (RSF vs. USF), and lifecycles in ServiceNow, organizations ensure both financial precision and space efficiency.

In the next lesson, we will focus on **Lease Contracts**, diving into amendment structures, option tracking, and GenAI-powered lease abstraction.
