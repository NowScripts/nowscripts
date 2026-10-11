# Lease Spaces & Lease Assets

When an organization signs a commercial real estate lease, it does not merely acquire an abstract legal contract—it takes custody of physical real estate, square footage, structural components, and high-value equipment. 

In ServiceNow Workplace Service Delivery (WSD), **Lease Spaces** and **Lease Assets** are the specialized bridge entities that map legal lease contracts directly to physical floor plans, rooms, workstations, infrastructure systems, and furniture inventory.

Without this granular alignment, organizations struggle with chargeback allocations, risk performing unauthorized alterations on landlord-owned equipment, or incur heavy financial penalties during lease surrender by neglecting "make-good" restoration covenants.

---

## The Relational Architecture

The architecture connecting contracts to physical spaces and workplace assets is illustrated below:

```mermaid
flowchart TD
    Contract[sn_wsd_lease_contract<br/>Lease Contract] -->|allocates| LeaseSpace[sn_wsd_lease_space<br/>Leased Space Allocation]
    Contract -->|includes| LeaseAsset[sn_wsd_lease_asset<br/>Leased / Bound Asset]

    LeaseSpace -->|references| CoreFloor[sn_wsd_core_floor<br/>Physical Floor]
    LeaseSpace -->|references| CoreSpace[sn_wsd_core_space<br/>Physical Room / Suite]
    
    LeaseAsset -->|references| AlmAsset[alm_asset / sn_wsd_core_asset<br/>Physical Asset / Equipment]
    LeaseAsset -->|located in| CoreSpace

    CoreSpace -->|generates| WorkplaceMaint[sn_wsd_maint_task<br/>Maintenance Work Orders]
    LeaseAsset -->|governs| ResponsibilityMatrix[Landlord vs Tenant Responsibility]
```

This relational model guarantees that:
1. Every physical space knows which lease contract pays for its square footage.
2. Every physical asset on the floor knows whether it is owned by the tenant, owned by the landlord, or leased from a third-party equipment vendor.
3. Every maintenance incident or work order automatically resolves to the correct responsible party (Tenant facilities vs. Landlord building engineer).

---

## Deep Dive: Lease Spaces (`sn_wsd_lease_space`)

A **Lease Space** record represents an allocated parcel of square footage linked to a specific lease contract. Rather than forcing a 1:1 link between a contract and an entire building, ServiceNow allows organizations to lease partial floors, specific suites, individual storage cages, or entire campus towers.

### Key Attributes of `sn_wsd_lease_space`:
- **Parent Lease (`lease`):** Reference to `sn_wsd_lease_contract`.
- **Physical Space Reference (`space`):** Direct reference to the space record (`sn_wsd_core_space`) or floor (`sn_wsd_core_floor`).
- **Contracted Rentable Area (RSF):** The contractual square footage for which rent is billed.
- **Measured Usable Area (USF):** The actual architectural square footage available for desks, meeting rooms, and hallways.
- **Occupying Cost Center / Business Unit:** Defines which department (e.g., Engineering, Legal, Global Sales) absorbs the real estate chargeback.
- **Space Status:** Tracks operational readiness across four standard stages:
  1. *Handed Over (Possession):* Tenant has access for construction or fit-out; rent may or may not be active.
  2. *Active / Occupied:* Fully operational, employee seating active.
  3. *Subleased:* Square footage temporarily ceded to a third party.
  4. *Surrendered / Decommissioned:* Keys returned to landlord at lease termination.

### Financial Chargebacks & Cost Allocation
In large global enterprises, corporate real estate acts as an internal service provider. The CRE department holds the master lease and uses ServiceNow Lease Spaces to distribute monthly real estate expenses to internal business units based on the square footage they occupy:

$$\text{Monthly Department Chargeback} = \frac{\text{Department Leased RSF}}{\text{Total Building Leased RSF}} \times \text{Total Monthly Building Cost}$$

---

## Deep Dive: Lease Assets (`sn_wsd_lease_asset`)

A commercial office suite contains hundreds of physical assets. Some belong to the building owner, some were installed by the tenant, and some are rented from specialized leasing firms. 

ServiceNow **Lease Assets** classify every physical asset into one of three essential categories:

```mermaid
pie title Asset Ownership Breakdown in a Leased Facility
    "Landlord Base Building Assets (Chillers, Elevators, Life Safety)" : 45
    "Tenant Improvement Capital Assets (Demountable Walls, AV, Cabling)" : 35
    "Leased FF&E (Rented Ergonomic Chairs, Copiers, Water Dispensers)" : 20
```

### 1. Base Building Assets (Landlord-Owned)
- **Examples:** Central HVAC air handlers, structural columns, chilled water risers, primary electrical switchgear, passenger elevators, core fire suppression sprinklers.
- **Maintenance Model:** Landlord is strictly responsible. Tenant staff are forbidden from opening panels or performing repairs.
- **ServiceNow Behavior:** When a defect is logged against a base building asset, ServiceNow creates an external landlord service case rather than dispatching an internal technician.

### 2. Tenant Improvements (TI) & Tenant Capital Assets
- **Examples:** Custom acoustic ceiling clouds, supplemental server room CRAC (Computer Room Air Conditioning) units, boardroom telepresence video walls, cafeteria espresso machines, demountable glass office walls.
- **Maintenance Model:** Tenant’s facilities management (IFM) team or tenant-hired contractors are fully responsible.
- **Restoration Obligation:** Leases frequently stipulate whether these assets become the property of the landlord at surrender or must be removed by the tenant.

### 3. Leased FF&E (Furniture, Fixtures & Equipment)
- **Examples:** High-volume multi-function printers, modular workstation systems, rented indoor botanical plants.
- **Maintenance Model:** Third-party leasing vendor maintains the units under a separate operating service contract.

---

## The Maintenance Responsibility Matrix

One of the greatest operational friction points in facility management is determining who pays when something breaks in a leased suite. ServiceNow eliminates ambiguity through the **Responsibility Matrix**:

| Equipment / System | Typical Owner | Maintenance Responsible Party | Escalation Path in ServiceNow |
| :--- | :--- | :--- | :--- |
| **Main Building HVAC Chiller** | Landlord | Landlord Building Management | Workplace Central -> Landlord Case Portal |
| **Server Room Supplemental AC Unit** | Tenant | Tenant Internal Facilities Team | Workplace Work Order -> Internal HVAC Specialist |
| **Suite Entry Automatic Doors** | Landlord | Landlord Property Management | Landlord Service Request with SLA tracking |
| **Custom Boardroom Motorized Shades** | Tenant | Tenant AV/Facilities Team | Vendor Work Order dispatched to shade installer |
| **Common Area Restroom Plumbing** | Landlord | Landlord Janitorial / Engineering | Landlord Maintenance Request |
| **Private Executive Kitchen Dishwasher** | Tenant | Tenant Workplace Operations | Facilities General Work Order |

---

## Lease End Decommissioning: Make-Good Obligations

When a lease contract reaches its termination date, the tenant rarely just hands over the keys and walks away. Almost all commercial leases contain a **"Make-Good" or Restoration Covenant**, which requires the tenant to return the physical space to its original "base building condition" (warm shell).

### How ServiceNow Automates Make-Good Compliance:
1. **Restoration Audit Trigger:** 90 days before lease expiry, ServiceNow triggers an automated inspection audit.
2. **Asset Flagging:** The system queries `sn_wsd_lease_asset` where `restoration_required == true`.
3. **Automated Decommissioning Tasks:** ServiceNow automatically generates move and decommissioning work orders:
   - Uninstall and warehouse tenant-owned conference room AV systems.
   - Demolish non-structural partitions added during tenancy.
   - Re-install original landlord standard ceiling tiles and lighting diffusers.
   - Decommission and safe-off supplementary data center power taps.

> ⚠️ **Important:** Failure to complete make-good restoration on time can result in the landlord holding the tenant in **Holdover**, which legally doubles the monthly rent until restoration is complete!

---

## Real-World Scenario: Law Firm Office Consolidation

### Context
A prestigious international law firm occupies three floors (Floors 18, 19, and 20) in a downtown Manhattan skyscraper. As part of a digital transformation initiative, the firm decides not to renew the lease on Floor 20 upon its expiration.

### The Challenge
Over a 10-year tenancy, Floor 20 had been extensively customized: 40 private partner offices were partitioned, 12 acoustic phone pods were bolted to the slab, and a private catering kitchen was installed. The landlord demands full restoration or will withhold the firm's $850,000 security deposit.

### The ServiceNow Solution:
1. **Asset Query:** The Facilities Director opens Workplace Central and filters `sn_wsd_lease_asset` for Floor 20.
2. **Identification:**
   - 12 Acoustic Pods: Classified as Tenant FF&E with `restoration_required = true`. Work orders generated to unbolt, flat-pack, and relocate the pods to the firm's remaining floors.
   - Private Kitchen Appliances: Assigned to Move Management to sell or auction off.
   - Base Building VAV Boxes: Flagged as Landlord property, scheduled for certified baseline airflow balancing test to prove they were returned undamaged.
3. **Outcome:** The law firm completes full restoration 14 days before lease surrender, passing landlord inspection with zero deductions from their security deposit.

---

## Technical Example: Portfolio Square Footage and Cost Center Aggregator

The following script queries all active leased spaces across an enterprise portfolio, aggregating the rentable area, usable area, and estimated monthly financial liability per cost center:

```javascript
// Scoped Script: Calculate Leased RSF, USF, and Cost Allocation by Cost Center
(function calculateCostCenterLeaseFootprint() {
    var costCenterSummary = {};

    var leaseSpaceGr = new GlideRecord('sn_wsd_lease_space');
    leaseSpaceGr.addQuery('lease.state', 'active');
    leaseSpaceGr.addQuery('status', 'active');
    leaseSpaceGr.query();

    while (leaseSpaceGr.next()) {
        var cc = leaseSpaceGr.cost_center.getDisplayValue() || 'Unassigned Cost Center';
        var rsf = parseFloat(leaseSpaceGr.getValue('rentable_area') || 0);
        var usf = parseFloat(leaseSpaceGr.getValue('usable_area') || 0);
        var leaseContract = leaseSpaceGr.lease.getRefRecord();
        var annualRentRate = parseFloat(leaseContract.getValue('rent_rate_per_sqft') || 0);

        if (!costCenterSummary[cc]) {
            costCenterSummary[cc] = {
                totalRsf: 0,
                totalUsf: 0,
                annualCost: 0,
                spaceCount: 0
            };
        }

        costCenterSummary[cc].totalRsf += rsf;
        costCenterSummary[cc].totalUsf += usf;
        costCenterSummary[cc].annualCost += (rsf * annualRentRate);
        costCenterSummary[cc].spaceCount++;
    }

    gs.info('================= LEASED FOOTPRINT BY COST CENTER =================');
    for (var center in costCenterSummary) {
        var data = costCenterSummary[center];
        var efficiency = data.totalRsf > 0 ? ((data.totalUsf / data.totalRsf) * 100).toFixed(1) : 0;
        
        gs.info('Cost Center: {0} | Count: {1} | RSF: {2} | USF: {3} | Efficiency: {4}% | Est. Annual Cost: ${5}',
            center,
            data.spaceCount,
            data.totalRsf.toLocaleString(),
            data.totalUsf.toLocaleString(),
            efficiency,
            data.annualCost.toLocaleString()
        );
    }
    gs.info('===================================================================');
})();
```

---

## Summary and Next Steps

By mapping Lease Contracts to physical **Lease Spaces** and **Lease Assets**, ServiceNow provides complete operational and financial fidelity. You gain the ability to accurately charge back real estate costs, delineate maintenance boundaries, and execute stress-free lease surrenders.

In the next lesson, we will examine **Lease Services**, exploring how building services, utility metering, and landlord SLAs are managed within Workplace Service Delivery.
