# Asset-to-Space Relationships

In IT Service Management (ITSM), a software license or database lives inside a server rack or cloud instance. But in Workplace Service Delivery (WSD), every physical asset exists somewhere on the physical planet: in a room, on a desk, or mounted to a wall.

The **Asset-to-Space Relationship** is the foundational linchpin that binds physical equipment (`sn_wsd_core_workplace_asset`) to the geographical hierarchy of the enterprise (`sn_wsd_core_space`).

Let's examine how this relationship is modeled, how it powers interactive indoor maps, and how it simplifies real estate auditing.

---

## The Spatial Hierarchy Rollup

Rather than forcing administrators to manually specify the campus, building, floor, wing, and department on every single chair or video bar, ServiceNow uses relational inheritance:

```
[ Region / Geography ]
        │
        ▼
   [ Campus ]
        │
        ▼
   [ Building ] (sn_wsd_core_building)
        │
        ▼
    [ Floor ] (sn_wsd_core_floor)
        │
        ▼
 [ Space / Room ] (sn_wsd_core_space)
        │
        ├──► Asset 1: 75" Video Conference Screen
        ├──► Asset 2: Cisco Webex Room Kit Pro
        ├──► Asset 3: Polycom Ceiling Microphone
        └──► Asset 4: Motorized Sit-Stand Boardroom Table
```

### Relational Benefits:
1. **Single Source of Truth**: The asset simply references its immediate parent **Space** (`space` field on `sn_wsd_core_workplace_asset`).
2. **Inherited Context**: Reporting on *"Total value of AV assets in Building 3"* does not require custom joins; ServiceNow dot-walking (`space.floor.building`) resolves the hierarchy automatically.
3. **Cascading Updates**: If a room is renamed from *"Huddle 104"* to *"Innovation Lab"*, all attached assets immediately reflect the new name without database churn.

---

## Visualizing Assets on Indoor Maps

The integration between **Workplace Asset Management** and **Workplace Indoor Mapping** transforms flat asset lists into interactive visual blueprints:

```
┌────────────────────────────────────────────────────────┐
│  Interactive Floor Map: Building 2, Floor 4           │
├────────────────────────────────────────────────────────┤
│                                                        │
│   [ 🖨️ Printer Hub ]        [ 🖥️ Desks 401-410 ]       │
│                                                        │
│   [ 🏥 AED Station ]        [ 📹 Conference Room A ]   │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### How It Works:
- **Spatial Coordinates ($X, Y$ coordinates)**: For precision tracking, high-value assets store coordinate offsets relative to the floor plan polygon.
- **Custom Map Markers**: Unique SVG icons represent asset categories (e.g., green heart icon for Automated External Defibrillators, blue camera icon for video bars, orange wrench for assets currently under maintenance).
- **Indoor Turn-by-Turn Wayfinding**: When a field technician accepts a maintenance task in Now Mobile, tapping **Navigate to Asset** plots an indoor route navigating around walls, stairs, and security doors directly to the asset's physical position.

---

## Asset Behavior During Space Changes

What happens to assets when a space undergoes architectural alterations or renovations?

```mermaid
flowchart TD
    SpaceChange[Space Undergoes Renovation / Closure] --> Eval{Are Assets Attached?}
    Eval -->|No| Safe[Proceed with Renovation]
    Eval -->|Yes| Audit[Generate Asset Disconnection & Relocation Tasks]
    Audit --> Action{Asset Destination}
    Action -->|Permanent Fixture| Staging[Move to Central Stockroom\nSet Status: In Stock / Pending Re-install]
    Action -->|Transferred to New Space| Reparent[Update asset.space to Target Space]
    Action -->|Obsolete| Retire[Set Status: Retired / Decommissioned]
```

1. **Space Closure Audit**: When an administrator sets a space to `Closed` or `Under Renovation`, a business rule audits all child records in `sn_wsd_core_workplace_asset`.
2. **Automated Work Tasks**: ServiceNow generates work orders for facilities to decouple, box, and move those assets into a secure staging stockroom.
3. **Occupancy Protection**: The system prevents the space from being marked fully decommissioned until all linked assets are officially re-parented or retired.

---

## Technical Auditing Script: Rollup Asset Values by Building

Facilities managers often need to know the total capital value of all assets stationed within a specific building for insurance or property tax assessments. Here is a script demonstrating spatial rollup queries:

```javascript
// Server-Side Script: Calculate Total Value of Assets in a Building
(function calculateBuildingAssetValuation(buildingSysId) {
    var assetGr = new GlideAggregate('sn_wsd_core_workplace_asset');
    // Dot-walk to filter by parent space's building
    assetGr.addQuery('space.floor.building', buildingSysId);
    assetGr.addQuery('install_status', '1'); // In Use
    assetGr.addAggregate('SUM', 'cost');
    assetGr.addAggregate('COUNT');
    assetGr.groupBy('model_category');
    assetGr.query();

    var grandTotal = 0;
    var totalCount = 0;

    gs.info('=== ASSET VALUATION AUDIT FOR BUILDING ' + buildingSysId + ' ===');
    while (assetGr.next()) {
        var categoryName = assetGr.getDisplayValue('model_category') || 'Uncategorized';
        var categorySum = parseFloat(assetGr.getAggregate('SUM', 'cost')) || 0;
        var count = assetGr.getAggregate('COUNT');

        grandTotal += categorySum;
        totalCount += parseInt(count, 10);

        gs.info('Category: ' + categoryName + ' | Count: ' + count + 
                ' | Subtotal: $' + categorySum.toFixed(2));
    }

    gs.info('TOTAL ACTIVE ASSETS: ' + totalCount);
    gs.info('GRAND TOTAL VALUATION: $' + grandTotal.toFixed(2));
})('a8f98341db0033008a98f1351d961944');
```

---

## Real-World Case Study: Automated Skyscraper Safety Audit

**The Environment**: A 45-story commercial banking headquarters in Chicago.  
**The Mandate**: City fire and occupational health regulations require physical verification of every **Automated External Defibrillator (AED)**, emergency oxygen pack, and eyewash station on the first business day of every quarter.

### The Solution:
1. **Space Bindings**: Every AED was tagged with a QR code and linked to its exact space record (e.g., `Floor 22 - West Corridor Niche 4`).
2. **Automated Inspection Dispatches**: On the 1st of every quarter, Flow Designer generated 45 inspection checklists grouped by floor.
3. **Map-Guided Inspection**: Safety inspectors opened the Now Mobile app, clicked their floor’s checklist, and followed the indoor map from AED marker to AED marker.
4. **Instant Verification**: Technicians scanned the physical QR code on the AED cabinet, recorded the battery indicator status, and took a photo of the inspection seal.
5. **Outcome**: The entire 45-story building audit finished in 6 hours with 100% verifiable compliance, eliminating $50,000 in historical annual regulatory audit fines.

---

## Summary

Anchoring assets to spaces creates an accurate, reliable digital twin of your physical real estate. From visual map-based wayfinding to automated space renovations and regulatory safety audits, the asset-to-space relationship ensures that facilities teams operate with absolute spatial precision.

In the next lesson, we will explore **Asset Maintenance & Tracking** to see how proactive maintenance schedules and IoT telemetry keep equipment in peak operating condition.
