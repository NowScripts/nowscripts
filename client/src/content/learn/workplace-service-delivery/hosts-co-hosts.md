# Hosts and Co-hosts

Picture this scenario: A critical prospective client arrives at your London headquarters for a 9:00 AM presentation. The receptionist calls the host—only to find the host is unexpectedly delayed on the Underground. The client sits awkwardly in the lobby for 25 minutes while receptionists scramble to figure out who else is on the meeting invite.

In enterprise visitor management, a single named host is a **single point of failure**.

To eliminate visitor abandonment and ensure seamless hospitality, ServiceNow Workplace Visitor Management introduces **Co-hosts**. Co-hosts provide operational redundancy, shared accountability, and flexible delegation across teams.

---

## Primary Host vs. Co-hosts: Core Definitions

```
┌────────────────────────────────────────────────────────┐
│                   VISIT INVITATION                     │
│            (sn_wsd_visitor_invitation)                 │
└────────────────────────────────────────────────────────┘
                   │                       │
         PRIMARY HOST                      │  CO-HOSTS
         (Owner / Lead)                    │  (Delegated Peers)
                   │                       │
         ┌─────────┴─────────┐   ┌─────────┴─────────┐
         │ • Schedules visit │   │ • Equal alerts    │
         │ • Retains primary │   │ • Can escort &    │
         │   accountability  │   │   receive visitor │
         │ • Sets policy     │   │ • Full edit/view  │
         │   requirements    │   │   permissions     │
         └───────────────────┘   └───────────────────┘
```

### The Primary Host
The **Primary Host** is the employee who initiates the visitor invitation or owns the associated meeting reservation.
- **Accountability**: The primary host remains the legal owner of the visit in security logs and compliance audits.
- **Responsibilities**: Ensures the guest has pre-registered, completed required NDAs, and is supervised according to company policy.

### The Co-host
**Co-hosts** are designated colleagues who share visitor stewardship.
- **Operational Redundancy**: When a visitor checks in at a lobby kiosk, **both the primary host and all co-hosts** receive simultaneous notifications.
- **Access Rights**: Co-hosts have full visibility into the invitation details, guest status, and badge permissions via Employee Center and Now Mobile.
- **Escort Privileges**: Any designated co-host can sign off on the visitor's arrival and escort them through secure security portals.

---

## Why Organizations Rely on Co-hosts

Co-hosting isn't just a convenience—it is vital in several high-frequency business patterns:

### 1. Panel & Loop Job Interviews
An applicant visits for a five-hour interview loop with five different interviewers. 
- The HR Recruiter is the **Primary Host**.
- The five team interviewers are added as **Co-hosts**.
- As the candidate moves from room to room, each interviewer can see the candidate's real-time check-in status and badge number without messaging HR.

### 2. Executive Briefings & Client Pitches
An Account Executive invites seven external executives. Adding the Systems Engineer, Customer Success Director, and Regional VP as co-hosts ensures that if the Account Executive is wrapping up another call, any co-host can greet the clients at the elevator.

### 3. Specialized Contractor & Facility Operations
A third-party HVAC vendor arrives to service building chillers. The Workplace Facilities Director is the primary host, but the On-duty Shift Engineer is the co-host who physically escorts the technicians to the mechanical roof space.

---

## Technical Data Model & Mechanics

In ServiceNow WSD, co-hosts are managed through related reference structures connected to the main invitation record:

```
[sn_wsd_visitor_invitation]
      ├── sys_id
      ├── visitor (Reference -> sn_wsd_visitor_visitor)
      ├── host (Reference -> sys_user) [Primary Host]
      ├── building / floor / room
      └── state (invited, checked_in, in_progress, completed)
            │
            ▼ 1:N
[sn_wsd_visitor_co_host] (M2M / Child Table)
      ├── invitation (Reference -> sn_wsd_visitor_invitation)
      ├── co_host (Reference -> sys_user)
      └── notification_preference (All, Emergency Only, Arrival Only)
```

### Access Control Lists (ACLs) & Security
ServiceNow applies scoped ACLs to ensure co-hosts enjoy appropriate privileges:
- **Read ACL**: Grants read access to `sn_wsd_visitor_invitation` if `current.host == gs.getUserID() || gs.getUser().isMemberOf(current.co_hosts)`.
- **Write ACL**: Allows co-hosts to update notes, modify expected arrival times, and acknowledge visitor arrival.

### Flow Designer Dispatch Logic
When a guest arrives and triggers the kiosk check-in event:

```
[Trigger: Visitor Kiosk Check-In]
           │
           ▼
[Look Up Invitation Record]
           │
           ├──► [Action 1: Send MS Teams / Slack Card to Primary Host]
           │
           └──► [Action 2: For Each Co-Host in sn_wsd_visitor_co_host]
                     │
                     └──► [Send Push Notification & Actionable Card]
```

### Scripted Example: Adding Co-hosts Programmatically

```javascript
// Function to add a co-host to an existing invitation
function addVisitorCoHost(invitationSysId, coHostUserSysId) {
    var grCoHost = new GlideRecord('sn_wsd_visitor_co_host');
    grCoHost.addQuery('invitation', invitationSysId);
    grCoHost.addQuery('co_host', coHostUserSysId);
    grCoHost.query();
    
    if (!grCoHost.hasNext()) {
        grCoHost.initialize();
        grCoHost.invitation = invitationSysId;
        grCoHost.co_host = coHostUserSysId;
        var insertedId = grCoHost.insert();
        gs.info('Added co-host: ' + coHostUserSysId + ' to invitation: ' + invitationSysId);
        return insertedId;
    } else {
        gs.info('User is already configured as a co-host.');
        return null;
    }
}
```

---

## Co-host Experience in Employee Center & Mobile

Both primary hosts and co-hosts interact with a unified interface:

1. **Now Mobile / Push Alerts**:
   *"Your visitor Marcus Brody has arrived at Reception 2. Tap to acknowledge."*
   The first host to tap *"I'm on my way"* updates the record status to `Host Acknowledged`. The other co-hosts see an immediate update: *"Jane Smith is escorting the guest."*
2. **Actionable Teams & Slack Cards**:
   Interactive buttons allow co-hosts to:
   - **Accept & Greet**: *"I will come down to the lobby."*
   - **Delegate**: *"Please direct Marcus to Conference Room 4B; I am already there."*
   - **Offer Refreshments**: Trigger a workplace services task for coffee/water delivery.

---

## Real-World Implementation Scenario

**The Customer:** Horizon Aerospace Technologies, a defense and aerospace contractor.

**The Challenge:**
- Stringent security regulations mandate that all visiting foreign dignitaries and government evaluators be accompanied by an authorized internal escort **at all times**.
- If a primary host was called into a classified briefing, visitors were trapped in security anterooms because no other employee had clearance to sign for them.

**The Solution:**
- Configured mandatory **Co-hosts** for all visits classified as *Audit*, *Government*, or *Security Sensitive*.
- Integrated with **Workplace Core Neighborhoods**: The primary host selects their project team, and ServiceNow automatically suggests cleared co-hosts based on department and physical floor presence.
- Deployed multi-party Flow Designer alerts: If the primary host does not acknowledge check-in within 3 minutes, an automated SMS and Teams chime escalates to designated co-hosts.

**The Results:**
- Eliminated lobby delays for high-ranking government officials.
- 100% compliance with continuous escort regulations, passing rigorous defense security audits with zero non-conformance citations.

---

## Key Takeaways

1. **Co-hosts** eliminate single points of failure in visitor management, ensuring guests are never stranded in the lobby.
2. Co-hosts receive identical real-time arrival notifications (Teams, Slack, SMS, Push) as primary hosts.
3. Any authorized co-host can acknowledge, greet, and escort the visitor, updating the audit trail in real time.
4. Co-hosting is essential for multi-stage interviews, executive customer visits, and technical maintenance teams.
