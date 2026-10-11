# Workplace Assets & Facility Equipment Tracking

When most IT professionals think of "assets," they picture laptops, routers, virtual servers, and mobile phones. But inside any modern corporate facility, there is an entire world of physical, mechanical, and ergonomic assets that require rigorous tracking, maintenance, and capital planning.

In ServiceNow Workplace Service Delivery (WSD), **Workplace Assets** (`sn_wsd_core_workplace_asset`) bridges corporate facilities with enterprise asset management—enabling complete visibility over everything from industrial rooftop chillers to executive ergonomic chairs.

---

## 1. IT Assets vs. Workplace Assets

Understanding the difference between IT Hardware Assets and Workplace Assets is essential for clean enterprise architecture:

```mermaid
graph TD
    subgraph IT_Assets[Hardware Asset Management - HAM]
        IT1[Laptops & MacBooks]
        IT2[Network Switches & Routers]
        IT3[Server Blades & SAN Arrays]
    end

    subgraph Workplace_Assets[Workplace Service Delivery - WSD Assets]
        WA1[HVAC Chillers & Boilers]
        WA2[Motorized Sit-Stand Desks & Ergonomic Chairs]
        WA3[Smart Lockers & Meeting Pods]
        WA4[AV Presentation Bars & Digital Signage]
        WA5[Fire Extinguishers & Defibrillators AED]
    end
```

| Dimension | IT Hardware Assets (`alm_hardware`) | Workplace Assets (`sn_wsd_core_workplace_asset`) |
| :--- | :--- | :--- |
| **Primary Steward** | IT Asset Manager (HAM Team) | Facility Manager / Workplace Operations |
| **Location Granularity** | Stockroom or Assigned End User | Physical Building, Floor, and atomic **Space** |
| **Maintenance Type** | Patching, OS upgrades, RAM swaps | Mechanical overhaul, lubrication, electrical safety checks |
| **Safety Compliance** | Data privacy, encryption, wiping | Fire codes, OSHA, indoor air quality standards |

---

## 2. The Workplace Asset Lifecycle

Workplace assets move through a structured lifecycle from delivery to decommission:

```mermaid
stateDiagram-v2
    [*] --> In_Stock: Delivered & Tagged
    In_Stock --> In_Service: Installed in Space
    In_Service --> In_Maintenance: Repair / Inspection
    In_Maintenance --> In_Service: Certified Repaired
    In_Service --> Retired: End-of-Life / Depreciation
    Retired --> Disposed: Recycled / Donated / Scrapped
    Disposed --> [*]
```

### Lifecycle States:
1. **In Stock / Staged:** Asset is in a central campus storage facility, ready for deployment.
2. **In Service:** Installed in a specific floor, room, or desk coordinate.
3. **In Maintenance:** Currently taken offline for scheduled PM or reactive emergency repair.
4. **Retired:** Decommissioned from daily use due to age, wear, or technology refresh.
5. **Disposed:** Responsibly recycled, sold to liquidator, or disposed of according to environmental waste guidelines.

---

## 3. Smart Tagging & QR Code Workflows

Every physical asset in ServiceNow WSD can be linked to a durable, scannable QR code label:

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee
    actor Tech as Certified Technician
    participant QR as Scannable QR Tag (Asset: CHAIR-402)
    participant WSD as ServiceNow WSD Platform

    Employee->>QR: Scans QR code with Now Mobile
    QR->>WSD: Resolves Asset ID & Room 4B
    Employee->>WSD: Submits: "Hydraulic cylinder sinking"
    
    WSD->>Tech: Work Order Dispatched
    Tech->>QR: Scans QR code on arrival
    QR->>Tech: Displays Asset Maintenance History & Warranty Status
    Tech->>WSD: Resolves Task & Logs New Part Serial Number
```

### The Dual User Experience:
- **For Employees:** Eliminates manual typing. Scanning the sticker instantly identifies the exact chair, desk, or printer, pinpointing the problem location automatically.
- **For Technicians:** Scanning the asset immediately surfaces technical manuals, warranty expiration dates, previous repair notes, and approved spare part numbers.

---

## 4. Warranty & Capital Planning

Repairing equipment that is still under manufacturer warranty costs enterprises tens of thousands of dollars in unnecessary parts and third-party labor fees.

ServiceNow Workplace Assets systematically tracks:
- **Warranty Expiration Dates:** Alerts technicians before creating out-of-pocket purchase orders for repairs that should be covered by the manufacturer.
- **Depreciation Schedules:** Calculates current book value and remaining useful lifespan (useful for 5-year capital replacement forecasts).
- **Total Cost of Ownership (TCO):** Aggregates cumulative maintenance labor and replacement parts against original purchase cost—empowering managers to decide whether to repair or replace failing equipment.

---

## 5. Technical Script: Warranty Expiration & TCO Audit

This script queries all workplace assets within a building to flag upcoming warranty expirations and calculate cumulative maintenance spend:

```javascript
(function auditWorkplaceAssetHealth(buildingSysId) {
    var todayGdt = new GlideDateTime();
    var warningGdt = new GlideDateTime();
    warningGdt.addDaysUTC(60); // 60 days ahead

    var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
    assetGr.addQuery('space.floor.building', buildingSysId);
    assetGr.addQuery('install_status', '1'); // In Service
    assetGr.query();

    var expiringWarranties = 0;
    var totalPortfolioValue = 0;

    while (assetGr.next()) {
        totalPortfolioValue += parseFloat(assetGr.getValue('cost') || '0');

        // Check warranty
        var warrantyEnd = assetGr.getValue('warranty_expiration');
        if (warrantyEnd) {
            var wEndGdt = new GlideDateTime(warrantyEnd);
            if (wEndGdt.compareTo(todayGdt) >= 0 && wEndGdt.compareTo(warningGdt) <= 0) {
                expiringWarranties++;
                gs.info('WARRANTY EXPIRING SOON: Asset [' + assetGr.getValue('asset_tag') + 
                        '] - ' + assetGr.getValue('display_name') + 
                        ' on Floor: ' + assetGr.space.floor.getDisplayValue() + 
                        ' expires on ' + warrantyEnd);
            }
        }
    }

    gs.info('=== WORKPLACE ASSET AUDIT ===');
    gs.info('Total Active Assets Audited: ' + assetGr.getRowCount());
    gs.info('Total Book Value: $' + totalPortfolioValue.toLocaleString());
    gs.info('Warranties Expiring in next 60 days: ' + expiringWarranties);
})('a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6');
```

---

## 6. Real-World Scenario: The Campus Sit-Stand Desk Campaign

### The Scenario
**TechHub Global** completed a major ergonomics initiative, deploying 600 motorized sit-stand desks across three campus buildings. Fourteen months later, several motors began stalling under load.

### The Problem
Without centralized asset tracking, floor managers were individually calling local handyman contractors at $180/hour to replace motors out of departmental budgets.

### The Resolution with ServiceNow WSD:
1. **QR Asset Audit:** Every desk was registered in `sn_wsd_core_workplace_asset` with its manufacturer serial number and 3-year commercial warranty end date.
2. **Automated Warranty Verification:** When employees scanned desk QR codes to report motor issues, ServiceNow immediately flagged the asset as: *"Active Manufacturer Warranty: Herman Miller 3-Year Protection"*.
3. **Vendor Work Order Routing:** WSD automatically routed the service ticket to the certified manufacturer warranty partner, bypassing local paid contractors.
4. **Cost Avoidance:** Repaired 48 desks under free warranty coverage, saving the enterprise **$17,500 in parts and labor**.

---

## Summary Checklist

| Dimension | Explanation |
| :--- | :--- |
| **Table** | `sn_wsd_core_workplace_asset` (linked to spaces, buildings, and floors). |
| **Scope** | Non-IT infrastructure: HVAC, AV equipment, ergonomic furniture, cafeteria gear. |
| **Smart QR Codes** | Allows 1-second incident reporting for users and instant repair history for technicians. |
| **Financial Value** | Enforces warranty claims and tracks total cost of ownership (TCO) across asset lifecycles. |
