# Space Changes and Reconfigurations

While **Move Management** focuses on shifting people between existing desks, the physical workplace itself is never static. Walls are knocked down, conference rooms are carved into private acoustic pods, and entire floors are re-zoned from dedicated cubicles into agile, hybrid team neighborhoods.

In ServiceNow Workplace Service Delivery, **Space Changes** refer to altering the functional, structural, or operational attributes of physical spaces within the **Workplace Core** data model (`sn_wsd_core_space`).

Understanding how to govern and execute space changes ensures that your digital floor plans, reservation catalogs, and capacity metrics always mirror the physical reality on the ground.

---

## People Moves vs. Space Changes

It is important to clearly delineate between these two operational concepts:

```
┌─────────────────────────────────┐       ┌─────────────────────────────────┐
│          People Move            │       │          Space Change           │
├─────────────────────────────────┤       ├─────────────────────────────────┤
│ • Focus: The Occupant / User    │       │ • Focus: The Physical Space     │
│ • Changes: Primary User field   │       │ • Changes: Space Type, Capacity,│
│   on existing space records     │       │   Neighborhood, Boundaries      │
│ • Example: Moving Alex from     │       │ • Example: Converting Desk 301  │
│   Desk 201 to Desk 305          │       │   into a 2-person Huddle Pod    │
│ • Tool: sn_wsd_move             │       │ • Tool: sn_wsd_core / Mapping   │
└─────────────────────────────────┘       └─────────────────────────────────┘
```

---

## Common Types of Space Changes

Workplace teams routinely perform five major categories of space alterations:

| Category | Description | Example |
| :--- | :--- | :--- |
| **1. Space Type Reclassification** | Changing the booking or usage paradigm of an existing space. | Changing 40 desks from `Dedicated Seating` to `Hot Desk (Reservable Flex)`. |
| **2. Neighborhood Realignment** | Expanding, shrinking, or reassigning zone boundaries between departments. | Allocating 15 desks from Finance to the expanding AI Research squad. |
| **3. Space Consolidation / Splitting** | Combining multiple smaller spaces into a large unit, or subdividing a large room. | Merging two adjacent 4-person focus rooms into a single 10-person presentation suite. |
| **4. Maintenance / Decommissioning** | Taking a space offline temporarily or permanently for remodeling or structural work. | Marking Floor 2 East Wing as `Under Renovation` for six months. |
| **5. Capacity & Sharing Ratio Adjustment** | Adjusting maximum room occupancy or hybrid desk-sharing ratios. | Updating a training room capacity from 24 to 30 following furniture upgrades. |

---

## The Space Change Lifecycle

Space alterations carry serious downstream implications for fire safety codes, HVAC balancing, IT cabling, and department chargebacks. Therefore, ServiceNow subjects space reconfigurations to a rigorous lifecycle:

```mermaid
flowchart TD
    Req[Space Change Proposed\nArchitect / Dept Head] --> Plan[Scenario & Impact Analysis\nCheck active bookings & assets]
    Plan --> Appr{Facilities & Safety Approval}
    Appr -->|Rejected| Deny[Request Closed / Withdrawn]
    Appr -->|Approved| Freeze[Space Freeze & Reservation Lock]
    Freeze --> Work[Work Orders / Renovation\nCAD / BIM Sync]
    Work --> Validate[Physical Audit & Asset Verification]
    Validate --> Live[Publish to Live Inventory\nUpdate Indoor Maps]
```

### 1. Proposal & Scoping
A department head requests additional collaborative space, or the real estate team identifies an underutilized wing using occupancy sensor analytics.

### 2. Impact Analysis
Before any physical tools are lifted, the Space Planner uses ServiceNow to evaluate:
- **Active Reservations**: How many future reservations will be disrupted if these rooms are converted?
- **Current Permanent Occupants**: Which employees must be relocated before demolition begins?
- **Assets Attached to Space**: What AV gear, monitors, or furniture need to be inventoried or repurposed?

### 3. Space Freeze & Reservation Lock
The affected spaces are marked with a status of `Planning` or `Renovation Hold`. The reservation engine automatically prevents users from booking them beyond the renovation start date.

### 4. CAD / BIM Floor Plan Synchronization
When physical architectural modifications occur, new AutoCAD (`.dwg`) or Revit BIM drawings are uploaded via **Workplace Indoor Mapping**. ServiceNow maps polygon boundaries to updated space records while preserving historical analytics.

### 5. Final Publishing to Production Inventory
Once facilities inspects and signs off on the physical work, the new space records transition to `Available`, instantly appearing in the Employee Center reservation catalog and indoor wayfinding maps.

---

## Technical Configuration: Auditing and Updating Space Types

When converting spaces in bulk (for instance, converting a bank of dedicated desks to hybrid reservable desks), an administrator or automated flow updates the records while cleaning up any lingering assignments:

```javascript
// Server-Side Script: Convert Dedicated Desks to Reservable Flex Desks
(function reclassifySpacesToFlex(floorSysId, departmentSysId) {
    var spaceGr = new GlideRecord('sn_wsd_core_space');
    spaceGr.addQuery('floor', floorSysId);
    spaceGr.addQuery('department', departmentSysId);
    spaceGr.addQuery('space_type', 'dedicated_desk');
    spaceGr.query();

    var updatedCount = 0;
    while (spaceGr.next()) {
        // 1. Remove permanent occupant linkage if vacant
        if (spaceGr.getValue('occupancy_status') === 'vacant') {
            spaceGr.setValue('space_type', 'reservable_desk');
            spaceGr.setValue('reservable', true);
            spaceGr.setValue('allow_recurring_reservations', true);
            spaceGr.setValue('cleaning_interval_hours', 4);
            spaceGr.update();
            updatedCount++;
        } else {
            gs.warn('Cannot convert occupied space ' + spaceGr.getValue('name') + 
                    '. Relocate occupant first.');
        }
    }

    gs.info('Space Reclassification Complete: ' + updatedCount + ' desks converted to Reservable Flex.');
})('f7d98341db0033008a98f1351d961912', '221db3700a0a0b99000b8d8cd5d26c1d');
```

---

## Real-World Case Study: Transforming a Traditional Corporate Floor

**Organization**: Metro Premier Legal Partners  
**Location**: 14th Floor, Manhattan Headquarters  
**The Mandate**: Transition from 60 private partner offices to a dynamic modern legal workspace featuring 20 hybrid partner suites, 35 flex desks, 4 soundproof teleconference pods, and a centralized client hospitality lounge.

### Implementation Steps in ServiceNow WSD:
1. **Scenario Planning**: The Workplace Planner imported the proposed architectural layout into ServiceNow Scenario Planning to model utilization forecasts before committing construction funds.
2. **Occupant Relocation Wave**: Move Management triggered 42 move cases, relocating associates and paralegals to temporary flex neighborhoods on the 12th floor during construction.
3. **Asset Decoupling**: Workplace Asset Management tracked the decommissioning of legacy mahogany desks and the procurement of 25 standardized Herman Miller ergonomic workstations and 4 Zoom Rooms AV kits.
4. **Indoor Map CAD Sync**: Facilities uploaded the revised `.dwg` CAD layer directly into Workplace Indoor Mapping. ServiceNow automatically generated the new space polygons, assigned room numbers, and synced Points of Interest (POIs).
5. **Go-Live**: On opening day, the 14th Floor went live in Employee Center. Attorneys tapped their phones to reserve phone pods or check into hybrid partner offices with interactive indoor navigation.

---

## Best Practices for Space Changes

> [!IMPORTANT]
> **Never Delete Space Records**: When physical spaces are dismantled or remodeled, do not delete their records in `sn_wsd_core_space`. Instead, mark them `Retired` or `Decommissioned`. Deleting space records destroys historical utilization metrics, incident audit trails, and financial depreciation records.

> [!TIP]
> **Automate Wayfinding Updates**: Whenever a space change modifies room names or functions, verify that the **Point of Interest (POI)** records in Workplace Indoor Mapping are updated. Otherwise, employees navigating via Now Mobile might follow outdated turn-by-turn directions.

---

## Summary

Space changes provide the structural flexibility modern organizations need to continually reinvent their physical environments. By keeping the digital representation of your real estate tightly aligned with physical modifications, ServiceNow ensures smooth operations, accurate reporting, and superior employee experiences.

In the next lesson, we will tie these workflows together by exploring the full **Move Lifecycle**.
