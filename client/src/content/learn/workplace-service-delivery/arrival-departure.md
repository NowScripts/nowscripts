# Arrival and Departure Management

In any corporate facility, knowing exactly who is inside your building at any given second is not a luxury—it is a legal, operational, and life-safety necessity.

If a fire alarm sounds at 2:15 PM, how many external contractors are on the roof? How many client guests are on Floor 18? Has the delivery technician on Floor 3 left the building, or are they still working in the server room?

**Arrival and Departure Management** in ServiceNow Workplace Service Delivery (WSD) governs the active physical presence of visitors from the second they cross the threshold to the moment their badge is surrendered.

---

## The Complete Presence Lifecycle

The journey of an on-site guest moves through clear, auditable operational states:

```
┌──────────────┐     QR Scan / Kiosk     ┌──────────────┐
│   INVITED    │ ──────────────────────► │  CHECKED IN  │
└──────────────┘                         └──────┬───────┘
                                                │
                                    Host Greets │
                                     & Acknowledges
                                                ▼
┌──────────────┐      Badge Drop /       ┌──────────────┐
│  COMPLETED   │ ◄────────────────────── │ IN PROGRESS  │
│ (Checked Out)│       Turnstile Scan    │  (On-Site)   │
└──────────────┘                         └──────────────┘
```

| State | Definition | System Actions Triggered |
| :--- | :--- | :--- |
| **Invited** | Pre-registered visit scheduled for future date/time. | Confirmation email sent, QR code active, room linked. |
| **Checked In** | Visitor has arrived in the lobby and verified identity. | Host alerted (Teams/Slack), badge printed, receptionist dashboard updated. |
| **In Progress** | Host has acknowledged arrival and escorted the visitor. | Visitor officially active inside the security perimeter. |
| **Completed** | Visitor has checked out and departed the premises. | Physical badge revoked, Wi-Fi token expired, checkout timestamp logged. |
| **No Show** | Visitor did not arrive within the scheduled window. | Automated cancellation, host alert, security log updated. |

---

## Arrival Touchpoints: Kiosks vs. Front Desk

ServiceNow supports flexible arrival configurations depending on lobby architecture and security posture:

### 1. Touchless Self-Service Kiosks
Installed on iPad or Android tablets in the reception foyer running the ServiceNow Kiosk web app:
- **Scan & Go**: Visitor scans their pre-issued QR code under the camera or optical reader.
- **Identity Verification**: The kiosk captures a photo using the front camera and matches it to the invitation profile.
- **Instant Badge Print**: Directly triggers a networked thermal label printer (e.g., Zebra, Brother) to output an adhesive visitor badge.
- **Host Ping**: In under two seconds, the host's phone chimes with an arrival alert.

### 2. Receptionist-Assisted Check-In (Workplace Central)
In high-touch corporate environments or high-security facilities:
- Receptionists manage visitors using the **Workplace Central** workspace.
- The receptionist views real-time lists: *Expected Today*, *Currently On-Site*, *Pending Departure*.
- They can inspect government IDs, manually take guest photos, assign physical RFID smart cards, and log visitor vehicle license plates.

---

## Departure & Checkout Management

Visitors are notoriously forgetful about checking out. Once a meeting ends, guests typically shake hands, walk out the front doors, and head to their next destination without stopping at the front desk.

ServiceNow handles checkout through three distinct mechanisms:

### 1. Kiosk & Receptionist Checkout
Guests can tap **"Check Out"** on the lobby kiosk and scan their badge barcode, or drop off their pass with the front desk receptionist.

### 2. Turnstile & Smart Badge Drop Bins
In buildings with automated speed gates or turnstiles, ServiceNow integrates with Physical Access Control Systems (PACS):
- When leaving, the visitor drops their temporary RFID card into a motorized drop box at the exit turnstile.
- The drop box reader verifies the card, opens the turnstile, and sends a REST webhook to ServiceNow.
- ServiceNow instantly updates the invitation to `Completed` and deactivates the card.

### 3. Automated End-of-Day Reconciliation
To ensure accurate occupancy and prevent "ghost visitors" who remain marked as on-site overnight, ServiceNow runs an automated scheduled job.

```javascript
// Scheduled Script Execution: Nightly Visitor Checkout Reconciliation
(function autoCheckoutOverstayedVisitors() {
    var grInvite = new GlideRecord('sn_wsd_visitor_invitation');
    grInvite.addQuery('state', 'IN', 'checked_in,in_progress');
    // Find visits where expected end time was more than 3 hours ago
    grInvite.addEncodedQuery('expected_end_time<javascript:gs.hoursAgo(3)');
    grInvite.query();

    while (grInvite.next()) {
        grInvite.state = 'completed';
        grInvite.actual_end_time = gs.nowDateTime();
        grInvite.work_notes = 'Automated system checkout: Visitor did not manually check out. Auto-closed during nightly reconciliation.';
        grInvite.update();
        
        gs.info('Auto-checked out visitor: ' + grInvite.visitor.name + ' for invitation: ' + grInvite.getDisplayValue());
    }
})();
```

---

## Life Safety & Emergency Evacuation Mustering

In a crisis, real-time visitor tracking becomes a life-saving tool.

```
┌────────────────────────────────────────────────────────┐
│            EMERGENCY MUSTERING DASHBOARD               │
│        (Workplace Central / Now Mobile App)            │
├────────────────────────────────────────────────────────┤
│  🚨 ALARM STATUS: ACTIVE — Building 4 (Fire Alarm)     │
│  👥 TOTAL ON-SITE VISITORS: 42                         │
│  ✅ ACCOUNTED FOR AT ASSEMBLY POINT: 38                │
│  ⚠️ UNACCOUNTED / MISSING: 4                           │
├────────────────────────────────────────────────────────┤
│  MISSING GUEST ROSTER:                                 │
│  1. David Miller | Floor 3 (Server Rm) | Host: T. Ray  │
│  2. Sarah Jenkins | Floor 7 (Conf 7A)  | Host: J. Cole │
│  3. Alex Wong    | Floor 2 (Lab B)    | Host: K. Patel │
│  4. Maria Santos | Floor 2 (Lab B)    | Host: K. Patel │
└────────────────────────────────────────────────────────┘
```

When an emergency is declared:
- Safety marshals open the **Emergency Mustering** screen on their mobile devices.
- The system generates an instant, live roster of every visitor currently in the building, including their assigned host, contact phone number, and last recorded location.
- As marshals locate guests at external assembly points, they check them off with a single tap, giving first responders instant clarity on who may still be trapped inside.

---

## Real-World Implementation Scenario

**The Customer:** Metro Rail Operations Center, managing transit rail operations in a major metropolitan city.

**The Challenge:**
- Strict government safety standards regarding visitor access to track control centers and high-voltage electrical sub-stations.
- Contractors frequently failed to check out after completing late-night track maintenance, causing false security alarms and locking control center access gates.
- Paper logs were frequently lost or smudged with oil and dirt during shift handovers.

**The Solution:**
1. Installed ruggedized check-in kiosks at all transit maintenance depot gates.
2. Configured mandatory **Two-Step Departure Verification**: Contractors must scan out at the kiosk and have the Shift Supervisor electronically sign the exit pass.
3. Implemented automated **Overstay Escalations**: If a contractor's visit passes their scheduled window by 30 minutes without checkout, an urgent alert fires to Transit Security dispatch.
4. Integrated with depot turnstiles to automatically invalidate RFID keys upon exit.

**The Results:**
- Eliminated 100% of untracked overnight contractor presence.
- Cut emergency evacuation headcount accounting time from **28 minutes** to **90 seconds**.
- Fully satisfied Department of Transportation security audits with digitized, timestamped logs.

---

## Key Takeaways

1. **Arrival & Departure Management** provides continuous, real-time accountability of every non-employee on the premises.
2. The visit lifecycle moves through strictly audited states: `Invited` -> `Checked In` -> `In Progress` -> `Completed`.
3. Integrated **PACS turnstiles** and automated scheduled jobs prevent "ghost visitors" from remaining logged into the facility.
4. In emergency situations, **ServiceNow Mobile Mustering** delivers instant, life-saving rosters of on-site visitors to first responders.
