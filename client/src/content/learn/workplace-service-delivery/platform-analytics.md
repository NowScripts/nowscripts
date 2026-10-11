# Platform Analytics in Workplace Service Delivery

In earlier ServiceNow releases, reporting was divided between two separate engines: standard Classic Reports (for live operational lists and basic charts) and Performance Analytics (PA) (for scheduled snapshots, trends, and KPI scorecards). 

With the advent of the **Next Experience Platform Analytics**, ServiceNow has unified these paradigms into a modern, centralized analytics engine. For **Workplace Service Delivery (WSD)**, Platform Analytics provides rich visualization capabilities within **Workplace Central**, enabling corporate real estate (CRE) leaders, HR partners, and facility directors to explore real-time operations and longitudinal trends in a single interface.

---

## 1. Evolution to Next Experience Platform Analytics

```mermaid
flowchart TD
    subgraph Legacy Architecture
        A1["Classic Reporting\n(Live transactional queries)"]
        A2["Performance Analytics (PA)\n(Separate PA tables & jobs)"]
    end
    
    subgraph Modern Architecture: Platform Analytics
        B["Unified Platform Analytics Hub"]
        B --> C1["Next Experience Workspaces\n(Workplace Central)"]
        B --> C2["Real-Time & Historical Blending"]
        B --> C3["Interactive Cascading Filters"]
        B --> C4["Natural Language Query (NLQ)"]
    end
```

### Key Differences at a Glance
| Feature | Classic Reporting & PA | Next Experience Platform Analytics |
| :--- | :--- | :--- |
| **User Experience** | Fragmented legacy UI dashboards | Unified, drag-and-drop Next Experience Workspace Builder |
| **Data Querying** | Rigid separation of live table data vs. PA cubes | Seamless co-existence of live tables and historical indicators |
| **Filtering** | Interactive filters required custom setup and complex mapping | Native **Cascading Filters** with automatic multi-table binding |
| **Mobile & Responsive** | Limited mobile layout fidelity | Fully responsive cards and touch-optimized layout |
| **Generative AI Integration** | Not supported | Integrated with **Now Assist / Otto** for conversational drill-downs |

---

## 2. Core Architecture: Sources, Indicators & Visualizations

Understanding the hierarchical components of Platform Analytics is essential for building performant workplace dashboards:

```mermaid
flowchart LR
    A["Data Source\n(Table or Indicator Source)"] --> B["Data Visualization\n(Chart, KPI, Heatmap)"]
    B --> C["Dashboard Canvas\n(Layout Grid)"]
    D["Cascading Filter\n(Location Hierarchy)"] -.->|Binds to| C
```

1. **Data Sources:** 
   - **Table Sources:** Query live operational tables like `sn_wsd_rsv_reservation` or `sn_wsd_oper_workplace_task` when immediate tactical status is needed (e.g., "Open tasks right now").
   - **Indicator Sources:** Define the frequency and conditions for taking daily snapshots (e.g., "Daily unique checked-in employees").
2. **Breakdowns:** Dimensional slices of indicators such as *Region*, *Building*, *Floor*, *Department*, or *Space Type*.
3. **Data Visualizations:** Visual components configured in the Visualization Designer (Time Series, Donut, Single Score, Bubble Charts, and Pivot Tables).
4. **Cascading Filters:** Hierarchical selectors that allow users to select `North America -> Austin Hub -> Building B -> Floor 2`, dynamically updating all visualizations on the page.

---

## 3. Step-by-Step: Creating a Workplace Executive Dashboard

Follow this workflow to assemble a high-performance WSD dashboard using the Platform Analytics Workspace:

### Step 1: Define the Indicator Source
Navigate to **Platform Analytics > Indicators > Indicator Sources** and create an entry capturing daily completed reservations:
- **Name:** `WSD.DailyReservations.Active`
- **Table:** `sn_wsd_rsv_reservation`
- **Frequency:** Daily
- **Condition:** `start_time ON Today@javascript:gs.beginningOfToday()@javascript:gs.endOfToday()^stateIN30,40`

### Step 2: Establish Automated Indicator
Create an indicator referencing the source:
- **Name:** `Number of Checked-in Desk Reservations`
- **Unit:** Desks
- **Aggregation:** Count
- **Breakdowns:** Attach breakdowns for *Location Hierarchy* and *Department*.

### Step 3: Configure the Scheduled Collection Job
Under **Platform Analytics > Data Collector > Jobs**, verify the daily collection job (`[WSD] Daily Historic Data Collection`) is scheduled to execute in off-peak hours (e.g., 01:30 AM).

### Step 4: Build the Dashboard Layout in Workspace
Open **Platform Analytics > Dashboards > Create Dashboard**:
1. **Header Row:** Add **Single Score** KPI cards:
   - *Total Portfolio Capacity*
   - *Today's Peak Occupancy %*
   - *Open High-Priority Workplace Tasks*
   - *7-Day Average No-Show Rate*
2. **Center Row (Time Series):** Add a **Spline Time Series** visualization showing the 30-day rolling utilization percentage across target buildings.
3. **Bottom Row (Categorical Breakdown):** Add a **Horizontal Bar Chart** comparing reservation volume across departments (Engineering, Marketing, Sales, Operations).
4. **Sidebar / Top Filter:** Insert a **Cascading Filter** mapped to `cmn_location` and bound to the `space.parent` reference across all visualizations.

---

## 4. Performance Optimization for Large Workplace Datasets

High-volume enterprise deployments with 50,000+ spaces can log hundreds of thousands of reservation transactions monthly. To maintain sub-second dashboard rendering:

> [!IMPORTANT]
> **Database Indexing:** Ensure composite indexes are maintained on `sn_wsd_rsv_reservation`:
> - Index 1: `(space, start_time, end_time, state)`
> - Index 2: `(reserved_for, start_time)`

- **Prefer Indicators Over Live Aggregations:** For multi-month trend charts, never run live `GlideAggregate` queries across millions of raw reservation records. Use pre-calculated Indicator Sources.
- **Limit Auto-Refresh Rates:** Dashboard auto-refresh intervals should not be set below 10 minutes. For executive views, daily or hourly refreshes are optimal.
- **Partition Historic Data:** Establish data archiving rules on `sn_wsd_rsv_reservation` to move records older than 24 months to archive tables, maintaining lean operational performance.

---

## 5. Real-World Scenario: Global Return-to-Office (RTO) Monitoring

### The Business Challenge
A multinational software corporation with 22 campus sites across EMEA, APAC, and the Americas instituted a hybrid policy requiring 2 days per week in-office. Executive leadership and HR required a unified dashboard to monitor attendance compliance, regional space availability, and facility readiness without tracking individuals invasively.

### The Solution in Platform Analytics
The team configured a global RTO Intelligence Dashboard:
1. **Privacy-Preserving Aggregations:** Individual employee names were scrubbed; the system tracked aggregated headcount against departmental targets.
2. **Cascading Global Navigation:** Executives could toggle instantly between continent, country, and specific building floors.
3. **Heatmap Correlation:** Superimposed badge-in events from the physical security system with WSD desk reservations.

```mermaid
flowchart TD
    subgraph Global Executive Dashboard
        E1["Global Capacity: 32,000 Desks"]
        E2["Average Hybrid Attendance: 68%"]
        E3["Peak Day: Wednesday (88%)"]
    end
    
    subgraph Regional Drill-Down
        R1["EMEA: London Hub (78%)"]
        R2["APAC: Singapore Hub (92%)"]
        R3["Americas: Chicago Hub (54%)"]
    end

    E2 --> R1
    E2 --> R2
    E2 --> R3
```

### The Business Outcome
- Identified that the Chicago hub was operating at only 54% peak capacity, prompting a sublease of two unused floors.
- Revealed Singapore hub was hitting 92% capacity every Tuesday, allowing facility planners to rezone 40 executive storage areas into dynamic hot-desking pods.
- Replaced 14 regional spreadsheets with one real-time dashboard accessible to global leadership.
