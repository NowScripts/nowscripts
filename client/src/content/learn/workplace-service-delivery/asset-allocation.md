# Workplace Asset Allocation Strategies

Once workplace assets are purchased, delivered, and barcoded, the next critical question arises: *Where do they belong, and who is entitled to use them?*

In a traditional office, equipment wandered freely. A mobile projector parked in a hallway would vanish into someone’s private office, and an ergonomic chair configured for an employee with back pain would get swapped during an evening cleaning shift.

ServiceNow Workplace Asset Management provides structured **Asset Allocation Models** that anchor assets to spaces, assign them to individual employees, or manage them as shared pool resources.

Let's explore the three core allocation strategies and how they connect with everyday workplace operations.

---

## The Three Workplace Asset Allocation Models

```
                                [ Workplace Assets ]
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
[ Space-Allocated ]             [ Person-Allocated ]            [ Reservable Pools ]
Fixed fixtures in a room        Assigned directly to an         Shared equipment booked
or at a desk                    individual employee             on-demand with rooms
(e.g., Video Bars, Docks)       (e.g., Custom Ortho Chair)      (e.g., Mobile Whiteboards)
```

---

### 1. Space-Allocated Assets (Fixed Location)
The vast majority of workplace assets are bound directly to a physical space record (`sn_wsd_core_space`).

- **Characteristics**: The asset lives permanently in a conference room, focus booth, or assigned desk. If an employee moves to a new desk, these assets **remain behind**.
- **Typical Examples**:
  - Wall-mounted 75-inch 4K conference displays.
  - Cisco / Polycom video conference bars.
  - Sit-stand motorized desk frames.
  - Meeting room table-integrated power and HDMI pass-through modules.
- **System Relationship**: `sn_wsd_core_workplace_asset.space` references `sn_wsd_core_space.sys_id`. The `assigned_to` field is left blank.

---

### 2. Person-Allocated Assets (Direct User Assignment)
Certain workplace equipment is assigned exclusively to a specific person for health, ergonomic, or executive reasons.

- **Characteristics**: If the employee relocates to another floor or building, the asset **travels with them**.
- **Typical Examples**:
  - Specially fitted orthopedic ergonomic task chairs.
  - Braille display readers or assistive physical technology.
  - Executive desktop noise-cancellation arrays.
- **System Relationship**: `sn_wsd_core_workplace_asset.assigned_to` references `sys_user.sys_id`. During a Workplace Move project, Flow Designer detects person-allocated assets and automatically generates physical transport tasks for the moving crew.

---

### 3. Reservable Pool & Bundled Assets (On-Demand)
Not every meeting room needs a $10,000 mobile digital whiteboard or a fleet of simultaneous translation headsets. Instead, organizations maintain shared equipment pools.

- **Characteristics**: Stored in a central AV depot or floor staging hub. When an employee books a room via **Workplace Reservation Management**, they can add pool assets as service add-ons.
- **Typical Examples**:
  - Mobile interactive digital whiteboards (e.g., Microsoft Surface Hub / Neat Board).
  - High-capacity portable conference speakerphones.
  - Virtual Reality (VR) training headsets.
  - Specialized podcast / broadcast audio recording kits.

```
┌─────────────────────────────────────────────────────────────┐
│  Employee Center > Reserve Space > Boardroom Beta           │
├─────────────────────────────────────────────────────────────┤
│  Date: Oct 24, 2026 | Time: 2:00 PM - 4:00 PM               │
│                                                             │
│  Optional Equipment & Services:                             │
│  [✓] Mobile Digital Whiteboard (Cart #3)     [Allocated]    │
│  [✓] 10x Wireless Presentation Clickers       [Allocated]    │
│  [ ] Catering Hospitality Setup                             │
└─────────────────────────────────────────────────────────────┘
```

When the reservation is submitted, ServiceNow locks the pool asset for that time window, preventing double-booking, and dispatches a setup task to the facilities concierge 15 minutes before the meeting begins.

---

## Rapid Allocation via Mobile Barcode & QR Scanning

Manual data entry leads to typos and errors. Workplace technicians use the **Now Mobile** app to perform two-scan asset allocation in seconds:

```mermaid
sequenceDiagram
    autonumber
    actor Tech as Facilities Technician
    participant Mobile as Now Mobile App
    participant SN as ServiceNow Instance

    Tech->>Mobile: Open "Allocate Asset" Camera Scanner
    Tech->>Mobile: Scan Space QR Code on Desk (e.g., DESK-402)
    Mobile->>SN: Validates Space Record
    Tech->>Mobile: Scan Asset Barcode on Monitor (e.g., MON-9982)
    Mobile->>SN: Validates Asset Record
    Mobile->>SN: Post Binding: asset.space = DESK-402
    SN-->>Mobile: Confirmation & Visual Success Haptic
```

This rapid scanning workflow reduces the time required to inventory and allocate a newly furnished 200-desk floor from three days to under two hours.

---

## Technical Allocation Verification Script

When an asset is requested for a room booking or moved to a new space, this script validates that the space does not already exceed its allowed equipment capacity:

```javascript
// Script Include: Validate Asset-to-Space Allocation Rules
var WorkplaceAssetAllocator = Class.create();
WorkplaceAssetAllocator.prototype = {
    initialize: function() {},

    /**
     * Checks if a space can accept a specific asset category
     * @param {string} spaceSysId - sys_id of sn_wsd_core_space
     * @param {string} categorySysId - sys_id of cmdb_model_category
     * @returns {boolean} allowed
     */
    canAllocateToSpace: function(spaceSysId, categorySysId) {
        var spaceGr = new GlideRecord('sn_wsd_core_space');
        if (!spaceGr.get(spaceSysId)) return false;

        // Example rule: A standard Focus Booth can only have 1 monitor
        if (spaceGr.getValue('space_type') === 'focus_booth') {
            var existingAssets = new GlideRecord('sn_wsd_core_workplace_asset');
            existingAssets.addQuery('space', spaceSysId);
            existingAssets.addQuery('model_category', categorySysId);
            existingAssets.addQuery('install_status', '1'); // In Use
            existingAssets.query();

            if (existingAssets.getRowCount() >= 1) {
                gs.warn('Allocation Denied: Focus booths cannot accommodate more than 1 display asset.');
                return false;
            }
        }

        return true;
    },

    type: 'WorkplaceAssetAllocator'
};
```

---

## Real-World Case Study: Equipping Hybrid Innovation Labs

**Organization**: BioTech Diagnostics Research  
**Challenge**: Outfitting a multidisciplinary innovation center with 15 mobile digital whiteboards and 20 specialized micro-centrifuge diagnostic stations shared across 6 laboratory zones.

### Implementation:
1. **Catalog Setup**: The lab equipment was cataloged as `Reservable Pool Assets` in ServiceNow.
2. **Reservation Rules**: Scientists booking lab suites could attach specific diagnostic tools to their session.
3. **Automated Decontamination Task**: Flow Designer automatically created a mandatory sterilization task (`sn_wsd_maint_task`) for the lab bio-safety team immediately following each equipment return before the asset could be released to the next researcher.
4. **Result**: 100% equipment utilization tracking, complete regulatory compliance audit trails, and zero contamination incidents.

---

## Best Practices for Asset Allocation

> [!TIP]
> **Enforce Visual Tagging**: Always place the asset tag in an unobstructed, easily visible location (e.g., the top right rear corner of a monitor or the front right leg of a desk). This enables swift inventory audits without climbing under furniture.

> [!IMPORTANT]
> **Check Moving Policies**: When planning mass employee moves, verify whether chairs are classified as **Space-Allocated** or **Person-Allocated**. Moving hundreds of identical chairs creates unnecessary labor if they are already standardized across floors.

---

## Summary

Strategic asset allocation guarantees that the right equipment is in the right location for the right people. By balancing fixed space fixtures, personal medical accommodations, and dynamic shared pools, ServiceNow Workplace Asset Management optimizes asset utilization and minimizes idle inventory.

In the next lesson, we will examine **Asset-to-Space Relationships** to understand how physical spaces form the foundational anchor for asset visibility and indoor mapping.
