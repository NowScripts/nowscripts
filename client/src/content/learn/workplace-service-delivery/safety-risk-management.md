# Workplace Safety and Safety Risk Management (SRM)

In every corporate facility, research campus, or distribution center, physical safety is the single non-negotiable prerequisite for enterprise operations. An unsafe workplace not only endangers human lives but exposes organizations to crippling regulatory fines, worker compensation liabilities, union grievances, and reputational damage.

ServiceNow **Workplace Service Delivery (WSD)**, integrated with **Safety Risk Management (SRM)** and Environmental Health & Safety (EHS) principles, transforms static safety binders into dynamic, real-time safety automation.

---

## 1. Safety & Risk Management in Modern Workplaces

Safety Risk Management encompasses the policies, controls, and workflows designed to identify, assess, and mitigate occupational hazards before they cause injury or damage.

```mermaid
graph TD
    SRM["Workplace Safety & Risk Management"]
    
    SRM --> P1["Hazard Identification & Reporting"]
    SRM --> P2["Emergency Preparedness & Evacuation"]
    SRM --> P3["Ergonomics & Physical Health"]
    SRM --> P4["Regulatory Compliance (OSHA / ISO 45001)"]

    P1 --> H1["Spills, Slipping & Trip Hazards"]
    P1 --> H2["Blocked Fire Exits & Extinguishers"]
    P1 --> H3["Air Quality & Environmental Odors"]

    P2 --> E1["Dynamic Digital Floor Maps & Egress Routes"]
    P2 --> E2["Automated Muster Lists (Badging Integration)"]
    P2 --> E3["Emergency Broadcast Push Notifications"]

    P3 --> Er1["Ergonomic Desk & Chair Assessments"]
    P3 --> Er2["Repetitive Strain Injury Prevention"]

    P4 --> C1["Statutory Incident Logging (OSHA 300/301)"]
    P4 --> C2["Corrective & Preventive Actions (CAPA)"]
```

### Compliance and Standards
Organizations must adhere to rigorous local and international safety standards:
- **OSHA (Occupational Safety and Health Administration):** Strict injury reporting rules, chemical safety data sheets (SDS), and walking/working surface standards.
- **ISO 45001:** Global standard for occupational health and safety management systems.
- **Life Safety Codes (NFPA 101):** Mandates clear egress paths, functional emergency lighting, and unlocked fire exit doors.

---

## 2. Key WSD Safety Capabilities

ServiceNow WSD provides native tools that empower both ordinary employees and certified safety officers:

### 1. Zero-Friction Hazard Reporting
Employees don't want to fill out 40-question compliance forms to report a water puddle in the hallway. Through **Employee Center** or the **Now Mobile** app:
- An employee snaps a photo of the hazard.
- GPS / indoor beacon positioning pre-selects the floor and room.
- With **Now Assist / Otto AI (Xanadu release)**, computer vision analyzes the photo, identifies a *"Liquid spill on vinyl tile floor"*, marks it as a Slip Hazard, sets a 15-minute emergency custodial SLA, and dispatches the nearest janitorial worker.

### 2. Dynamic Evacuation & Life Safety Wayfinding
Interactive WSD floor plans (`sn_wsd_core_floor_map`) display essential life safety assets:
- Emergency exits and primary/secondary egress paths.
- Fire extinguisher locations and inspection tags.
- Automated External Defibrillators (AEDs) and first aid stations.
- Emergency eye-wash showers in laboratory zones.

### 3. Automated Emergency Muster Lists (Roll Call)
During a fire drill or real building evacuation, physical sign-in sheets are useless. By integrating physical access control badging systems with WSD:
- ServiceNow knows exactly who badged into the building that day and has not badged out.
- Floor wardens access real-time muster lists on their mobile devices at designated assembly points.
- As employees check in at the muster point (or tap their phone), the system marks them safe. Unaccounted-for personnel are immediately flagged for first responders.

---

## 3. The Safety Incident Lifecycle and CAPA

When a safety incident or near-miss occurs, ServiceNow orchestrates a closed-loop **Corrective and Preventive Action (CAPA)** workflow:

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee
    participant Mobile as Now Mobile / EC Pro
    participant SRM as Safety Case Engine (sn_wsd_case_workplace_request)
    participant SafetyMgr as EHS Safety Officer
    participant Facilities as Facilities Remediation Crew

    Employee->>Mobile: Submit Hazard ("Exposed frayed wiring in Conf Room 2B")
    Mobile->>SRM: Create Safety Case with Photo Attachment
    SRM->>Facilities: Auto-dispatch Emergency Lockout/Tagout Task
    Facilities->>SRM: De-energize Circuit & Repair Cable
    SRM->>SafetyMgr: Trigger Root Cause Analysis (RCA) Task
    SafetyMgr->>SRM: Log CAPA ("Replace all power grommets on Floor 2")
    SRM->>Employee: Notify Hazard Resolved & Safety Confirmed
```

---

## 4. Code Example: Auto-Escalating Safety Hazards

The following Business Rule demonstrates how high-risk workplace safety hazards are automatically detected, tagged with an emergency priority, and routed with urgent notifications:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Check if the Workplace Request belongs to the Safety & Risk category
    if (current.workplace_service.category == 'safety_hazard' || current.short_description.toLowerCase().indexOf('spill') > -1 || current.short_description.toLowerCase().indexOf('exposed wire') > -1) {
        
        // Elevate to Critical Priority
        current.priority = '1';
        current.impact = '1';
        current.urgency = '1';

        // Auto-assign to Rapid Response Safety Team
        var safetyGroupGr = new GlideRecord('sys_user_group');
        if (safetyGroupGr.get('name', 'Workplace Rapid Safety Response')) {
            current.assignment_group = safetyGroupGr.getUniqueValue();
        }

        // Add prominent work note
        current.work_notes = "[CRITICAL SAFETY PROTOCOL ACTIVATED]: Automatic escalation triggered due to life-safety hazard keywords. Immediate dispatch required within 15-minute response window.";

        // Log safety event for OSHA / EHS audit trail
        gs.eventQueue('sn_wsd.safety_hazard_escalated', current, current.space.getDisplayValue(), gs.getUserName());
    }
})(current, previous);
```

---

## 5. Real-World Scenario: Chemical Spill in a Tech Hardware Lab

**The Organization:** *Quanta Silicon Labs*, a semiconductor research facility in San Jose, California.

### The Incident
During an evening shift, a glass beaker containing 500ml of isopropyl solvent fell from a test bench, shattering on the floor. The solvent began evaporating, creating flammable fumes.

### The ServiceNow SRM Response:
1. **Instant Mobile Submission:** The lab technician immediately opened Now Mobile, selected "Report Hazardous Material Spill", and uploaded a photo.
2. **Autonomous Protocol Triggering:** 
   - The platform recognized the chemical hazard and immediately locked the electronic badge access turnstiles to Lab 3 to prevent other staff from entering.
   - BMS HVAC airflow for Lab 3 was switched to 100% single-pass exhaust, preventing volatile organic compounds (VOCs) from circulating into neighboring office cubicles.
   - An emergency Hazmat Spill Task was dispatched to the certified chemical safety team with the relevant Safety Data Sheet (SDS) pre-attached to the mobile work order.
3. **Outcome:** The spill was neutralized and disposed of within 22 minutes. Zero personnel suffered respiratory irritation, and all OSHA regulatory documentation was automatically generated from the case timeline.

---

## 6. Implementation Best Practices

> [!IMPORTANT]
> **Keep Reporting Under 30 Seconds:** If your safety hazard form requires more than 3 fields, employees won't report hazards. Use location defaults, camera integration, and AI categorization.

> [!TIP]
> **Incorporate Ergonomic Assessments:** Use WSD catalog items to allow remote and hybrid employees to request ergonomic chair adjustments or monitor arm replacements before repetitive strain injuries (RSI) develop.

> [!CAUTION]
> **Protect Personal Health Information (PHI):** When recording workplace injury details or medical roll calls, ensure strict Access Control Lists (ACLs) are enforced so medical data is visible only to certified EHS officers.
