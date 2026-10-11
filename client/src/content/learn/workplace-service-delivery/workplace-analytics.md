# Workplace Analytics

In an era where commercial office space costs hundreds of dollars per square foot annually, corporate real estate can no longer be managed by guesswork or gut feel. Executive leadership requires deep, continuous intelligence: Which facilities are delivering maximum value? How do attendance trends correlate across global regions? Where can carbon footprints be minimized? And how will headcount projections impact space requirements over the next three years?

Inside **Workplace Central**, **Workplace Analytics** leverages ServiceNow’s **Platform Analytics Workspace (PAW)** and the cutting-edge capabilities of the **2026 Xanadu and Otto AI releases**. It transforms millions of operational events—reservations, check-ins, badge swipes, maintenance costs, and utility consumption—into predictive models, executive intelligence summaries, and sustainability benchmarks.

---

## Modern Workplace Intelligence Architecture

Workplace Analytics is not simply a reporting tool—it is an intelligence layer that spans every application within Workplace Service Delivery:

```mermaid
flowchart TD
    subgraph Data Telemetry Layer
        A1[Reservations & Cancellations]
        A2[PACS Badging & IoT Sensors]
        A3[Lease Contracts & Rent Steps]
        A4[Facilities Maintenance Costs]
        A5[BMS Energy & HVAC Telemetry]
    end

    A1 & A2 & A3 & A4 & A5 --> Ingestion[Platform Analytics Indicator Engine]
    
    Ingestion --> Analytics[Historical Trends & Breakdown Cubes]
    Ingestion --> Otto[Otto AI Predictive Analytics Engine]

    Analytics --> Dash[Executive Dashboards & Drilldown Grids]
    Otto --> Forecast[Predictive Attendance Forecasting]
    Otto --> Recs[Autonomous Space Optimization Alerts]
    Otto --> GenAI[Now Assist Natural Language Executive Briefs]
```

---

## Core Analytics Indicators and Formulas

ServiceNow WSD provides a library of pre-configured Platform Analytics indicators, breakdowns, and calculated formulas:

| Indicator Name | Table Source | Mathematical Formula | Target Benchmark |
| :--- | :--- | :--- | :--- |
| **Space Utilization Efficiency (SUE)** | `sn_wsd_core_space` & `sn_wsd_badge_badging_transaction` | $\frac{\text{Actual Occupied Hours}}{\text{Available Capacity Hours}} \times 100$ | 65% – 80% (Agile) |
| **Annual Cost per Occupied Seat** | `sn_wsd_lease_contract` & `sn_wsd_maint_task` | $\frac{\text{Total Facility OpEx} + \text{Annual Base Rent}}{\text{Average Daily Physical Occupants}}$ | Portfolio dependent ($8k – $14k/yr) |
| **Meeting Room Density Ratio** | `sn_wsd_rsv_reservation` | $\frac{\text{Actual Meeting Attendees}}{\text{Rated Conference Room Capacity}}$ | > 60% (Prevents 1 person in 12-person room) |
| **Carbon Intensity per Square Meter** | Environmental Telemetry & `sn_wsd_core_building` | $\frac{\text{Monthly Building Energy (kWh)} \times \text{Grid Emission Factor}}{\text{Gross Floor Area (m}^2\text{)}}$ | Decreasing year-over-year |
| **Reservation Reliability Index** | `sn_wsd_rsv_reservation` | $\frac{\text{Completed Checked-in Reservations}}{\text{Total Created Reservations}} \times 100$ | > 88% |

---

## 2026 Innovation: Otto AI & Predictive Analytics

In the **Xanadu and Otto AI releases**, ServiceNow moved from backward-looking retrospective reporting to forward-looking predictive workplace modeling.

### 1. Predictive Occupancy Modeling
Rather than merely reporting who came to the office last week, **Otto AI** forecasts attendance for the upcoming 14 days by analyzing:
- Historical day-of-week badging trends.
- Enterprise calendar invites and scheduled team meetings.
- Local weather forecasts and regional public transit disruptions.
- Departmental collaboration patterns.

> 💡 **Predictive Facility Optimization:** When Otto AI predicts that Thursday attendance in Building C will be only 28% due to a local holiday, Workplace Operations can proactively notify employees, consolidate bookings to Building B, and power down Building C’s HVAC and lighting systems 48 hours in advance.

### 2. Autonomous Space Optimization Recommendations
Otto AI acts as a virtual real estate analyst running continuously in the background. When anomalies or optimization opportunities are detected, it posts actionable recommendations to Workplace Central:
- *"Sales and Customer Success currently occupy adjacent neighborhoods on Floor 4, but badging shows their peak days never overlap. Merging their neighborhoods into a single flexible zone will free up 45 desks for incoming New Hires."*

### 3. Now Assist Executive Summarization
Real estate directors no longer need to spend hours compiling PowerPoint decks for the Board of Directors. With **Now Assist for WSD**, managers can simply prompt Otto AI in natural language:
> *"Otto, generate an executive summary of our Tokyo and Sydney lease performance for Q3, highlighting peak utilization days, cost per seat, and recommended floor surrender options."*

In less than 15 seconds, Otto synthesizes thousands of records into an executive briefing complete with charts, key findings, and financial ROI calculations.

---

## ESG and Sustainability Intelligence

Environmental, Social, and Governance (ESG) mandates require global organizations to document and reduce their carbon footprint. Real estate accounts for nearly 40% of global greenhouse gas emissions—much of it wasted on heating, cooling, and lighting unoccupied office floors.

Workplace Analytics integrates directly with **ServiceNow ESG Management**:

```mermaid
flowchart LR
    Occupancy[Workplace Occupancy Engine<br/>sn_wsd_badge & sensors] --> CarbonCalculator[ServiceNow ESG Carbon Calculator]
    UtilityBills[Energy & Utility Invoices<br/>sn_wsd_lease_service] --> CarbonCalculator
    
    CarbonCalculator --> Scope1[Scope 1: Direct On-Site Fuel Combustion]
    CarbonCalculator --> Scope2[Scope 2: Purchased Electricity & Chilled Water]
    CarbonCalculator --> Metric[Carbon per Occupied Seat Metric]
    Metric --> BoardReport[Automated Corporate Sustainability Disclosure]
```

### Key Sustainability Analytics Capabilities:
- **Conditioned Air Waste Index:** Calculates the volume of HVAC cooling delivered to spaces that registered zero occupants during a business day.
- **Commuter Impact Analysis:** Models estimated employee commuting carbon emissions based on in-office attendance patterns versus remote work days.
- **Renewable Energy Alignment:** Recommends scheduling energy-intensive workplace tasks (e.g., deep carpet cleaning, battery charging carts) during peak solar or off-peak grid hours.

---

## Real-World Scenario: Boardroom Real Estate Portfolio Review

### Context
A global technology leader with 45 office leases worldwide is preparing for its annual real estate strategy review with the Board of Directors. The board has mandated a **$15 million reduction in operational expenditure** and an **18% reduction in corporate carbon emissions** over the next 24 months.

### The Strategy Orchestrated through Workplace Analytics:
1. **Portfolio Heatmap Analysis:** The Chief Workplace Officer opens the **Workplace Analytics Executive Hub** in Workplace Central.
2. **Identification of Redundant Assets:**
   - 6 secondary regional offices exhibit an average daily occupancy below 22%.
   - The cost per occupied seat in these facilities averages $22,400/year—nearly triple the enterprise average of $7,800/year.
3. **Otto AI Consolidation Modeling:**
   - The team models closing the 6 standalone offices and transitioning local staff to agile co-working memberships.
   - Otto AI simulates the carbon reduction: avoiding 1,420 metric tons of CO2e annually from avoided facility conditioning.
4. **Board Presentation:** The CWO exports the interactive Platform Analytics report directly to the Board of Directors. The proposal is unanimously approved, delivering **$16.8 million in net annual savings** and exceeding the board's sustainability target by 4%.

---

## Technical Example: Custom Scripted Indicator for Space Efficiency

The following script is designed for a Scheduled Platform Analytics Data Collector. It calculates the **Composite Space Utilization Score** for a building by combining badge attendance against theoretical maximum capacity:

```javascript
// Scoped Script for Platform Analytics Data Collector: Composite Space Efficiency Score
(function calculateBuildingEfficiencyScore(buildingSysId) {
    if (!buildingSysId) return 0;

    var gdtToday = new GlideDateTime();
    var todayDate = gdtToday.getDate();

    // 1. Get total active workstation capacity for this building
    var spaceAgg = new GlideAggregate('sn_wsd_core_space');
    spaceAgg.addQuery('floor.building', buildingSysId);
    spaceAgg.addQuery('space_type.name', 'Workstation');
    spaceAgg.addQuery('status', 'in_service');
    spaceAgg.addAggregate('COUNT');
    spaceAgg.query();
    var totalDesks = 0;
    if (spaceAgg.next()) {
        totalDesks = parseInt(spaceAgg.getAggregate('COUNT') || 0);
    }

    if (totalDesks === 0) return 0.0;

    // 2. Count unique badging check-ins for today in this building
    var badgeAgg = new GlideAggregate('sn_wsd_badge_badging_transaction');
    badgeAgg.addQuery('reader.building', buildingSysId);
    badgeAgg.addQuery('event_time', '>=', todayDate + ' 00:00:00');
    badgeAgg.addQuery('event_time', '<=', todayDate + ' 23:59:59');
    badgeAgg.addAggregate('COUNT(DISTINCT', 'user');
    badgeAgg.query();
    var uniqueAttendees = 0;
    if (badgeAgg.next()) {
        uniqueAttendees = parseInt(badgeAgg.getAggregate('COUNT(DISTINCT', 'user') || 0);
    }

    // 3. Calculate Efficiency Percentage
    var efficiencyRatio = ((uniqueAttendees / totalDesks) * 100).toFixed(2);

    gs.info('[WSD Analytics Collector] Building {0} | Desks: {1} | Attendees: {2} | Efficiency Score: {3}%',
        buildingSysId, totalDesks, uniqueAttendees, efficiencyRatio
    );

    return parseFloat(efficiencyRatio);
})();
```

---

## Master Workplace Analytics KPI Summary Table

| Metric | Formula | Primary Table | Update Frequency | Target Goal |
| :--- | :--- | :--- | :--- | :--- |
| **Desk Utilization** | $\frac{\text{Checked-in Desks}}{\text{Total Desks}} \times 100$ | `sn_wsd_rsv_reservation` | Real-Time / Hourly | 70% – 85% |
| **Ghost Booking Rate** | $\frac{\text{Auto-Cancelled Desks}}{\text{Total Bookings}} \times 100$ | `sn_wsd_rsv_reservation` | Daily | < 10% |
| **Badge Entry Variance** | $\text{Unique Badges} - \text{Total Reservations}$ | `sn_wsd_badge_badging_transaction` | Daily | Near Zero |
| **Sharing Ratio** | $\frac{\text{Assigned Headcount}}{\text{Flexible Desks}}$ | `sys_user` / `sn_wsd_core_space` | Monthly | 1.4:1 – 1.8:1 |
| **Maintenance MTTR** | $\frac{\text{Downtime Hours}}{\text{Task Count}}$ | `sn_wsd_maint_task` | Monthly | < 4.0 Hours |
| **Cost per Occupant** | $\frac{\text{Total Lease \& OpEx}}{\text{Average Daily Attendees}}$ | `sn_wsd_lease_contract` | Quarterly | Minimized ($/seat) |
| **Carbon Intensity** | $\frac{\text{kWh} \times \text{Emission Factor}}{\text{Area}}$ | ESG Telemetry | Monthly | Continuous reduction |

---

## Summary and Next Steps

Workplace Analytics in Workplace Central empowers enterprise leadership to transition from reactive property maintenance to predictive, strategic real estate orchestration. By uniting reservation telemetry, badge swipe realities, maintenance expenditures, and Otto AI intelligence, organizations build agile workplaces that delight employees, minimize environmental impact, and maximize capital efficiency.

This concludes **Module 12: Workplace Central**. You are now equipped with the complete architectural, operational, and analytical expertise required to deploy and govern ServiceNow's modern workplace command center.
