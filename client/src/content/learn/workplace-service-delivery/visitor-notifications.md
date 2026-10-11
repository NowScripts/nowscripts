# Visitor Notifications and Alerts

In enterprise visitor management, a delay of five minutes feels like an eternity. When a VIP client or interview candidate stands waiting in a corporate foyer, every minute without an update erodes their confidence in your organization.

At the same time, workplace hosts can't be expected to stare at a reception camera or check their email inbox every 30 seconds.

**Visitor Notifications and Alerts** in ServiceNow Workplace Service Delivery (WSD) form the real-time nervous system of your workplace. By leveraging multi-channel delivery—**Microsoft Teams**, **Slack**, **SMS**, **Push Notifications**, and **Workplace Central**—the platform ensures the right people receive the right information at the exact right moment.

---

## Multi-Channel Notification Ecosystem

ServiceNow avoids relying on a single channel. Instead, it dispatches notifications dynamically based on user preferences, urgency, and workplace context:

```
                      ┌─────────────────────────────────┐
                      │    VISITOR CHECK-IN EVENT       │
                      │    (Kiosk or Reception Desk)    │
                      └────────────────┬────────────────┘
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           ▼                           ▼                           ▼
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│  COLLABORATION HUBS │     │    MOBILE & SMS     │     │  WORKPLACE CENTRAL  │
│  • MS Teams Cards   │     │  • Now Mobile Push  │     │  • Reception Audio  │
│  • Slack Messages   │     │  • Twilio SMS       │     │  • Security Banner  │
│  • Actionable Forms │     │  • WhatsApp Alerts  │     │  • Badge Status     │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘
```

### 1. Collaboration Hubs (Microsoft Teams & Slack)
Most employees spend their working hours inside chat platforms. When a visitor arrives, ServiceNow sends an **Interactive Actionable Card** directly to the host's direct messages. The host can acknowledge arrival with a single click without opening a browser tab.

### 2. Mobile Push & SMS (Now Mobile & Twilio)
If a host is away from their desk walking between buildings, an interactive **Now Mobile push alert** or **SMS text** arrives on their smartphone.

### 3. Workplace Central (Receptionist & Security Desks)
For front desk teams and security personnel, real-time desktop banners flash in **Workplace Central**, highlighting VIP arrivals, foreign national sign-ins, or security flags.

---

## Key Notification Touchpoints & Workflows

ServiceNow orchestrates communications across the entire arc of the visit:

### Touchpoint 1: The Pre-Arrival Welcome (Visitor)
- **Delivered To**: External Guest (Email & SMS)
- **Timing**: 48 hours and 2 hours prior to scheduled visit.
- **Content**: Meeting agenda, host details, parking instructions, encrypted QR code check-in pass, and digital NDA link.

### Touchpoint 2: Host Arrival Alert (Host & Co-hosts)
- **Delivered To**: Primary Host and Co-hosts (Teams, Slack, Mobile Push)
- **Timing**: Instantly upon kiosk QR code scan.
- **Content**: Visitor's name, company, photo captured at kiosk, check-in lobby, and one-click action buttons:
  - `[ I'm on my way down ]`
  - `[ Please send them to Room 402 ]`
  - `[ Running 5 mins late — offer coffee ]`

### Touchpoint 3: Guest Delay Reassurance (Visitor)
- **Delivered To**: External Guest (Lobby Screen & SMS)
- **Timing**: Triggered when host clicks *"Running 5 mins late"*.
- **Content**: *"Welcome Alex! Sarah Connor has been notified of your arrival and is heading down to meet you shortly."*

### Touchpoint 4: Security & Overstay Alerts (Security & Facility Marshals)
- **Delivered To**: Facility Security Dispatch (Workplace Central & High-Priority Notification)
- **Timing**: When an unescorted visitor enters an unauthorized zone or remains on-site 60 minutes past their scheduled checkout time.

---

## Interactive Microsoft Teams Actionable Card

Here is an example of the Adaptive Card payload dispatched to Microsoft Teams via Flow Designer when a visitor checks in:

```json
{
  "type": "AdaptiveCard",
  "version": "1.4",
  "body": [
    {
      "type": "TextBlock",
      "text": "👋 Your Visitor Has Arrived!",
      "weight": "Bolder",
      "size": "Medium",
      "color": "Good"
    },
    {
      "type": "ColumnSet",
      "columns": [
        {
          "type": "Column",
          "width": "auto",
          "items": [
            {
              "type": "Image",
              "url": "https://instance.service-now.com/sys_attachment.do?sys_id=e9281a7b0...",
              "size": "Medium",
              "style": "Person"
            }
          ]
        },
        {
          "type": "Column",
          "width": "stretch",
          "items": [
            {
              "type": "TextBlock",
              "text": "Elena Rostova",
              "weight": "Bolder"
            },
            {
              "type": "TextBlock",
              "text": "Cyberdyne Systems | Enterprise Client",
              "isSubtle": true,
              "spacing": "None"
            },
            {
              "type": "TextBlock",
              "text": "📍 Lobby: HQ Tower East (1st Floor Reception)",
              "spacing": "Small"
            }
          ]
        }
      ]
    }
  ],
  "actions": [
    {
      "type": "Action.Submit",
      "title": "🚶 On My Way Down",
      "data": {
        "action": "acknowledge_arrival",
        "invitation_id": "9a72b04f1b821110a..."
      }
    },
    {
      "type": "Action.Submit",
      "title": "🏢 Direct to Meeting Room",
      "data": {
        "action": "send_to_room",
        "invitation_id": "9a72b04f1b821110a..."
      }
    }
  ]
}
```

---

## Proactive AI Alerts with Otto (Now Assist for WSD)

In the latest ServiceNow releases, **Otto AI** enhances visitor communications with context-aware intelligence:

> [!NOTE]
> **Otto Conversational Routing**: Instead of sending dry, robotic notification blasts, Otto parses contextual meeting details. If a visitor is marked as a *C-level Executive*, Otto automatically alerts executive protection teams and queues front-row parking without manual intervention.

- **Smart Host Detection**: If Otto detects that the host's calendar shows they are currently on a Zoom call scheduled to end in 3 minutes, Otto notifies the guest: *"Sarah is concluding her previous meeting and will be with you in 3 minutes."*
- **Consolidated Batch Alerts for Events**: For large training classes or all-hands summits, Otto groups 40 simultaneous arrivals into a clean summary card for the instructor rather than flooding their inbox with 40 individual chimes.

---

## Real-World Implementation Scenario

**The Customer:** Apex Global Media & Entertainment, operating production studios and executive offices in Los Angeles.

**The Challenge:**
- Studio lots host top-tier creative talent, producers, and external production crews daily.
- High-profile guests were frequently kept waiting at the security entrance gates because hosts were on active film sets with restricted phone access.
- Receptionists spent up to 3 hours a day manually dialing internal landlines to track down hosts.

**The Solution:**
1. Configured multi-tier **Visitor Notifications**: check-in events simultaneously alert the host on Microsoft Teams, Now Mobile, and SMS.
2. Implemented **Executive Assistant Escalation**: If the primary host does not acknowledge within 2 minutes, Flow Designer automatically routes the notification to the host's executive assistant and the floor reception desk.
3. Enabled **SMS two-way messaging for VIP guests**: Guests can text *"Arrived at Gate 4"* to automatically update their check-in status and notify the studio golf-cart concierge.

**The Results:**
- Host greeting time decreased from **9 minutes** to **under 90 seconds**.
- 100% elimination of manual receptionist phone tracking.
- Elevated VIP guest satisfaction scores from **68% to 98%**.

---

## Key Takeaways

1. Modern visitor notifications must be **multi-channel**—integrating Microsoft Teams, Slack, SMS, Push, and Workplace Central.
2. **Actionable cards** allow hosts to acknowledge arrivals, delegate reception, and dispatch instructions in a single click.
3. Automated time-based triggers keep guests informed before, during, and after their visits.
4. **Otto AI** brings contextual awareness to visitor alerts, automatically handling VIP routings and host calendar conflicts.
