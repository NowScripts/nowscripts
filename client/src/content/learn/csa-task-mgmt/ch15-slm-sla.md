## What is Service Level Management (SLM)?
Service Level Management (SLM) is a process used in ServiceNow to ensure that service providers meet the agreed-upon levels of service with their customers. It helps track performance, monitor resolution times, and guarantee customer satisfaction.

In simpler terms: **SLM is how we make sure tickets are resolved on time.**

---

## What is an SLA (Service Level Agreement)?
An **SLA** is a formal commitment between a service provider and a client. It defines the expected level of service, specifically focusing on **time**.

For example:
* *Priority 1 (Critical) Incidents must be resolved within 4 hours.*
* *Priority 4 (Low) Incidents must be resolved within 3 days.*

### The Three Types of Agreements
| Type | Full Name | Who is it between? | Example |
|---|---|---|---|
| **SLA** | Service Level Agreement | IT and the Customer (External) | "We will fix the customer's laptop in 2 days." |
| **OLA** | Operational Level Agreement | Internal IT teams (Internal) | "The Network team will fix the router for the Helpdesk in 4 hours." |
| **UC** | Underpinning Contract | IT and a 3rd Party Vendor | "Dell will replace the broken hard drive within 24 hours." |

---

## How SLAs Work in ServiceNow
When a ticket is created (e.g., an Incident), ServiceNow attaches an **SLA Definition** to it. 
This SLA runs a timer in the background called the **Task SLA**.

### The 4 Conditions of an SLA Definition
To configure an SLA in ServiceNow, you must define four key conditions:

1. **Start Condition:** When should the timer begin? *(Example: When an Incident is created and State = In Progress)*
2. **Pause Condition:** When should the timer stop temporarily? *(Example: When State = Awaiting Caller, we pause the timer because we are waiting for the user).*
3. **Resume Condition:** When should the paused timer start ticking again? *(Example: When the user replies and State goes back to In Progress).*
4. **Stop Condition:** When is the SLA successfully met? *(Example: When State = Resolved).*

---

## SLA Timings and Schedules
SLA timers don't always run 24/7. They use **Schedules** to determine working hours.
* **8x5 Schedule:** The timer only ticks 8 hours a day, 5 days a week (Monday to Friday, 9 AM to 5 PM). If a ticket is created on Friday at 4 PM with a 4-hour SLA, it will breach on Monday at 12 PM (not Friday night).
* **24x7 Schedule:** The timer ticks non-stop, including weekends and holidays. Used for critical P1 issues.

## Breaches and Escalations
If a ticket is not resolved within the SLA time limit, it **Breaches**.
ServiceNow can send automatic warning emails (Escalations) before the breach happens:
* **50% of SLA time elapsed:** Send a warning email to the Assignee.
* **75% of SLA time elapsed:** Send an urgent email to the Assignee and their Manager.
* **100% of SLA time elapsed:** Ticket breaches! Notify the IT Director.

### Retroactive Start
Sometimes an SLA should start from the moment the ticket was *created*, not when the SLA was *attached*. 
**Retroactive Start** is a checkbox that allows the SLA timer to calculate its start time based on a previous event (like the `Opened` or `Created` date field) instead of the exact moment the SLA conditions were met.
