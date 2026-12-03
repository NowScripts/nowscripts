# Health & Performance Monitoring

### Introduction

A car dashboard does not show every sensor reading in the engine. It shows the few things a driver needs to make a decision: speed, fuel, temperature, and warning lights. If the engine temperature rises, a light appears before the engine is damaged.

Health and performance monitoring works the same way. A modern IT environment produces enormous amounts of data. The goal is not to display all of it. The goal is to show the right signals, at the right time, so someone can make a decision.

In this lesson, you will learn how metrics, logs, and events differ, how thresholds turn raw data into alerts, how dashboards communicate service health, and how to avoid alert fatigue.

---

### Lesson overview

This lesson covers:

- Metrics, logs, events, and traces
- Static, dynamic, and anomaly-based thresholds
- Service health indicators
- Dashboards and reports
- Monitoring integrations
- Availability calculations
- Alert fatigue and good alert design

---

### The four main types of monitoring data

Most monitoring tools work with four kinds of data. Knowing the difference helps you choose the right tool and ask the right question.

| Data type | What it is | Example question |
| --- | --- | --- |
| **Metric** | A numeric measurement over time | How much CPU is the server using? |
| **Log** | A timestamped text record of an event | What error did the application write at 10:15? |
| **Event** | A signal that something happened | The disk crossed 90% usage. |
| **Trace** | A record of a request's path through a system | Which service made the request slow? |

#### Metrics

Metrics are numbers: CPU usage, memory usage, disk latency, request rate, error rate, response time, queue depth. They are usually collected at regular intervals, such as every minute.

Metrics are good for trends and thresholds. A single CPU reading is not very useful. A CPU trend over an hour shows whether the system is under sustained pressure.

#### Logs

Logs are detailed records. They are essential for diagnosis because they often contain the exact error message, stack trace, or request ID.

Logs are high volume. A busy application can produce millions of lines per day. Good log management includes retention policies, indexing, and search.

#### Events

Events are signals that a condition occurred. They often come from thresholds or log patterns. Event Management, covered in the previous lesson, turns events into alerts.

#### Traces

Traces follow a request across services. They are especially useful in distributed applications where one user action touches many systems.

A trace can show that a checkout request spent 20 milliseconds in the web tier, 40 milliseconds in the payment service, and 4 seconds waiting on a database. That immediately narrows the investigation.

---

### Thresholds

A **threshold** is a boundary that defines when a metric is considered unhealthy.

There are three common types.

#### Static thresholds

A static threshold uses a fixed value.

Examples:

- CPU above 90% for 10 minutes
- Disk free space below 10%
- Response time above 2 seconds
- Error rate above 5%

Static thresholds are simple and predictable. They work well for resources with clear limits, such as disk space.

#### Dynamic thresholds

A dynamic threshold adjusts to the normal behavior of the system.

For example, a payroll application may normally use 70% CPU on month-end processing days. A static 90% threshold might be too noisy during that period. A dynamic threshold learns the normal pattern and alerts only when usage is unusual for that time and day.

Dynamic thresholds reduce false positives, but they require enough historical data and careful tuning.

#### Anomaly-based thresholds

Anomaly detection looks for behavior that is statistically unusual, even if it does not cross a fixed limit.

For example, a service that normally receives 100 requests per minute suddenly receives 1,000. That may be a legitimate marketing campaign, or it may be a runaway client. An anomaly detector can flag the change without a predefined threshold.

> [!NOTE]
> A threshold is a business decision as much as a technical one. "CPU above 90%" means nothing until you know which service is affected, how long the condition lasts, and what users experience.

---

### Good alert design

An alert should be **actionable**. If nobody can do anything about it, it is noise.

A useful framework is to ask:

1. **What is wrong?** The alert should name the condition clearly.
2. **Where is it wrong?** It should identify the CI, service, or resource.
3. **Why does it matter?** It should include severity and service impact.
4. **What should happen next?** It should link to a runbook, dashboard, or owner.
5. **Who should act?** It should route to the correct team.

Alerts that fail these questions create fatigue. They train people to ignore the alert stream, which is dangerous when a real incident appears.

---

### Service health indicators

Infrastructure health is not the same as service health. A server can be healthy while the service is unavailable because of a bad deployment, a DNS problem, or an expired certificate.

Service health indicators usually combine several signals:

- **Availability:** can users reach the service?
- **Performance:** is the service responding quickly enough?
- **Error rate:** are requests failing?
- **Saturation:** is a resource approaching its limit?
- **Dependency health:** are the supporting services healthy?

A simple service health model might use three states:

| State | Meaning | Example |
| --- | --- | --- |
| **Healthy** | The service is meeting its targets | Response time and error rate are normal |
| **Degraded** | The service is working but below target | Response time is elevated, but requests succeed |
| **Unavailable** | Users cannot use the service | Login or checkout is failing |

This model is more useful to business stakeholders than a list of server metrics.

---

### Dashboards

A dashboard should answer a question, not display every available metric.

Good dashboards are designed for a specific audience:

| Audience | What they need |
| --- | --- |
| **Operations team** | Real-time health, active alerts, and recent changes |
| **Service owner** | Availability, performance trends, and SLA status |
| **Executive** | Business service health, major incidents, and risk |
| **Engineering team** | Detailed metrics, logs, and dependency performance |

A common mistake is building one dashboard for everyone. It usually becomes a wall of charts that nobody reads.

A better approach is to start with the decision the dashboard supports. If the decision is "Should we escalate this incident?", show service impact, severity, and affected users. If the decision is "Is the database healthy?", show latency, connections, disk, and replication status.

> [!TIP]
> A good test for a dashboard: ask "What would someone do differently after seeing this?" If there is no clear answer, remove or redesign the widget.

---

### Monitoring integrations

ServiceNow does not replace every monitoring tool. It connects to them.

Common integration patterns include:

- **Agent-based monitoring:** a software agent runs on the host and sends metrics.
- **Agentless monitoring:** the tool connects remotely using protocols such as SNMP or WMI.
- **API integration:** the tool pushes or exposes data through an API.
- **Event forwarding:** the tool sends events to ServiceNow Event Management.
- **Log forwarding:** logs are sent to a central log platform for search and analysis.

The integration should preserve context: which CI, which service, which environment, and which team owns the component. Without that context, monitoring data is just noise.

---

### Availability calculations

Availability is usually expressed as a percentage of time a service is usable.

A simple formula is:

```text
Availability = (Total time - Downtime) / Total time × 100
```

For example, if a service was unavailable for 30 minutes in a 30-day month:

```text
Total minutes = 30 days × 24 hours × 60 minutes = 43,200
Availability = (43,200 - 30) / 43,200 × 100 = 99.93%
```

Availability targets are often written as "nines":

| Availability | Approximate downtime per month |
| --- | --- |
| 99% | 7.2 hours |
| 99.9% | 43 minutes |
| 99.99% | 4.3 minutes |
| 99.999% | 26 seconds |

The important question is not just the percentage. It is **what counts as downtime**, **how it is measured**, and **whether the measurement matches the user's experience**.

---

### Alert fatigue

**Alert fatigue** happens when people receive so many alerts that they stop paying attention. It is one of the most common operational problems.

Signs of alert fatigue:

- Alerts are ignored or acknowledged without investigation.
- The same alert fires repeatedly with no action.
- Teams create broad suppression rules to silence noise.
- Real incidents are missed because they are buried in low-value alerts.
- On-call staff dread their shifts.

Ways to reduce it:

1. Delete alerts that never lead to action.
2. Combine related alerts into one condition.
3. Use time windows to avoid transient spikes.
4. Tune thresholds using real baseline data.
5. Route alerts to the team that can actually fix them.
6. Include runbooks and context in the alert.
7. Review alert quality regularly with the people who respond.

> [!WARNING]
> "More monitoring" is not always better. A smaller set of trusted, actionable alerts is more effective than a large set of noisy ones.

---

### A real-world example

An online retailer monitors its checkout service with a mix of metrics, logs, and traces.

- **Metrics** show that checkout response time rose from 300 ms to 1.8 seconds.
- **Logs** show a growing number of database connection timeouts.
- **Traces** show that requests are waiting on the order database.
- **Events** report that the database connection pool is exhausted.

The team checks the dashboard and sees:

- Checkout service: degraded
- Order database: critical
- Payment service: healthy
- Error rate: 12%

Because the signals are connected to the service model, the team knows the problem is in the order database, not the payment service. They increase the connection pool, investigate the slow query that caused the buildup, and add a query-performance alert to catch the pattern earlier.

---

### Try it yourself

Choose a service you use regularly.

Design a one-screen health dashboard with no more than six widgets. For each widget, write:

1. The question it answers
2. The metric or signal it shows
3. The action someone would take if it turned red

Then remove any widget that does not support a clear decision.

---

### Knowledge check

<details>
<summary>1. What is the difference between a metric and a log?</summary>

A **metric** is a numeric measurement over time, such as CPU usage or response time. A **log** is a timestamped text record of an event, such as an error message or a stack trace.

Metrics are good for trends and thresholds. Logs are good for detailed diagnosis.

</details>

<details>
<summary>2. When is a static threshold better than a dynamic threshold?</summary>

Static thresholds work well when there is a clear, stable limit, such as disk space or a hard response-time target. They are simple and predictable. Dynamic thresholds are better when normal behavior varies significantly by time, workload, or season.

</details>

<details>
<summary>3. Why is service health more than infrastructure health?</summary>

A service can be unavailable even when its servers are healthy, due to a bad deployment, DNS issue, expired certificate, or dependency failure. Service health combines availability, performance, error rate, saturation, and dependency health.

</details>

<details>
<summary>4. What makes an alert actionable?</summary>

An actionable alert clearly states what is wrong, where it is wrong, why it matters, what to do next, and who should act. It includes enough context to investigate without starting from scratch.

</details>

<details>
<summary>5. What is alert fatigue and how can it be reduced?</summary>

Alert fatigue is the loss of attention caused by too many low-value alerts. It can be reduced by removing alerts that never lead to action, combining related alerts, tuning thresholds, routing alerts to the right team, adding runbooks, and reviewing alert quality regularly.

</details>

---

### Key takeaways

- Metrics, logs, events, and traces answer different questions.
- Thresholds turn measurements into signals; static, dynamic, and anomaly-based thresholds each have a purpose.
- Good alerts are actionable and include context, ownership, and a next step.
- Service health combines availability, performance, errors, saturation, and dependencies.
- Dashboards should support decisions, not display every metric.
- Availability is a business measure, not just a technical one.
- A small set of trusted alerts is better than a large set of noisy ones.

---

### What's next

In the next lesson, you will apply these monitoring ideas to cloud environments. You will learn how cloud discovery differs from network discovery, how AWS and Azure resources are found, and why cloud infrastructure requires different operating practices.

---

### Additional resources

- [ServiceNow documentation: Health and performance monitoring](https://docs.servicenow.com/)
- [ServiceNow documentation: Dashboards](https://docs.servicenow.com/)
- [ServiceNow Community: ITOM monitoring](https://www.servicenow.com/community/)
