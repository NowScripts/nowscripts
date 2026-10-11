# Workplace Dashboards & Analytics

Modern enterprises operate in a hybrid era where office spaces are no longer static rows of assigned desks. Today's commercial real estate is dynamic, fluid, and expensive. Real estate and workplace leaders face pressing questions: *How many desks do we actually need on a Wednesday versus a Friday? Are our collaboration zones being utilized, or are employees clustering in quiet pods? What is our actual occupancy compared to what our lease costs us?*

ServiceNow **Workplace Service Delivery (WSD)** answers these challenges through comprehensive **Workplace Dashboards and Analytics**. Integrated directly into **Workplace Central** and powered by the **Next Experience Platform Analytics**, WSD gives workplace leaders, facility directors, space planners, and executives end-to-end visibility into workplace performance.

---

## 1. Why Workplace Dashboards Matter

Before specialized workplace analytics, corporate real estate (CRE) teams relied on manual walk-through counts (clipboard audits), badge-swipe CSV dumps, and disjointed facilities spreadsheets. These methods were backward-looking, error-prone, and failed to connect space reservations with actual physical presence.

```mermaid
flowchart LR
    A["Raw Signals\n(Badge Swipes, IoT, Reservations)"] --> B["ServiceNow WSD Engine\n(Normalization & Correlation)"]
    B --> C["Workplace Central\n& Platform Analytics"]
    C --> D["Real Estate Executive\n(Portfolio Optimization)"]
    C --> E["Space Planner\n(Neighborhood Sizing)"]
    C --> F["Facilities Lead\n(On-Demand Servicing)"]
```

Workplace dashboards unlock strategic advantages:
- **Capital Expenditure Optimization:** Identify underutilized floors or satellite leases up for renewal, unlocking millions in lease consolidation or subleasing opportunities.
- **Dynamic Energy and Operations Sizing:** Align HVAC runtimes, lighting schedules, and custodial shifts to actual floor occupancy trends rather than static calendar timers.
- **Enhanced Employee Experience:** Ensure hot desking and meeting room supply match peak demand days (typically Tuesday through Thursday), eliminating friction and reservation frustration.
- **Ghost Booking Mitigation:** Pinpoint disparities between spaces booked and spaces occupied, enabling automated auto-release policies.

---

## 2. Core Personas and Dashboard Views

A robust workplace analytics strategy serves distinct organizational personas, each requiring tailored depth and refresh cadences.

| Persona | Primary Needs | Key Dashboard Widgets / Metrics |
| :--- | :--- | :--- |
| **Chief Real Estate Officer (CREO) / VP of Facilities** | Long-term portfolio health, financial efficiency, sustainability | Total cost per usable square foot/meter, portfolio capacity utilization, carbon footprint reduction trends, lease expiration timelines |
| **Space Planner / Real Estate Strategist** | Demand forecasting, neighborhood right-sizing, team co-location | Peak vs. average utilization rate, desk-sharing ratio (e.g., 1.4:1), space allocation by department, dead-space identification |
| **Workplace Operations Manager** | Day-to-day building execution, vendor coordination, SLA monitoring | Daily checked-in reservations, no-show volume, open workplace service requests, custodial dispatch status |
| **Shift Lead / Facility Technician** | Tactical task resolution, preventative rounds | Workplace task queue by priority, equipment maintenance backlog, room repair MTTR (Mean Time to Repair) |

---

## 3. Key Workplace Metrics Explained

Understanding the underlying calculations is essential for configuring and interpreting WSD dashboards:

### A. Space Utilization vs. Space Allocation
- **Space Allocation:** The percentage of total physical spaces designated for specific teams, departments, or functions (e.g., "60 desks allocated to Engineering on Floor 3").
- **Space Utilization:** The percentage of allocated or total spaces that are *actively used* over a defined time window.
$$\text{Utilization Rate (\%)} = \left( \frac{\text{Unique Check-ins or Detected Presences}}{\text{Total Available Bookable Spaces}} \right) \times 100$$

### B. Desk Sharing Ratio (Targeting vs. Actual)
In hybrid environments, organizations assign more people to a zone than physical desks exist (e.g., 150 employees assigned to 100 desks = 1.5:1 ratio). Dashboards track whether actual peak utilization exceeds comfortable thresholds (typically 80–85%), warning planners before desk contention occurs.

### C. No-Show (Ghost Reservation) Rate
Measures reservations created where the user never verified their check-in via QR scan, mobile app, or IoT sensor trigger within the organization's grace window.
$$\text{No-Show Rate (\%)} = \left( \frac{\text{Auto-Cancelled Reservations}}{\text{Total Created Reservations}} \right) \times 100$$

> [!NOTE]
> A no-show rate above 20% indicates that employees are "hoarding" desks or meeting rooms. This should trigger an automated notification flow or shorter grace cancellation windows.

---

## 4. Under the Hood: Data Schema & Indicators

Workplace dashboards pull from several core tables within the scoped WSD application suite:

```mermaid
erDiagram
    cmn_location ||--o{ sn_wsd_core_workplace_location : "extends / references"
    sn_wsd_core_workplace_location ||--o{ sn_wsd_core_space : "contains"
    sn_wsd_core_space ||--o{ sn_wsd_rsv_reservation : "booked by"
    sn_wsd_core_space ||--o{ sn_wsd_oper_workplace_task : "serviced by"
    sn_wsd_rsv_reservation ||--o{ sn_wsd_core_workplace_profile : "reserved for"
```

1. **`sn_wsd_core_space`**: The master table of all desks, meeting rooms, lockers, collaborative pods, and parking stalls. Contains attributes such as `bookable`, `capacity`, `space_type`, and `parent_location`.
2. **`sn_wsd_rsv_reservation`**: Captures every booking interaction, timestamps (`start_time`, `end_time`), user references, reservation state (`pending_check_in`, `checked_in`, `cancelled`, `no_show`), and check-in source.
3. **`sn_wsd_oper_workplace_task`**: Tracks operational maintenance, sanitization, catering, and audio-visual setups tied to spaces or reservations.
4. **`sn_wsd_core_workplace_profile`**: Ties employee preferences, primary sites, assigned neighborhoods, and departmental allocations.

---

## 5. Technical Implementation: Building Custom Analytics Visualizations

While Workplace Central provides out-of-the-box dashboards, administrators frequently configure custom indicators in Next Experience Platform Analytics to answer bespoke business requirements.

### Example: Scripted Aggregation for Departmental Utilization
When calculating multi-building utilization over rolling 30-day windows, an asynchronous Scripted Metric or Scheduled Script Execution can aggregate raw reservation records into summary tables to ensure dashboard performance remains sub-second.

```javascript
// Scheduled Script to calculate daily peak utilization per building floor
(function calculateFloorUtilization() {
    var today = new GlideDateTime();
    var floorGR = new GlideRecord('sn_wsd_core_workplace_location');
    floorGR.addQuery('location_type', 'floor');
    floorGR.addQuery('active', true);
    floorGR.query();

    while (floorGR.next()) {
        var floorSysId = floorGR.getUniqueValue();
        
        // Count total bookable desks on this floor
        var spaceCount = new GlideAggregate('sn_wsd_core_space');
        spaceCount.addQuery('parent', floorSysId);
        spaceCount.addQuery('bookable', true);
        spaceCount.addAggregate('COUNT');
        spaceCount.query();
        var totalDesks = 0;
        if (spaceCount.next()) {
            totalDesks = parseInt(spaceCount.getAggregate('COUNT'), 10);
        }

        if (totalDesks === 0) continue;

        // Count checked-in reservations for the date
        var rsvCount = new GlideAggregate('sn_wsd_rsv_reservation');
        rsvCount.addQuery('space.parent', floorSysId);
        rsvCount.addQuery('state', 'checked_in');
        rsvCount.addQuery('start_time', '>=', gs.beginningOfToday());
        rsvCount.addQuery('end_time', '<=', gs.endOfToday());
        rsvCount.addAggregate('COUNT');
        rsvCount.query();
        
        var checkedInCount = 0;
        if (rsvCount.next()) {
            checkedInCount = parseInt(rsvCount.getAggregate('COUNT'), 10);
        }

        var peakPercentage = (checkedInCount / totalDesks) * 100;

        gs.info('[WSD Analytics] Floor: ' + floorGR.name + 
                ' | Capacity: ' + totalDesks + 
                ' | Checked-in: ' + checkedInCount + 
                ' | Peak: ' + peakPercentage.toFixed(1) + '%');
    }
})();
```

---

## 6. Real-World Scenario: Financial Firm Footprint Right-Sizing

### The Context
A global investment firm operated four leased floors (120,000 sq ft) in Midtown Manhattan with an annual lease cost of $14.4M. Following the shift to a mandatory 3-day hybrid schedule, leadership believed the space was overcrowded on Wednesdays and empty on Mondays and Fridays.

### The Strategy
1. **Unified Dashboard Rollout:** Deployed Workplace Central dashboards tracking hourly check-in volumes, badge-in correlation, and neighborhood occupancy across all four floors.
2. **Findings Revealed by Analytics:**
   - Average weekly utilization was only **41%**.
   - Floor 4 (designated for Legal and Compliance) maintained a static 22% peak utilization, while Floor 2 (Fintech & Trading) hit 94% on Wednesdays.
   - 34% of meeting room bookings on Floor 2 were no-shows.
3. **Decisions Executed:**
   - Reallocated Floor 4 by shifting Legal into a shared neighborhood on Floor 3.
   - Deployed automated 15-minute room cancellation rules, recovering 140 meeting room hours weekly.
   - Subleased the entire 30,000 sq ft Floor 4 footprint upon lease review.
4. **Result:** Achieved **$3.6M in direct annual lease and utility savings** while increasing trading team satisfaction due to recovered conference room availability.

---

## 7. Best Practices & Common Pitfalls

> [!TIP]
> **Correlate, Don't Rely on a Single Signal:** Always compare reservation check-in data with physical badge access logs or IoT sensors. An employee who books a desk but works from the cafeteria will look like a no-show without multi-source correlation.

- **Avoid Real-Time Aggregation on Raw Transactional Tables:** For large deployments (>20,000 spaces), never query `sn_wsd_rsv_reservation` directly using uncontrolled live list widgets on executive dashboards. Use Platform Analytics cached indicators or daily snapshot jobs.
- **Implement Hierarchy Filters:** Standardize location filters using the canonical hierarchy: `Region -> Campus -> Building -> Floor -> Area/Neighborhood`.
- **Anonymize Sensitive Headcount Data:** When showing department-level analytics, ensure data respects regional privacy laws (such as European Works Council and GDPR compliance) by visualizing aggregated team percentages rather than individual seat-tracking.
