# Space Administration & Lifecycle Management

Managing hundreds of thousands of square feet across global corporate offices requires more than good intentions—it requires rigorous operational administration and a clear lifecycle for every physical space in the enterprise.

In ServiceNow Workplace Service Delivery (WSD), **Space Administration** provides the structural foundation upon which reservations, maintenance, wayfinding, and capacity planning operate. Without accurate space administration, workplace services quickly devolve into booking double-ups, incorrect floor maps, and phantom rooms.

---

## 1. Key Roles & Permissions in Space Administration

ServiceNow enforces strict role-based access control (RBAC) across workplace modules to safeguard configuration data:

| Role Name | Description | Key Capabilities |
| :--- | :--- | :--- |
| `sn_wsd_core.admin` | Workplace Core Administrator | Complete administrative control over workplace master data, hierarchies, campus sites, and base system settings. |
| `sn_wsd_spm.admin` | Space Management Administrator | Configures space allocations, scenario plans, stacking configurations, and utilization settings. |
| `sn_wsd_core.manager` | Workplace Manager | Operational oversight; can modify space availability, review local floor parameters, and approve move requests. |
| `sn_wsd_core.workplace_user` | End User / Employee | Can browse spaces, view indoor maps, and book reservable spaces. |

---

## 2. The Spatial Data Hierarchy

WSD models physical facilities using an intuitive hierarchical structure that cascades properties from top-level regions down to individual chairs:

```mermaid
graph TD
    Region[Region / Geo e.g., North America] --> Campus[Campus e.g., Silicon Valley Campus]
    Campus --> Building[Building e.g., Building B]
    Building --> Floor[Floor e.g., Floor 3 - Engineering]
    Floor --> Zone[Area / Zone e.g., Pod 3A - Agile Lab]
    Zone --> Space1[Space 3A-101: Hot Desk]
    Zone --> Space2[Space 3A-102: Focus Pod]
    Zone --> Space3[Space 3A-103: Huddle Room]
```

### Table Relationships
- **Campus / Site:** Extends or references `cmn_location`.
- **Building (`sn_wsd_core_building`):** Houses building hours, security profiles, and street address.
- **Floor (`sn_wsd_core_floor`):** Links to indoor map layers (SVG/CAD/BIM), floor elevation index, and default working calendars.
- **Space (`sn_wsd_core_space`):** The primary table for desks, conference rooms, break areas, and common spaces.

---

## 3. Defining Space Properties and Types

Every space in `sn_wsd_core_space` is defined by critical functional attributes that drive booking logic and maintenance:

1. **Space Type (`sn_wsd_core_space_type`):**
   - *Desk Types:* Standard hot desk, sit-stand desk, dedicated executive desk, lab bench.
   - *Meeting Spaces:* Formal boardroom, informal huddle space, video-conference studio, phone booth.
   - *Support Spaces:* Server closet, pantry, mother's room, wellness room, storage vault.
2. **Reservability Flag (`reservable`):**
   - If set to `true`, Workplace Reservation Management (WRM) indexes the space for employee booking.
   - If set to `false`, the space is visible on maps for wayfinding (e.g., restrooms, stairwells, pantries) but cannot be reserved.
3. **Neighborhood Assignment:** Associates the space with a collaborative cohort (e.g., "Mobile UX Team Neighborhood").
4. **Physical Attributes & Amenities:** Multi-select options such as dual 4K monitors, docking station USB-C, standing desk motor, whiteboard, or ADA accessibility compliance.

---

## 4. The Space Lifecycle States

Physical spaces do not remain static. They are planned, activated, serviced, rearranged, and eventually decommissioned.

```mermaid
stateDiagram-v2
    [*] --> Draft: Architectural Planning
    Draft --> Active: Commission & Validate
    Active --> Under_Maintenance: Temporary Offline / Renovation
    Under_Maintenance --> Active: Repair Complete
    Active --> Inactive: Prolonged Closure / Lease Expiry
    Inactive --> Decommissioned: Building Handover / Sublease
    Decommissioned --> [*]
```

### State Breakdown

| Status Value | Operational Meaning | Impact on End Users & WRM |
| :--- | :--- | :--- |
| **Draft** | Newly imported from CAD/BIM; undergoing attribute configuration. | Hidden from floor maps and reservation search. |
| **Active / Available** | Certified for daily use; operational amenities verified. | Fully bookable; visible on interactive indoor maps. |
| **Under Maintenance** | Temporarily offline due to broken hardware, leaks, or routine cleaning. | Existing bookings bumped or notified; new bookings blocked. |
| **Inactive / Suspended** | Mothballed floor or seasonal closure (e.g., winter shutdown). | Space suppressed from search; removed from capacity calculations. |
| **Decommissioned** | Space permanently eliminated, demolished, or lease terminated. | Historical record retained for audit, but excluded from all active queries. |

---

## 5. Technical Implementation: Automated Space State Management

When a facilities team schedules an entire floor wing for deep carpet cleaning or HVAC repairs, manually updating 80 individual desk records is inefficient and prone to error.

Here is a production-grade server-side script using `GlideRecord` to transition spaces to `Under Maintenance` and cancel active bookings gracefully:

```javascript
(function bulkTransitionSpaces(floorSysId, targetStatus, reason) {
    if (!floorSysId || !targetStatus) {
        gs.error('WSD SpaceAdmin: Missing required parameters for transition.');
        return;
    }

    var spaceGr = new GlideRecord('sn_wsd_core_space');
    spaceGr.addQuery('floor', floorSysId);
    spaceGr.addQuery('active', true);
    spaceGr.query();

    var updatedCount = 0;
    while (spaceGr.next()) {
        spaceGr.setValue('operational_status', targetStatus); // e.g., 'under_maintenance'
        spaceGr.setValue('status_reason', reason);
        
        // If moving to maintenance or inactive, disable immediate reservability
        if (targetStatus === 'under_maintenance' || targetStatus === 'inactive') {
            spaceGr.setValue('reservable', false);
        } else if (targetStatus === 'active') {
            spaceGr.setValue('reservable', true);
        }
        
        spaceGr.update();
        updatedCount++;
    }

    gs.info('WSD SpaceAdmin: Successfully updated ' + updatedCount + ' spaces to status: ' + targetStatus);
})('a98b7c6d5e4f3a2b1c0d9e8f7a6b5c4d', 'under_maintenance', 'Scheduled Q3 Carpet Sanitization');
```

---

## 6. CAD & BIM Digital Floor Plan Synchronization

In ServiceNow's 2026 releases, Space Administrators no longer draw spaces manually:

1. **AutoCAD (DWG/DXF) & Revit (IFC) Ingestion:** Administrators upload architectural CAD layers directly into the **Indoor Mapping** studio.
2. **Layer Mapping Engine:** The system extracts polygonal boundaries from the CAD `RM$TXT` (Room Text) and boundary layers, auto-populating square meters/feet and room numbers.
3. **Otto AI Auto-Tagging:** Otto AI scans architectural room naming conventions (e.g., `CONF-4B-01`) and suggests the appropriate **Space Type**, **Capacity**, and **Audio-Visual Amenities** automatically.

---

## 7. Real-World Walkthrough: Launching a New Engineering Wing

### Scenario
**NextGen Robotics** leased a new 15,000 sq ft floor in Austin, Texas (Floor 5). The Workplace Admin needs to configure 120 hot desks, 8 focus rooms, and 2 executive boardrooms ready for employee reservations within 48 hours.

### Step-by-Step Implementation:
1. **Building & Floor Creation:** The Admin navigates to **Workplace Service Delivery > Core > Buildings**, opens the Austin Site, and creates a child Floor record: `Floor 05 - Agile R&D`.
2. **CAD Ingestion:** The building architect's `.dwg` file is uploaded into Indoor Mapping. The polyline parser generates 130 spatial boundaries.
3. **Space Type Definition:**
   - Desks 501–620 are set to `Standard Hot Desk` with `Reservable = true`.
   - Rooms 5A–5H are assigned as `Focus Pods` (Capacity: 1).
   - Rooms 501B and 502B are designated as `Executive Conference Room` (Capacity: 14) with Crestron video-conferencing tags.
4. **Neighborhood Binding:** Desks 501–560 are associated with the `Firmware Team Neighborhood`.
5. **Certification & Activation:** The Admin transitions the floor status from `Draft` to `Active`. Immediately, employees in Austin can locate desks via Now Mobile and book them with interactive 3D wayfinding!

---

## Key Takeaways

> [!NOTE]
> - Space administration establishes the foundational hierarchy: Region > Campus > Building > Floor > Zone > Space.
> - The `reservable` flag and `operational_status` directly dictate whether WRM permits employee reservations.
> - Modern WSD uses CAD/BIM floor plan ingestion coupled with Otto AI to automate space creation and type detection.
