# Real-World Visitor Management Scenarios

Theory and architecture documents explain how ServiceNow Workplace Visitor Management functions in isolation. However, in enterprise implementations, system administrators and architects face messy, high-pressure, real-world operational challenges.

This lesson explores four comprehensive, battle-tested implementation scenarios. Each scenario examines the business context, security challenges, architectural solution, and measurable business outcomes.

---

## Scenario 1: The 1,500-Attendee Global Partner Summit

```
┌────────────────────────────────────────────────────────┐
│      HIGH-VOLUME EVENT WORKFLOW (1,500 GUESTS)         │
└────────────────────────────────────────────────────────┘
                    Event Registration
                    (Cvent / Eventbrite)
                            │
                            ▼ REST IntegrationHub
              ServiceNow Bulk Visitor Import
             (sn_wsd_visitor_invitation batch)
                            │
                            ▼ Flow Designer
                Pre-issued Digital QR Pass
                (Sent to Apple/Google Wallet)
                            │
                            ▼ On-site Arrival
             8 Dedicated "FastPass" iPad Kiosks
           (Instant QR Scan -> 6-second Badge Print)
```

### Business Context
A multinational cloud software provider hosts its annual 3-day Partner Summit across two campus buildings in San Jose, welcoming over 1,500 external attendees.

### The Challenge
- Traditional lobby check-in lines would take over two hours, delaying keynote presentations.
- Attendees needed seamless access to the partner pavilion, public Wi-Fi, and designated breakout rooms while remaining blocked from research and development lab zones.

### Architectural Solution
1. **Bulk Ingestion via IntegrationHub**:
   - An IntegrationHub spoke synchronized attendee registrations directly from Cvent into `sn_wsd_visitor_invitation` records 72 hours before the event.
2. **Dynamic Mobile Wallet Badges**:
   - Attendees received an email with a single tap to save their badge to **Apple Wallet** or **Google Wallet**.
3. **Dedicated Kiosk "FastPass" Lanes**:
   - Deployed eight iPad kiosks equipped with Honeywell 2D barcode scanners and high-speed Zebra thermal badge printers.
   - Scanning the wallet QR code took 1.5 seconds; badge printing took 4.5 seconds.
4. **Automated Multi-Day Validity**:
   - The invitations were configured with a 3-day validity window, eliminating the need to re-register on days two and three.

### Results
- Processed 1,500 attendees in **38 minutes** with an average throughput of **6.2 seconds per guest**.
- Zero reported security breaches or unauthorized floor access attempts.

---

## Scenario 2: Defense Contractor ITAR & Export Control Facility

### Business Context
A major aerospace and defense contractor produces avionics systems. The facility is governed by strict **ITAR (International Traffic in Arms Regulations)** and **Department of Defense (DoD)** security rules.

### The Challenge
- Non-U.S. citizens are strictly prohibited from entering certain manufacturing bays.
- All visitors must be escorted 100% of the time.
- External laptops and cameras must be formally logged by serial number at the security checkpoint.

### Architectural Solution
```
[Visitor Registration Form]
            │
            ├──► Mandatory Citizenship & Export Declaration
            ├──► Government ID / Passport Number
            └──► Electronic Device Serial Number Registration
            │
            ▼
[Automated Policy Engine]
            │
            ├──► If Non-U.S. Citizen: Trigger Compliance Officer Approval
            └──► If Cleared: Assign Red "ESCORT REQUIRED" Badge Template
            │
            ▼
[Integration with LenelS2 PACS]
            │
            └──► Restrict Turnstiles: Elevators locked to Floor 1 Lobby
                 (Requires Host Escort Smartcard to unlock elevator)
```

1. **Persona-Based Screening**:
   - The registration form dynamically displays ITAR declarations. Non-citizen registrations trigger an automated workflow to the Chief Security Officer (CSO) for review.
2. **Red-Border "Escort Required" Badging**:
   - Kiosk printers output bright red-bordered badges stamped with the assigned primary host and authorized co-host names.
3. **Hardware Serial Number Check**:
   - Security receptionists in **Workplace Central** verify the visitor's laptop serial numbers against the invitation record before granting entry.

### Results
- Passed federal Defense Counterintelligence and Security Agency (DCSA) audits with zero citations.
- 100% digitized chain-of-custody logs for all foreign national visits.

---

## Scenario 3: The Unannounced Regulatory Audit (FDA / SEC)

### Business Context
Federal Food and Drug Administration (FDA) inspectors arrive unannounced at a medical device manufacturing facility for a surprise Good Manufacturing Practice (GMP) compliance audit.

### The Challenge
- Every second an inspector is kept waiting in a lobby looks like non-compliance.
- However, letting an inspector onto the floor without legal counsel, the plant manager, and the quality assurance director violates company risk protocol.

### Architectural Solution
1. **Dedicated Kiosk "Regulatory Walk-In" Button**:
   - The lobby kiosk features a discreet **"Regulatory / Government Official"** button.
   - The inspector enters their name, agency, and badge number.
2. **Emergency Escalation Cascade**:
   - Instead of notifying a single employee, Flow Designer triggers an **Emergency Escalation Cascade**:
     - Simultaneous high-priority Teams and SMS alerts fire to the **Plant Quality Director**, **Head of Legal**, and the **Site General Manager**.
3. **Automated Co-Host Assignment**:
   - The system automatically assigns all three leaders as **Co-hosts** on the invitation. The first leader to respond is logged as the primary escort.
4. **Audit Vault Preparation**:
   - The trigger automatically creates an urgent Workplace Case for facilities to immediately unlock the dedicated Regulatory Audit Conference Suite and stock it with water and printing supplies.

### Results
- Regulatory inspection reception time dropped from **18 minutes** to **2 minutes 15 seconds**.
- All executive stakeholders were in the lobby greeting the inspectors before the inspectors finished their sign-in.

---

## Scenario 4: Multi-Day Mechanical Vendor Maintenance

### Business Context
A commercial HVAC vendor arrives for a scheduled 5-day complete overhaul of the campus central chiller plant.

### The Challenge
- The vendor consists of a lead project manager and four technicians.
- The technicians work across three rotating shifts, meaning different internal facility engineers must escort and oversee them each day.

### Architectural Solution
1. **Group Contractor Invitation**:
   - The facility director registers the visit as a **Group Contractor Invitation**, adding all five technician profiles.
2. **Rotating Shift Co-hosts**:
   - The morning, afternoon, and graveyard shift engineers are added as **Co-hosts**.
   - As shift handovers occur at 3:00 PM and 11:00 PM, the outgoing engineer logs a handoff note on the visitor invitation record in Now Mobile.
3. **Temporary Physical Smartcards**:
   - The technicians are issued reusable RFID smartcards linked via `sn_wsd_visitor_badge`.
   - ServiceNow provisions the smartcards with 24-hour access to Mechanical Plant Room B only.

### Results
- Zero lost contractor hours waiting for morning badge re-issuance.
- Continuous, verified chain of custody across all three working shifts.

---

## Implementation Matrix: Features vs. Scenarios

| Scenario | Primary Host / Co-hosts | Badge Technology | Key Integrations | Policy Rules Applied |
| :--- | :--- | :--- | :--- | :--- |
| **Partner Summit** | Single Event Host + Event Team | Mobile Wallet NFC / Thermal FastPass | Cvent Spoke, Zebra Network Printers | Bulk entry, event NDA waiver |
| **Defense ITAR** | Primary Host + Cleared Co-hosts | Red-Border Thermal Badge + Photo | LenelS2 PACS, Security Turnstiles | Citizenship check, device logging, escort lock |
| **Regulatory Audit** | Auto-assigned Legal & Quality Leads | High-Security Visitor Pass | MS Teams Emergency Cascade, WSD Case | Zero wait-time alert, audit suite dispatch |
| **Vendor Maintenance** | Facility Lead + Rotating Shift Engineers | Reusable RFID Smartcard | Smart Badge Drop Bins, Honeywell PACS | Multi-day duration, shift handoff logging |

---

## Key Takeaways for WSD Administrators

1. **Tailor workflows to real-world friction points**: The best visitor systems account for human behavior—lost badges, surprise inspections, and morning rush hours.
2. **Leverage Co-hosts for continuity**: Multi-party visits require shared accountability so visits never stall when a host is unavailable.
3. **Bridge physical and digital security**: True enterprise visitor management integrates ServiceNow workflows with badge printers, turnstiles, and PACS platforms.
4. **Automate with Flow Designer**: Automated notifications, escalations, and auto-checkout scheduled jobs ensure clean data and pristine compliance audits.
