# The Workplace Asset Lifecycle

From the moment an enterprise issues a purchase order for 200 ergonomic chairs to the day those chairs are retired and sent to a certified recycler, physical assets represent a continuous investment. 

Without a structured lifecycle management process, organizations suffer from "phantom assets" (paying taxes and maintenance contracts on equipment that was thrown out years ago), missed warranty repairs, and unexpected capital budget spikes.

ServiceNow Workplace Asset Management enforces a standardized **Asset Lifecycle** that tracks physical items through five distinct operational phases.

---

## The 5 Stages of the Workplace Asset Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Procurement : Purchase Order & Requisition
    Procurement --> InStock : Received, Tagged & Staged
    InStock --> InUse : Deployed to Space / Room
    
    state InUse {
        [*] --> Operational
        Operational --> Maintenance : Fault Reported
        Maintenance --> Operational : Repaired & Re-calibrated
    }
    
    InUse --> InStock : Space Remodeled / Vacated
    InUse --> Retired : Reached End of Useful Life
    InStock --> Retired : Obsolete / Broken in Storage
    
    Retired --> Disposed : Sold, Donated, or Recycled
    Disposed --> [*]
```

---

## Deep Dive: The Five Operational Stages

### 1. Planning & Procurement
- **What Happens**: Facilities identifies a requirement (e.g., outfitting a new floor or replacing aged projectors). A purchase order is created through ServiceNow Procurement or integrated ERP (such as SAP or Oracle).
- **Key Deliverables**:
  - Creation of pending asset records linked to hardware models (`cmdb_model`).
  - Capture of purchase price, vendor, warranty duration, and expected useful lifespan.

### 2. Receiving, Tagging & In-Stock Staging
- **What Happens**: The delivery truck arrives at the loading dock. Receiving technicians inspect boxes, affix durable Barcode or QR code asset tags, and register the physical serial numbers.
- **Key Deliverables**:
  - Scanning via the **Now Mobile** app to transition assets from `On Order` to `In Stock (Pending Deployment)`.
  - Storing assets in designated central or floor stockrooms.

### 3. Deployment & In-Use (`In Use`)
- **What Happens**: Technicians install the asset into its permanent or reservable location.
- **Key Deliverables**:
  - Binding the asset record to a specific `sn_wsd_core_space` (e.g., Desk 3-102 or Boardroom A).
  - Status updates to `In Use / Installed`.
  - The asset immediately appears on interactive indoor wayfinding maps and becomes available for room reservations.

### 4. Maintenance & Servicing
- **What Happens**: During its operational life, an asset experiences routine preventive maintenance or breaks down unexpectedly.
- **Key Deliverables**:
  - If sent for external warranty repair, substatus updates to `In Maintenance / Under Repair`.
  - Tracking all labor hours, parts replacement costs, and vendor service-level agreements (SLAs).
  - Temporary deployment of loaner equipment to keep conference rooms functional.

### 5. Retirement & Sustainable Disposal
- **What Happens**: The asset reaches the end of its economic or operational lifespan (e.g., a projector bulb is no longer manufactured, or a motorized desk motor fails irreparably).
- **Key Deliverables**:
  - Unlinking the asset from the space record.
  - Recording the retirement reason (`Obsolete`, `Damaged Beyond Repair`, `Lease Expired`).
  - **ESG & Sustainability Compliance**: Documenting certified electronic waste (e-waste) recycling, charitable donation, or resale revenue.

---

## State and Substate Mapping

In ServiceNow, asset tracking relies on standard `install_status` (or `state`) and `substatus` fields:

| Lifecycle Phase | `install_status` / State | Common Substatus | Operational Meaning |
| :--- | :--- | :--- | :--- |
| **Ordered** | `Ordered` | `Pending Delivery` | PO issued; awaiting shipment arrival. |
| **Received** | `In Stock` | `Pending Install` | Physical item in warehouse, barcode tag applied. |
| **Active** | `In Use` | `Installed` | Asset is functioning inside an active space. |
| **Repair** | `In Maintenance` | `Under Repair` | Temporarily removed for maintenance or vendor servicing. |
| **Retiring** | `Retired` | `Pending Disposal` | Removed from space, staged for recycling or auction. |
| **Final** | `Disposed` | `Recycled / Donated` | Asset no longer exists on premises; legal deed of destruction logged. |

> [!IMPORTANT]
> **Validation Rule**: An asset cannot be transitioned to `Retired` or `Disposed` while still actively linked to a space record (`sn_wsd_core_space`) or marked as a required component in a recurring room reservation bundle. The system will throw a validation error.

---

## Financial Tracking & Total Cost of Ownership (TCO)

Workplace assets are capital investments. ServiceNow calculates the complete financial footprint of assets over time:

$$\text{Total Cost of Ownership (TCO)} = \text{Purchase Cost} + \sum(\text{Maintenance \& Repair Costs}) - \text{Salvage / Resale Value}$$

- **Depreciation Models**: Automatically applies Straight-Line, Declining Balance, or Custom depreciation rules based on corporate finance policies.
- **Book Value Calculation**: Facilities leaders can view real-time remaining book values to decide whether repairing an asset is financially justifiable or if total replacement is smarter.

---

## Automated Asset Aging & Replacement Audit Script

Here is an example of a scheduled job script that scans workplace assets and flags items that have exceeded their useful lifespan:

```javascript
// Scheduled Script: Flag Workplace Assets Exceeding Lifespan
(function auditWorkplaceAssetLifespans() {
    var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
    assetGr.addQuery('install_status', '1'); // In Use
    assetGr.addNotNullQuery('warranty_expiration');
    assetGr.query();

    var flaggedCount = 0;
    var nowGdt = new GlideDateTime();

    while (assetGr.next()) {
        var purchaseDateStr = assetGr.getValue('purchase_date');
        if (!purchaseDateStr) continue;

        var purchaseGdt = new GlideDateTime(purchaseDateStr);
        // Calculate age in days
        var ageDays = (nowGdt.getNumericValue() - purchaseGdt.getNumericValue()) / (1000 * 60 * 60 * 24);
        var expectedLifeYears = assetGr.model.expected_life || 5; // Default 5 years
        var expectedLifeDays = expectedLifeYears * 365;

        if (ageDays > expectedLifeDays) {
            flaggedCount++;
            gs.info('Asset ' + assetGr.getValue('asset_tag') + ' (' + 
                    assetGr.getDisplayValue('model') + ') in space ' + 
                    assetGr.getDisplayValue('space') + ' has exceeded its expected lifespan of ' + 
                    expectedLifeYears + ' years.');
            
            // Create a workplace task for facilities review
            // sn_wsd_maint_task or workplace case can be created here
        }
    }

    gs.info('Lifespan Audit complete. ' + flaggedCount + ' assets flagged for replacement review.');
})();
```

---

## Real-World Case Study: 400-Chair Ergonomic Fleet Refresh

**Enterprise**: Global Consulting Group  
**Initiative**: Replacing 400 standard desk chairs with top-tier ergonomic task chairs across a 5-floor regional hub.

### Lifecycle Execution in ServiceNow:
1. **PO & Receiving**: The 400 chairs arrived in batches of 100. Receiving teams scanned QR tags on pallets using Now Mobile in less than 30 minutes per batch.
2. **Space Deployment Wave**: Flow Designer generated sequential replacement tasks floor by floor. As technicians placed a new chair at Desk 201, they scanned the chair QR code and the desk QR code, automatically updating the asset-to-space relationship.
3. **Circular Economy Disposal**: The 400 retired chairs were marked `Retired > Donated`. ServiceNow generated chain-of-custody transfer manifests to donate the old chairs to local non-profit schools, logging ESG tax deductions directly within ServiceNow.

---

## Summary

Managing the full asset lifecycle transforms reactive facilities upkeep into a disciplined, data-driven science. Organizations prevent phantom asset losses, optimize capital expenditure planning, and guarantee that employees always have safe, modern equipment.

In the next lesson, we will explore **Asset Allocation** to understand how assets are assigned to spaces, employees, and reservation bundles.
