# Workplace Assets Overview & Integrated Facilities Management (IFM)

When you walk into a modern corporate office, you are surrounded by hundreds of physical assets that power the employee experience: ergonomic sit-stand desks, 4K video conference bars, soundproof phone booths, digital whiteboards, automated espresso machines, and air quality sensors.

Historically, organizations tracked these items in disparate systems—or worse, forgotten spreadsheets. IT tracked laptops, Facilities tracked air conditioning chillers, and no one really knew which conference room had a broken projector cable until an executive presentation was already delayed.

In ServiceNow, **Workplace Asset Management** bridges this divide. Part of the **Workplace Service Delivery (WSD)** suite and closely tied to **Integrated Facilities Management (IFM)**, it provides total lifecycle visibility over physical workplace equipment.

Let's explore how workplace assets are structured, categorized, and managed across the enterprise.

---

## What is a Workplace Asset?

To understand Workplace Asset Management, it helps to distinguish between the three primary categories of physical assets in ServiceNow:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       ServiceNow Asset Universe                         │
├───────────────────┬───────────────────────────┬─────────────────────────┤
│    IT Assets      │     Workplace Assets      │   Enterprise Facility   │
│   (Hardware / ITAM)│       (WSD / IFM)         │       Equipment         │
├───────────────────┼───────────────────────────┼─────────────────────────┤
│ • Laptops         │ • Sit-stand desks         │ • Heavy HVAC Chillers   │
│ • Smartphones     │ • Video conference bars   │ • Backup Generators     │
│ • Network Routers │ • Acoustic huddle pods    │ • Passenger Elevators   │
│ • Data servers    │ • Digital touch whiteboards│ • Fire Suppression Pumps│
│ • Docking stations│ • Coffee & water units    │ • High-voltage Panels   │
└───────────────────┴───────────────────────────┴─────────────────────────┘
```

A **Workplace Asset** is any non-IT infrastructure or specialized collaboration equipment that is physically situated in a workspace and directly utilized by employees or facilities staff.

---

## Data Model & Table Architecture

Workplace assets leverage ServiceNow's rock-solid **Asset Management Foundation**, ensuring full compatibility with procurement, depreciation, and contractual workflows.

```mermaid
flowchart TD
    Base[Base Asset Table\nalm_asset] --> Hardware[Hardware Asset\nalm_hardware]
    Base --> Facility[Facility Asset\nalm_facility]
    Base --> WSDAsset[Workplace Asset\nsn_wsd_core_workplace_asset]
    
    WSDAsset -->|Allocated to Space| Space[Workplace Space\nsn_wsd_core_space]
    WSDAsset -->|Assigned to User| User[Employee / User\nsys_user]
    WSDAsset -->|Tracked by| Maint[Workplace Maintenance\nsn_wsd_maint_task]
    WSDAsset -->|Linked to Model| Model[Workplace Model Category\ncmdb_model]
```

### Key Tables
- **`sn_wsd_core_workplace_asset`**: The primary table storing workplace asset records, tracking asset tags, serial numbers, locations, and operational conditions.
- **`alm_asset`**: The base table providing financial metadata (purchase price, vendor, warranty expiry, depreciation schedules).
- **`sn_wsd_core_space`**: The physical desk, meeting room, or zone where the asset resides.
- **`cmdb_model`**: The hardware product model defining make, model number, specifications, and manufacturer photos.

---

## Key Categories of Workplace Assets

Modern workplaces group assets into logical categories to simplify cataloging, reservation bundling, and maintenance schedules:

| Category | Typical Items | Why Tracking Matters |
| :--- | :--- | :--- |
| **Ergonomic Furniture** | Motorized sit-stand desks, ergonomic chairs, monitor arms, acoustic privacy dividers. | Ensure health and safety (HSE) compliance, manage warranty claims, and facilitate employee move logistics. |
| **Collaboration & AV Tech** | Microsoft Teams / Zoom Room video bars, interactive whiteboards, touch controllers, overhead beamforming microphones. | Minimize meeting room downtime; proactively detect faulty cables or outdated firmware. |
| **Specialized Space Pods** | 1-person soundproof phone booths, 4-person micro-huddle pods. | Track utilization, schedule periodic ventilation fan maintenance, and manage relocation. |
| **Refreshment & Hospitality** | Smart touch espresso makers, sparkling water dispensers, ice machines. | Schedule water filter replacements, descaling cycles, and preventive maintenance. |
| **Safety & Medical Gear** | Automated External Defibrillators (AEDs), emergency eyewash stations, first-aid kits. | Mandatory regulatory compliance: track monthly battery inspections and medical supply expiration dates. |

---

## Unified Visibility in the 2026 Releases (Xanadu & IFM)

In the latest ServiceNow releases, **Integrated Facilities Management (IFM)** and **Otto AI** elevate Workplace Asset Management:

1. **Unified Asset & Facility Operations Workspace**:
   Facilities managers view a single glass-pane dashboard showing real estate occupancy, asset maintenance backlogs, and lease commitments side-by-side.
2. **IoT & Telemetry Integration**:
   Smart building sensors stream real-time operational data into ServiceNow. If a conference room video bar drops offline or an air purifier filter reaches 95% capacity, an incident or maintenance task is automatically raised before employees complain.
3. **Interactive Visual Mapping of Assets**:
   Assets are directly plotted on interactive CAD indoor floor plans. Technicians open Now Mobile and follow turn-by-turn indoor wayfinding directly to the exact projector or water fountain needing service.

---

## Inspecting Workplace Assets via Scripting

System administrators and developers can easily query and audit workplace assets and their spatial bindings using server-side JavaScript:

```javascript
// Query all AV assets located on Floor 3 of Building A with expiring warranties
(function checkExpiringAVAssets(buildingSysId) {
    var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
    assetGr.addQuery('space.floor.building', buildingSysId);
    assetGr.addQuery('model_category.name', 'CONTAINS', 'Audio/Visual');
    assetGr.addQuery('warranty_expiration', '<=', gs.daysAgo(-90)); // Expiring in next 90 days
    assetGr.query();

    gs.info('Auditing AV assets with upcoming warranty expirations:');
    while (assetGr.next()) {
        gs.info('Asset Tag: ' + assetGr.getValue('asset_tag') + 
                ' | Model: ' + assetGr.getDisplayValue('model') + 
                ' | Space: ' + assetGr.getDisplayValue('space') + 
                ' | Warranty Expiry: ' + assetGr.getValue('warranty_expiration'));
    }
})('47d98341db0033008a98f1351d961900');
```

---

## Real-World Value: Preventing Boardroom Disasters

**The Situation**: Global enterprise Nexus Corp hosted its annual board meeting in the 12th-floor Executive Boardroom. In previous years, meetings were delayed because conference microphones lacked fresh batteries, and HDMI dongles were missing.

**The Solution with Workplace Asset Management**:
- The Boardroom’s AV kit, video bar, and dual touchscreens were registered as dedicated workplace assets attached to the room’s space record.
- ServiceNow scheduled automated weekly preventive maintenance tasks for the local AV technician to run audio diagnostics and calibrate touchscreens every Friday.
- **The Outcome**: 100% executive meeting uptime, zero missing cables, and immediate automated replenishment of spare peripherals.

---

## Summary

Workplace Asset Management ensures that physical assets are not anonymous, forgotten objects scattered across corporate buildings. By tying every chair, video bar, and coffee machine into ServiceNow's unified relational data model, organizations unlock complete operational intelligence, extend equipment lifecycles, and deliver flawless employee experiences.

In the next lesson, we will examine the **Asset Lifecycle** to trace how workplace assets move from initial procurement to retirement and sustainable disposal.
