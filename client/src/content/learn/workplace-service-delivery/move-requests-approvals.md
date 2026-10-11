# Move Requests & Approvals

In an open enterprise office, you cannot simply let employees play "musical chairs." Without structured governance, high-demand window seats get monopolized, team cohesion breaks down, departmental budget boundaries blur, and critical accessibility or safety guidelines risk being violated.

ServiceNow Workplace Move Management combines intuitive self-service intake with robust, multi-tier approval engines powered by **Flow Designer**. This ensures that every move request is scrutinized, authorized, and aligned with company space policies before a single monitor is unplugged.

Let's dissect how move requests are captured, routed, approved, or automatically processed.

---

## The Intake Experience: Self-Service via Employee Center

Employees and managers interact with Move Management primarily through the **Workplace Service Portal** or unified **Employee Center**. 

```
┌─────────────────────────────────────────────────────────────┐
│  Employee Center > Workplace Services > Request Office Move │
├─────────────────────────────────────────────────────────────┤
│  Who is moving?           [ ● Myself    ○ Team Member ]     │
│  Moving Employee:         Sarah Jenkins                     │
│  Current Space:           HQ Bldg 1 / Floor 3 / Desk 3-102  │
│  Target Location:         HQ Bldg 1 / Floor 4               │
│  Target Neighborhood:     Cloud Engineering                 │
│  Target Desk (Optional):  Floor 4 - Desk 4-205 [Select Map] │
│  Desired Move Date:       October 15, 2026                  │
│  Reason for Relocation:   Internal team transfer            │
│  Special Requirements:    [✓] Dual Monitor Arm              │
│                           [✓] Height-Adjustable Desk        │
└─────────────────────────────────────────────────────────────┘
```

### Key Intake Data Points
1. **Subject Employee (`user`)**: The person actually relocating (allows managers or executive assistants to request moves on behalf of colleagues).
2. **Current Space (`current_space`)**: Auto-populated based on the user's active occupancy record in `sn_wsd_core_space`.
3. **Target Location / Space (`target_space`)**: Requester can select a specific desk using an interactive floor plan or specify criteria (e.g., "Any sit-stand desk in the Product Marketing neighborhood").
4. **Target Move Date (`move_date`)**: The requested deadline or weekend execution window.
5. **Special Equipment / Ergonomic Needs**: Flags for assistive technology, multiple monitors, wheelchair accessibility, or heavy equipment crates.

---

## The Move Request Record (`sn_wsd_move_request`)

Under the hood, submitting the catalog item creates a record in `sn_wsd_move_request` (extended from `task` or core WSD base tables).

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `number` | String | Unique auto-generated identifier (e.g., `MVR0010482`). |
| `user` | Reference (`sys_user`) | The employee who is physically relocating. |
| `requested_by` | Reference (`sys_user`) | The user who submitted the request. |
| `current_space` | Reference (`sn_wsd_core_space`) | Current occupied desk or office. |
| `target_space` | Reference (`sn_wsd_core_space`) | Desired destination space. |
| `move_date` | Date/Time | Requested date for physical move execution. |
| `approval` | Choice | State of approvals (`not_requested`, `requested`, `approved`, `rejected`). |
| `state` | Choice | Overall case state (`Draft`, `Awaiting Approval`, `Scheduled`, `Work In Progress`, `Completed`, `Cancelled`). |

---

## Multi-Tier Approval Workflows

Move requests frequently touch multiple stakeholders. ServiceNow enables granular, step-by-step approvals through **Flow Designer**:

```mermaid
flowchart TD
    Start([Request Submitted]) --> Step1{Manager Approval}
    Step1 -->|Rejected| Rej[Move Request Closed / Rejected]
    Step1 -->|Approved| Step2{Cross-Department / Budget Check?}
    Step2 -->|Yes| Step3{Dept Head / Cost Center Owner}
    Step2 -->|No| Step4{Space Planner Verification}
    Step3 -->|Approved| Step4
    Step3 -->|Rejected| Rej
    Step4 -->|Capacity/Policy Passed| Appr[Approved -> Generate Move Tasks]
    Step4 -->|Conflict Detected| Conflict[Flag Seating Conflict -> Return to Planner]
```

### Tier 1: Direct Manager Approval
The employee's line manager receives an approval notification via email, Now Mobile, or Slack/Microsoft Teams. The manager verifies:
- Is this employee genuinely transitioning to a new desk or team?
- Does the timing align with active project deliverables?

### Tier 2: Department Head / Cost Center Owner
If an employee moves across department boundaries (e.g., transitioning from Sales to Engineering), the target department head or budget owner approves the spatial allocation, ensuring that the target department's allocated floor space is utilized correctly.

### Tier 3: Workplace Space Planner
The Space Planner validates the physical logistics:
- Does the target space meet the employee's documented medical or ergonomic profile?
- Will this move exceed the neighborhood's maximum capacity cap?
- Are there any pending maintenance orders or construction freezes affecting that floor?

---

## Automated vs. Manual Approvals

Not every move needs three levels of human intervention. Modern organizations configure conditional auto-approvals in ServiceNow to accelerate service delivery:

| Scenario | Approval Method | Governance Rationale |
| :--- | :--- | :--- |
| **Desk Swap within Same Team Neighborhood** | ⚡ **Automated Approval** | Zero impact on departmental budgets or overall space capacity. Handled immediately. |
| **Move within Hybrid Flex Desks** | ⚡ **Automated Approval** | Flex seating does not bind permanent real estate; system confirms booking availability automatically. |
| **Cross-Building or Cross-Campus Move** | 📋 **Manual Multi-Tier** | Entails logistics costs, asset transport, security access updates, and facilities coordination. |
| **Move into Executive / Restricted Suite** | 🔒 **Strict Executive Sign-Off** | High-security badges and corporate policy compliance required. |

---

## Flow Designer Implementation Example

Here is how a typical Flow Designer action evaluates whether to automatically approve a move or route it to a human planner:

```javascript
// Flow Designer - Custom Action Script: Evaluate Move Auto-Approval
(function execute(inputs, outputs) {
    var moveRequestGr = new GlideRecord('sn_wsd_move_request');
    if (!moveRequestGr.get(inputs.moveRequestSysId)) {
        outputs.canAutoApprove = false;
        outputs.reason = "Move request record not found.";
        return;
    }

    var currentSpace = moveRequestGr.current_space;
    var targetSpace = moveRequestGr.target_space;

    // If target space belongs to the exact same neighborhood and department
    if (currentSpace.neighborhood == targetSpace.neighborhood && 
        currentSpace.department == targetSpace.department) {
        
        // Ensure target desk has no active conflict or maintenance hold
        if (targetSpace.status == 'available' && !targetSpace.under_maintenance) {
            outputs.canAutoApprove = true;
            outputs.reason = "Intra-neighborhood move into vacant space meets auto-approval criteria.";
            return;
        }
    }

    // Default to manual review for safety
    outputs.canAutoApprove = false;
    outputs.reason = "Target desk requires Space Planner review.";
})(inputs, outputs);
```

---

## Handling Rejections Gracefully

When a move request is rejected:
1. **Mandatory Rejection Comments**: The approver must provide a clear justification (e.g., *"Floor 4 is undergoing air conditioning retrofits until November"* or *"Desk 4-205 is reserved for incoming summer interns"*).
2. **Instant Notification**: The requester receives an immediate update with the explanation.
3. **Alternative Suggestions (Now Assist)**: With ServiceNow Xanadu and Otto AI, the system can automatically suggest the top 3 alternative desks that meet the user's criteria, allowing them to resubmit with a single click.

---

## Real-World Scenario: The Medical Accommodation Relocation

**Employee**: Marcus, a Senior Financial Analyst  
**Situation**: Marcus recovers from knee surgery and requires a motorized sit-stand desk located within 30 feet of an elevator and wheelchair-accessible restrooms.

1. **Submission**: Marcus submits a move request via the Now Mobile app, attaching an HR accommodation certificate and selecting the "Medical / Ergonomic" request category.
2. **Smart Routing**: Flow Designer detects the "Medical / Ergonomic" tag and bypasses standard cost center approvals, routing directly to the **Health, Safety & Environment (HSE)** coordinator and the **Space Planner**.
3. **Validation**: The Space Planner uses Workplace Indoor Mapping to locate three available sit-stand desks adjacent to Core Elevator B.
4. **Approval & Task Generation**: The HSE coordinator signs off in one tap. Flow Designer instantly sets the case to `Approved`, releases Marcus's old 2nd-floor cube back to inventory, and generates an expedited IT task to calibrate the sit-stand motors and dock Marcus's laptop peripherals.

---

## Summary

A structured request and approval engine transforms workplace relocations from an ad-hoc chore into a governed, transparent enterprise service. Employees enjoy fast, predictable responses, while facilities and finance teams retain total oversight over real estate consumption.

In the next lesson, we will explore **Seating Conflicts** and learn how ServiceNow's conflict detection engine prevents overlapping reservations and policy breaches before they cause disruptions.
