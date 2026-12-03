# Discovery Fundamentals

### Introduction

Imagine an IT team that has 2,000 servers, 400 network devices, and 60 cloud accounts. The team keeps an inventory in a spreadsheet. The spreadsheet is updated by hand, usually when someone remembers.

Within a month, the spreadsheet is wrong. Servers have been added, removed, renamed, and moved. Some entries are duplicated. Others are years out of date. When an outage happens, the team cannot trust the inventory long enough to use it.

**Discovery** solves this problem by building and maintaining the inventory automatically. It scans networks and cloud accounts, identifies what is there, and sends the results to the CMDB.

In this lesson, you will learn how Discovery works, what a discovery schedule contains, how probes, sensors, and patterns fit together, and how to run Discovery safely.

---

### Lesson overview

This lesson covers:

- What Discovery is and why it matters
- Horizontal discovery versus service mapping
- How a discovery scan works step by step
- Discovery schedules, IP ranges, and credentials
- Probes, sensors, and patterns
- The role of the ECC queue
- Safe discovery practices
- Common discovery problems

---

### What is Discovery?

**Discovery** is the automated process of finding and identifying configuration items in an IT environment.

It can discover:

- Servers and virtual machines
- Operating systems
- Installed software
- Network devices
- Databases and application servers
- Storage systems
- Cloud resources

Discovery does not guess. It connects to a target using an approved protocol, asks questions, and records what the target reports. Common protocols include:

- **SSH** for Linux and Unix systems
- **WMI** for Windows systems
- **SNMP** for network devices
- **REST APIs** for cloud platforms and applications

The results are passed through the Identification and Reconciliation Engine and written to the CMDB.

> [!NOTE]
> Discovery is sometimes called **horizontal discovery** because it scans across the environment at the same level: every server in a range, every device in a subnet. Service Mapping is **top-down** because it starts at a business application entry point and follows dependencies downward. You will learn Service Mapping in lesson 5.

---

### How a discovery scan works

A discovery scan is a sequence of steps. The exact details vary by target type, but the overall flow looks like this:

```text
1. Schedule starts
        ↓
2. MID Server receives the work
        ↓
3. Network scan finds live IP addresses
        ↓
4. Classification identifies the device type
        ↓
5. Credentials are tested
        ↓
6. Exploration gathers detailed information
        ↓
7. Results return to ServiceNow
        ↓
8. IRE creates or updates CIs
        ↓
9. Relationships are built
```

#### Step 1: The schedule starts

A **discovery schedule** defines what to scan, when to scan it, and which MID Server should do the work.

#### Step 2: The MID Server receives the work

The MID Server is a worker inside the customer network. It polls ServiceNow for work, receives the discovery task, and performs the scan. Lesson 4 covers the MID Server in detail.

#### Step 3: The network scan finds live addresses

The MID Server scans the configured IP ranges and checks common ports. Addresses that respond are considered live and become candidates for further discovery.

#### Step 4: Classification identifies the device

Classification tries to determine what kind of device is at each address. Is it a Windows server, a Linux server, a router, a printer, or something else?

#### Step 5: Credentials are tested

Discovery tries the configured credentials. A correct credential allows deeper exploration. A wrong or missing credential usually limits the scan to basic network information.

#### Step 6: Exploration gathers details

Exploration collects information such as:

- Hostname
- Operating system and version
- CPU and memory
- Serial number
- Network interfaces and IP addresses
- Installed software
- Running services
- Database instances

#### Step 7: Results return to ServiceNow

The MID Server sends the results back through the ECC queue. ServiceNow processes the payload and prepares it for the IRE.

#### Step 8: The IRE creates or updates CIs

The IRE identifies existing records, reconciles attribute values, and creates or updates the appropriate CI classes.

#### Step 9: Relationships are built

Discovery can also create relationships, such as "application runs on server" or "server connects to switch." These relationships become part of the dependency map.

---

### Discovery schedules

A discovery schedule is more than a timer. It is a complete instruction set.

A typical schedule includes:

| Setting | What it controls | Example |
| --- | --- | --- |
| **Name** | A clear label for the schedule | `US-East Data Center - Daily` |
| **Discover** | The type of target | IP addresses, cloud accounts, or specific ranges |
| **IP ranges** | What to scan | `10.20.0.0/24` |
| **MID Server** | Which worker performs the scan | `mid-us-east-01` |
| **Credentials** | How to authenticate | Linux SSH key, Windows domain account |
| **Schedule** | When the scan runs | Daily at 2:00 AM |
| **Behavior** | How to handle existing data | Create and update CIs, or scan only |
| **Max run time** | A safety limit | 4 hours |

Good schedules are specific. A schedule that scans an entire `/16` network every hour will create load and may never finish. A schedule that scans one important subnet every night is easier to manage and troubleshoot.

> [!TIP]
> Name schedules so that another engineer can understand them without opening them. Include the location, target, and frequency, such as `Frankfurt-DMZ-Servers-Weekly`.

---

### Probes, sensors, and patterns

Discovery uses three related concepts to collect and interpret data.

#### Probes

A **probe** is a command or request sent to a target. It asks a specific question, such as:

- What is the hostname?
- Which operating system is running?
- What processes are active?
- Which ports are open?

#### Sensors

A **sensor** processes the probe's response. It turns raw output into structured data that ServiceNow can use. For example, a sensor might parse a Linux command output and extract the hostname, kernel version, and CPU count.

#### Patterns

A **pattern** is a reusable discovery workflow. It describes how to connect to a type of device, which probes to run, how to interpret the results, and which CIs and relationships to create.

Patterns are the preferred approach for most modern discovery. They are easier to maintain than large collections of individual probes and sensors, and they can be extended for custom systems.

A simple way to remember the difference:

- **Probe** = the question
- **Sensor** = the answer parser
- **Pattern** = the full conversation plan

---

### The ECC queue

The **External Communication Channel**, or **ECC queue**, is the message bus between ServiceNow and MID Servers.

Think of it as a mailbox with two slots:

- **Output** queue: work for the MID Server, such as "run this discovery probe."
- **Input** queue: results from the MID Server, such as "here is the response."

The MID Server polls the output queue, performs the work, and writes the result to the input queue. ServiceNow then processes the result.

When discovery is stuck, the ECC queue is one of the first places to look. A record that stays in `ready` or `processing` for a long time often points to a MID Server problem, a network problem, or a payload that cannot be processed.

---

### Safe discovery practices

Discovery can be powerful and disruptive if it is not controlled. Use these practices from the start:

1. **Start small.** Begin with a lab subnet or a few test devices.
2. **Use a maintenance window.** Run initial scans outside business hours.
3. **Limit concurrency.** Do not scan thousands of devices at once.
4. **Use read-only credentials.** Discovery rarely needs write access to target systems.
5. **Exclude sensitive systems.** Some devices should not be scanned without explicit approval.
6. **Monitor the first runs.** Watch the ECC queue, discovery logs, and CI creation results.
7. **Document the scope.** Know which ranges, accounts, and teams are involved.
8. **Coordinate with network and security teams.** Firewall rules and intrusion detection systems may react to scanning.

> [!NOTE]
> Discovery should be predictable. If a scan causes an outage or a security alert, the schedule and credentials need review before the next run.

---

### Common discovery problems

| Symptom | Likely cause | Where to look |
| --- | --- | --- |
| No devices found | Wrong IP range, routing, or firewall | Schedule, MID Server network access, ECC queue |
| Devices found but no details | Missing or invalid credentials | Credential records, discovery logs, target logs |
| Duplicate CIs | Weak identification rules | IRE identification rules, data source precedence |
| CIs created in the wrong class | Classification pattern mismatch | Pattern, device fingerprint, discovery logs |
| Scan runs forever | Range too large or too many live hosts | Schedule scope, max run time, MID Server capacity |
| Relationships missing | Discovery did not collect dependency data | Pattern configuration, CI relationships |

A good troubleshooting habit is to follow the path: **schedule → MID Server → network → credentials → probe/pattern → ECC queue → IRE → CI**. Find the first step that fails, and fix that before looking further down the chain.

---

### A simple example

A company wants to discover its Frankfurt data center.

1. The team creates a schedule named `Frankfurt-DC-Servers-Weekly`.
2. The schedule targets `10.50.10.0/24` and uses the local MID Server `mid-fra-01`.
3. A read-only Linux service account is configured as a credential.
4. The first run is scheduled for Sunday at 1:00 AM.
5. The MID Server scans the range, finds 48 live hosts, and classifies 42 as Linux servers.
6. Six hosts respond to ping but reject SSH. The team reviews the credentials and firewall rules.
7. The IRE creates 42 server CIs and links them to the Frankfurt data center.
8. The next week, two servers have been decommissioned. Discovery marks them as absent or stale according to the configured behavior.

The team now has an inventory it can trust, without updating a spreadsheet by hand.

---

### Try it yourself

If you have access to a ServiceNow Personal Developer Instance, open **Discovery > Discovery Schedules** and review an existing schedule, or create a draft schedule without running it.

Write down:

1. The IP range you would scan first
2. The MID Server you would use
3. The credential type the targets need
4. The time window you would choose
5. One risk you would discuss with the network team

If you do not have an instance, design the schedule on paper using the same five items.

---

### Knowledge check

<details>
<summary>1. What is the difference between horizontal discovery and service mapping?</summary>

**Horizontal discovery** scans across the environment to find individual components, such as servers and network devices, and populates the CMDB.

**Service mapping** starts at a business application entry point and follows dependencies downward to build a map of the service. Discovery finds the pieces; service mapping shows how they connect for a specific application.

</details>

<details>
<summary>2. What is the purpose of a discovery schedule?</summary>

A discovery schedule defines what to scan, when to scan it, which MID Server performs the work, which credentials to use, and how results should be handled. It makes discovery repeatable and controlled.

</details>

<details>
<summary>3. What is the difference between a probe, a sensor, and a pattern?</summary>

A **probe** is a request sent to a target. A **sensor** parses the response into structured data. A **pattern** is a reusable workflow that combines probes, sensors, and logic to discover a type of device and create the right CIs and relationships.

</details>

<details>
<summary>4. Why is the ECC queue useful for troubleshooting?</summary>

The ECC queue shows the work sent to MID Servers and the results returned. If a discovery task is stuck, the queue can show whether the MID Server received the work, whether it responded, and whether ServiceNow processed the result.

</details>

<details>
<summary>5. Name three safe discovery practices.</summary>

Any three of: start with a small scope, run during a maintenance window, limit concurrency, use read-only credentials, exclude sensitive systems, monitor the first runs, document the scope, and coordinate with network and security teams.

</details>

---

### Key takeaways

- Discovery automatically finds infrastructure and keeps the CMDB current.
- A scan moves through scheduling, MID Server work, network scanning, classification, credentials, exploration, the ECC queue, and the IRE.
- Discovery schedules define scope, timing, credentials, and behavior.
- Probes ask questions, sensors parse answers, and patterns combine them into reusable discovery workflows.
- Start small, use read-only credentials, and monitor the first runs.
- When discovery fails, follow the path from schedule to CI and fix the first broken step.

---

### What's next

In the next lesson, you will go deeper into the component that makes discovery possible inside a private network: the MID Server. You will learn how it connects to ServiceNow, how credentials are managed, and how to diagnose common connection and authentication problems.

---

### Additional resources

- [ServiceNow documentation: Discovery](https://docs.servicenow.com/)
- [ServiceNow documentation: Discovery patterns](https://docs.servicenow.com/)
- [ServiceNow Community: Discovery](https://www.servicenow.com/community/)
