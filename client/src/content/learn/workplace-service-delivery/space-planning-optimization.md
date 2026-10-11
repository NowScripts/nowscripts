# Space Planning & Continuous Portfolio Optimization

Corporate real estate represents one of the largest financial investments on any enterprise balance sheet. Historically, workplace decisions were made reactively: when a department ran out of chairs, the company leased another floor; when a lease expired, they renewed it out of inertia.

In ServiceNow Workplace Service Delivery (WSD), **Space Planning & Portfolio Optimization** shifts facilities from reactive firefighting to a continuous, predictive, and automated optimization engine. It empowers real estate executives to make data-backed decisions that drive down costs, meet environmental sustainability (ESG) mandates, and elevate the employee experience.

---

## 1. The Continuous Optimization Feedback Loop

Modern workplace optimization is an ongoing closed-loop system:

```mermaid
flowchart TD
    M[1. MEASURE: IoT, Badges & WRM Reservations] --> A[2. ANALYZE: Otto AI & Utilization Metrics]
    A --> S[3. SIMULATE: What-If Scenarios & Stack Plans]
    S --> E[4. EXECUTE: Move Management & Work Orders]
    E --> V[5. VERIFY: ESG Metrics, OpEx Savings & Sentiment]
    V -.->|Continuous Evolution| M
```

1. **Measure:** Continuously collect occupancy events from physical access control systems (PACS), under-desk sensors, Wi-Fi telemetry, and daily reservation check-ins.
2. **Analyze:** Evaluate utilization patterns, identify chronic ghost-booking trends, and isolate underutilized real estate assets.
3. **Simulate:** Model reorganization options in sandbox What-If scenarios without disrupting employees.
4. **Execute:** Convert approved plans into orchestrated **Move Projects**, contractor work orders, and digital signage updates.
5. **Verify:** Audit actual square-footage cost reductions, Scope 1 & 2 carbon reductions, and employee satisfaction scores (CSAT).

---

## 2. Right-Sizing Real Estate: Desk-to-Employee Ratios

The primary lever for real estate optimization in a hybrid enterprise is the **Sharing Ratio (Desk-to-Employee Ratio)**:

```mermaid
graph LR
    subgraph Legacy_Model[Legacy Model: 1 to 1 Ratio]
        A1[100 Employees] === D1[100 Dedicated Desks]
        Note1[Average Utilization: 38%]
    end

    subgraph Agile_Hybrid[Agile Hybrid: 1.8 to 1 Ratio]
        A2[100 Employees] === D2[55 Reservable Desks]
        Note2[Average Peak Utilization: 82%]
    end
```

### Benchmarks by Workplace Persona:
- **Anchor Workers (High Office Attendance, 4+ days/week):** 1.1 : 1 ratio (near dedicated).
- **Flexible Collaborators (Hybrid, 2–3 days/week):** 1.6 : 1 to 1.8 : 1 ratio.
- **Mobile / Field Personnel (Consultants, Field Sales):** 3.0 : 1 to 4.0 : 1 ratio.

By transitioning from a 1:1 model to a blended 1.7:1 model, enterprises routinely reduce their required real estate footprint by **30% to 45%** without compromising desk availability.

---

## 3. ESG, Sustainability & Green Building Automation (2026)

Corporate real estate accounts for nearly 40% of global greenhouse gas emissions. In the 2026 ServiceNow Xanadu release, WSD Space Planning connects directly with **Building Management Systems (BMS)** and ESG reporting frameworks:

```mermaid
sequenceDiagram
    autonumber
    participant WSD as ServiceNow WSD
    participant AI as Otto AI Engine
    participant BMS as Building Management System (HVAC / Lighting)
    participant ESG as ServiceNow ESG Dashboard

    WSD->>AI: Review Friday Occupancy Forecast for Building C
    AI-->>WSD: Projected Occupancy: 12% across Floors 4, 5, 6
    WSD->>AI: Trigger Floor Consolidation Recommendation
    AI->>WSD: Consolidate all reservations to Floor 4
    WSD->>BMS: Send BACnet / REST Signal: Ramp down Floors 5 & 6 HVAC to Eco-Standby
    BMS-->>WSD: Confirmation: 420 kWh Energy Saved
    WSD->>ESG: Log Carbon Offset & Metric Reduction
```

### Key Sustainability Outcomes:
- **Automated Floor Mothballing:** Dynamically close entire wings on low-traffic days (Mondays/Fridays), powering down chillers, lighting banks, and escalators.
- **Cleaning Route Optimization:** Facility cleaning vendors only service desks and restrooms that registered physical sensor occupancy, saving water and chemical cleaning agents.

---

## 4. Bridging Planning to Action: Move Management

Once space optimization is approved, planning translates into execution through **Workplace Move Management** (`sn_wsd_move`):

| Move Type | Scope | ServiceNow Mechanism |
| :--- | :--- | :--- |
| **Individual Move** | Single employee relocating to a different desk or department. | Employee or manager submits request via Workplace Service Portal; automated approvals and desk reassignment. |
| **Group / Strategic Move** | Entire team or division (50–500 people) shifting floors or buildings. | Generated directly from approved **What-If Scenarios**; batch schedules, crate delivery tasks, and IT disconnect/reconnect tickets. |
| **Emergency Re-allocation** | Sudden infrastructure failure (water pipe leak, HVAC breakdown). | Immediate automated bulk relocation workflow routing employees to adjacent available neighborhoods. |

---

## 5. Real-World Case Study: Enterprise Portfolio Transformation

### The Challenge
**Global Logistics Corp** operated 14 regional offices across North America totaling 850,000 square feet. Post-pandemic hybrid attendance averaged 41%. The Board of Directors mandated an **$8 Million annual reduction** in facilities operating expenses while achieving **Carbon Neutrality targets**.

### The Implementation in ServiceNow WSD:
1. **Unified Space Inventory:** Replaced fragmented spreadsheets and regional CAD files with centralized WSD Space Management.
2. **Telemetry Ingestion:** Integrated Lenel badge swipes and Cisco Spaces Wi-Fi data into `sn_wsd_spm_utilization`.
3. **Otto AI Opportunity Detection:** The AI identified that 3 satellite offices had never exceeded 28% peak utilization over 9 consecutive months.
4. **Scenario Simulation & Execution:**
   - Simulated surrendering 3 satellite leases upon expiration and transitioning remote staff to co-working day passes.
   - Restacked the 3 largest regional hubs into agile neighborhoods with an average sharing ratio of 1.75:1.
   - Configured BMS automated HVAC setback integrations for Fridays.

### The Results:
- **$8.4 Million in annual real estate lease and maintenance savings** achieved in Year 1.
- **32% reduction in facility electricity consumption**, earning the enterprise global LEED Platinum and ESG certifications.
- **Employee CSAT increased from 74% to 91%**, driven by modernized agile amenities and intuitive mobile desk booking.

---

## Module 7 Summary Checklist

Congratulations on completing **Module 7: Workplace Space Management**! Here is the foundational framework you have mastered:

| Component | Strategic Purpose |
| :--- | :--- |
| **What is Space Management?** | Transitioning physical space from static cost to agile business enabler. |
| **Space Administration** | Establishing the core spatial hierarchy and lifecycle states. |
| **Space Allocation** | Dividing space across departments via flexible neighborhoods and chargebacks. |
| **Capacity Management** | Enforcing comfort, safety, and dynamic density thresholds. |
| **Space Utilization** | Measuring actual sensor/badge occupancy and eliminating ghost bookings. |
| **Stack & Floor Plans** | Visualizing macro tower distribution and micro interactive wayfinding. |
| **What-If Scenarios** | Safe digital sandboxing to model organizational moves without production risk. |
| **Portfolio Optimization** | Continuous closed-loop optimization driving financial savings and ESG goals. |
