# MID Servers & Credentials

### Introduction

ServiceNow runs in the cloud. Most company infrastructure runs inside a private network, behind firewalls and security controls. The two sides need to talk, but the company does not want to open its network to the internet.

A **MID Server** solves this problem. It is a small ServiceNow application that runs inside the company network, connects outbound to ServiceNow, and performs work on the company's behalf. It is the bridge between the cloud platform and private infrastructure.

Credentials solve the other half of the problem. Even with a bridge in place, Discovery and automation cannot read a server unless they can prove who they are.

In this lesson, you will learn how MID Servers work, how credentials are stored and selected, and how to troubleshoot the problems that stop discovery from reaching its targets.

---

### Lesson overview

This lesson covers:

- What a MID Server is and why it exists
- How the MID Server connects to ServiceNow
- The ECC queue and the work cycle
- MID Server capabilities and clusters
- How credentials are configured and ordered
- Credential affinities and security
- Common MID Server and credential problems

---

### What is a MID Server?

A **MID Server** is a Java application that runs on a server inside the customer's network. It acts as a trusted worker for ServiceNow.

It can perform tasks such as:

- Running discovery scans
- Executing orchestration workflows
- Running PowerShell or SSH commands
- Reading data from internal systems
- Sending results back to ServiceNow

The key design principle is **outbound-only communication**. The MID Server initiates a secure HTTPS connection to ServiceNow. The company does not need to open inbound ports from the internet into its private network.

> [!NOTE]
> MID stands for **Management, Instrumentation, and Discovery**. The name is less important than the role: it is the hands and eyes of ServiceNow inside the private network.

---

### How the MID Server connects

The connection path looks like this:

```text
ServiceNow instance
        ↕  HTTPS (outbound from MID Server)
MID Server inside the company network
        ↕  SSH / WMI / SNMP / REST
Target devices and systems
```

The MID Server polls ServiceNow for work. When work arrives, it connects to the target using the appropriate protocol, performs the task, and sends the result back.

A useful analogy is a delivery driver. The company does not come to your house. The driver picks up a package from the depot, drives to your address, and returns with a signature. The MID Server picks up work from ServiceNow, visits the target, and returns with the result.

---

### The ECC queue work cycle

The **ECC queue** is the message bus between ServiceNow and the MID Server.

The cycle usually looks like this:

1. ServiceNow places a task in the **output** queue.
2. The MID Server polls the queue and picks up the task.
3. The MID Server connects to the target and runs the task.
4. The MID Server writes the result to the **input** queue.
5. ServiceNow processes the result.
6. The task is marked complete.

If the MID Server is offline, the task stays in the output queue. If the target is unreachable, the MID Server returns an error. If the payload cannot be processed, it may stay in the input queue.

When something is stuck, the ECC queue tells you where in the cycle it stopped.

---

### MID Server capabilities

A MID Server can be configured with different **capabilities**. Capabilities tell ServiceNow which kinds of work the MID Server is allowed to perform.

Common capabilities include:

| Capability | Used for |
| --- | --- |
| **Discovery** | Network and infrastructure discovery |
| **Orchestration** | Running automation workflows |
| **SSH** | Connecting to Linux and Unix systems |
| **WMI** | Connecting to Windows systems |
| **SNMP** | Connecting to network devices |
| **REST** | Calling APIs |
| **PowerShell** | Running PowerShell commands |

If a MID Server does not have the capability required for a task, ServiceNow will not assign that task to it. This is a common reason a schedule appears to do nothing: the selected MID Server lacks the needed capability.

---

### MID Server clusters

One MID Server is a single point of failure. Production environments usually run several MID Servers in a **cluster** for load balancing and failover.

A cluster can provide:

- **Load balancing:** work is spread across multiple MID Servers.
- **Failover:** if one MID Server goes offline, another can continue.
- **Regional coverage:** a MID Server close to each data center reduces WAN traffic.
- **Capacity:** more workers can handle larger discovery scopes.

Clusters are especially important for large networks, multiple regions, and business-critical automation.

---

### What are credentials?

A **credential** is the authentication information ServiceNow uses to connect to a target. Examples include:

- A Linux username and SSH private key
- A Windows domain account and password
- A network device community string for SNMP
- A cloud service principal or API token
- A database username and password

Credentials are stored in ServiceNow and referenced by discovery schedules or automation actions. They should be treated as secrets.

> [!WARNING]
> Never place credentials directly in a discovery schedule, script, or knowledge article. Use the credential records and let ServiceNow handle secure storage and access control.

---

### Credential types

ServiceNow supports many credential types. The most common for ITOM are:

| Credential type | Typical target |
| --- | --- |
| **SSH Private Key** | Linux and Unix servers |
| **Windows Credentials** | Windows servers and domain services |
| **SNMP Community** | Network devices |
| **SNMPv3** | Network devices with stronger authentication |
| **Cloud credential** | AWS, Azure, or other cloud APIs |
| **REST API credential** | Applications and integrations |

Use the least-privileged credential that can do the job. Discovery usually needs read-only access. Automation may need more, but that access should be limited to the specific actions it performs.

---

### Credential order and affinities

Discovery may try several credentials on a target. The **credential order** controls which one is attempted first.

A lower order number is usually tried earlier. Put the most likely and most restricted credential first, and keep the list short. Trying many credentials on every host slows discovery and can trigger account lockout policies.

**Credential affinities** let ServiceNow remember which credential worked for a particular target. On later scans, it can try the known credential first instead of repeating the whole sequence. This improves speed and reduces unnecessary authentication attempts.

> [!TIP]
> If a service account gets locked during discovery, check the credential order and whether multiple credentials are being tried against the same host. Lockouts are often caused by a long credential list, not by a single wrong password.

---

### Configuring a MID Server: the big steps

The exact installation steps depend on the operating system and ServiceNow release, but the overall process is predictable:

1. **Prepare a host.** Choose a supported Windows or Linux server with network access to the targets.
2. **Create a MID Server user.** Use a dedicated service account with the minimum required roles.
3. **Download the MID Server package.** Get the installer from the ServiceNow instance.
4. **Configure the connection.** Provide the instance URL, MID Server user, and password.
5. **Start the service.** Run the MID Server as a service so it restarts automatically.
6. **Validate.** Confirm the MID Server shows as `Up` and `Valid` in ServiceNow.
7. **Assign capabilities.** Enable Discovery, Orchestration, and the protocols the environment needs.
8. **Test.** Run a small discovery schedule against a known target.

A successful installation is not just "the service is running." The MID Server must be validated, have the right capabilities, and be able to reach its targets.

---

### Troubleshooting MID Servers

When discovery or automation cannot reach a target, check these areas in order:

#### 1. Is the MID Server up?

Open **Discovery > MID Servers** and check the status. A MID Server that is `Down` cannot receive work.

#### 2. Is it valid?

A MID Server can be `Up` but `Invalid` if its connection or credentials are wrong. Check the validation messages.

#### 3. Does it have the right capability?

If the task requires SSH but the MID Server only has Discovery and WMI, the task will not run.

#### 4. Can it reach the target?

Test network connectivity from the MID Server host. Firewalls, routing, VLANs, and security groups can all block traffic.

#### 5. Are the credentials correct?

Check the credential record, the service account status, and the target's authentication logs. A locked or expired account is a common cause.

#### 6. Is the ECC queue moving?

If tasks stay in `ready`, the MID Server may not be polling. If results stay in `processing`, ServiceNow may be unable to handle the payload.

#### 7. Is the MID Server overloaded?

Too many concurrent tasks can slow or stall processing. Check CPU, memory, and the number of active workers.

---

### A troubleshooting example

A discovery schedule runs, but only six of fifty servers return details.

1. The ECC queue shows that the MID Server received the task and returned results.
2. The six successful servers are in the same subnet. The rest are in a different subnet.
3. A network test from the MID Server to the second subnet times out.
4. The firewall team confirms that the MID Server's subnet is not allowed to reach the second subnet on SSH.
5. The team adds the rule, reruns discovery, and the remaining servers are discovered.

The lesson: the MID Server was healthy and the credentials were correct. The problem was network reachability. Following the path from MID Server to target found the cause quickly.

---

### Security best practices

- Run the MID Server on a dedicated host, not on a general-purpose server.
- Use a dedicated service account with least privilege.
- Restrict outbound access to the ServiceNow instance and required targets.
- Keep the MID Server patched and monitored.
- Do not share credentials between environments.
- Rotate secrets on a schedule.
- Review MID Server capabilities regularly.
- Log and alert on repeated authentication failures.

---

### Try it yourself

If you have access to a Personal Developer Instance, open **Discovery > MID Servers** and review the MID Server record.

Write down:

1. The MID Server status and validation state
2. The capabilities assigned to it
3. One credential type you would need for a Linux target
4. One network route you would test before running discovery
5. One security control you would add in a production environment

If you do not have an instance, create the same checklist on paper.

---

### Knowledge check

<details>
<summary>1. Why does a MID Server use outbound-only communication?</summary>

Outbound-only communication lets the MID Server connect to ServiceNow without requiring the company to open inbound ports from the internet. This reduces the attack surface and makes the deployment easier to approve by security teams.

</details>

<details>
<summary>2. What is the ECC queue used for?</summary>

The ECC queue is the message bus between ServiceNow and MID Servers. ServiceNow places work in the output queue, the MID Server picks it up, and results are returned through the input queue.

</details>

<details>
<summary>3. What happens if a MID Server lacks the required capability?</summary>

ServiceNow will not assign that type of work to the MID Server. The task may wait for another eligible MID Server or fail to run. This is why capabilities must match the work being performed.

</details>

<details>
<summary>4. Why should credentials be ordered carefully?</summary>

Discovery may try multiple credentials on a target. A long or poorly ordered list slows discovery and can lock out service accounts. Put the most likely, least-privileged credential first and use credential affinities to remember what worked.

</details>

<details>
<summary>5. A schedule runs but no targets return details. What should you check first?</summary>

Check the MID Server status and validation, then network reachability from the MID Server to the targets, then the credentials. The ECC queue will show whether the work was received and whether a result came back.

</details>

---

### Key takeaways

- A MID Server is a trusted worker inside the private network that connects outbound to ServiceNow.
- Work and results travel through the ECC queue.
- Capabilities determine which tasks a MID Server can perform.
- Production deployments usually use MID Server clusters for capacity and failover.
- Credentials should be least-privileged, securely stored, and ordered carefully.
- Troubleshoot from the MID Server outward: status, validation, capability, network, credentials, ECC queue, and load.

---

### What's next

In the next lesson, you will learn how Service Mapping turns discovered components into an understandable picture of an application. You will see how entry points, traffic, and patterns produce a service map that supports impact analysis and faster incident resolution.

---

### Additional resources

- [ServiceNow documentation: MID Server](https://docs.servicenow.com/)
- [ServiceNow documentation: Credentials](https://docs.servicenow.com/)
- [ServiceNow Community: MID Server](https://www.servicenow.com/community/)
