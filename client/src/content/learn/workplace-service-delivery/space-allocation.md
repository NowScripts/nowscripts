# Space Allocation & Departmental Assignment

In a traditional office, every employee had an assigned desk with their nameplate, family photos, and a desktop PC. But in the modern hybrid workplace, assigning one physical desk to one employee results in ghost towns on Mondays and Fridays, wasted budget, and inflexible real estate.

**Space Allocation** in ServiceNow Workplace Service Delivery (WSD) is the mechanism by which organizations distribute their physical footprint among departments, business units, and cost centers—striking the perfect balance between financial accountability and hybrid workforce flexibility.

---

## 1. Hard Allocation vs. Soft Allocation

ServiceNow WSD supports two fundamental allocation philosophies:

```mermaid
graph TD
    subgraph Hard_Allocation[Hard Allocation: Fixed & Dedicated]
        D1[Desk 101] --> U1[Assigned to: Sarah Jenkins]
        D2[Desk 102] --> U2[Assigned to: Marcus Chen]
        D3[Desk 103] --> U3[Assigned to: Priya Patel]
    end

    subgraph Soft_Allocation[Soft Allocation: Dynamic Neighborhoods]
        N1[Engineering Neighborhood: 40 Desks] --> T1[Assigned to: Cloud Platform Org - 65 Engineers]
        N1 -.->|Flexible Check-in| R1[1.6:1 Sharing Ratio]
    end
```

### Comparative Analysis

| Dimension | Hard Allocation (Dedicated) | Soft Allocation (Neighborhoods / Flexible) |
| :--- | :--- | :--- |
| **Assignment Target** | Specific individual user (`sys_user`). | Department (`cmn_department`), Cost Center, or Team. |
| **Utilization Rate** | Typically 35% – 50% in hybrid models. | Consistently 75% – 90% peak utilization. |
| **Desk Sharing Ratio** | Strictly **1.0 : 1** (1 employee per desk). | Dynamic **1.4 : 1 to 2.2 : 1** (agile sharing). |
| **Best Used For** | Specialized workstations (e.g., trading desks, lab benches, executive suites). | General knowledge workers, sales teams, consultants, agile software squads. |

---

## 2. Neighborhoods: The Heart of Modern Soft Allocation

A **Workplace Neighborhood** is a curated zone of desks, collaboration pods, and amenities designated for a specific department or cross-functional initiative.

### Why Neighborhoods Work:
1. **Belonging Without Rigid Seating:** Employees know which floor and wing to head to if they want to collaborate with their direct team.
2. **Dynamic Rightsizing:** If the Marketing team expands by 15 contractors for a product launch, administrators can expand the neighborhood boundary without physically knocking down walls or purchasing new furniture.
3. **Cross-Department Synergy:** Complementary departments (e.g., Product Management and UX Design) can be placed in adjacent neighborhoods to foster organic collaboration.

---

## 3. Financial Chargebacks and Cost Center Attribution

Real estate is not free. Corporate Real Estate (CRE) teams use WSD Space Allocation to calculate internal rent chargebacks based on square footage and seat counts.

### Allocation Metrics Calculated in WSD:
- **Direct Usable Area:** Square footage assigned directly to a department's desks and private offices.
- **Common Area Factor (Core Factor / Add-on Factor):** Shared zones such as cafeterias, elevator lobbies, mechanical rooms, and restrooms are prorated across all tenant departments.
- **Cost Center Mapping (`cmn_cost_center`):** Monthly lease costs, janitorial contracts, and electricity expenses are programmatically charged back to each department's operational ledger.

```
Total Billed Sq Footage = Usable Sq Footage × (1 + Building Common Area Factor)
```

---

## 4. The Data Model: Allocation Tables

ServiceNow handles space allocations through interconnected tables:

| Table Label | Table Name | Purpose |
| :--- | :--- | :--- |
| **Space Allocation** | `sn_wsd_spm_space_allocation` | Records the allocation of a space or zone to a department/cost center with effective start and end dates. |
| **Workplace Neighborhood** | `sn_wsd_core_neighborhood` | Groups spaces into named clusters assigned to organizational units. |
| **Workplace Space** | `sn_wsd_core_space` | References the current active neighborhood and primary allocation record. |
| **Cost Center** | `cmn_cost_center` | ServiceNow platform table linking spatial expenses to corporate finance. |

---

## 5. Technical Implementation: Auditing Unallocated Spaces

Unallocated spaces represent "dead capital"—real estate being leased and conditioned without generating business value. Facilities managers routinely audit floors to locate unallocated spaces.

Here is a background script to identify active spaces that currently lack any departmental allocation:

```javascript
(function findUnallocatedSpaces(buildingSysId) {
    var unallocatedSpaces = [];
    
    var spaceGr = new GlideRecord('sn_wsd_core_space');
    spaceGr.addQuery('floor.building', buildingSysId);
    spaceGr.addQuery('active', true);
    spaceGr.addNullQuery('neighborhood'); // No neighborhood assigned
    spaceGr.query();

    while (spaceGr.next()) {
        // Verify if a standalone space allocation record exists
        var allocGr = new GlideRecord('sn_wsd_spm_space_allocation');
        allocGr.addQuery('space', spaceGr.getUniqueValue());
        allocGr.addQuery('active', true);
        allocGr.query();

        if (!allocGr.hasNext()) {
            unallocatedSpaces.push({
                sys_id: spaceGr.getUniqueValue(),
                name: spaceGr.getValue('name'),
                floor: spaceGr.floor.getDisplayValue(),
                space_type: spaceGr.space_type.getDisplayValue(),
                area_sqft: spaceGr.getValue('area')
            });
        }
    }

    gs.info('Unallocated Spaces Report: Found ' + unallocatedSpaces.length + ' unassigned spaces.');
    for (var i = 0; i < unallocatedSpaces.length; i++) {
        gs.info('-> [' + unallocatedSpaces[i].floor + '] ' + unallocatedSpaces[i].name + ' (' + unallocatedSpaces[i].space_type + ')');
    }
})('4f7c2b1a8d3e5f60718293a4b5c6d7e8');
```

---

## 6. Real-World Scenario: Post-Merger Departmental Rebalancing

### The Background
**Atlas Health** acquired **BioVance Labs**, adding 350 clinical research personnel to their central campus. The facilities team needed to rebalance Floor 3 and Floor 4 without leasing an additional building.

### The Strategy in ServiceNow WSD:
1. **Baseline Assessment:**
   - Floor 3 was allocated to Sales (150 desks, but badge-ins showed an average Tuesday peak of only 65 people).
   - Floor 4 was dedicated to Human Resources and Legal (120 desks, 30% peak utilization).
2. **Transitioning to Soft Allocation:**
   - Converted Sales on Floor 3 to a **Flexible Neighborhood** with a **1.8:1 desk sharing ratio**, reducing their footprint from 150 desks to 85 desks.
   - Reallocated the remaining 65 desks on Floor 3 to the incoming BioVance Clinical Data team.
3. **Automated Neighborhood Rules:**
   - Configured WRM booking rules so Sales staff can book any desk within the `Sales Horizon Pod`, while Clinical Data researchers book within the `BioVance Agile Pod`.
4. **Financial Impact:**
   - Avoided leasing a new 20,000 sq ft satellite office, saving **$1.45M annually** in lease obligations.

---

## Best Practice Rules for Space Allocation

> 💡 **Best Practice Guidelines:**
> 1. **Default to Soft Allocations:** Except for specialized lab gear or legal compliance rooms, avoid 1:1 dedicated desk assignments.
> 2. **Review Sharing Ratios Quarterly:** Monitor actual badge and reservation data. If a neighborhood regularly hits 95% occupancy, adjust the sharing ratio or allocate additional desk clusters.
> 3. **Track Effective Dates:** Always populate `start_date` and `end_date` in `sn_wsd_spm_space_allocation` to maintain historical audit logs for corporate finance chargebacks.
