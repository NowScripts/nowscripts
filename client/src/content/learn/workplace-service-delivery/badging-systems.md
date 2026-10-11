# Physical Access Control Systems (PACS) and Badging Integrations

In enterprise facilities, physical security turnstiles, RFID smartcards, biometric readers, and digital smartphone credentials govern who enters a building. These technologies are managed by **Physical Access Control Systems (PACS)**—such as LenelS2 OnGuard, Johnson Controls C•CURE 9000, HID Origo, AMAG Symmetry, and Brivo.

For decades, physical security operated in a completely isolated silo. Facilities teams had no idea whether someone who reserved a desk actually walked into the building, while HR and security teams spent hours manually issuing temporary badges to visiting contractors and new hires.

By integrating PACS badging systems with ServiceNow **Workplace Service Delivery (WSD)**, enterprises bridge the physical security perimeter with digital workplace automation.

---

## 1. Why Integrate Badging Systems with WSD?

Integrating PACS with ServiceNow WSD unlocks four critical capabilities:

```mermaid
graph TD
    PACS["Physical Access Control System (PACS)<br/>(LenelS2 / C•CURE / HID / Brivo)"]
    
    PACS <--> WSD["ServiceNow Workplace Service Delivery (WSD)"]
    
    WSD --> U1["1. Automated Check-In<br/>Turnstile swipe auto-checks user into booked desk"]
    WSD --> U2["2. Ghost Reservation Elimination<br/>Release desks if user never enters building by 10 AM"]
    WSD --> U3["3. Automated Visitor & Contractor Passes<br/>QR codes / mobile passes issued directly from requests"]
    WSD --> U4["4. Real-Time Emergency Muster Lists<br/>Accurate headcounts for fire drills and evacuations"]
```

### The Planned vs. Actual Occupancy Gap
One of the most dangerous fallacies in corporate real estate planning is assuming that **reservations equal attendance**. 
- In typical hybrid organizations, **20% to 35% of employees who reserve a desk never actually show up** at the office.
- Conversely, executives and roaming sales reps frequently arrive on site without having made a reservation in advance.
- Badging data provides the ground truth of **actual physical attendance**, allowing facilities planners in **Workplace Central** to measure the true gap between booked capacity and physical attendance.

---

## 2. Technical Integration Architecture: Cloud vs. On-Premises

Physical access systems span modern cloud platforms and legacy on-premises servers:

```mermaid
flowchart TD
    subgraph Cloud Architecture
        CloudPACS["Cloud PACS (HID Origo / Brivo)"]
        CloudPACS -->|Inbound Webhook / HTTPS REST| CloudAPI["ServiceNow Scripted REST API"]
    end

    subgraph On-Premises Architecture
        OnPremPACS["On-Prem PACS (LenelS2 / C•CURE 9000)"]
        OnPremPACS -->|SQL / Local API / Event Broker| MID["ServiceNow MID Server<br/>(Internal OT Network)"]
        MID -->|Encrypted TLS 1.3 Tunnel| SNCloud["ServiceNow Cloud Instance"]
    end

    CloudAPI --> Engine["WSD Badging Ingestion & Check-in Engine"]
    SNCloud --> Engine
```

### 1. Modern Cloud PACS (HID Origo, Brivo)
Cloud-native PACS systems provide webhooks that post a JSON payload to a ServiceNow Scripted REST API whenever a badge event occurs at a perimeter turnstile or secure door.

### 2. On-Premises PACS via MID Server
Legacy PACS platforms often run on internal Windows servers and store access event logs in local Microsoft SQL or Oracle databases. A **ServiceNow MID Server** connects via JDBC or local REST endpoints, polling event logs or listening for message queue drops, and relays badge transactions to ServiceNow without exposing internal networks to the public internet.

---

## 3. Code Example: Inbound Badge Swipe REST Processor

The following Scripted REST Resource receives real-time badge swipe events from an access control turnstile, validates the employee, marks their pending desk reservation as "Checked In", and triggers building arrival workflows:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var payload = request.body.data;

    // Validate essential payload attributes
    if (!payload.badgeNumber || !payload.readerId || !payload.timestamp) {
        response.setStatus(400);
        return { error: "Missing required fields: badgeNumber, readerId, or timestamp" };
    }

    // 1. Identify employee via badge number in sys_user
    var userGr = new GlideRecord('sys_user');
    userGr.addQuery('u_badge_number', payload.badgeNumber);
    userGr.query();

    if (!userGr.next()) {
        gs.warn('[PACS Inbound] Unknown badge number scanned: ' + payload.badgeNumber);
        response.setStatus(404);
        return { status: "ignored", message: "User not found for badge" };
    }

    var userSysId = userGr.getUniqueValue();
    var todayStart = gs.beginningOfToday();
    var todayEnd = gs.endOfToday();

    // 2. Query today's pending desk reservations for this user
    var rsvGr = new GlideRecord('sn_wsd_rsv_reservation');
    rsvGr.addQuery('reserved_for', userSysId);
    rsvGr.addQuery('start_time', '>=', todayStart);
    rsvGr.addQuery('start_time', '<=', todayEnd);
    rsvGr.addQuery('state', 'pending_check_in'); // Waiting for user to arrive
    rsvGr.query();

    var checkedInReservations = [];

    while (rsvGr.next()) {
        // Auto-check in the reservation
        rsvGr.setValue('state', 'checked_in');
        rsvGr.setValue('check_in_time', new GlideDateTime().getValue());
        rsvGr.work_notes = "[PACS Auto-Checkin] Automatically checked in via turnstile reader: " + payload.readerId;
        rsvGr.update();
        
        checkedInReservations.push(rsvGr.getValue('number'));
    }

    // 3. Log badging audit event for Workplace Central attendance reporting
    var auditGr = new GlideRecord('sn_wsd_core_attendance_log');
    auditGr.initialize();
    auditGr.setValue('user', userSysId);
    auditGr.setValue('reader_id', payload.readerId);
    auditGr.setValue('event_type', payload.direction || 'ENTRY');
    auditGr.setValue('timestamp', payload.timestamp);
    auditGr.insert();

    response.setStatus(200);
    return {
        status: "success",
        user: userGr.getValue('email'),
        reservationsCheckedIn: checkedInReservations
    };
})(request, response);
```

---

## 4. Privacy, Compliance, and Data Governance

Physical movement data is sensitive personal information. Failing to protect access logs violates **GDPR (Europe), CCPA (California)**, and employee privacy agreements.

```mermaid
graph LR
    Raw["Raw Badge Swipe Log<br/>(Employee Name, Exact Turnstile, Timestamp)"]
    
    Raw --> Filter{Retention & Anonymization Engine}
    
    Filter -->|Immediate Operational Need| Live["Live Roll Call / Check-In<br/>(Available 24 Hours)"]
    Filter -->|After 30 Days| Anon["Aggregated Statistical Metric<br/>(Space Utilization % - Zero PII)"]
    Filter -->|Statutory Security Log| Vault["Encrypted Restricted Archive<br/>(Visible only to Corporate Security)"]
```

### Privacy Best Practices:
1. **Role-Based Access Control (RBAC):** General facilities technicians must never have read access to raw employee swipe logs. Restrict access to designated Corporate Physical Security roles.
2. **Aggregated Utilization Analytics:** For long-term real estate reporting, convert raw logs into aggregated space numbers (e.g., *"Floor 4 reached 68% peak capacity at 10:30 AM"*) and purge individual user IDs.
3. **Automated Purge Policies:** Configure table cleaner rules (`sys_auto_clean`) to permanently purge detailed entry/exit logs after the mandatory compliance window (typically 30–90 days).

---

## 5. Real-World Scenario: Automated Contractor Provisioning

**The Organization:** *Aegis Defense Systems*, a high-security defense engineering campus in Virginia.

### The Challenge
Aegis employed over 400 external facilities technicians (HVAC mechanics, high-voltage electricians, janitorial teams). 
- Every morning, technicians waited up to 45 minutes in line at the security office to obtain visitor badges.
- When maintenance tasks were completed early, contractors retained active badges for the remainder of the day, creating severe physical security vulnerabilities.

### The Solution with ServiceNow WSD & LenelS2:
1. **Automated Badge Provisioning:** When a Workplace Task was scheduled, an automated Flow Designer action called the LenelS2 API via the MID Server to create an expiring badge profile tied to the contractor's mobile credential.
2. **Dynamic Turnstile Authorization:** The badge was configured to unlock turnstiles only for the specific building, floor, and time window stated on the work order.
3. **Instant Auto-Revocation:** The moment the contractor clicked "Closed Complete" on their Now Mobile app, ServiceNow fired an outbound webhook to LenelS2, instantly deactivating the credential.
4. **The Results:** Contractor check-in delays dropped from 45 minutes to 10 seconds, while unauthorized contractor access incidents dropped to zero.
