# Real-World Workplace Move Scenarios

Theoretical concepts come alive when tested against real enterprise pressures. In a corporate environment, move planners encounter everything from high-security executive relocations to sudden building emergencies and complex post-acquisition integrations.

In this lesson, we explore **three in-depth, realistic scenarios** that illustrate how ServiceNow Workplace Move Management orchestrates people, spaces, assets, and technology under real-world constraints.

---

## Scenario 1: The Executive "White-Glove" VIP Relocation

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: VIP RELOCATION                            │
├─────────────────────────────────────────────────────────────┤
│ • Subject: Chief Financial Officer (CFO) & Executive Admin  │
│ • Origin: Building A, Floor 6 (Standard Executive Suite)    │
│ • Destination: Building C, Floor 10 (High-Security C-Suite) │
│ • Primary Concern: Zero downtime, strict privacy, secure AV │
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
The CFO handles sensitive earnings data and quarterly board disclosures. Moving the CFO requires:
- Strict confidentiality: Move details must not be visible to general staff.
- High-security physical access: Updating biometric iris and badge scanners on Floor 10.
- White-glove IT setup: Secure, encrypted teleconferencing equipment, dedicated printer setup, and custom dual ultrawide monitors.
- Strict timing: The move must occur after 7:00 PM on Friday and be 100% verified by 6:00 AM Monday.

### How ServiceNow Executes the Move

```mermaid
flowchart TD
    Req[Exec Assistant submits VIP Move Item] --> SecCheck{Check VIP Flag}
    SecCheck -->|Secured ACL| Restrict[Limit Case Visibility to Exec Facilities Team]
    Restrict --> Approval[C-Suite Operations Lead Signs Off]
    Approval --> Phase1[Off-Hours Crate Delivery\nFriday 7:00 PM]
    Phase1 --> Phase2[Secured IT Dispatch: Encrypted AV & Docks\nSaturday 9:00 AM]
    Phase2 --> Phase3[Physical Security: Biometric Badge Sync\nSunday 2:00 PM]
    Phase3 --> Phase4[Executive Services Concierge Final Audit\nSunday 6:00 PM]
    Phase4 --> Complete[Push Notification to CFO Now Mobile\nMonday 7:00 AM]
```

1. **Restricted Catalog Intake**: The Executive Assistant submits the request via a restricted catalog item. Record-level Access Control Lists (ACLs) hide the move case from general facilities queues.
2. **Dedicated VIP Assignment Group**: Child move tasks route exclusively to senior, vetted technicians in the **Workplace VIP Concierge** team.
3. **Sequential Task Orchestration**:
   - *Friday 7:00 PM*: Locked security hampers transport confidential financial files.
   - *Saturday 10:00 AM*: Desktop engineering installs pre-imaged executive docking hardware and tests video calls with remote board members.
   - *Sunday 2:00 PM*: Physical Security updates access lists in the building access control database via REST integration.
   - *Sunday 5:00 PM*: Executive concierge places branded welcome stationery, tests room climate, and performs final inspection.
4. **Outcome**: The CFO arrives Monday morning, taps their badge, sits down, and begins work without a single interruption.

---

## Scenario 2: The Emergency Rapid Relocation (Floor Flooding)

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: FACILITY EMERGENCY                        │
├─────────────────────────────────────────────────────────────┤
│ • Trigger: Burst HVAC chilled water pipe on Floor 5         │
│ • Impact: 75 workstations flooded and unsafe                │
│ • Time Constraint: Less than 90 minutes before commuter rush│
│ • Target: Re-seat 75 employees across flex spaces on Fl 3 & 4│
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
At 6:15 AM on a Tuesday, facilities alerts the Space Planner that a chilled water pipe burst above Floor 5. Seventy-five employees are on their way to work and cannot access the floor.

### How ServiceNow Executes the Move
1. **Triggering Emergency Space Freeze**: The Space Planner marks Floor 5 as `Emergency Offline / Out of Service`. Live reservation feeds immediately cancel any daily bookings for Floor 5.
2. **Rapid Automated Re-stacking (Otto AI)**:
   - The planner opens **Workplace Central** and launches an Emergency Move batch.
   - Otto AI scans live capacity on Floors 3 and 4, identifying 82 vacant hybrid flex desks and unassigned huddle rooms.
   - Otto AI batches the 75 displaced workers into team clusters to preserve collaboration (Engineering to Floor 3 West; Operations to Floor 4 East).
3. **Automated Notification Broadcast**:
   - At 6:45 AM, ServiceNow sends emergency SMS and push alerts via Now Mobile:  
     > *"URGENT: Floor 5 is temporarily closed due to a plumbing issue. Your desk has been reassigned to Floor 3, Desk 3-210 for today. Tap here for indoor map directions."*
4. **Wayfinding & Signage Sync**:
   - Digital signage displays in lobby elevators automatically update with floor diversion notices.
   - Floor concierge kiosks display directional arrows guiding arriving commuters to their temporary desks.
5. **Outcome**: Zero employees wander into water hazards; 100% of staff are seated and productive by 9:00 AM while remediation contractors repair the plumbing.

---

## Scenario 3: Post-Acquisition Team Integration & Agile Neighborhood Rollout

```
┌─────────────────────────────────────────────────────────────┐
│ SCENARIO PROFILE: STRATEGIC REORGANIZATION                  │
├─────────────────────────────────────────────────────────────┤
│ • Context: Acquisition of a 50-person AI startup             │
│ • Mandate: Integrate AI team with core Engineering on Fl 2  │
│ • Transition: Moving from assigned desks to hybrid flex     │
│ • Timeline: 3-Wave phased rollout over 3 weeks              │
└─────────────────────────────────────────────────────────────┘
```

### The Challenge
A newly acquired startup is vacating their boutique office to move into the enterprise headquarters. The startup engineers are accustomed to open, casual collaboration and express anxiety about moving into a corporate cubicle layout.

Management decides to modernize Floor 2 into an **Activity-Based Hybrid Neighborhood** to welcome them.

### Step-by-Step Implementation

| Wave | Group | Activities |
| :--- | :--- | :--- |
| **Wave 1: Space Conversion** | Facilities & Architecture | Convert 60 cubicles on Floor 2 into 4 collaboration zones, 2 quiet pods, and 45 hybrid flex desks. |
| **Wave 2: IT Hardware Staging** | IT & Asset Services | Standardize docking stations with universal USB-C / Thunderbolt docks supporting both macOS and Linux laptops. |
| **Wave 3: The Move & Onboarding** | 50 Acquired Employees | Phased move, neighborhood allocation, welcome badges, and wayfinding tour. |

```
[ Floor 2 Agile Hybrid Layout ]
┌────────────────────────────────────────────────────────────┐
│  [ Agile Scrum Huddle ]      [ Hot Desk Cluster (1-15) ]   │
│  [ Acoustic Focus Pods ]     [ Hot Desk Cluster (16-30) ]  │
│  [ Coffee & Ideation Bar ]   [ Hot Desk Cluster (31-45) ]  │
└────────────────────────────────────────────────────────────┘
```

### Key ServiceNow Workflows Used:
- **Move Project (`sn_wsd_move_project`)**: Managed the 3-week timeline and tracked sub-waves.
- **Workplace Space Management (`sn_wsd_core`)**: Re-zoned the floor to create the "AI Innovation Hub" neighborhood with a 1.2:1 desk sharing ratio.
- **Workplace Asset Management (`sn_wsd_core_workplace_asset`)**: Tracked receipt and installation of 50 new 34-inch curved monitors.
- **Workplace Reservation Management**: Enabled employees to reserve desks in advance or book collaborative team clusters using Now Mobile.

---

## Troubleshooting Common Move Failures

| Symptom | Root Cause | Preventive Remedy in ServiceNow |
| :--- | :--- | :--- |
| Employee arrives, but their badge doesn't unlock the floor door. | Move Task for Physical Security was not linked in flow or executed out of sequence. | Configure strict task dependencies in Flow Designer: Move case cannot complete until Security task returns `Closed Complete`. |
| Monitors at the new desk do not match employee's technical requirements. | Special requirements field on the catalog item was not mapped to asset fulfillment tasks. | Use catalog item variable mapping to generate dynamic IT fulfillment subtasks with explicit asset specifications. |
| Moving crew moved boxes to the wrong desk number. | Physical desk labels did not match digital space names in ServiceNow. | Conduct barcode/QR code physical audits using Now Mobile prior to scheduling moves. |

---

## Module 9 Summary

Across Module 9, we have explored the entire domain of **Workplace Move Management**:
- **Why Move Management matters** in coordinating facilities, IT, security, and human needs.
- **Individual vs. Mass Moves** and managing large-scale migrations via Move Projects.
- **Intake and Governance** via self-service and multi-tiered Flow Designer approvals.
- **Seating Conflicts** and how conflict detection engines safeguard space capacity.
- **Space Changes** and how physical architectural alterations sync with digital inventory.
- **The Move Lifecycle** and automated subtask orchestration.
- **Real-World Scenarios** spanning VIP moves, emergency responses, and company restacks.

---

## Next Up: Module 10 — Workplace Asset Management

Now that we know how spaces and people move, how do we track the physical items inside those spaces—the sit-stand desks, conference room AV bars, digital whiteboards, and ergonomic chairs? 

Turn the page to **Module 10: Workplace Asset Management & Integrated Facilities Management (IFM)**!
