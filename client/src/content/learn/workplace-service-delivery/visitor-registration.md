# Visitor Registration

Every great workplace interaction begins long before a guest steps through the front entrance. How an organization handles **visitor registration** sets the tone for its brand, enforces physical security, and dictates whether lobby throughput feels like a premium airline lounge or a crowded train station.

In ServiceNow Workplace Service Delivery (WSD), **Visitor Registration** is the foundational mechanism that captures guest data, performs necessary screenings, schedules access windows, and prepares the physical workplace for an impending visit.

---

## Pre-Registration vs. Walk-In Registration

ServiceNow accommodates two distinct registration workflows to handle scheduled meetings and unexpected arrivals alike:

```
┌────────────────────────────────────────────────────────┐
│               VISITOR REGISTRATION PATHWAYS            │
└────────────────────────────────────────────────────────┘
                 │                      │
       PRE-REGISTRATION                 │   WALK-IN REGISTRATION
       (Recommended standard)           │   (Ad-hoc / Unscheduled)
                 │                      │
     ┌───────────┴───────────┐          │
     ▼                       ▼          ▼
Employee Center /     Outlook Add-in /  Self-Service Kiosk /
Now Mobile App        Meeting Room RSV  Workplace Central Reception
```

### 1. Pre-Registration (The Ideal Path)
Pre-registration occurs hours, days, or weeks before the visit.
- **Why it matters**: It allows the system to pre-screen guests, deliver digital NDAs, send parking/navigation guides, and issue encrypted check-in barcodes in advance.
- **Result**: The guest arrives on-site, scans their phone at a kiosk, and completes check-in in under 15 seconds.

### 2. Walk-In Registration (The Exception Path)
Walk-in registration handles unexpected guests, courier deliveries, impromptu vendor repairs, or drop-in job candidates.
- **Why it matters**: Front desk receptionists and self-service kiosks need a rapid, fail-safe way to capture guest info, look up the requested host, and pause the visitor until the host actively approves entry.
- **Result**: Complete audit logging with zero unverified individuals wandering into corporate zones.

---

## How Employees Pre-Register Visitors

ServiceNow makes it effortless for employees to register guests through the tools they already use daily:

### Pathway A: Employee Center & Now Mobile
Employees navigate to the **Workplace Services** catalog in Employee Center and select **Register a Visitor**:
1. Enter guest name, email, company, and phone number.
2. Select the campus, building, and arrival time window.
3. Choose visit type (e.g., *Client Meeting*, *Interview Candidate*, *Contractor/Vendor*).
4. Specify special requirements (e.g., *Reserved Parking Needed*, *Dietary Restrictions*, *Security Escort Required*).

### Pathway B: Native Integration with Room Reservations
When an employee books a conference room via **Workplace Reservation Management**, they can add external email addresses directly to the reservation. The platform automatically detects external domains and creates corresponding `sn_wsd_visitor_invitation` records linked directly to the reservation record.

### Pathway C: Microsoft Outlook & Google Calendar Add-Ins
With the **Workplace Reservation Management Add-in for Microsoft Outlook**, employees don't even need to open ServiceNow. They invite `alex.smith@externalclient.com` to their Outlook meeting, click the ServiceNow WSD side-panel, and check **"Register as Workplace Visitors."** The sync engine immediately creates the invitations in ServiceNow.

---

## Managing Walk-Ins at the Front Desk

When an unregistered visitor arrives at the lobby:

1. **Kiosk Self-Registration**:
   - The visitor taps **"I don't have an invitation"** on the lobby tablet.
   - They enter their details, take a photo via the front-facing camera, and select their host from an employee directory.
   - The kiosk displays: *"Please take a seat while we notify your host, Jane Doe."*

2. **Receptionist Assisted Registration (Workplace Central)**:
   - Reception staff operating the **Workplace Central** workspace can rapidly create a walk-in record using a streamlined modal.
   - The receptionist can instantly verify government-issued photo ID, assign a physical visitor badge, and trigger an automated Teams/SMS alert to the host.

> [!IMPORTANT]
> **Host Confirmation Gate**: Walk-in visitors cannot be marked as `Checked In` until the host affirmatively accepts the visit via a Teams card, Slack prompt, SMS, or phone confirmation. This prevents unauthorized individuals from gaining entry by simply naming an executive.

---

## The Technical Data Structure

Every registration creates or updates records across the core visitor data schema:

```
[sys_user] (Host Employee)
    ▲
    │ 1:N
[sn_wsd_visitor_invitation] ◄────── [sn_wsd_rsv_reservation]
    │                                  (Optional Room Booking)
    │ N:1
    ▼
[sn_wsd_visitor_visitor] (The Contact Master)
    │
    └──► Name: Elena Rostova
    └──► Email: elena@cyberdynesystems.com
    └──► Company: Cyberdyne Systems
    └──► VIP: True
```

### Scripted Example: Creating a Visitor Invitation via GlideRecord
Behind the scenes, when external integrations or custom catalog items process a visitor registration, the backend script interacts with `sn_wsd_visitor_invitation`:

```javascript
// Server-side script / Flow Designer Custom Action
var grVisitor = new GlideRecord('sn_wsd_visitor_visitor');
grVisitor.addQuery('email', 'j.doe@partnercorp.com');
grVisitor.query();

var visitorSysId = '';
if (grVisitor.next()) {
    visitorSysId = grVisitor.getUniqueValue();
} else {
    // Create new master visitor profile if not found
    grVisitor.initialize();
    grVisitor.first_name = 'John';
    grVisitor.last_name = 'Doe';
    grVisitor.email = 'j.doe@partnercorp.com';
    grVisitor.company = 'Partner Corp';
    visitorSysId = grVisitor.insert();
}

// Create the scheduled invitation instance
var grInvite = new GlideRecord('sn_wsd_visitor_invitation');
grInvite.initialize();
grInvite.visitor = visitorSysId;
grInvite.host = gs.getUserID(); // Current logged-in employee
grInvite.building = '9a72b04f1b821110a23456789abcdef0'; // SysID of HQ Tower
grInvite.expected_start_time = '2026-10-15 09:00:00';
grInvite.expected_end_time = '2026-10-15 17:00:00';
grInvite.state = 'invited'; // Initial state
grInvite.escort_required = true;
grInvite.insert();
```

---

## Bulk & Event Registrations

For investor days, partner summits, or regional hiring events, registering dozens or hundreds of visitors one-by-one is impractical.

Workplace Visitor Management provides **Bulk Registration**:
- **CSV Import Assistant**: Event organizers upload a spreadsheet with visitor names, companies, emails, and arrival dates.
- **IntegrationHub Spokes**: Integration with event platforms such as Eventbrite, Splash, or Cvent automatically generates ServiceNow visitor invitations as attendees register online.
- **Group Badging**: The system assigns attendees to an "Event Cohort," allowing reception staff to pre-print event badges in bulk prior to 8:00 AM registration.

---

## Real-World Implementation Scenario

**The Customer:** Meridian Financial Partners, an investment bank in New York City with strict regulatory oversight.

**The Challenge:**
- High-volume daily visits from institutional investors, high-net-worth clients, and external auditors.
- Reception desk experienced severe bottlenecks between 8:30 AM and 9:30 AM, with wait times exceeding 12 minutes.
- Security auditors flagged that walk-in contractors were occasionally escorted to floors before legal NDAs were verified.

**The Solution:**
1. Implemented **ServiceNow Visitor Pre-Registration** with mandatory Outlook Add-in rollout for all bankers and traders.
2. Configured a **Policy Gate**: When an external meeting is booked, ServiceNow automatically delivers a pre-visit email containing a digital NDA and a personalized QR code pass.
3. Installed two touchless iPad check-in kiosks in the 1st-floor elevator lobby.
4. For walk-ins, configured an automated **Microsoft Teams actionable card** sent to the host; if the host does not accept within 5 minutes, the request escalates to the floor administrative assistant.

**The Results:**
- Pre-registration compliance climbed from **34% to 92%** within 60 days.
- Check-in time for pre-registered guests averaged **11 seconds**.
- Morning lobby lines were eliminated, and zero un-NDA'd visitors gained floor access.

---

## Key Takeaways

1. **Pre-registration** is the gold standard for workplace security, operational efficiency, and visitor satisfaction.
2. ServiceNow enables pre-registration through **Employee Center**, **Now Mobile**, **Outlook/Google Add-ins**, and bulk CSV/API imports.
3. **Walk-ins** are securely managed through self-service kiosks or Workplace Central with mandatory host approval gates.
4. Data is structured cleanly across `sn_wsd_visitor_visitor` (the person) and `sn_wsd_visitor_invitation` (the specific visit).
