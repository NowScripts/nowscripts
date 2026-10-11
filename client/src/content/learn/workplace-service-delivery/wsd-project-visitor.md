# Project 2: Visitor Management System

Security, regulatory compliance, and guest hospitality converge at the corporate lobby. Outdated paper sign-in logbooks present significant data privacy risks (violating GDPR and SOC2 standards), delay visitor arrivals, and leave security teams blind during emergency evacuations.

In this project, you will configure a modern, compliant, and automated **Visitor Management System** using ServiceNow **Workplace Visitor Management (WSD)**.

---

## 1. Project Overview & Business Scenario

### The Client Scenario
**Novartis BioLabs** operates an R&D and pharmaceutical manufacturing facility hosting over 150 daily external visitors—including FDA regulatory inspectors, clinical trial candidates, vendor technicians, and executive guests.

### Key Business Requirements
1. **Host Pre-Registration:** Enable employee hosts to pre-register individual guests or groups via the Employee Center, generating calendar invites and parking reservations.
2. **Pre-Arrival Digital Induction:** Send automated pre-arrival emails containing campus directions, parking instructions, and an encrypted **Visitor QR Code**.
3. **Lobby Self-Service Kiosk:** Provide an iPad/touchscreen kiosk where guests scan their QR code, take an identity photo, and sign a digital Non-Disclosure Agreement (NDA).
4. **Instant Host Notification:** Notify the host via Microsoft Teams, SMS, and Now Mobile push the moment their guest completes kiosk check-in.
5. **Real-Time Evacuation Muster Roster:** Provide physical security with a real-time mobile roster of all currently checked-in external visitors during fire drills or emergencies.

---

## 2. Technical Architecture & Data Schema

```mermaid
sequenceDiagram
    participant Host as Employee Host
    participant WSD as ServiceNow WSD
    participant Guest as External Visitor
    participant Kiosk as Lobby Kiosk (Tablet)
    participant Sec as Security Desk

    Host->>WSD: Pre-registers guest for 10:00 AM meeting
    WSD->>Guest: Sends Pre-arrival Email with QR Code + NDA link
    Guest->>Kiosk: Scans QR code upon arrival at 09:55 AM
    Kiosk->>Guest: Prompts for photo capture & digital signature
    Guest-->>Kiosk: Signs NDA & confirms health checklist
    Kiosk->>WSD: Updates Visit State = 'Checked In'
    WSD->>Host: Pushes MS Teams Alert: 'Your guest has arrived in Lobby A'
    WSD->>Sec: Triggers badge printer to produce Visitor Pass
```

### Core WSD Visitor Tables
- **`sn_wsd_visitor_visitor`**: Master directory of external visitors (Name, Email, Company, Phone, Photo).
- **`sn_wsd_visitor_visit`**: Transactional record capturing the specific visit details (`host`, `location`, `arrival_time`, `departure_time`, `state`, `nda_signed`).
- **`sn_wsd_visitor_policy`**: Configuration defining whether NDA, photo capture, or security escorts are mandatory per location or visitor category.

---

## 3. Step-by-Step Implementation Guide

```mermaid
flowchart TD
    S1["Step 1: Configure Visitor Policies\n& Visitor Categories"] --> S2["Step 2: Build Pre-Registration Catalog Item"]
    S2 --> S3["Step 3: Setup Pre-Arrival Email & QR Pass"]
    S3 --> S4["Step 4: Configure Self-Service Kiosk UI"]
    S4 --> S5["Step 5: Build Automated Host Notification Flow"]
    S5 --> S6["Step 6: Configure Emergency Muster Report"]
```

### Step 1: Establish Visitor Categories & Policies
1. Navigate to **Workplace Visitor Management > Administration > Visitor Categories**.
   - Create: `Client / Executive`, `Contractor / Technician`, `Regulatory Auditor`, `Job Candidate`.
2. Navigate to **Workplace Visitor Management > Administration > Visitor Policies**.
   - Configure Policy: `BioLabs High-Security Facility Policy`
   - **Require Photo Capture:** `true`
   - **Require Digital NDA:** `true`
   - **Require Escort:** `true` (for Auditor & Contractor categories)
   - **Badge Expiration:** `End of Day (18:00)`

### Step 2: Configure the Visitor Registration Catalog Item
1. Open **Service Catalog > Catalog Definitions > Maintain Items**.
2. Locate or extend the out-of-the-box catalog item: `Register a Visitor`.
3. Ensure variables capture:
   - `visitor_first_name`, `visitor_last_name`, `visitor_email`, `visitor_company`
   - `host_employee` (Defaults to `gs.getUserID()`)
   - `visit_location` (Restricted to building lobbies)
   - `start_time` and `end_time`
   - `requires_parking` (Boolean triggering automated parking stall allocation)

### Step 3: Configure Pre-Arrival Notification with QR Code
Under **System Notification > Email > Notifications**, configure the guest invitation email:
- **Event Name:** `sn_wsd_visitor.visit_pre_registered`
- **Email Subject:** `Your Visit to Novartis BioLabs - Access Pass & Directions`
- **Email Body:**
```html
<p>Dear ${visitor.first_name},</p>
<p>You have been registered for a visit to <strong>Novartis BioLabs</strong> by ${host.name}.</p>
<p><strong>Date & Time:</strong> ${start_time}</p>
<p><strong>Location:</strong> Building 3 Lobby, 100 Innovation Way</p>
<br/>
<p>Please present the QR pass below at the self-service lobby kiosk upon arrival:</p>
<img src="${qr_code_url}" width="200" height="200" alt="Visitor Access QR Pass" />
<br/>
<p><a href="${nda_sign_url}">Click here to sign our Visitor Safety Agreement in advance</a> to expedite your check-in.</p>
```

### Step 4: Configure the Kiosk Interface
1. Navigate to **Workplace Visitor Management > Administration > Kiosk Configurations**.
2. Configure settings for the lobby tablet:
   - **Kiosk Mode:** `Self-Service Check-In`
   - **Allow Walk-In Registration:** `true` (Enabled for spontaneous deliveries/guests)
   - **Camera Enabled:** `true`
   - **Digital Signature Pad:** `true`
   - **Display Language Selector:** `English, Spanish, French, German`

### Step 5: Build the Host Alert Workflow in Flow Designer
Create a Flow Designer trigger:
- **Trigger:** Record Updated on `sn_wsd_visitor_visit`
- **Condition:** `State changes to Checked In (30)`
- **Action 1 (Send Microsoft Teams Notification):**
  - Webhook / Spoke: Post card to host:
    *"👋 Your visitor **${visitor.first_name} ${visitor.last_name}** from **${visitor.company}** has arrived at the Building 3 Lobby. Please meet them at the reception desk."*
- **Action 2 (Send SMS / Push):**
  - Notify host mobile device via Now Mobile app.
- **Action 3 (Badge Printing):**
  - Fire outbound REST webhook to lobby thermal badge printer with visitor name, host name, date, and visitor photo.

```javascript
// Server-side validation snippet for visitor check-in
(function executeRule(current, previous /*null when async*/) {
    if (current.state.changesTo('30')) { // Checked In
        var hostUser = current.host.getRefRecord();
        var guestName = current.visitor.first_name + ' ' + current.visitor.last_name;
        
        gs.eventQueue('sn_wsd_visitor.host_arrival_alert', current, hostUser.sys_id, guestName);
        gs.info('[WSD Visitor] Guest ' + guestName + ' checked in. Alerting host: ' + hostUser.name);
    }
})(current, previous);
```

### Step 6: Configure Real-Time Emergency Evacuation Muster List
Physical safety regulations require instant accounting for all external personnel:
1. Navigate to **Platform Analytics > Dashboards > Workplace Safety Evacuation View**.
2. Add a real-time list widget querying `sn_wsd_visitor_visit`:
   - Filter: `state = 30 (Checked In)` AND `location.building = [Selected Building]`
3. Ensure the security guard account has mobile access to this dashboard, enabling one-touch tallying during building evacuations.

---

## 4. Testing & Verification Checklist

| Test Scenario | Action Performed | Expected Behavior | Status |
| :--- | :--- | :--- | :--- |
| **Pre-Registration** | Host submits visitor registration form for tomorrow at 10:00 AM. | Record created in `sn_wsd_visitor_visit`; guest receives email with QR code. | [ ] |
| **Kiosk Scan** | Scan test QR code on lobby kiosk screen. | Kiosk retrieves guest profile; displays welcome message and photo capture screen. | [ ] |
| **NDA Signing** | Guest completes digital signature on tablet screen. | Signature blob stored; `nda_signed` field flips to `true`. | [ ] |
| **Host Alerting** | Complete check-in on tablet. | Host receives Microsoft Teams notification and mobile push within 5 seconds. | [ ] |
| **Evacuation List** | Security opens Evacuation View on mobile tablet. | Visitor appears on active roster with check-in timestamp and host phone number. | [ ] |

---

## 5. Security & Compliance Best Practices

> [!IMPORTANT]
> **GDPR & Privacy Retention Policies:** Retaining visitor photos and phone numbers indefinitely violates international privacy statutes. Configure a scheduled **Data Retention Rule** to anonymize or purge visitor personal data 90 days after visit completion.

- **Separate Network for Lobby Kiosks:** Ensure tablet kiosks run on a segmented, locked-down VLAN in "Guided Access / Single App Mode" to prevent tampering.
- **Support Walk-in Approvals:** For unannounced walk-in guests, require the kiosk flow to send an interactive approval card to the requested host before check-in is granted.
