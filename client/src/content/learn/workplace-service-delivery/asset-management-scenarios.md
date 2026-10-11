# Real-World Workplace Asset Management Scenarios

Theory and data models provide the blueprint, but real-world execution is where the true value of ServiceNow Workplace Asset Management shines. Workplace asset teams must orchestrate massive hardware overhauls, conduct strict annual audits without halting business operations, and resolve high-stakes hardware failures with zero notice.

In this lesson, we break down **three detailed enterprise scenarios** that illustrate how ServiceNow manages assets across procurement, auditing, emergency response, and retirement.

---

## Scenario 1: Enterprise-Wide 60-Room Conference Tech Refresh

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: MASS TECHNOLOGY REFRESH                   │
├─────────────────────────────────────────────────────────────┤
│ • Scope: 60 Conference Rooms across 4 Campus Buildings      │
│ • Objective: Replace legacy projectors with 4K Video Bars   │
│ • Timeline: 6 Weeks (10 Rooms per Weekend)                  │
│ • Challenge: Prevent room booking disruptions & e-waste loss│
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
A multinational retail headquarters is standardizing its meeting rooms. Sixty rooms with disparate, outdated projectors and analog speakerphones must be replaced with uniform Microsoft Teams Room (MTR) 4K video bars, touch controllers, and dual 75-inch commercial displays.

The business cannot afford meeting downtime during normal business hours.

### Step-by-Step Execution in ServiceNow

```mermaid
flowchart TD
    PO[Bulk PO Issued & 120 Displays / 60 Video Bars Received] --> Scan[Mobile Barcode Scanning into Staging Stockroom]
    Scan --> Plan[Batch 10 Rooms per Weekend in WSD]
    Plan --> Freeze[Reservation Engine Locks Target Rooms for Weekend]
    Freeze --> Replace[Technicians Swap Legacy Equipment for New AV Kits]
    Replace --> ScanBind[Technician Scans Room QR + New Asset QRs\nAuto-Binds Asset to Space]
    ScanBind --> OldAsset[Legacy Projectors Transitioned to 'Retired > Recycled']
    OldAsset --> Release[Room Automatically Released to Reservation Catalog\nUpdated with '4K Video' Badge]
```

1. **Procurement & Staging Intake**:
   - Procurement registers the batch delivery. Facilities technicians scan asset barcodes on the pallets using **Now Mobile**, bringing 180 new assets into `In Stock / Pending Deployment`.
2. **Reservation Coordination**:
   - The project planner groups the 60 rooms into 6 weekend waves (10 rooms per wave).
   - In **Workplace Reservation Management**, the 10 rooms are placed on **Maintenance Lock** from Friday 6:00 PM to Sunday 8:00 PM. Any existing reservations during that window are automatically rerouted to equivalent rooms with polite notification emails.
3. **Execution & Space Binding**:
   - Technicians remove the old hardware and mount the new displays and video bars.
   - Using the Now Mobile scanner, the technician scans the room placard QR code (`Conf Room 304`), followed by the display, camera, and touch panel barcodes. The platform automatically updates `sn_wsd_core_workplace_asset.space` for all three devices in one transaction.
4. **Sustainable Decommissioning**:
   - The 60 removed legacy projectors transition to `Retired / Pending Disposal`. An e-waste recycling vendor collects the hardware, and the technician attaches the signed certified destruction manifest directly to the asset records.
5. **Catalog Capability Sync**:
   - The room records automatically update to include the attribute **"Dual 4K Video Equipped"**, allowing employees to search for high-definition video spaces in Employee Center.

---

## Scenario 2: Annual Campus Physical Inventory Audit & Reconciliation

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: CAMPUS INVENTORY AUDIT                    │
├─────────────────────────────────────────────────────────────┤
│ • Scope: 2,500 Assets across 12 Floors                      │
│ • Assets Audited: Chairs, monitors, whiteboards, appliances │
│ • Duration: 5 Business Days                                 │
│ • Challenge: Detecting 'Ghost Assets' & Unrecorded Swaps     │
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
Over the course of a year, employees swap chairs between cubicles, move monitors, and borrow mobile whiteboards without filing tickets. The internal audit team requires a full physical reconciliation of 2,500 workplace assets across a 12-story corporate tower to verify property tax valuations and insurance coverage.

### How ServiceNow Executes the Audit
1. **Generating Audit Campaigns**:
   - The Workplace Asset Manager launches an **Inventory Audit Campaign** in ServiceNow. The system generates 12 floor-level audit work lists listing every asset expected on each floor.
2. **Mobile Walking Audits**:
   - Student interns and junior facilities coordinators walk each floor equipped with barcode scanners on their company smartphones.
   - In the Now Mobile app, they select **"Floor Audit Mode"**:
     - Technicians scan the space QR code at each desk or room.
     - Technicians scan every physical asset present in that space.
3. **Automated Discrepancy Engine**:
   - As data streams into the instance, ServiceNow evaluates physical scans against the database:

| Asset Tag | Model | Expected Location | Scanned Location | Discrepancy Status | Automated System Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AST-10492` | Herman Miller Aeron Chair | Desk 402 (Floor 4) | Desk 402 (Floor 4) | 🟢 **Verified Match** | `audit_status` set to `Confirmed`. |
| `AST-10884` | 34" Curved Dell Monitor | Desk 310 (Floor 3) | Desk 615 (Floor 6) | 🟡 **Location Mismatch** | System automatically re-parents asset to Desk 615. |
| `AST-11029` | Mobile Surface Hub | Room 204 (Floor 2) | *Not Scanned Anywhere* | 🔴 **Missing (Ghost Asset)** | Flagged as `Missing`. Task created for security video review. |

4. **Outcome**:
   - The audit reconciled 2,420 assets in 5 days.
   - 62 misplaced assets were automatically updated to their true physical spaces without manual data cleanup.
   - 18 truly lost or destroyed items were written off the accounting books, saving thousands in unnecessary property tax and maintenance contract renewals.

---

## Scenario 3: Emergency Critical Failure in the Executive Boardroom

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: CRITICAL EMERGENCY FAILURE                │
├─────────────────────────────────────────────────────────────┤
│ • Location: Executive Boardroom C-10                        │
│ • Timing: 20 Minutes before Global Quarterly Earnings Call  │
│ • Failure: Primary 85" Interactive Display fails to power on│
│ • Priority: Critical P1 Workplace Incident                  │
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
At 8:40 AM, twenty minutes before the Chief Executive Officer (CEO) and Board of Directors begin their live global earnings broadcast, the primary 85-inch presentation display in the Executive Boardroom powers off with a loud pop and will not reboot.

### Step-by-Step Crisis Resolution

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Executive Assistant
    participant Mobile as Employee Center / QR
    participant SN as ServiceNow Instance
    participant Tech as On-Duty AV Engineer
    participant Stock as C-Suite Emergency Staging

    Admin->>Mobile: Scans Display QR Code -> Selects "P1 Emergency Failure"
    Mobile->>SN: Creates P1 Case & Linked Maintenance Task
    SN->>Tech: Triggers High-Priority Push Alert & SMS (5-Min SLA)
    Tech->>Stock: Pulls Pre-Configured "Hot-Standby" 85" Mobile Display Cart
    Tech->>Admin: Arrives in Boardroom at 8:46 AM (6 Mins Elapsed)
    Tech->>Tech: Deploys Mobile Display & Connects Redundant HDMI / Wireless
    Tech->>Admin: Verified Operational at 8:52 AM (8 Mins before Call)
    Admin-->>Admin: Meeting Proceeds Flawlessly
```

1. **Instant QR Code Escalation**:
   - The Executive Assistant taps the QR placard mounted on the boardroom credenza.
   - The ticket form automatically recognizes the space as **Tier-1 Executive Critical**. It defaults to Priority 1 (Critical) with a guaranteed 10-minute on-site response SLA.
2. **On-Duty Dispatch**:
   - ServiceNow immediately pushes a persistent audio alarm to the on-duty AV lead’s mobile phone.
3. **Rapid Hot-Standby Deployment**:
   - Rather than attempting to diagnose a blown internal power supply in front of the board, the technician grabs a **pre-staged "hot-standby" mobile 85-inch digital display** from the executive AV depot next door.
   - The technician wheels in the standby unit, patches in the video feed, and completes an audio-video test by 8:52 AM.
4. **Post-Incident Warranty & Vendor RMA**:
   - Once the meeting concludes, the technician inspects the damaged display. The internal capacitor is blown.
   - The technician opens the asset record in ServiceNow. The system shows the unit is covered under an active **Platinum Next-Day Onsite Manufacturer Warranty**.
   - With one click, the technician initiates a vendor return merchandise authorization (RMA) task, transmitting serial numbers, error logs, and invoice receipts directly to the vendor's API.

---

## Diagnostic Checklist for Workplace Asset Issues

When troubleshooting asset tracking or maintenance failures, use this proven checklist:

```
[ ] 1. Space Verification: Is the asset mapped to an active, valid space record in sn_wsd_core_space?
[ ] 2. Status Consistency: Is the install_status aligned with reality (e.g., In Use vs. In Maintenance)?
[ ] 3. Model Category Mapping: Does the hardware model belong to a recognized WSD model category?
[ ] 4. Barcode / QR Legibility: Are physical stickers scan-tested and resistant to chemical cleaning sprays?
[ ] 5. Warranty & Contract Association: Is the asset linked to an active vendor maintenance contract?
```

---

## Module 10 Summary & Key Takeaways

Across Module 10, we have mastered **Workplace Asset Management & Integrated Facilities Management (IFM)**:
- **Workplace Assets Overview**: Understanding the difference between IT hardware, heavy plant equipment, and workplace collaboration assets.
- **The Asset Lifecycle**: Tracking equipment through Procurement, In-Stock, In-Use, Maintenance, and Sustainable Retirement.
- **Asset Allocation Models**: Managing space-bound fixtures, personal ergonomic accommodations, and shared on-demand reservation pools.
- **Asset-to-Space Relationships**: Grounding equipment in the physical hierarchy and enabling interactive indoor wayfinding maps.
- **Maintenance & Tracking**: Shifting from reactive emergency repairs to planned preventive schedules and IoT-driven predictive maintenance.
- **Real-World Scenarios**: Handling campus-wide tech refreshes, high-accuracy barcode inventory audits, and high-stakes executive boardroom recoveries.

---

## Congratulations!

You have completed **Module 9: Workplace Move Management** and **Module 10: Workplace Asset Management**! You now possess the comprehensive conceptual and technical foundations to design, implement, and operate modern workplace delivery solutions on the ServiceNow platform.
