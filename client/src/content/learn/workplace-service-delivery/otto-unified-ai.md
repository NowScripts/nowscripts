# Otto — ServiceNow's Unified AI Experience Brand

As enterprises advanced through initial generative AI deployments, organizations frequently ended up with fragmented "islands of AI"—a chatbot for HR, an assistant for IT tickets, and a separate tool for desk booking. 

**Otto** represents ServiceNow's unified AI experience brand and autonomous agent architecture. In the modern platform era, Otto synthesizes conversational intelligence, multi-agent orchestration, and predictive analytics into a singular, proactive digital colleague. Within **Workplace Service Delivery (WSD)**, Otto transforms the workplace from a passive physical container into an active, intelligent environment that anticipates employee needs and optimizes facilities autonomously.

---

## 1. From Reactive Bots to Proactive Autonomous AI

Traditional workplace chatbots were strictly reactive: an employee had to open a portal, remember commands, and initiate every step. **Otto** operates proactively, continuously monitoring calendar signals, spatial sensors, and organizational context to intervene helpfully before issues arise.

```mermaid
flowchart LR
    subgraph Legacy Bot (Reactive)
        A1["Employee notices problem"] --> A2["Opens portal / chat"]
        A2 --> A3["Fills out form"]
        A3 --> A4["Waits for agent triage"]
    end
    
    subgraph Otto AI (Proactive & Autonomous)
        B1["Continuous Environmental Telemetry\n& Calendar Intelligence"] --> B2["Autonomous Evaluation\n(Cross-Domain Context)"]
        B2 --> B3["Proactive Intervention\n(Rebooks, Pre-conditions, Dispatches)"]
        B3 --> B4["Employee simply confirms"]
    end
```

### Key Differences: Now Assist vs. Otto
| Dimension | Now Assist (Domain Generative AI) | Otto (Unified Autonomous AI) |
| :--- | :--- | :--- |
| **Engagement Model** | Reactive (prompt-driven by user) | Proactive & autonomous (triggered by events, patterns, calendar) |
| **Scope** | Scoped module capabilities (e.g., WSD case summary) | Cross-enterprise orchestration (WSD + HRSD + ITSM + Facilities) |
| **Agency** | Proposes drafts and textual answers | Authorized to execute complex multi-step actions autonomously |
| **Interface** | Text chat box and workspace widgets | Multimodal (Voice, spatial map overlays, proactive push cards) |

---

## 2. How Otto Operates in Workplace Service Delivery

Otto bridges physical campus infrastructure with digital workplace scheduling through four specialized capabilities:

```mermaid
flowchart TD
    O["Otto Unified AI Core"]
    O --> C1["Proactive Day Planning\n(Team Collocation & Commute)"]
    O --> C2["Autonomous Conflict Arbitrator\n(Smart Room & Desk Swaps)"]
    O --> C3["Environmental Climate Pre-conditioning\n(Smart HVAC & Lighting)"]
    O --> C4["Cross-Domain Onboarding Concierge\n(Badge + Desk + Laptop + Locker)"]
```

### 1. Proactive Day Planning & Team Collocation
Otto analyzes an employee's upcoming commitments:
- *"I noticed your product team has 4 members visiting the Chicago hub this Wednesday. I have reserved 4 adjacent ergonomic desks in the West Neighborhood and booked the Innovation Lab for your 2:00 PM design review. Would you like me to hold an EV charging spot in the garage as well?"*

### 2. Autonomous Conflict Resolution
When a CEO or VP needs an urgent 12-person boardroom occupied by an internal sprint team, Otto doesn't trigger panic or double-booking errors. Otto autonomously:
- Identifies an equivalent open room on an adjacent floor.
- Relocates the internal sprint team's reservation seamlessly.
- Updates all participants' Outlook/Teams calendar links.
- Sends an apology voucher (e.g., campus coffee credit) to the relocated team with a polite explanation.

### 3. Environmental Pre-Conditioning (Sensory Integration)
By interfacing with building automation systems (BMS), Otto checks room capacities before large meetings. If 35 people are scheduled in Room 4A at 10:00 AM, Otto instructs the HVAC system to pre-cool the space at 9:40 AM, avoiding the temperature spike and CO2 buildup common in packed meeting spaces.

### 4. Cross-Domain New Hire Journey
On an employee's first day, Otto coordinates across HRSD, ITSM, and WSD:
- HR verifies onboarding completion.
- ITSM prepares the laptop and security dongle.
- WSD provisions a welcome desk, assigns an automated locker in the employee's neighborhood, and issues a mobile building badge to their Apple/Google Wallet.

---

## 3. Architecture: The Otto Multi-Agent Mesh

Otto operates via a cooperative multi-agent mesh where specialized sub-agents coordinate via secure message channels and platform APIs:

```mermaid
sequenceDiagram
    participant User as Employee
    participant Otto as Otto Orchestrator
    participant SpaceAgent as WSD Space Agent
    participant CalAgent as Calendar / O365 Agent
    participant FMAgent as Facilities & IoT Agent

    User->>Otto: "Host client design sprint Thursday in Denver"
    Otto->>SpaceAgent: Inquire: High-capacity collaborative space
    SpaceAgent-->>Otto: Available: Alpine Suite (Cap: 16, Digital Whiteboards)
    Otto->>CalAgent: Check participant availability & send holds
    Otto->>FMAgent: Schedule catering delivery & pre-event wipe-down
    FMAgent-->>Otto: Work orders created (Custodial & Catering)
    Otto-->>User: "Everything is set: Alpine Suite reserved, catering notified, calendars updated."
```

### Enterprise Trust and Boundary Control
- **Context Boundaries:** Otto is strictly bound to organizational tenancy. Sensitive executive meeting titles (e.g., "M&A Project Falcon Briefing") are masked to prevent inadvertent disclosure during space allocation.
- **Explainability:** Every action taken autonomously by Otto is accompanied by an audit trail explaining *why* the action occurred (e.g., *"Desk reassigned due to HVAC repair in Zone B"*).

---

## 4. Real-World Scenario: Autonomous All-Hands Summit Coordination

### The Event
A technology firm hosted an all-hands product summit across its London and Dublin offices, involving 450 hybrid attendees, external keynote speakers, and executive board members.

### How Otto Handled Execution
1. **Pre-Event Alignment (T-minus 48 hours):**
   - Otto scanned RSVPs against physical floor capacities. Detecting that London RSVPs exceeded physical seated capacity by 14%, Otto automatically opened secondary overflow partitions on Floor 2 and routed AV broadcast feeds to those displays.
2. **Visitor & Security Check-In (Event Day 08:30 AM):**
   - Keynote guests arrived; Otto triggered instant host arrival notifications via Teams and issued NFC guest badges directly to guests' mobile phones.
3. **Mid-Day Dynamic Cleaning & Refreshments:**
   - Otto monitored break schedules and footfall counters in the dining hall, signaling catering staff 10 minutes before the session let out to replenish coffee urns and hot buffet trays.
4. **Post-Event Decommissioning:**
   - Released partitions, generated sanitization work orders, and powered down lighting and AV displays in vacated zones, saving 18% in weekend energy overhead.

```mermaid
pie title Administrative Time Saved by Otto
    "Manual Room Rebalancing (12 hrs)" : 35
    "Catering & Vendor Coordination (8 hrs)" : 25
    "Badge & Security Processing (7 hrs)" : 20
    "HVAC & AV Adjustments (7 hrs)" : 20
```

---

## 5. Summary & Strategic Impact

Otto represents the convergence of generative intelligence and autonomous physical operations. By unifying the employee experience across IT, HR, and Facilities into a single conversational and proactive presence, Otto eliminates organizational silos and transforms the corporate workplace into an intuitive, self-optimizing environment.
