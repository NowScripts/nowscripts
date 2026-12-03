# SLA, Reporting & Analytics

### Introduction

A user submits a critical incident and asks, "When will this be fixed?"

The service desk replies, "As soon as possible."

That answer is friendly, but it is not useful. The user cannot plan around it. The manager cannot measure it. The team cannot tell whether it did well or badly.

An **SLA**, or Service Level Agreement, turns "soon" into a clear commitment. **Reporting** shows whether the commitment was met. **Analytics** shows whether the trend is getting better or worse.

In this lesson, you will learn how SLAs work, how they relate to OLAs and underpinning contracts, and how reporting turns service data into useful decisions.

---

### Lesson overview

This lesson covers:

- The purpose of SLAs in ITSM
- The difference between SLAs, OLAs, and underpinning contracts
- Common SLA components and conditions
- The basics of ServiceNow reporting
- Performance Analytics, KPIs, and dashboards

---

### What is an SLA?

A **Service Level Agreement (SLA)** is a documented commitment about the level of service a provider will deliver to a customer.

An SLA usually defines:

- **The service:** what is covered
- **The commitment:** for example, "restore critical incidents within four hours"
- **The schedule:** when the clock runs, such as 24x7 or business hours
- **The start, pause, and stop conditions:** when the timer begins, pauses, and ends
- **The consequences:** what happens if the target is missed

An SLA is not just a number. It is an agreement about expectations, priorities, and responsibilities.

A good SLA is:

- **Specific:** it names the service and the measurement
- **Measurable:** the platform can calculate it
- **Achievable:** the team has the capacity to meet it
- **Relevant:** it reflects what the business actually needs
- **Time-bound:** it states the period and schedule

> [!NOTE]
> An SLA should protect the customer and the provider. If the target is impossible, it creates pressure, corner-cutting, and distrust. If it is too loose, it does not protect anyone.

---

### SLA, OLA, and underpinning contract

These three terms are easy to mix up.

| Term | Who is involved? | Plain-English meaning | Example |
| --- | --- | --- | --- |
| **SLA** | Provider and customer | The promise made to the business | Critical incidents restored within 4 hours |
| **OLA** | Internal teams | An internal agreement that supports the SLA | The database team responds to priority 1 tickets within 30 minutes |
| **UC** | Provider and external supplier | A contract with an outside vendor | The cloud vendor guarantees 99.9% uptime |

The SLA is the outer promise. The OLA and UC are the internal and external agreements that make the promise possible.

If the SLA says four hours but the database team's OLA says two days, the SLA is not realistic. The agreements must line up.

---

### Start, pause, and stop conditions

An SLA timer does not always run from the moment a record is created until it is closed. It follows conditions.

**Start condition:** when the timer begins.

Examples:

- The incident is created
- The incident reaches a certain priority
- The incident is assigned to a support group

**Pause condition:** when the clock temporarily stops.

Examples:

- The incident is waiting on the customer
- The incident is waiting on a third-party vendor
- The incident is in a planned maintenance window

**Stop condition:** when the clock ends.

Examples:

- The incident is resolved
- The incident is closed
- The request is fulfilled

The rules matter. A team can look fast if the timer pauses too easily, or look slow if it never pauses when the team is genuinely blocked.

> [!WARNING]
> Be careful with pause conditions. If a ticket can be paused indefinitely while waiting for the customer, the SLA stops measuring the team's performance. Use pauses for real, documented waiting periods.

---

### Business hours and schedules

An SLA also needs a schedule.

A **24x7** schedule counts every hour of every day. A **business hours** schedule counts only the hours the service is supported, such as Monday to Friday, 9:00 a.m. to 5:00 p.m.

A four-hour target means very different things under each schedule:

- Under 24x7, a ticket created at 4:00 p.m. is due at 8:00 p.m.
- Under business hours, a ticket created at 4:00 p.m. on Friday may be due at 11:00 a.m. on Monday.

ServiceNow uses schedules and time zones to calculate the target correctly. That is why the schedule is part of the SLA definition, not an afterthought.

---

### Reporting basics

A **report** presents data from one or more tables in a readable format.

Common report types include:

- **List reports:** a filtered list of records
- **Bar and column charts:** compare categories
- **Line charts:** show a trend over time
- **Pie and donut charts:** show proportions
- **Pivot tables:** summarize data across two dimensions
- **Single-score reports:** show one important number

A report usually needs:

1. A data source, such as the Incident table
2. A filter, such as "active incidents" or "priority 1 incidents"
3. A grouping, such as by assignment group or category
4. A visualization, such as a bar chart
5. A clear title and description

A report without a clear question is just decoration. Before building one, ask: **What decision will this report support?**

> [!TIP]
> Start with the decision, then choose the data. "I need a report" is not a requirement. "I need to know which assignment groups are missing their resolution targets this week" is a requirement.

---

### Dashboards and KPIs

A **dashboard** is a collection of reports and visualizations on one screen.

A **KPI**, or Key Performance Indicator, is a measurement that tells you whether something important is on track.

Common ITSM KPIs include:

- Mean time to resolve (MTTR)
- Percentage of incidents resolved within SLA
- Number of open incidents by priority
- Number of repeat incidents
- First contact resolution rate
- Backlog size and age
- Change success rate
- Percentage of requests delivered on time
- Customer satisfaction score

Metrics can be useful or misleading. A team can improve its average resolution time by closing easy tickets quickly while leaving hard tickets open. A team can improve its SLA compliance by pausing timers. Always look at a metric alongside other signals.

**Performance Analytics** goes beyond a static report. It collects scores over time so you can see trends, compare periods, and spot changes before they become crises. For example, a weekly report might show 92% SLA compliance. A trend line might show that compliance has fallen from 98% over the last six weeks. The trend is the early warning.

---

### A complete example

A service desk wants to improve incident resolution.

**The SLA:**

- Priority 1 incidents: restore service within 4 hours, 24x7
- Priority 2 incidents: restore service within 8 business hours
- The timer pauses when the incident is waiting on the customer

**The reports:**

- Open incidents by priority and assignment group
- Percentage of incidents resolved within SLA, by week
- Average resolution time by category
- Top five repeat incident categories

**The dashboard:**

- A single score for SLA compliance this week
- A trend line for the last 12 weeks
- A bar chart of open incidents by group
- A list of incidents at risk of breaching

**The decision:**

The trend shows that password reset incidents are rising and that one group has a growing backlog. The team creates a self-service password reset article and automates the most common request. The next month's trend shows fewer incidents and better SLA compliance.

The report did not fix anything by itself. It pointed the team to the right problem.

---

### Try it yourself

Choose a service you use, such as a food delivery app or your company's service desk.

Write down:

1. One promise the service makes to users
2. How you would measure whether the promise was met
3. One report that would show the trend
4. One metric that could be misleading if used alone

---

### Knowledge check

<details>
<summary>1. What is an SLA?</summary>

A Service Level Agreement is a documented commitment about the level of service a provider will deliver to a customer. It defines the service, the target, the schedule, the conditions, and often the consequences of missing the target.

</details>

<details>
<summary>2. What is the difference between an SLA and an OLA?</summary>

An SLA is an agreement with the customer or business. An OLA is an internal agreement between teams that supports the SLA. For example, the SLA promises a four-hour restoration, and the OLA requires the database team to respond within 30 minutes.

</details>

<details>
<summary>3. Why do start, pause, and stop conditions matter?</summary>

They decide when the SLA clock runs. Poorly designed conditions can make performance look better or worse than it really is. They should reflect real service commitments and genuine waiting periods.

</details>

<details>
<summary>4. What is the difference between a report and a dashboard?</summary>

A report presents data for a specific question. A dashboard collects several reports and visualizations on one screen so people can monitor performance at a glance.

</details>

<details>
<summary>5. Why can a single KPI be misleading?</summary>

A single number can hide trade-offs. For example, average resolution time can improve if a team closes easy tickets quickly while leaving hard tickets open. KPIs should be reviewed together and alongside the underlying data.

</details>

---

### Key takeaways

- SLAs turn vague expectations into measurable commitments.
- SLAs, OLAs, and underpinning contracts must support one another.
- Start, pause, and stop conditions define what the clock actually measures.
- Schedules such as 24x7 and business hours change the meaning of a target.
- Reports answer questions. Dashboards show the big picture.
- KPIs and trends are useful only when they lead to a decision.

---

### What's next

In the next lesson, you will learn how automation and notifications reduce repetitive work and help the right people act at the right time.

---

### Additional resources

- [ServiceNow documentation: Service Level Management](https://docs.servicenow.com/)
- [ServiceNow documentation: Reporting](https://docs.servicenow.com/)
- [ServiceNow documentation: Performance Analytics](https://docs.servicenow.com/)
