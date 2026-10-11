# Project 5: Space Utilization Dashboard

In the hybrid workplace, corporate real estate executives cannot afford to make multi-million dollar leasing decisions based on anecdotal gut feeling or outdated annual surveys. To determine which leases to renew, which floors to sublease, and where to invest in collaborative renovations, leadership demands real-time, empirical data.

In this project, you will build an executive **Space Utilization & Portfolio Performance Dashboard** in ServiceNow **Platform Analytics** and **Workplace Central**.

---

## 1. Project Overview & Business Scenario

### The Client Scenario
**Veritas Enterprise Holdings** manages 1.4 million square feet of commercial office space across three primary hubs: New York, London, and Singapore. The Vice President of Corporate Real Estate (CRE) must present a 3-year lease rationalization strategy to the Board of Directors, requiring empirical proof of space utilization trends.

### Key Business Requirements
1. **Executive KPI Ribbon:** Single-score performance metrics highlighting *Total Portfolio Capacity*, *Current Week Peak Occupancy %*, *Average Daily Utilization %*, and *Overall No-Show Rate %*.
2. **Signal Triangulation (Time Series):** A comparative chart graphing **Reservations Booked** vs. **Physical Badge Swipes** vs. **IoT Sensor Detections** over rolling 90-day periods.
3. **Departmental Breakdown:** A breakdown showing space utilization across business units (Engineering, Product, Marketing, Sales, Corporate Functions).
4. **Interactive Cascading Filter:** A responsive filter allowing executives to slice data effortlessly: `Global -> Hub -> Building -> Floor -> Neighborhood`.
5. **Interactive Spatial Floor Heatmap:** Integration with **Workplace Indoor Mapping** visually depicting floor plan density (Red = >85% crowded; Green = 40–80% optimal; Blue = <40% underutilized).

---

## 2. Dashboard Architecture & Indicator Design

```mermaid
flowchart TD
    subgraph Data Sources
        T1["sn_wsd_rsv_reservation\n(Booking transactions)"]
        T2["sn_wsd_core_space\n(Space capacity & metadata)"]
        T3["badge_access_event\n(Physical security feed)"]
        T4["iot_sensor_telemetry\n(Under-desk sensor counts)"]
    end
    
    subgraph Platform Analytics Engine
        I1["Indicator: Daily Completed Bookings"]
        I2["Indicator: Peak Headcount Count"]
        I3["Formula: Utilization % = (Peak / Capacity) * 100"]
        I4["Formula: No-Show % = (Auto-Cancelled / Scheduled) * 100"]
    end
    
    subgraph Executive Presentation
        D["Next Experience Dashboard in Workplace Central\n(Cascading Filters + Spline Charts + Floor Heatmaps)"]
    end

    T1 --> I1
    T2 --> I2
    T3 --> I2
    T4 --> I2
    I1 --> I3
    I2 --> I3
    I1 --> I4
    I3 --> D
    I4 --> D
```

---

## 3. Step-by-Step Implementation Guide

```mermaid
flowchart TD
    S1["Step 1: Create Indicator Sources"] --> S2["Step 2: Build Automated Indicators\n& Formulas"]
    S2 --> S3["Step 3: Schedule Data Collector Jobs"]
    S3 --> S4["Step 4: Configure Data Visualizations"]
    S4 --> S5["Step 5: Assemble Workspace Canvas\n& Cascading Filters"]
```

### Step 1: Configure Indicator Sources
Navigate to **Platform Analytics > Indicators > Indicator Sources**:

1. **Source 1: Daily Completed Reservations**
   - **Name:** `WSD.Reservations.Daily`
   - **Table:** `sn_wsd_rsv_reservation`
   - **Frequency:** Daily
   - **Filter:** `start_time ON Today@javascript:gs.beginningOfToday()@javascript:gs.endOfToday()^stateIN30,40`

2. **Source 2: Daily Scheduled Bookings (Denominator for No-Shows)**
   - **Name:** `WSD.Reservations.Scheduled.Daily`
   - **Table:** `sn_wsd_rsv_reservation`
   - **Filter:** `start_time ON Today@javascript:gs.beginningOfToday()@javascript:gs.endOfToday()`

3. **Source 3: Active Bookable Capacity**
   - **Name:** `WSD.Spaces.Active`
   - **Table:** `sn_wsd_core_space`
   - **Filter:** `active=true^bookable=true`

### Step 2: Build Automated Indicators and Mathematical Formulas
Under **Platform Analytics > Indicators > Automated Indicators**:
- **Indicator 1:** `WSD Checked-In Reservations` (Aggregation: Count on `WSD.Reservations.Daily`).
- **Indicator 2:** `WSD Total Scheduled Reservations` (Aggregation: Count on `WSD.Reservations.Scheduled.Daily`).
- **Indicator 3:** `WSD Total Desk Capacity` (Aggregation: Count on `WSD.Spaces.Active`).

Navigate to **Formula Indicators > New**:
- **Formula 1: Utilization Rate (%)**
  ```
  ([[WSD Checked-In Reservations]] / [[WSD Total Desk Capacity]]) * 100
  ```
- **Formula 2: Ghost Booking / No-Show Rate (%)**
  ```
  (([[WSD Total Scheduled Reservations]] - [[WSD Checked-In Reservations]]) / [[WSD Total Scheduled Reservations]]) * 100
  ```

### Step 3: Schedule Daily Data Collection
1. Navigate to **Platform Analytics > Data Collector > Jobs**.
2. Open or create `[WSD] Executive Analytics Collection`.
3. Set Run: **Daily at 02:00 AM**.
4. Collect: Relative 1 day ago.

### Step 4: Build Data Visualizations
Open **Platform Analytics > Visualization Designer**:
1. **Visualization 1 (KPI Card):**
   - Type: Single Score
   - Indicator: `Formula: Utilization Rate (%)`
   - Target Comparison: Enabled (Target: 75%)
2. **Visualization 2 (Signal Triangulation Chart):**
   - Type: Time Series (Spline line chart)
   - Date Range: Last 90 Days
   - Metrics:
     - Series A: `WSD Checked-in Bookings` (Blue)
     - Series B: `Physical Turnstile Badge Swipes` (Green)
     - Series C: `Sensor Occupancy Events` (Amber)
3. **Visualization 3 (Department Distribution):**
   - Type: Donut Chart
   - Source: `sn_wsd_rsv_reservation`
   - Group By: `reserved_for.department`

### Step 5: Assemble the Workspace Dashboard Canvas
1. Open **Workplace Central > Dashboards > Create Dashboard**.
2. Drag and drop the **Cascading Filter** widget to the top of the canvas:
   - Configure Filter 1: `Region` (`cmn_location.u_region`)
   - Configure Filter 2: `Campus / City` (Parent = Region)
   - Configure Filter 3: `Building` (Parent = Campus)
   - Configure Filter 4: `Floor` (Parent = Building)
   - Bind all filters to target visualizations via `space.parent`.
3. Layout components:
   - **Row 1:** 4 KPI Cards (Total Desks, Peak Utilization, Average Utilization, No-Show %).
   - **Row 2:** Signal Triangulation Spline Chart (Width: 66%) + Department Donut (Width: 33%).
   - **Row 3:** Floor Plan Heatmap Component embedded via Workplace Indoor Mapping.

```mermaid
graph TD
    subgraph Dashboard Canvas Layout
        A["Top Bar: Cascading Filter (Region -> Building -> Floor)"]
        subgraph Row 1
            B1["KPI: 4,200 Total Desks"]
            B2["KPI: 78.4% Peak Util"]
            B3["KPI: 56.1% Avg Util"]
            B4["KPI: 6.8% No-Show"]
        end
        subgraph Row 2
            C1["90-Day Spline Chart (Bookings vs Badges vs Sensors)"]
            C2["Department Donut"]
        end
        subgraph Row 3
            D1["Interactive Floor Plan Density Heatmap"]
        end
    end
    A --> Row 1
    Row 1 --> Row 2
    Row 2 --> Row 3
```

---

## 4. Verification & Testing Checklist

| Test Component | Action | Expected Output | Status |
| :--- | :--- | :--- | :--- |
| **Filter Cascade** | Select `Singapore Hub -> Tower 1 -> Floor 4`. | All KPI cards and time series charts immediately recalculate to show only Floor 4 data. | [ ] |
| **Formula Integrity** | Verify 100 checked-in desks against 200 total capacity. | Utilization KPI accurately displays `50.0%`. | [ ] |
| **Heatmap Binding** | Toggle between Tuesday and Friday on the floor map. | Floor map transitions from deep red/orange (Tuesday) to predominantly blue/green (Friday). | [ ] |
| **Export Capability** | Click "Export to PDF / PowerPoint" in top actions. | System generates high-resolution executive slide deck with active filters applied. | [ ] |

---

## 5. Enterprise Best Practices

> [!TIP]
> **Handle Multi-Timezone Data Aggregation:** When reporting across global hubs (e.g., Tokyo, London, San Francisco), configure data collector jobs to aggregate based on each location's local midnight rather than the instance system timezone.

- **Set Automated Alerts on Threshold Breaches:** Configure Platform Analytics alerts to email facility directors whenever weekly average utilization exceeds 90% (risk of desk shortage) or drops below 30% (space consolidation candidate).
- **Control Access with Roles:** Restrict detailed departmental breakdown views to HR and Facilities Leaders (`sn_wsd_core.admin`, `sn_wsd_central.manager`) to maintain personnel privacy.
