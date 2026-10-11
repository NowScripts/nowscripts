# Workplace Dashboards

Data is only as valuable as an organization’s ability to interpret and act upon it. In an enterprise workplace with thousands of employees booking desks, reserving meeting rooms, requesting maintenance, and swiping access badges every day, leadership needs real-time visual dashboards rather than complex, disconnected data tables.

Inside **Workplace Central**, dashboards are built on ServiceNow’s **Platform Analytics Workspace (PAW)** and the modern **Next Experience** framework. They provide interactive, role-tailored dashboards that enable facility managers, space planners, and corporate executives to monitor operations, detect bottlenecks, and make data-driven real estate decisions.

---

## Dashboard Architecture in Next Experience

Unlike legacy ServiceNow dashboards that relied on static reports and sluggish homepages, modern Workplace Central dashboards offer:

- **Interactive Global Filters:** Change the Region, Campus, Building, Floor, Department, or Date Range once at the top of the workspace, and every widget updates instantly.
- **Deep Drill-Down Interactivity:** Clicking any chart segment or metric card immediately opens the underlying filtered record list or highlighted floor plan view.
- **Real-Time Data Streaming:** Live indicators update automatically as employees check in or maintenance tickets are resolved.
- **Responsive Layouts:** Built with UI Builder components that adapt gracefully whether viewed on an executive’s ultra-wide monitor, a tablet on a facility walkthrough, or a wall-mounted operations center display.

```mermaid
flowchart TD
    FilterBar[Interactive Global Filters: Campus | Building | Floor | Department | Date]
    
    FilterBar --> Card1[Executive Summary Dashboard]
    FilterBar --> Card2[Daily Operations Dashboard]
    FilterBar --> Card3[Maintenance & Asset Dashboard]
    FilterBar --> Card4[Space Utilization Dashboard]
    
    Card1 --> Drill[Interactive Drilldown to Record List & Floor Plan]
    Card2 --> Drill
    Card3 --> Drill
    Card4 --> Drill
```

---

## Core Pre-Built Dashboards in Workplace Central

Workplace Central provides four purpose-built dashboard tabs out of the box:

### 1. Executive Summary Dashboard
Designed for Chief Workplace Officers (CWOs), Real Estate VPs, and CFOs who need high-level portfolio oversight:
- **Total Portfolio Footprint:** Total Rentable Square Feet (RSF) and Usable Square Feet (USF) under active lease or ownership.
- **Average Cost per Occupied Seat:** Total real estate and operational expenses divided by the number of actively utilized workstations.
- **Portfolio-Wide Peak vs. Average Occupancy:** Visualizes whether buildings are operating near capacity or incurring costly surplus vacancy.
- **ESG / Sustainability Estimates:** Estimated energy consumption and carbon emissions associated with conditioned office space.

### 2. Daily Operations Dashboard
Tailored for on-site Workplace Coordinators, Community Managers, and Reception Leads:
- **Live Desk Check-In Rate:** Percentage of booked desks where an employee has physically checked in via QR code, mobile app, or badge tap.
- **Meeting Room Ghosting Rate:** Meetings booked in Outlook or ServiceNow where zero attendees checked in or triggered occupancy sensors.
- **Visitor Intake Queue:** Real-time count of expected guests, currently checked-in visitors, and unreturned visitor badges.
- **Active Operational Requests:** Open workplace service tickets prioritized by urgency (e.g., HVAC temperature adjustments, spills, extra chairs).

### 3. Facilities & Maintenance Dashboard
Built for Facility Directors and Maintenance Supervisors:
- **Mean Time to Resolve (MTTR):** Average time taken to resolve maintenance work orders across locations.
- **SLA Compliance Percentage:** Track whether internal technicians and external contractors are meeting contracted response times.
- **Preventive vs. Corrective Maintenance Ratio:** Benchmark proactive planned maintenance against reactive emergency repairs (best practice target: 70% preventive / 30% corrective).
- **Vendor Performance Scorecards:** Track response time, work quality, and billing accuracy across facilities service providers.

### 4. Space Utilization Dashboard
Built for Space Planners and Strategy Teams:
- **Seating Density & Sharing Ratio:** Employees per available desk (e.g., `1.6:1` in agile hybrid environments).
- **Departmental Space Consumption:** Breakdown of square footage allocated to Engineering, Sales, HR, and shared amenities.
- **Neighborhood Utilization Curves:** Day-of-week occupancy trends (Monday through Friday) showing hybrid attendance patterns.

---

## Key Metrics Reference Matrix

| Metric Name | Table Source | Calculation / Formula | Target Healthy Benchmark |
| :--- | :--- | :--- | :--- |
| **Desk Check-In Rate** | `sn_wsd_rsv_reservation` | $\frac{\text{Checked-in Bookings}}{\text{Total Bookings}} \times 100$ | > 85% |
| **Meeting Room Ghosting Rate** | `sn_wsd_rsv_reservation` | $\frac{\text{No-Show Auto-Cancelled Bookings}}{\text{Total Room Bookings}} \times 100$ | < 12% |
| **Space Sharing Ratio** | `sn_wsd_core_space` & `sys_user` | $\frac{\text{Headcount Assigned to Neighborhood}}{\text{Available Flexible Desks}}$ | 1.4:1 to 1.8:1 (Hybrid) |
| **Maintenance SLA Compliance** | `sn_wsd_maint_task` | $\frac{\text{Tasks Resolved Within SLA}}{\text{Total Tasks Subject to SLA}} \times 100$ | > 92% |
| **Peak Day Occupancy** | `sn_wsd_badge_badging_transaction` | $\frac{\text{Unique Badge Swipes on Peak Day}}{\text{Total Building Rated Capacity}} \times 100$ | 75% to 88% |

---

## Real-World Scenario: Combating Meeting Room Ghosting in London

### The Challenge
At a multinational investment bank’s London headquarters, employees constantly complained that conference rooms were completely unavailable. Every meeting room on Floors 4 through 8 appeared fully booked from 9:00 AM to 5:00 PM every day. However, when employees walked the floors, dozens of conference rooms sat completely empty.

### The Investigation in Workplace Central:
1. The Workplace Operations Manager opened the **Daily Operations Dashboard** in Workplace Central.
2. Filtering by **Campus: London | Building: Canary Wharf**, the **Room Ghosting KPI Card** showed an alarming **74% ghosting rate**. Employees were routinely scheduling recurring 1-hour meetings in Outlook as "placeholders" and failing to show up.
3. The **Room Check-in Duration Heatmap** proved that 80% of these ghosted rooms remained unused for the entire day.

```mermaid
flowchart LR
    A[Employee books recurring room in Outlook] --> B[Room is reserved in ServiceNow WSD]
    B --> C{Employee arrives at meeting?}
    C -->|Yes: Scans QR code or triggers sensor| D[Reservation Confirmed as Active]
    C -->|No: 10 minutes pass with no check-in| E[Auto-Release Workflow Triggered]
    E --> F[Room released to available pool]
    E --> G[Polite notification sent to host]
    E --> H[Ghosting rate logged on Dashboard]
```

### The Solution Implemented via Workplace Central:
1. **Automated Auto-Release Policy:** Configured a 10-minute check-in grace period. If attendees do not scan the room’s QR code, tap their badge on the room display panel, or trigger the passive ceiling sensor within 10 minutes of start time, the reservation is automatically cancelled.
2. **Instant Re-Listing:** The room immediately turns green on the digital floor map and digital door sign, becoming bookable on-demand for walk-up meetings.
3. **The Result:** Within three weeks, the London room ghosting rate plunged from **74% to 9%**, effectively creating 220 hours of additional meeting capacity per day without spending a penny on architectural renovations.

---

## Admin Walkthrough: Adding a Custom KPI Indicator to Workplace Central

To add a new Platform Analytics indicator widget (e.g., *"Unassigned Desks Available Today"*) to Workplace Central:

### Step 1: Create the Data Source / Indicator
1. Navigate to **Platform Analytics > Data Sources**.
2. Click **New** and define:
   - **Name:** `Today Active Available Desks`
   - **Source Table:** `sn_wsd_core_space`
   - **Conditions:** `Space Type is Workstation` AND `Reservable is True` AND `Status is In Service`.

### Step 2: Open UI Builder for Workplace Central
1. Navigate to **Now Experience Framework > UI Builder**.
2. Open the page **Workplace Central (`wsd-central-workspace`)**.
3. Select the **Operations Overview** page variant.

### Step 3: Insert the Indicator Scorecard Component
1. In the component tree, select the container named `KPI Summary Row`.
2. Click the **+** icon to add a component and search for **Data Visualization**.
3. In the configuration panel on the right:
   - **Visualization Type:** `Single Score`
   - **Data Source:** Select `Today Active Available Desks`
   - **Metric Label:** `Available Desks Today`
   - **Color Rule:** Set threshold rules (Green if > 50, Yellow if 20–50, Red if < 20).
4. Save and publish the page. The new KPI will now reflect live inventory across all facilities.

---

## Developer Code: Calculating Live Space Sharing Ratio

The following script include snippet can be called by custom Analytics Data Collectors to compute the live sharing ratio for a designated building neighborhood:

```javascript
var WSDSpaceAnalyticsHelper = Class.create();
WSDSpaceAnalyticsHelper.prototype = {
    initialize: function() {},

    /**
     * Calculates the sharing ratio (Assigned Employees to Reservable Desks)
     * @param {string} neighborhoodSysId - sys_id of the neighborhood/zone
     * @returns {number} calculated ratio e.g. 1.65
     */
    getNeighborhoodSharingRatio: function(neighborhoodSysId) {
        if (!neighborhoodSysId) return 0.0;

        // Count assigned users to this neighborhood
        var userGr = new GlideAggregate('sys_user');
        userGr.addQuery('u_wsd_neighborhood', neighborhoodSysId);
        userGr.addQuery('active', true);
        userGr.addAggregate('COUNT');
        userGr.query();
        var assignedEmployees = 0;
        if (userGr.next()) {
            assignedEmployees = parseInt(userGr.getAggregate('COUNT') || 0);
        }

        // Count available flexible desks in this neighborhood
        var spaceGr = new GlideAggregate('sn_wsd_core_space');
        spaceGr.addQuery('neighborhood', neighborhoodSysId);
        spaceGr.addQuery('space_type.name', 'Workstation');
        spaceGr.addQuery('allocation_type', 'flexible');
        spaceGr.addQuery('status', 'in_service');
        spaceGr.addAggregate('COUNT');
        spaceGr.query();
        var availableDesks = 0;
        if (spaceGr.next()) {
            availableDesks = parseInt(spaceGr.getAggregate('COUNT') || 0);
        }

        if (availableDesks === 0) {
            return assignedEmployees > 0 ? assignedEmployees.toFixed(2) : 0.0;
        }

        var ratio = (assignedEmployees / availableDesks).toFixed(2);
        return parseFloat(ratio);
    },

    type: 'WSDSpaceAnalyticsHelper'
};
```

---

## Summary and Next Steps

Workplace Dashboards in Workplace Central convert raw reservations, tickets, and sensor logs into an actionable, visual operations engine. Through role-based views, interactive filters, and real-time drilldowns, leadership can rapidly diagnose inefficiencies and optimize workplace investments.

In the next lesson, we will explore **Space Planning & Scenario Approval**, discovering how planners create what-if floor configurations, rebalance departments, and route complex moves for executive sign-off.
