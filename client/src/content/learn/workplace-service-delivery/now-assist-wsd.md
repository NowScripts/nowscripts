# Now Assist for Workplace Service Delivery

Generative AI is revolutionizing how employees interact with the physical workplace and how facilities teams maintain complex corporate campuses. In ServiceNow, **Now Assist for Workplace Service Delivery (WSD)** embeds purpose-built GenAI capabilities directly into the workplace experience.

Instead of navigating rigid service catalog forms or scrolling through dense floor plans, employees can converse naturally to secure spaces, locate teammates, and submit facility requests. Concurrently, workplace agents and technicians benefit from automated ticket summaries, intelligent diagnostic suggestions, and auto-generated resolution notes.

---

## 1. Core Now Assist Capabilities for WSD

Now Assist for WSD spans both employee-facing self-service and agent-facing operational workflows:

```mermaid
flowchart TD
    subgraph Employee Experience
        E1["Conversational Booking\n('Find me a desk near Sarah tomorrow')"]
        E2["Semantic Knowledge Q&A\n('What is the guest parking policy?')"]
        E3["Interactive Voice / Chat Work Requests"]
    end
    
    subgraph Now Assist Engine
        G["Now Assist GenAI Controller\n(Domain LLM + WSD Grounding)"]
    end
    
    subgraph Workplace Operations & Agents
        A1["Case Summarization\n(Instant multi-turn incident synthesis)"]
        A2["Resolution Notes Generation\n(Structured handoff & closure notes)"]
        A3["Smart Dispatch Recommendations"]
    end

    E1 --> G
    E2 --> G
    E3 --> G
    G --> A1
    G --> A2
    G --> A3
```

### 1. Conversational Space Discovery & Booking
Through Virtual Agent powered by Now Assist, users describe their spatial needs in free-form language:
- *"I'm hosting three clients on Thursday afternoon at the London office. Book a conference room with video conferencing and submit a visitor badge pre-registration."*
Now Assist extracts parameters (date, time, location, capacity, amenities), checks real-time availability via `sn_wsd_rsv_reservation`, executes the booking, and triggers visitor registration.

### 2. Workplace Case Summarization
Facilities cases often involve multiple updates: employee reports, technician comments, vendor quotes, and parts updates. Now Assist produces an executive 3-bullet summary instantly when a technician opens the case, eliminating the need to read lengthy activity streams.

### 3. Contextual Knowledge Search & Q&A
When an employee asks, *"Can I bring my dog to the Denver office on Fridays?"*, Now Assist doesn't just return a list of ten document links. It reads the Denver Campus Pet Policy article, extracts the answer, cites the policy version, and presents a direct, friendly response.

### 4. Resolution Notes Drafting
Upon resolving a facility ticket, technicians tap a single button. Now Assist analyzes the work performed, replaced parts, and logs, drafting a clean, professional resolution summary for the employee and CMDB audit trail.

---

## 2. Technical Architecture & Prompt Grounding

Now Assist operates on top of the **Generative AI Controller**, leveraging fine-tuned ServiceNow domain-specific LLMs with strict role-based data grounding.

```mermaid
sequenceDiagram
    participant User as Employee / Agent
    participant VA as Virtual Agent / Workspace
    participant GAC as Generative AI Controller
    participant WSD as WSD Tables & KB
    participant LLM as ServiceNow LLM

    User->>VA: "Desk with dual monitors near Marketing on Fl 3"
    VA->>GAC: Execute Skill: wsd_space_search
    GAC->>WSD: Query Spaces (Parent=Fl 3, Department=Marketing, Amenity=Dual Monitor)
    WSD-->>GAC: Available: Space 304, Space 312
    GAC->>LLM: Generate natural conversational recommendation
    LLM-->>GAC: Formatted suggestions with booking actions
    GAC-->>VA: Interactive choice cards
    VA-->>User: Displays spaces with one-click reserve buttons
```

### Guardrails and Enterprise Grounding
- **Role-Based Visibility:** Now Assist respects ServiceNow Access Control Lists (ACLs). A standard employee cannot query executive-only boardrooms or restricted lab spaces.
- **Zero Data Leakage:** Generative AI interactions remain within the customer's dedicated instance boundary; proprietary building plans and employee schedules are never used to train public models.

---

## 3. Configuring a Workplace Case Summarization Skill

ServiceNow administrators can customize prompt definitions and trigger conditions under **Now Assist Workspace > Skill Configurator**.

### Sample Prompt Template Definition
```yaml
# Skill: Workplace Case Summarization
# Context Table: sn_wsd_oper_workplace_case

System Prompt:
  "You are an expert facilities management AI assistant. Summarize the following workplace case
  for the incoming facility technician. Highlight: (1) The core physical problem,
  (2) Specific location details, (3) Actions attempted so far, and (4) Urgency/safety impact."

Input Variables:
  - Case Number: {{current.number}}
  - Short Description: {{current.short_description}}
  - Space: {{current.space.name}}
  - Location: {{current.location.full_name}}
  - Activity Stream: {{current.work_notes.getJournalEntry(5)}}

Output Format:
  - Issue: Brief summary
  - Location: Building / Floor / Space
  - Action History: Key attempts
  - Safety Warning: Highlight any electrical, water, or ergonomic hazard
```

---

## 4. Real-World Scenario: Emergency Facility Remediation

### The Incident
On a freezing January morning at a major regional corporate center, a water pipe burst in the ceiling plenum above the 3rd-floor engineering bullpen, affecting 12 workstations and threatening server closets.

### How Now Assist Accelerated Response
1. **Immediate Multi-Source Synthesis:** Over 15 frantic employees logged chat messages and mobile tickets within four minutes. Now Assist clustered the incoming inquiries, identified the common root cause, and auto-generated a parent Workplace Incident Case.
2. **Instant Executive Briefing:** When the Facilities Director opened the incident, Now Assist delivered a 3-second summary: *"Major pipe rupture above Floor 3 West bullpen. Water flowing near electrical risers. 12 workstations flooded. Server room adjacent. Priority: Critical."*
3. **Automated Neighborhood Rerouting:** With one prompt from the operations lead (*"Reroute affected Floor 3 West workers to available desks"*), Now Assist coordinated with the WSD reservation engine to find 12 adjacent free workstations on Floor 4 and pushed re-assignment notifications to the employees.
4. **Post-Incident Resolution:** Once repaired, Now Assist drafted the comprehensive insurance and remediation report based on technician time entries and contractor invoices.

```mermaid
pie title Remediation Time Spent (Comparison)
    "Legacy Manual Triage & Rerouting (180 mins)" : 75
    "Now Assist Automated Triage (45 mins)" : 25
```

---

## 5. Best Practices for Deploying Now Assist in WSD

> [!TIP]
> **Curate Workplace Knowledge First:** Generative AI answers are only as good as the underlying documentation. Before enabling semantic Q&A, audit and publish up-to-date Workplace Knowledge articles covering amenities, parking, cafeteria hours, and guest check-in rules.

- **Enable Human-in-the-Loop for Work Orders:** Configure Now Assist to propose resolutions, but require technicians to confirm or edit before final ticket closure.
- **Track Skill Adoption Analytics:** Use the Now Assist Admin Dashboard to evaluate user acceptance rates, thumbs up/down feedback, and token consumption metrics.
- **Continuously Refine Synonyms:** Ensure space terminology is mapped in the NLU dictionary (e.g., "boardroom", "conference room", "all-hands area", "zoom room").
