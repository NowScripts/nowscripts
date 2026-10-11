# What is Workplace Visitor Management?

Have you ever walked into a corporate headquarters, been handed a worn-out clipboard with a pen that barely writes, and asked to scribble down your name, phone number, and whom you're meeting? 

In an era of hybrid work, stringent compliance, and smart connected offices, that dusty paper logbook isn't just an eyesore—it is a catastrophic security liability and a terrible first impression.

**ServiceNow Workplace Visitor Management (WVM)**—a flagship pillar of the **Workplace Service Delivery (WSD)** suite—completely transforms how organizations welcome, register, verify, and monitor external guests. Whether welcoming a high-profile client, an interview candidate, a regulatory auditor, or a facility contractor, Visitor Management provides a modern, secure, and touchless experience powered by platform intelligence.

In ServiceNow's latest releases, including **Xanadu** and the unified **Otto AI / Now Assist** ecosystem, Visitor Management bridges physical security, digital workflows, and hospitality into one unified platform.

---

## Why Modern Organizations Need Workplace Visitor Management

Visitor management is rarely just about greeting people at the reception desk. It sits at the intersection of **three vital enterprise concerns**:

```
                  ┌───────────────────────────────┐
                  │   Workplace Experience &      │
                  │   Hospitality                 │
                  └───────────────┬───────────────┘
                                  │
                                  ▼
┌─────────────────────────┐  ServiceNow   ┌─────────────────────────┐
│ Enterprise Physical     │◄─── Visitor  ──►│ Regulatory Compliance  │
│ Security & Access       │   Management  │ & Life Safety           │
└─────────────────────────┘               └─────────────────────────┘
```

### 1. Enterprise Physical Security
Uncontrolled access to corporate facilities exposes intellectual property, employee safety, and critical assets. ServiceNow Visitor Management ensures that no individual enters a building without an authorized host, a verified identity, and logged credentials.

### 2. Regulatory Compliance & Audit Readiness
From **ITAR** (International Traffic in Arms Regulations) and **SOC 2 Type II** to **HIPAA**, **ISO 27001**, and **PCI-DSS**, regulations require enterprises to maintain verifiable, tamper-proof logs of who entered sensitive zones, when they entered, and which non-disclosure agreements (NDAs) they executed.

### 3. Life Safety & Emergency Mustering
During an emergency evacuation (such as a fire or gas leak), first responders and building marshals need a real-time, 100% accurate count of every human being on every floor. Paper visitor books burn in the lobby; ServiceNow's live digital visitor roster is accessible instantly on any mobile device.

### 4. Seamless Employee & Guest Experience
Nobody likes waiting in a 15-person lobby queue while a receptionist manually calls an executive assistant. With automated pre-registration, digital invitations with QR codes, self-service kiosks, and instant Slack/Teams alerts, guests transition from the curb to the conference room in seconds.

---

## The Core Architecture & Store Applications

Workplace Visitor Management is installed as a scoped application from the ServiceNow Store. It sits on top of **Workplace Core** and collaborates directly with other WSD modules.

| Application / Plugin | Scope / Plugin ID | Description |
| :--- | :--- | :--- |
| **Workplace Visitor Management** | `sn_wsd_visitor` | Contains visitor records, invitation lifecycle, policies, check-in workflows, and kiosk configurations. |
| **Workplace Core** | `sn_wsd_core` | Houses foundational spatial data (campuses, buildings, floors, rooms, spaces, and neighborhoods). |
| **Workplace Reservation Management** | `sn_wsd_rsv` | Allows employees to add external visitors directly when booking meeting rooms or spaces. |
| **Workplace Central** | `sn_wsd_central` | The unified workspace where receptionists, security officers, and workplace managers oversee visitor traffic. |
| **Now Assist for WSD (Otto AI)** | `sn_wsd_gen_ai` | Delivers generative summaries of visitor activity, smart check-in assistance, and natural language receptionist search. |

### Core Database Entities

Understanding the underlying data model is critical for administrators and developers:

```
[sn_wsd_visitor_visitor]
     (The Master Person record)
           │ 1
           │
           │ N
[sn_wsd_visitor_invitation] ◄─────── [sn_wsd_core_building]
     (A specific visit record)             (Location context)
           │
           ├──► [sn_wsd_visitor_co_host] (Delegated hosts)
           │
           ├──► [sn_wsd_visitor_policy] (Checklists, NDAs, Safety rules)
           │
           └──► [sn_wsd_visitor_badge] (Assigned credentials)
```

- **`sn_wsd_visitor_visitor`**: Represents the unique human visitor (name, email, phone, company, VIP status, profile photo).
- **`sn_wsd_visitor_invitation`**: Represents a scheduled or walk-in visit instance. It links the visitor to a host, location, date/time window, and current visit status (`Invited`, `Checked In`, `In Progress`, `Completed`, `Cancelled`).
- **`sn_wsd_visitor_policy`**: Configurable rules governing visitor entry (e.g., NDA requirement, safety video acknowledgment, government ID scan).

---

## The End-to-End Visitor Lifecycle

ServiceNow structures every visitor interaction into a disciplined, automated lifecycle:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 1. Pre-Visit    │ ────► │ 2. Arrival      │ ────► │ 3. Active Visit │
│ Registration    │       │ & Check-in      │       │ & Escort        │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                                             │
                                                             ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ Compliance Log  │ ◄──── │ Host Surrender  │ ◄──── │ 4. Departure    │
│ & Audit Trail   │       │ & Notification  │       │ & Badge Check   │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

1. **Pre-Registration**: The employee host creates an invitation via Employee Center, Now Mobile, or the Microsoft Outlook Add-in while scheduling a meeting.
2. **Pre-Arrival Communication**: The system sends an email/SMS with directions, parking guidelines, an interactive campus map link, and an encrypted **QR Code Pass**.
3. **Arrival & Identity Verification**: Upon arrival, the guest scans their QR code at an iPad/Android tablet kiosk or approaches the front desk. Any required NDAs or safety attestations are signed digitally on glass.
4. **Instant Host Dispatch**: The moment check-in completes, Flow Designer notifies the host via **Microsoft Teams**, **Slack**, or **Now Mobile Push**, letting them know their guest is waiting in Lobby A.
5. **Badge Issuance**: A thermal badge or RFID badge is printed automatically or provisioned into the guest's Apple Wallet/Google Wallet.
6. **Checkout & Audit Archival**: When the meeting ends, the guest scans out at the kiosk or speed gate. The record is permanently logged for compliance reporting.

---

## 2026 Capabilities: Otto AI & Intelligent Security

In current releases, ServiceNow incorporates **Otto AI** (Now Assist for Workplace Service Delivery) to elevate Visitor Management beyond static workflows:

> [!NOTE]
> **What is Otto?** Otto is ServiceNow's unified conversational and agentic AI brand. Within Visitor Management, Otto acts as an intelligent digital receptionist and workplace concierge.

- **Intelligent Pre-Screening**: Otto automatically scans vendor domain names, cross-references internal risk registries, and alerts security if a visitor belongs to an unauthorized vendor list.
- **Generative Daily Briefing**: Receptionists start their day with a synthesized briefing: *"Today you have 84 visitors across 3 buildings. 12 are VIP clients arriving between 9:00 AM and 10:30 AM on Floor 4. 2 foreign national visitors require dual-host escort verification."*
- **Natural Language Concierge**: Visitors interacting with virtual agent kiosks can simply speak naturally: *"I'm here for the 10 o'clock design review with Sarah Connor,"* and Otto instantly identifies the invitation and completes check-in.

---

## Real-World Implementation Scenario

**The Customer:** Apex Global Pharmaceuticals, a life-sciences conglomerate with a 12-building research and development campus.

**The Challenge:**
- Over 400 external visitors per day, including clinical trial participants, chemical delivery drivers, and academic partners.
- Long lobby queues during morning rush hours causing delayed meetings.
- Strict FDA and OSHA requirements mandating cleanroom safety attestations and non-disclosure agreements before anyone enters Lab Buildings 3 and 7.

**The ServiceNow Solution:**
- Deployed **Workplace Visitor Management** integrated with iPad kiosks running the ServiceNow Kiosk web app.
- Configured **Persona-Based Policies**: clinical trial participants sign patient privacy waivers; delivery contractors review chemical safety procedures and receive specialized red-bordered badges.
- Integrated with **Microsoft Teams**: hosts receive an interactive Teams card when their visitor scans in, allowing them to click *"I'm on my way"* or *"Have them wait 5 minutes in the café."*

**The Business Impact:**
- Average lobby check-in time dropped from **4 minutes 30 seconds** down to **18 seconds**.
- 100% compliance on signed NDAs and safety attestations with zero missing paperwork during FDA audits.
- Reception staff shifted focus from manual phone calling to delivering high-touch VIP hospitality.

---

## Key Takeaways

1. **Workplace Visitor Management (`sn_wsd_visitor`)** replaces outdated paper logs with automated, touchless, and compliant digital journeys.
2. It natively connects with **Workplace Reservation Management**, letting employees invite external attendees while booking rooms.
3. Automated multi-channel notifications (Teams, Slack, SMS) eliminate lobby wait times and keep hosts informed in real time.
4. With **Otto AI** and **Workplace Central**, workplace managers gain comprehensive visibility over campus foot traffic, security protocols, and emergency evacuation rosters.
