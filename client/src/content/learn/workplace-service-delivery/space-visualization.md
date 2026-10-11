# Space Visualization and Workplace Central

While employees experience indoor maps as a tool to find a desk or navigate to a meeting room, **workplace executives, space planners, and real estate directors** view indoor maps through an entirely different lens.

To a Vice President of Corporate Real Estate managing a multi-million-dollar real estate portfolio, an indoor map is a **strategic visualization canvas**. It visualizes portfolio performance, departmental territory allocation, occupancy health, and millions of dollars in potential lease savings.

In ServiceNow Workplace Service Delivery (WSD), **Space Visualization** pairs the indoor mapping engine with **Workplace Central** and **Platform Analytics** to give leaders unmatched command over their physical assets.

---

## Core Space Visualization Modes

Workplace Central provides four distinct spatial visualization overlays that transform raw data into actionable visual insights:

```
┌─────────────────────────────────────────────────────────────────┐
│              WORKPLACE CENTRAL VISUALIZATION MODES              │
└─────────────────────────────────────────────────────────────────┘
         │                               │
    OPERATIONAL &                   STRATEGIC REAL ESTATE &
   FACILITY HEALTH                        PLANNING
         │                               │
 ┌───────┴───────┐               ┌───────┴───────┐
 ▼               ▼               ▼               ▼
Occupancy       Maintenance &   Departmental    Vertical
Heatmaps        Asset Health    Neighborhoods   Stack Plans
(Density by     (Open Cases     (Allocated vs   (Building-wide
 Hour & Day)    & Work Orders)   Actual Usage)   Floor Density)
```

---

## 1. Occupancy & Density Heatmaps

Understanding when and where spaces are used is the cornerstone of workplace optimization. 

Heatmap visualization paints floors with color gradients based on sensor data and badge swipe telemetry:

```
┌────────────────────────────────────────────────────────┐
│               FLOOR 4 OCCUPANCY HEATMAP                │
│             (TUESDAY PEAK: 10:00 AM – 2:00 PM)         │
├────────────────────────────────────────────────────────┤
│                                                        │
│   [COLLABORATION ZONE A]         [CONFERENCE CENTER]   │
│   ████████████████████           ████████████████████  │
│   DEEP RED (96% Density)         CRIMSON (100% Booked) │
│   "Severe overcrowding"          "High demand bottleneck│
│                                                        │
│   [QUIET STUDY CORRIDOR B]       [NORTH WING DESKS]    │
│   ░░░░░░░░░░░░░░░░░░░░           ░░░░░░░░░░░░░░░░░░░░  │
│   COOL BLUE (18% Density)        COOL BLUE (22% Density│
│   "Chronically underutilized"    "Empty desks"         │
└────────────────────────────────────────────────────────┘
```

- **Cool Blue (< 25% Utilization)**: Dead zones. Spaces that represent wasted lease expenditures, unneeded cooling, and unnecessary nighttime cleaning.
- **Vibrant Green (60% – 80% Utilization)**: The target "sweet spot" for hybrid workplaces, providing healthy social buzz without overcrowding.
- **Deep Red (> 90% Utilization)**: Overcrowding pinch points where employees face frustration finding seats, signaling a need to expand that neighborhood.

---

## 2. Departmental Neighborhood Allocations

In hybrid work environments, companies organize floors into **Neighborhoods**—clusters of desks dedicated to specific business units (e.g., Engineering, Sales, Marketing, Legal).

Space Visualization displays:
- **Color-Coded Boundaries**: Highlighting each department's physical footprint.
- **Allocation Ratios**: Displays the ratio of assigned employees to physical desks (e.g., Sales operates at a *2.5:1 ratio*, meaning 250 sales reps share 100 desks).
- **Encroachment & Hoarding Detection**: Planners can instantly spot if Marketing is overflowing into empty Engineering desks, or if Legal is hoarding 50 empty desks that could be repurposed for product design.

---

## 3. Vertical Stack Plans

A building is not just a series of disconnected flat floors; it is a vertical ecosystem.

A **Stack Plan** provides an interactive vertical cross-section of a multi-story building:

```
┌────────────────────────────────────────────────────────┐
│               HQ TOWER VERTICAL STACK PLAN             │
├─────────┬───────────────────────────────┬──────────────┤
│ FLOOR   │ DEPARTMENT COMPOSITION        │ OCCUPANCY    │
├─────────┼───────────────────────────────┼──────────────┤
│ Fl 12   │ [Executive Suites & Boardroom]│ 42% (Low)    │
├─────────┼───────────────────────────────┼──────────────┤
│ Fl 11   │ [Global Marketing & Creative] │ 78% (Target) │
├─────────┼───────────────────────────────┼──────────────┤
│ Fl 10   │ [Software Engineering Core]   │ 94% (High)   │
├─────────┼───────────────────────────────┼──────────────┤
│ Fl 09   │ [Customer Support Operations] │ 88% (High)   │
├─────────┼───────────────────────────────┼──────────────┤
│ Fl 08   │ [Vacant / Sublease Candidate] │ 0%  (Empty)  │
└─────────┴───────────────────────────────┴──────────────┘
```

Planners can drag and drop departments between floors in **Workplace Central** to simulate "What-If" reorganization scenarios before moving a single physical chair.

---

## 4. Maintenance & Asset Health Overlays

Workplace managers can flip the map visualization from *Occupancy Mode* to *Maintenance Mode*:
- Desks with open IT cases appear with amber alert badges.
- Conference rooms with broken AV equipment glow red.
- Restrooms with scheduled deep cleaning appear shaded with caution stripes.
- Facilities dispatchers can see where their maintenance technicians are working in real time, optimizing work order routes.

---

## 2026 Capabilities: Otto AI Space Intelligence

In current releases, ServiceNow incorporates **Otto AI** into Workplace Central, giving space leaders conversational real estate analytics:

> [!NOTE]
> **Generative Real Estate Optimization**: Real estate leaders can ask Otto direct business questions:
> *"Otto, what would happen to campus density if we consolidated Floors 5 and 6 into Floor 4?"*
> Otto analyzes 90 days of IoT badge and reservation telemetry, calculates the projected peak occupancy (78%), and outputs an executive summary:
> *"Consolidating Floors 5 and 6 is viable. Peak utilization will remain below 82%, allowing you to decommission 45,000 square feet and save $380,000 annually in operating costs."*

---

## Real-World Implementation Scenario

**The Customer:** Apex Global Media & Technology, managing a 7-building headquarters in Atlanta with 6,500 hybrid employees.

**The Challenge:**
- The company faced a pending **$14 Million 5-year lease renewal** on Buildings C and D.
- Senior executives believed the campus was overcrowded based on occasional Tuesday morning complaints about full parking garages.
- Real estate planners suspected actual space utilization was far lower due to remote work on Mondays and Fridays.

**The Solution:**
1. Consolidated badge swipes, reservation logs, and Cisco Spaces Wi-Fi telemetry into **ServiceNow Workplace Central**.
2. Generated 6-month historical **Space Visualization Heatmaps** and **Stack Plans**.
3. Visual analysis revealed that across all buildings:
   - Monday occupancy averaged **24%**.
   - Tuesday–Thursday peak occupancy averaged **61%**.
   - Friday occupancy averaged **16%**.
   - Building D never exceeded **32% peak capacity** on any day of the year.

**The Results:**
- Armed with indisputable visual heatmap proof, leadership **terminated the lease on Building D**, saving **$7.2 Million** in capital expenditures.
- Remaining departments were restacked into Buildings A, B, and C with zero reduction in employee productivity or comfort.
- Re-invested $500,000 of the savings into upgrading remaining collaboration zones and modernizing tech amenities.

---

## Key Takeaways

1. **Space Visualization** elevates indoor maps from an employee booking tool into an executive decision-making engine.
2. **Occupancy Heatmaps** reveal real-world utilization trends, exposing wasted square footage and overcrowding bottlenecks.
3. **Neighborhood and Stack Plans** enable planners to simulate organizational relocations and optimize department footprints.
4. Powered by **Otto AI**, leaders can query spatial performance using natural language and model lease consolidation scenarios in seconds.
