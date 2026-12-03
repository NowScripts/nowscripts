# Service Health & Troubleshooting

### Introduction

You have now seen the pieces of ITOM: the CMDB, Discovery, MID Servers, Service Mapping, Event Management, monitoring, cloud operations, and automation.

In a real environment, those pieces do not operate in isolation. They form a chain:

```text
Accurate CIs → dependency maps → meaningful alerts → clear impact → safe action
```

When the chain works, an operations team can detect a problem, understand who is affected, and act quickly. When one link is weak, the whole chain suffers.

In this final lesson, you will learn how service health and impact analysis bring the pieces together, how to investigate an outage step by step, how to troubleshoot common ITOM problems, and how to plan a first real-world project.

---

### Lesson overview

This lesson covers:

- Service health and business impact
- Blast radius and dependency analysis
- A step-by-step outage investigation
- A troubleshooting guide for common ITOM problems
- Governance and continuous improvement
- A hands-on project checklist
- Career next steps

---

### Service health and business impact

**Service health** is a measure of whether a service is delivering what users need.

A service health model usually combines:

- **Availability:** can users reach the service?
- **Performance:** is it fast enough?
- **Error rate:** are requests failing?
- **Saturation:** is a resource approaching its limit?
- **Dependency health:** are supporting components healthy?

**Business impact** adds the human and financial dimension:

- How many users are affected?
- Which business processes are blocked?
- Is revenue at risk?
- Are there regulatory or safety implications?
- Is there a workaround?

A service can be technically "up" but still have high business impact if it is too slow to use. A service can have a small number of affected users but still be critical because those users handle payments or patient care.

> [!NOTE]
> Impact is not just a count of affected CIs. It is a judgment about what those CIs support and what happens to the business when they fail.

---

### Blast radius

The **blast radius** is the scope of what is affected by a failure.

A database failure may affect:

- Every application that uses the database
- Every business service that depends on those applications
- Every user of those services
- Every downstream process, such as reporting or billing

A single web server failure may affect only a fraction of users if a load balancer routes around it.

To calculate blast radius, ServiceNow uses:

1. **CMDB relationships:** what depends on the failed CI?
2. **Service maps:** how does traffic flow through the application?
3. **Business service criticality:** how important is the affected service?
4. **User and process data:** who relies on the service?

The goal is not a perfect number. The goal is a fast, defensible estimate that helps the team prioritize and communicate.

---

### A step-by-step outage investigation

When an outage occurs, a consistent investigation process prevents chaos.

#### Step 1: Confirm the symptom

What are users actually experiencing? A slow login, a failed checkout, or a complete outage?

#### Step 2: Identify the affected service

Which business service is impacted? Which application services support it?

#### Step 3: Check the service map

Which CIs are in the dependency chain? Is there a shared component that could explain multiple symptoms?

#### Step 4: Review active alerts

Are the alerts grouped? Do they point to a common CI? Are any alerts suppressed or missing?

#### Step 5: Check recent changes

Was there a deployment, configuration change, certificate renewal, or network change shortly before the incident?

#### Step 6: Verify the data

Is the CMDB accurate? Is the affected CI the right one? Is the service map current?

#### Step 7: Restore service

Use the fastest safe action: fail over, roll back, restart, or apply a known workaround.

#### Step 8: Communicate

Tell users and stakeholders what is affected, what is being done, and when the next update will come.

#### Step 9: Confirm recovery

Do not close the incident just because a metric improved. Verify that users can complete the task.

#### Step 10: Learn and improve

Record the cause, update the knowledge base, fix the data, and add monitoring or automation to prevent a repeat.

---

### Troubleshooting common ITOM problems

The table below is a quick reference. Always start with the simplest explanation and follow the data path.

| Problem | First checks | Likely causes |
| --- | --- | --- |
| **MID Server is offline** | Status, validation, service, network | Service stopped, credentials expired, firewall change, instance URL changed |
| **Discovery finds nothing** | Schedule scope, MID Server, ECC queue | Wrong IP range, no route, firewall, MID Server not polling |
| **Discovery finds devices but no details** | Credentials, protocol access, logs | Wrong credential, locked account, SSH/WMI blocked, unsupported OS |
| **Duplicate CIs** | IRE identification rules, data source precedence | Weak identifiers, multiple sources, manual imports bypassing IRE |
| **Missing CI relationships** | Discovery patterns, service maps, relationship rules | Incomplete discovery, pattern limitation, data not collected |
| **Service map is empty or incomplete** | Entry point, MID Server, credentials, mapping logs | Wrong URL, no traffic, missing permissions, application change |
| **Events arrive but no alerts are created** | Event rules, field mapping, alert processing | Rule mismatch, missing node, severity filter, processing error |
| **Too many alerts** | Deduplication, grouping, thresholds, suppression | Duplicate events, noisy thresholds, missing correlation, stale suppressions |
| **Alerts are linked to the wrong CI** | CI identification, node mapping, CMDB data | Hostname mismatch, duplicate CI, missing CI, incorrect source field |
| **Automation fails** | Flow execution history, MID Server, credentials, target logs | Timeout, permission denied, command error, target unreachable |

A useful troubleshooting principle: **follow the signal path and stop at the first broken step.**

```text
Target → MID Server → ECC queue → ServiceNow processing → CI → Alert → Incident → Action
```

Do not tune alert rules if the real problem is that Discovery never found the target. Do not rebuild a service map if the MID Server cannot reach the application.

---

### Governance and continuous improvement

ITOM is not a one-time project. It is an operating capability that needs ownership, standards, and review.

Useful governance practices include:

- **Assign owners** for the CMDB, Discovery, Service Mapping, Event Management, and automation.
- **Define standards** for CI classes, required attributes, naming, and relationships.
- **Review data quality** on a regular schedule.
- **Track coverage:** which services are mapped, which CIs are discovered, which alerts are actionable.
- **Manage change:** review the ITOM impact of application and infrastructure changes.
- **Measure outcomes:** mean time to detect, mean time to acknowledge, mean time to resolve, and percentage of incidents with CI context.
- **Retire stale content:** remove unused schedules, credentials, maps, and automations.

A simple improvement cycle:

1. Pick one painful operational problem.
2. Measure how often it happens and how long it takes.
3. Fix the data, monitoring, or automation that supports it.
4. Measure again.
5. Standardize what worked and move to the next problem.

> [!TIP]
> Do not try to "implement ITOM" all at once. Choose one important service, make its data and monitoring trustworthy, and use that success to build support for the next service.

---

### A hands-on project checklist

Use this checklist to build a small ITOM lab or proof of concept.

#### Phase 1: Foundation

- [ ] Choose one business service to model.
- [ ] Define its application services and technical services.
- [ ] Create or validate the CIs and relationships.
- [ ] Check for duplicates and missing owners.
- [ ] Confirm the service appears correctly in the CMDB.

#### Phase 2: Discovery

- [ ] Install or validate a MID Server.
- [ ] Configure read-only credentials.
- [ ] Create a discovery schedule for a small, safe range.
- [ ] Run discovery and review the results.
- [ ] Fix duplicates, missing attributes, and relationship gaps.

#### Phase 3: Mapping

- [ ] Identify the service entry point.
- [ ] Run Service Mapping.
- [ ] Review the map for missing or incorrect components.
- [ ] Link the map to the business service.

#### Phase 4: Monitoring

- [ ] Connect a monitoring source or send test events.
- [ ] Configure event rules and alert deduplication.
- [ ] Create a test alert and link it to the correct CI.
- [ ] Verify that impact analysis shows the right service.

#### Phase 5: Automation

- [ ] Choose one safe, repetitive task.
- [ ] Build a Flow Designer flow with a guardrail.
- [ ] Test in a non-production environment.
- [ ] Add error handling and logging.
- [ ] Run it against the test service and verify the result.

#### Phase 6: Review

- [ ] Document what worked and what failed.
- [ ] Update the CMDB and knowledge base.
- [ ] Define the next improvement.
- [ ] Share the results with the team.

---

### Career next steps

ITOM skills are valuable in several roles:

- ITOM administrator
- Discovery and CMDB specialist
- Service mapping engineer
- Event management and AIOps analyst
- Cloud operations engineer
- ServiceNow platform architect
- Site reliability engineer

Useful next steps:

1. **Practice in a Personal Developer Instance.** Build a small discovery and mapping lab.
2. **Learn the ServiceNow data model.** The CMDB and CSDM are the foundation of everything else.
3. **Study one capability deeply.** Discovery, Event Management, or Service Mapping are good starting points.
4. **Learn basic scripting.** JavaScript and Glide APIs help with advanced automation.
5. **Understand ITIL and ITSM.** ITOM works best when it connects to incident, problem, and change processes.
6. **Explore certifications.** ServiceNow offers certifications for ITOM, Discovery, and related specialties.
7. **Build a portfolio.** Document a lab project with before-and-after results.

> [!NOTE]
> The strongest ITOM practitioners are not just tool experts. They understand how infrastructure, applications, and business services connect, and they can explain that connection to both engineers and business stakeholders.

---

### Try it yourself

Choose one service and run a tabletop outage exercise.

1. Pick a component in the service and pretend it has failed.
2. Use your service map to list the affected application and business services.
3. Write the first five investigation steps you would take.
4. Identify one piece of data that would be missing or unreliable.
5. Propose one improvement to the CMDB, monitoring, or automation.

This exercise practices the exact thinking used in a real incident, without the pressure.

---

### Knowledge check

<details>
<summary>1. What is blast radius?</summary>

Blast radius is the scope of what is affected by a failure. It includes dependent applications, business services, users, and downstream processes. It is estimated using CMDB relationships, service maps, business criticality, and user impact.

</details>

<details>
<summary>2. Why should you check recent changes during an outage?</summary>

Many outages are caused by a recent deployment, configuration change, certificate renewal, or network change. Checking changes early can reveal the cause and suggest a rollback or workaround.

</details>

<details>
<summary>3. A discovery schedule finds devices but no details. What should you check?</summary>

Check the credentials, protocol access, and target logs. The MID Server may be able to reach the device but unable to authenticate or run the required probes. A locked account or blocked SSH/WMI port is a common cause.

</details>

<details>
<summary>4. Why is a small, accurate service model better than a large, incomplete one?</summary>

A small model can be trusted and used. A large model with missing relationships and duplicates produces misleading maps and impact analysis. Start with important services, prove the value, and expand.

</details>

<details>
<summary>5. What should you do after an incident is resolved?</summary>

Confirm that users can complete the task, record the cause, update the knowledge base, fix any data or monitoring gaps, and add automation or alerts to prevent a repeat. Then share what was learned.

</details>

---

### Key takeaways

- Service health combines availability, performance, errors, saturation, and dependency health.
- Business impact adds users, processes, revenue, and risk.
- Blast radius is calculated from CMDB relationships, service maps, and criticality.
- Investigate outages in a consistent order: symptom, service, map, alerts, changes, data, restore, communicate, verify, improve.
- Troubleshoot by following the signal path and fixing the first broken step.
- Governance, data quality, and continuous improvement keep ITOM valuable over time.
- Start with one important service and build outward.

---

### Course summary

You have completed the ITOM Training Syllabus. You now know:

1. What ITOM is and how it differs from ITSM
2. How the CMDB and CSDM provide the data foundation
3. How Discovery finds and maintains infrastructure records
4. How MID Servers and credentials reach private systems
5. How Service Mapping shows application dependencies
6. How Event Management and AIOps turn signals into useful alerts
7. How health and performance monitoring measure service quality
8. How cloud discovery extends ITOM to AWS, Azure, and hybrid environments
9. How automation and orchestration act safely on operational data
10. How service health, impact analysis, and troubleshooting bring it all together

The next step is practice. Build a small lab, model one service, run discovery, create a map, send a test event, and automate one safe task. The concepts become much clearer when you see them work together.

---

### Additional resources

- [ServiceNow documentation: IT Operations Management](https://docs.servicenow.com/)
- [ServiceNow Community: ITOM](https://www.servicenow.com/community/)
- [Now Learning: ServiceNow training and certifications](https://nowlearning.servicenow.com/)
- [ITIL 4 Foundation: service management practices](https://www.axelos.com/certifications/itil-service-management)
