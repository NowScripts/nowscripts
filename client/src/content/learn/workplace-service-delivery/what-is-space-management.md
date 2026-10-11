# What is Space Management in ServiceNow WSD?

Welcome to the strategic nerve center of modern real estate and workplace operations! If you have ever walked into an office where half the floors are completely empty while the remaining desks are crammed with frustrated employees fighting for power outlets, you have experienced the critical problem that **Space Management** solves.

In ServiceNow Workplace Service Delivery (WSD), **Space Management** (`sn_wsd_spm`) transforms physical office space from a static, expensive cost center into an agile, data-driven environment that adapts dynamically to hybrid work patterns.

---

## 1. Why Modern Space Management Matters

For decades, Corporate Real Estate (CRE) teams managed offices using static AutoCAD drawings, periodic manual headcounts, and disconnected spreadsheets. Real estate planning happened on 5-to-10-year lease cycles.

Today, that approach is completely obsolete:
- **Hybrid Work Volatility:** On Mondays and Fridays, office occupancy might dip to 25%, while Tuesdays and Thursdays surge to 85% capacity.
- **Skyrocketing Real Estate Costs:** Physical leases represent one of the top three operational expenses for any enterprise. Paying for unused square footage drains millions from corporate budgets.
- **Employee Experience & Collaboration:** Employees do not commute to the office merely to sit in a cubicle doing video calls. They come in to collaborate, whiteboard, and socialize with teammates.
- **Sustainability & ESG Commitments:** Under 2026 environmental mandates, heating, cooling, and lighting unoccupied office floors produces unacceptable carbon waste.

> 💡 **Core Insight:** Space management in ServiceNow WSD is not merely about tracking desks; it is about **aligning physical real estate with human work patterns** through real-time data and actionable spatial intelligence.

---

## 2. Core Pillars of Space Management in WSD

ServiceNow WSD Space Management is built around four operational pillars:

```mermaid
flowchart LR
    A[Spatial Inventory & Topology] --> B[Allocation & Neighborhoods]
    B --> C[Capacity & Density Control]
    C --> D[Utilization & AI Analytics]
    D -.->|Continuous Optimization| A
```

### Pillar 1: Spatial Inventory & Digital Hierarchy
Before you can optimize spaces, you must model your physical world digitally. WSD establishes a normalized, multi-level hierarchy:
- **Region & Campus:** Geographic grouping of properties.
- **Building:** Physical facility with postal address and site attributes.
- **Floor:** Architectural level with CAD/BIM floor plan drawings.
- **Space:** The atomic unit of space—an individual desk, meeting room, huddle booth, pantry, or lab bench.

### Pillar 2: Allocation & Departmental Ownership
Assigning spaces to business units without locking them into rigid 1:1 seat ratios:
- **Dedicated Allocation:** Reserved for specific business functions (e.g., Legal archive rooms, Hardware labs).
- **Flexible Neighborhoods:** Assigning a cluster of 50 desks to a 90-person Sales team under a dynamic sharing ratio.
- **Chargeback Accounting:** Mapping square footage to department Cost Centers (`cmn_cost_center`) for transparent financial reporting.

### Pillar 3: Dynamic Capacity & Density Rules
Controlling how many people can occupy a space safely and productively:
- Establishing maximum occupancy thresholds.
- Enforcing spacing buffers and agile seating densities.
- Direct synchronization with **Workplace Reservation Management (WRM)** to automatically throttle bookings when limits are reached.

### Pillar 4: Utilization Analytics & Otto AI
Observing how spaces are actually used versus how they were planned:
- Integrating badge-swipe access control systems (PACS), Wi-Fi presence, and IoT under-desk sensors.
- Surfacing "ghost bookings" (rooms booked but never occupied).
- Leveraging **Otto AI** and **Now Assist for WSD** (Xanadu release) to proactively suggest floor consolidation and lease rightsizing.

---

## 3. The Architecture: Under the Hood

Space Management builds upon the core ServiceNow CMDB and location model, extending it into purpose-built workplace tables.

| Table Label | Table Name | Purpose |
| :--- | :--- | :--- |
| **Workplace Core Space** | `sn_wsd_core_space` | The master record for any individual physical room, desk, or zone. |
| **Workplace Space Type** | `sn_wsd_core_space_type` | Classifies spaces (e.g., Hot Desk, Executive Boardroom, Phone Booth). |
| **Floor** | `sn_wsd_core_floor` | Represents a floor level and links to indoor map layers. |
| **Building** | `sn_wsd_core_building` | Represents a physical structure on a campus. |
| **Space Allocation** | `sn_wsd_spm_space_allocation` | Maps spaces to departments, cost centers, or business units. |
| **Space Utilization** | `sn_wsd_spm_utilization` | Aggregates occupancy telemetry and badge swipe logs. |

### Technical Snippet: Querying Active Workspaces by Floor
Here is how you can inspect active reservable desks on a specific floor using Server-Side GlideScript:

```javascript
// Query all active reservable workspaces on 4th Floor
var spaceGr = new GlideRecord('sn_wsd_core_space');
spaceGr.addQuery('floor.name', 'Floor 04');
spaceGr.addQuery('active', true);
spaceGr.addQuery('reservable', true);
spaceGr.addQuery('space_type.name', 'Standard Hot Desk');
spaceGr.query();

var totalDesks = 0;
while (spaceGr.next()) {
    totalDesks++;
    // Check allocation status
    gs.info('Space: ' + spaceGr.getValue('name') + ' | Status: ' + spaceGr.getValue('occupancy_status'));
}
gs.info('Total Reservable Desks on Floor 04: ' + totalDesks);
```

---

## 4. 2026 Innovations: Xanadu & Otto AI Spatial Intelligence

In the 2026 releases (Xanadu and Otto AI engine integrations), Space Management shifts from historical reporting to predictive autonomous optimization:

1. **Otto AI Predictive Demand Forecasting:** Otto AI analyzes historical reservation trends, badge-ins, and calendar invites across Microsoft 365 / Google Workspace to forecast peak occupancy 14 days in advance.
2. **Autonomous Floor Consolidation:** When projected occupancy on a Friday falls below 20%, Otto AI alerts facilities managers and recommends closing upper floors. This triggers automatic heating/cooling setbacks and consolidates reservations onto lower floors.
3. **Indoor Mapping Integration:** Native integration with CAD/BIM formats allows real estate administrators to import building blueprints in seconds, auto-detecting polyline boundaries and converting them into interactive WSD spaces.

---

## 5. Real-World Scenario: The Hybrid Consolidation

### The Challenge
**Global Financial Corp** occupies an 8-story commercial building in downtown Chicago, spending $12 million annually on leasing and facilities maintenance. Following the shift to a 3-day flexible hybrid policy, senior leadership noticed that Floors 6, 7, and 8 were virtually empty on Mondays and Fridays, and only 40% full on mid-week days.

### The Solution in ServiceNow WSD
1. **Space Inventory & Neighborhood Setup:** The real estate team categorized Floors 1 through 5 as dynamic neighborhoods with a **1.6:1 desk-sharing ratio** (160 employees per 100 desks).
2. **Sensor & Badge Ingestion:** Integration Hub ingested Lenel badge-swipe logs and under-desk IoT sensors into `sn_wsd_spm_utilization`.
3. **What-If Scenario Modeling:** The planner simulated migrating the engineering and legal groups from Floors 7 & 8 down to Floors 3 & 4.
4. **Execution & Sublease:** Global Financial Corp surrendered the leases on Floors 7 and 8, saving **$3.2 million annually** in rent, power, and cleaning costs without losing a single employee desk reservation.

---

## Summary Checklist

| Concept | Description |
| :--- | :--- |
| **Purpose** | Align real estate portfolio size and floor layouts with actual employee demand. |
| **Core Tables** | `sn_wsd_core_space`, `sn_wsd_core_floor`, `sn_wsd_spm_space_allocation`. |
| **Key Benefits** | Reduced lease expenditure, reduced carbon footprint, optimized employee collaboration. |
| **2026 Tech** | Otto AI spatial demand forecasting, automated floor energy setbacks, BIM indoor mapping. |
