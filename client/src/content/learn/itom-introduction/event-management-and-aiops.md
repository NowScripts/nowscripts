# Event Management & AIOps

### Introduction

A large company might receive 50,000 monitoring signals every hour. A server reports high CPU. A disk reports low space. A network device reports a dropped link. A database reports slow queries. A cloud service reports an API error.

Most of these signals are duplicates, expected background activity, or symptoms of the same underlying problem. If every signal became a ticket, the operations team would drown.

**Event Management** turns this stream of raw signals into a smaller set of meaningful alerts. **AIOps** adds correlation and machine learning so teams can find the likely cause faster and focus on the incidents that matter.

In this lesson, you will learn the difference between events, alerts, and incidents, how the event pipeline works, how noise reduction helps, and where AIOps fits.

---

### Lesson overview

This lesson covers:

- Events, alerts, and incidents
- The event management pipeline
- Event sources and connectors
- Event rules and alert creation
- Deduplication, grouping, and suppression
- Alert-to-incident automation
- What AIOps adds
- Metrics for measuring noise reduction

---

### Events, alerts, and incidents

These three terms are often confused. A clear mental model helps.

| Term | What it is | Example |
| --- | --- | --- |
| **Event** | A raw signal from a monitoring tool or device | "CPU usage on `web-01` is 96%." |
| **Alert** | A meaningful condition created from one or more events | "Web server `web-01` is under sustained CPU pressure." |
| **Incident** | A tracked piece of work with ownership and process | "Checkout service is slow. Investigate and restore." |

A simple way to remember the difference:

- Events are **what happened**.
- Alerts are **what matters**.
- Incidents are **what we do about it**.

Not every event becomes an alert. Not every alert becomes an incident. The goal is to make those transitions deliberate, not automatic for every signal.

> [!NOTE]
> An alert is not automatically an incident. A short CPU spike may clear itself. A planned maintenance event may be expected. Event rules and alert policies decide when human work is actually needed.

---

### The event management pipeline

A typical pipeline looks like this:

```text
Monitoring tools and devices
        ↓
Event connectors and integrations
        ↓
Event rules and processing
        ↓
Alerts
        ↓
Correlation and grouping
        ↓
Incident creation or automation
```

#### 1. Event sources

Events can come from many places:

- Infrastructure monitoring tools
- Application performance monitoring tools
- Network monitoring systems
- Cloud provider monitoring services
- Log analytics platforms
- SNMP traps
- Custom scripts and webhooks

#### 2. Event connectors

A **connector** receives events from a source and brings them into ServiceNow. Some connectors are built in; others use IntegrationHub or custom REST APIs.

#### 3. Event rules

**Event rules** decide how incoming events are processed. They can:

- Map source fields to ServiceNow fields
- Set severity
- Add CI or service context
- Suppress duplicate or expected events
- Transform the event before it becomes an alert

#### 4. Alerts

When an event meets the criteria, ServiceNow creates or updates an **alert**. The alert is the operational object that teams investigate.

#### 5. Correlation and grouping

Related alerts can be grouped so that one investigation covers the whole condition. For example, twenty alerts from the same failed switch can become one group.

#### 6. Incident creation or automation

A high-severity alert can create an incident automatically, trigger a notification, or launch a remediation workflow.

---

### Event fields that matter

Most event integrations map source data into a common set of fields. Important fields include:

| Field | Why it matters |
| --- | --- |
| **Source** | Which tool or system sent the event |
| **Node** | Which device or host is involved |
| **Type** | The kind of event, such as CPU, disk, or availability |
| **Severity** | How serious the condition is |
| **Resource** | The specific component, such as a filesystem or interface |
| **Description** | A human-readable summary |
| **Metric name** | The measurement being reported |
| **Timestamp** | When the event occurred |

Accurate field mapping is essential. If the node is missing, the alert cannot be linked to a CI. If the severity is wrong, the alert may be ignored or escalated incorrectly.

---

### Deduplication

**Deduplication** removes repeated events that describe the same condition.

Imagine a monitoring tool sends the same "disk 92% full" event every minute. Without deduplication, the system would create 60 alerts per hour for one disk. With deduplication, it creates one alert and updates it as new events arrive.

Deduplication usually uses a key built from fields such as:

- Source
- Node
- Type
- Resource
- Metric

The exact key depends on the integration and the desired behavior.

> [!TIP]
> If alert volume is too high, check whether deduplication keys are too specific. Including a timestamp or a free-text description in the key can prevent matching and create a new alert for every event.

---

### Grouping and correlation

**Grouping** combines related alerts into a single unit for investigation.

**Correlation** goes further by using relationships and timing to infer that alerts share a cause.

For example:

- Alerts fire on twelve servers in the same rack.
- The servers all lose network connectivity at the same time.
- The CMDB shows they all connect through the same switch.
- Correlation groups the alerts under the switch and identifies it as the likely common dependency.

This is much more useful than twelve separate investigations.

Correlation can use:

- CI relationships from the CMDB
- Service maps
- Time proximity
- Shared network or application dependencies
- Historical patterns

---

### Suppression and maintenance windows

Sometimes an alert is expected and should not create work.

**Suppression** prevents alerts from being created or escalated under defined conditions. Examples:

- A planned maintenance window
- A known issue with an approved workaround
- A test environment that is intentionally offline
- A redundant component that is safely failed over

Suppression should be time-bound and auditable. Permanent suppression hides real problems.

> [!WARNING]
> Suppression is not the same as fixing the cause. If an alert is suppressed forever, the underlying issue may grow until it affects a service. Use suppression for known, temporary, or planned conditions, and review it regularly.

---

### Alert-to-incident automation

When an alert requires human work, ServiceNow can create an incident automatically.

A good automation rule considers:

- **Severity:** only create incidents for alerts that meet the threshold.
- **Service impact:** prioritize alerts linked to critical business services.
- **Ownership:** assign the incident to the correct support group.
- **Duplication:** avoid creating a new incident for an alert already linked to an open incident.
- **Context:** attach the alert, affected CI, service map, and recent events.

Automation should reduce manual work, not create duplicate tickets. Test the rule with realistic alert volumes before enabling it in production.

---

### What AIOps adds

**AIOps** stands for artificial intelligence for IT operations. It uses data analysis and machine learning to improve how teams detect, group, and diagnose operational problems.

Beginner-level AIOps capabilities include:

| Capability | What it does |
| --- | --- |
| **Alert grouping** | Groups related alerts based on patterns and topology |
| **Anomaly detection** | Flags behavior that is unusual compared with a baseline |
| **Noise reduction** | Learns which alerts are repetitive or low value |
| **Root cause suggestions** | Points to a likely common dependency |
| **Predictive alerting** | Warns about conditions likely to cause an outage |

AIOps is not magic. It depends on good data: accurate CIs, useful relationships, consistent event fields, and a feedback loop where teams confirm or reject suggestions.

> [!NOTE]
> Start with clean event data and basic correlation before expecting advanced AIOps to work well. Machine learning cannot compensate for missing or incorrect CMDB context.

---

### Measuring success

Useful metrics for an event management program include:

- **Event volume:** how many events arrive per day
- **Alert volume:** how many alerts are created
- **Noise ratio:** how many alerts are duplicates or low value
- **Actionable alert rate:** the percentage of alerts that lead to useful action
- **Mean time to acknowledge:** how quickly teams respond
- **Mean time to resolve:** how quickly service is restored
- **Incident conversion rate:** how many alerts become incidents
- **Suppression accuracy:** whether planned suppressions match reality

Track these metrics over time. The goal is not zero alerts. The goal is a manageable set of meaningful alerts that lead to faster, better decisions.

---

### A real-world example

A company runs a payment platform with a database cluster, three application servers, and a load balancer.

At 10:15 AM, a storage system begins to fail. Within two minutes, monitoring sends:

- 18 disk latency events
- 12 database response-time events
- 9 application error-rate events
- 4 load balancer health-check failures

Event Management deduplicates the events and creates three alerts. Correlation groups them under the storage system because the CMDB shows that the database depends on it. The service map shows that the payment platform is affected.

One high-severity incident is created, with all three alerts linked and the affected service attached. The team replaces the failing storage path and restores service. Without correlation, they might have opened dozens of tickets and spent the first hour triaging symptoms.

---

### Try it yourself

Think about a monitoring tool you have used, or imagine one that watches a web application.

List:

1. Three events the tool might send
2. Which events are probably duplicates of each other
3. One event that should become an alert
4. One alert that should become an incident
5. One condition that should be suppressed during maintenance

Then explain how you would group the related alerts.

---

### Knowledge check

<details>
<summary>1. What is the difference between an event, an alert, and an incident?</summary>

An **event** is a raw signal from a monitoring source. An **alert** is a meaningful condition created after events are processed and grouped. An **incident** is a tracked piece of work with ownership and process.

</details>

<details>
<summary>2. What does deduplication do?</summary>

Deduplication removes repeated events that describe the same condition. It prevents one ongoing problem, such as a full disk, from creating a new alert every time the monitoring tool sends the same signal.

</details>

<details>
<summary>3. How does correlation help during an outage?</summary>

Correlation groups related alerts and can identify a common dependency, such as a shared switch or database. This helps the team investigate one likely cause instead of many separate symptoms.

</details>

<details>
<summary>4. Why should suppression be time-bound?</summary>

Permanent suppression can hide real problems. Time-bound suppression covers planned maintenance or known temporary conditions and then allows alerts to resume, so the team does not miss a new failure.

</details>

<details>
<summary>5. What data does AIOps depend on?</summary>

AIOps depends on accurate CMDB data, meaningful CI relationships, consistent event fields, sufficient history, and feedback from teams. Poor data leads to poor grouping and unreliable suggestions.

</details>

---

### Key takeaways

- Events are raw signals, alerts are meaningful conditions, and incidents are tracked work.
- Event rules map, filter, and transform events before alerts are created.
- Deduplication, grouping, and correlation reduce noise and reveal common causes.
- Suppression should be temporary, documented, and reviewed.
- Alert-to-incident automation must avoid duplicate tickets and include context.
- AIOps improves grouping and diagnosis, but only when the underlying data is trustworthy.
- Measure event volume, alert quality, and response times, not just alert counts.

---

### What's next

In the next lesson, you will look at the health data behind those events. You will learn how metrics, logs, thresholds, and dashboards work together to show whether a service is healthy, degraded, or unavailable.

---

### Additional resources

- [ServiceNow documentation: Event Management](https://docs.servicenow.com/)
- [ServiceNow documentation: AIOps](https://docs.servicenow.com/)
- [ServiceNow Community: Event Management](https://www.servicenow.com/community/)
