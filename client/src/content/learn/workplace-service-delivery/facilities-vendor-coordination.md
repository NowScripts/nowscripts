# Facilities Vendor Coordination and Contractor Management

Modern enterprise facilities rarely rely solely on in-house staff. The vast majority of specialized building maintenance—from elevator overhauls and commercial HVAC chiller balancing to janitorial sanitization, landscape upkeep, and fire suppression testing—is executed by **third-party service providers and contracted vendors**.

Managing an ecosystem of dozens of external contractors using phone calls, messy email threads, and loose paper sign-in logs is a recipe for missed Service Level Agreements (SLAs), security breaches, regulatory non-compliance, and billing disputes.

ServiceNow **Workplace Service Delivery (WSD)**, integrated with **Vendor Management** and **Workplace Visitor Management**, provides an end-to-end framework to onboard, dispatch, monitor, and evaluate external facilities contractors.

---

## 1. The Facilities Vendor Lifecycle

Effective contractor coordination spans five interconnected stages:

```mermaid
flowchart LR
    A["1. Governance & Compliance<br/>• COI & NDA Verification<br/>• Rate Cards & Master Contracts"] --> B["2. Work Dispatch<br/>• Automated Assignment<br/>• Scope of Work (SOW)"]
    B --> C["3. Physical Site Access<br/>• Pre-clearance & Badging<br/>• Safety Orientation Attestation"]
    C --> D["4. On-Site Mobile Execution<br/>• Digital Checklists<br/>• Proof-of-Work Media Uploads"]
    D --> E["5. Financial Audit & Review<br/>• Punch-in/Out Timesheets<br/>• SLA & KPI Scorecards"]
```

### Critical Governance Requirements
Before an external contractor turns a single screwdriver on site, facilities leaders must enforce:
- **Certificate of Insurance (COI):** Verification that the vendor maintains valid general liability and workers' compensation coverage.
- **Safety Orientations:** Confirming technicians have passed site-specific chemical, fire, or cleanroom safety orientations.
- **Security Vetting:** Background checks, NDA compliance, and restricted access zoning.

---

## 2. Unifying Visitor Badging and Contractor Dispatch

A frequent failure point in facilities operations occurs when a work order is dispatched to an elevator mechanic, but upon arrival at the facility, front-desk security refuses entry because the mechanic was never registered as an authorized visitor.

In ServiceNow WSD, contractor dispatch is unified with **Workplace Visitor Management**:
1. When a Workplace Task (`sn_wsd_case_workplace_task`) is assigned to an external vendor, an automated child **Workplace Visitor** record is created.
2. The technician receives an automated email or SMS containing a digital **QR Code Visitor Pass** and parking instructions.
3. Upon arriving at the security turnstiles, the technician scans the QR code at a visitor kiosk, signs the digital NDA, and receives an active RFID contractor badge valid exclusively for the floors where the work order is located.
4. When the badge is scanned, ServiceNow automatically updates the Workplace Task state from *Pending Dispatch* to *Work in Progress*, recording an exact arrival timestamp.

---

## 3. The Vendor Portal vs. Mobile Field Interface

ServiceNow provides flexible engagement channels for third-party facilities vendors:

| Interaction Channel | Typical Target Vendor | Key Capabilities |
| :--- | :--- | :--- |
| **Vendor Collaboration Portal** | Commercial vendor account managers and dispatchers. | Accept/reject work orders, manage team rosters, upload invoices, review monthly SLA performance metrics. |
| **Now Mobile / Agent Mobile** | On-site field technicians (plumbers, electricians). | View floor plans, access asset manuals, complete inspection checklists, capture before/after photos, collect customer signatures. |
| **Bi-Directional API Integration** | Global IFM partners (e.g., CBRE, JLL, Cushman & Wakefield). | Programmatic sync between ServiceNow and the partner's internal enterprise dispatch engine. |

---

## 4. Code Example: Auto-Assigning Vendors by Asset Class & Contract

The following server-side Business Rule evaluates incoming facilities work orders, checks the primary asset contract, and assigns the task to the contracted vendor group while applying specific contract SLAs:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Only process if unassigned and associated with a workplace item
    if (current.workplace_item && !current.assignment_group) {
        var itemGr = current.workplace_item.getRefRecord();
        var modelGr = itemGr.model.getRefRecord();
        
        // Find active service contract for this workplace model or item
        var contractGr = new GlideRecord('ast_contract');
        contractGr.addQuery('active', true);
        contractGr.addQuery('starts', '<=', gs.now());
        contractGr.addQuery('ends', '>=', gs.now());
        contractGr.addQuery('u_covered_model', modelGr.getUniqueValue());
        contractGr.query();

        if (contractGr.next()) {
            current.contract = contractGr.getUniqueValue();
            current.vendor = contractGr.vendor;
            
            // Check if contract has a designated vendor fulfillment group
            if (contractGr.u_fulfillment_group) {
                current.assignment_group = contractGr.u_fulfillment_group;
                current.work_notes = "[Automated Vendor Routing] Dispatched to contracted vendor: " + 
                                     contractGr.vendor.getDisplayValue() + 
                                     " under Contract #" + contractGr.number + 
                                     " (SLA Target: " + contractGr.u_response_sla_hours + "h)";
            }
        } else {
            // Default to internal facilities dispatch queue
            var internalFmGroup = new GlideRecord('sys_user_group');
            if (internalFmGroup.get('name', 'Internal Facilities Dispatch')) {
                current.assignment_group = internalFmGroup.getUniqueValue();
                current.work_notes = "[Routing Notice] No active 3rd-party vendor contract found. Routed to Internal Facilities Dispatch.";
            }
        }
    }
})(current, previous);
```

---

## 5. Vendor SLA Scorecards and Financial Governance

ServiceNow tracks vendor accountability with real-time performance indicators:

```mermaid
graph TD
    Data["Vendor Execution Data<br/>• First-Time Fix Rate<br/>• On-Time SLA Compliance<br/>• Customer Satisfaction (CSAT)<br/>• Invoiced vs Quoted Cost"]
    
    Data --> Scorecard["Workplace Central: Vendor Scorecard"]
    
    Scorecard --> Action1["Automated SLA Penalty Penalties / Rebates"]
    Scorecard --> Action2["Preferred Vendor Tendering Ranking"]
    Scorecard --> Action3["Contract Renewal Review (Otto AI Insights)"]
```

Key Metrics tracked in **Workplace Central**:
- **Mean Time to Respond (MTTR):** Time elapsed between task dispatch and contractor on-site arrival.
- **First-Time Fix Rate (FTFR):** Percentage of facilities tasks resolved without requiring a return visit.
- **Punch-In / Billing Discrepancy:** Comparing contractor invoiced labor hours against turnstile badging timestamps to eliminate phantom billing.

---

## 6. Real-World Scenario: Emergency Elevator Repair Coordination

**The Organization:** *Summit Tower*, a 52-story commercial skyscraper in Chicago.

### The Emergency
At 8:15 AM on a Monday morning, Elevator Bank C (serving floors 30 through 45) experienced an emergency brake lock, trapping 4 passengers between floors 34 and 35.

### The Coordinated Vendor Workflow:
1. **Automated Alarm Dispatch:** The Otis elevator controller signaled the building management gateway, which automatically generated a Priority 1 Life-Safety Workplace Request in ServiceNow.
2. **Immediate Vendor Activation:** The primary elevator contractor received an emergency dispatch notification with audible alerts on their mobile app.
3. **Turnstile Security Integration:** When the elevator mechanics arrived on site 18 minutes later, their badges were pre-authorized at the security loading dock. The turnstile recognized their arrival, immediately notified the facilities director, and auto-updated the task state to *On-Site Remediation*.
4. **Coordinated Fire Department Notification:** ServiceNow simultaneously generated a passenger safety task for building security officers to maintain two-way intercom communication with the trapped occupants.
5. **Resolution:** Passengers were safely extracted within 28 minutes of the initial fault. The mechanics completed the digital state safety checklist on their Now Mobile app and uploaded the brake inspection log before returning the elevator to service.
