# What is Workplace Central?

Managing an enterprise workplace requires juggling a dizzying array of responsibilities: monitoring desk and room reservations, tracking visitor arrivals, planning office expansions, dispatching HVAC and plumbing repairs, overseeing real estate leases, and analyzing badge swipe traffic. 

Historically, facilities directors and workplace teams were forced to log into half a dozen different systems—or toggle through twenty separate ServiceNow backend lists—just to understand what was happening across their buildings.

**Workplace Central** changes everything. Introduced as part of ServiceNow Workplace Service Delivery (WSD) and enhanced in the **2026 Xanadu and Otto AI releases**, Workplace Central is the unified, configurable command center built on the **Next Experience** framework. It consolidates daily operations, space planning, maintenance dispatch, and occupancy analytics into a single pane of glass.

---

## Why Workplace Central Was Created

The shift to hybrid work fundamentally raised the stakes for workplace managers. Offices are no longer static spaces where employees sit in assigned cubicles from 9-to-5, Monday through Friday. 

Workplace managers face questions every single day:
- *"Which floors are packed on Tuesdays, and which are completely empty on Fridays?"*
- *"Are employees ghosting conference room bookings while others are unable to find meeting spaces?"*
- *"Can we close the North Tower on Mondays and Fridays to cut HVAC and cleaning costs?"*
- *"How will reorganizing the engineering department impact floor capacity across buildings A and B?"*

Answering these questions used to take days of data extraction, Excel charting, and cross-department meetings. Workplace Central eliminates this lag by providing live operational intelligence, visual space modeling, and AI-driven recommendations in real time.

```mermaid
flowchart TD
    Central[Workplace Central<br/>Unified Configurable Workspace]
    
    Central --> Ops[1. Workplace Operations<br/>Reservations, Check-ins, Visitors, Cases]
    Central --> Space[2. Space Planning<br/>Stack Plans, Neighborhoods, Scenarios]
    Central --> Maint[3. Maintenance & Assets<br/>Work Orders, PM Schedules, IFM Integrations]
    Central --> Insights[4. Occupancy & Analytics<br/>Badge Swipes, IoT Sensors, Otto AI Insights]
```

---

## The Four Pillars of Workplace Central

Workplace Central organizes workplace management into four comprehensive operational pillars:

### 1. Daily Workplace Operations
Gives floor managers and reception staff a live pulse of the facility:
- **Live Daily Reservation Roster:** Track who is scheduled to arrive, which desks are claimed, and which remain vacant.
- **Check-In & Release Tracking:** Monitor real-time QR code check-ins and auto-release ghosted desks or rooms.
- **Visitor Management Queue:** View pre-registered guests, signed non-disclosure agreements (NDAs), and visitor badge printing status.
- **Operational Case Dispatch:** Rapidly triage employee workplace service requests (temperature adjustments, catering delivery, monitor arm replacements).

### 2. Space Planning & Scenario Approval
Empowers space planners to reconfigure floors without disrupting live operations:
- **Interactive Floor Plan Viewer:** Pan, zoom, and inspect architectural spaces with color-coded layers (by department, allocation type, or reservation policy).
- **Stack Plans:** Visualize vertical building stacks to understand departmental density across multi-story towers.
- **What-If Scenario Modeling:** Create draft floor plan configurations, test department relocations, calculate seating ratios, and route scenarios for executive approval.

### 3. Facilities, Asset & Maintenance Visibility
Bridges daily workplace management with hard building operations:
- **Preventive Maintenance Schedules:** Track upcoming inspections for chillers, fire suppression systems, and elevators.
- **Reactive Work Orders:** Monitor open corrective maintenance tickets and contractor dispatch status.
- **Integrated Facilities Management (IFM):** Seamlessly view synchronized work orders from third-party CAFM/CMMS systems (such as IBM Maximo or Planon).

### 4. Occupancy Insights & Analytics
Delivers data-driven portfolio truth:
- **Planned vs. Actual Utilization:** Compare desk bookings against physical badge swipes and IoT sensor events.
- **Peak vs. Average Utilization:** Identify underutilized floors suitable for consolidation or subleasing.
- **Otto AI Workplace Recommendations:** Generative AI summaries identifying optimization opportunities (e.g., *"Floor 4 has had under 20% attendance for 8 consecutive Fridays. Consider closing this floor on Fridays to save an estimated $12,400 monthly in utilities."*).

---

## Architectural Foundation: Next Experience & UI Builder

Workplace Central is built on ServiceNow's modern **Next Experience** architecture and **UI Builder (UIB)** framework (`sn_wsd_central` application scope).

```mermaid
flowchart LR
    A[Data Layer<br/>sn_wsd_core, rsv, sp, maint, badge] --> B[Platform Analytics Workspace Engine]
    B --> C[Workspace Central Experience<br/>sn_wsd_central]
    C --> D1[Interactive Visual Filters]
    C --> D2[Polygonal Floor Plan Canvas]
    C --> D3[Otto AI Intelligence Banner]
    C --> D4[Configurable Data Grids & Drilldowns]
```

### Architectural Highlights:
1. **Configurable Workspaces:** Administrators can personalize layouts, cards, and quick actions using UI Builder without modifying underlying scripts.
2. **Contextual Side Panels:** Clicking any desk, space, or work order slides open a contextual drawer showing historical reservations, active tickets, and asset warranties without navigating away from the floor plan.
3. **Cross-Scope Data Binding:** Smoothly renders data from Workplace Reservation Management (`sn_wsd_rsv`), Space Planning (`sn_wsd_sp`), Maintenance (`sn_wsd_maint`), and Badge Ingestion (`sn_wsd_badge`) in unified visualization cards.

---

## Personas and Access Control

To ensure proper data governance, Workplace Central enforces strict role-based access:

| Role Identifier | Display Name | Target Persona | Capabilities in Workplace Central |
| :--- | :--- | :--- | :--- |
| `sn_wsd_central.admin` | Workplace Central Admin | System Administrator, Lead Architect | Full workspace configuration: custom KPI indicators, layout modifications, workspace settings, role assignments. |
| `sn_wsd_core.manager` | Workplace Manager | Regional Facilities Manager, Site Director | Operational command: triage cases, view reservations, inspect maintenance backlogs, monitor occupancy. |
| `sn_wsd_sp.planner` | Space Planner | Real Estate Space Planner | Create what-if scenarios, adjust department neighborhood boundaries, review stack plans, submit move scenarios. |
| `sn_wsd_maint.manager` | Maintenance Supervisor | Chief Building Engineer, IFM Lead | Manage work orders, review vendor performance, inspect equipment health. |

---

## Real-World Scenario: Monday Morning Executive Review

### Context
Elena is the Vice President of Global Workplace and Real Estate for a multi-national financial institution with 18 offices across North America, Europe, and Asia.

### The Challenge
Elena has a 30-minute executive briefing with the Chief Financial Officer (CFO) every Monday at 9:00 AM to review real estate cost containment, return-to-office compliance, and capital expenditure requests.

### Elena's Workflow in Workplace Central:
1. **Unified Portfolio View:** Elena opens Workplace Central on her browser. The **Executive Summary** tab loads aggregate metrics across all 18 properties.
2. **Immediate Anomaly Detection:** The KPI card for the London City office flashes an alert: average utilization has surged to 96% on Tuesdays and Thursdays, while the Frankfurt office sits at 24% throughout the entire week.
3. **Drill Down to Floor Level:** With two clicks, Elena drills down into the Frankfurt office floor plans. Workplace Central displays a visual heatmap showing that Floor 3 has had zero badge check-ins for three weeks.
4. **Otto AI Recommendation Review:** The Otto AI banner presents an automated insight:
   > *"Frankfurt Floor 3 is currently 85% allocated to Marketing and HR, but physical badging confirms only 8 employees attend regularly. Consolidating Marketing and HR to Floor 2 will allow Floor 3 (18,000 RSF) to be surrendered at the upcoming lease break date in 6 months, saving $740,000 annually."*
5. **Action:** During the CFO briefing, Elena shares the live Workplace Central dashboard and secures immediate approval to commission a formal space consolidation scenario.

---

## Summary and Next Steps

Workplace Central represents the culmination of ServiceNow's vision for enterprise workplace management: a single, intelligent command center that unifies daily facility operations with long-term real estate strategy.

In the next lesson, we will explore **Workplace Dashboards**, examining how to configure Platform Analytics Workspace (PAW) widgets, interactive filters, and executive KPI cards inside Workplace Central.
