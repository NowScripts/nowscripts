# Discovery Schedules and IP Address Ranges

## Workload Partitioning & The Enterprise Discovery Strategy

In an enterprise operating tens of thousands of infrastructure nodes across diverse geographic regions, cloud tenants, and segmented security zones, Discovery cannot simply be executed against a single massive IP address range all at once.

Attempting to scan entire corporate subnets simultaneously without careful architectural boundaries leads to severe operational degradation:
* High-volume port scans saturate network routers and trigger enterprise intrusion prevention systems (IPS).
* Firewalls throttle MID Server traffic, dropping packets and skewing scan results.
* Fragile endpoints—such as VoIP handsets, medical diagnostic gear, and operational technology (OT) PLCs—can crash upon receiving unexpected port probes.

**Discovery Schedules** provide the operational control plane to divide, schedule, and throttle Discovery workloads. By pairing Discovery Schedules with granular **IP Address Range Sets** and strict **IP Exclusions**, ITOM Architects ensure that discovery runs smoothly without disrupting live business traffic.

```
+-------------------------------------------------------------------------------+
|                       Enterprise Workload Partitioning                        |
|                                                                               |
|   Target Subnets:              Partition Strategy:           Scheduled Run:   |
|   10.10.0.0/16 (Corporate)    - Exclude Gateway VIPs        - Daily at 01:00 |
|                                - Exclude VoIP VLANs          - Dedicated MID  |
|                                - Batch Size: 2,000 IPs         Cluster        |
|                                                                               |
|   172.16.0.0/24 (DMZ Zone)     - Port 22 & 443 Only          - Weekly Scan    |
|                                - Restrict Thread Pool        - Isolated MID   |
+-------------------------------------------------------------------------------+
```

---

## Discovery Schedule Types & Cadence Models

When defining a Discovery Schedule in the `discovery_schedule` table, administrators specify the **Discover** type:

```
+-------------------------------------------------------------------------+
|                  Discovery Schedule Types Matrix                        |
+-------------------+-----------------------------------------------------+
| Discover Type     | Operational Purpose & Use Case                      |
+-------------------+-----------------------------------------------------+
| IP Networks       | Standard horizontal discovery targeting specific    |
|                   | CIDR subnets, IP ranges, or IP lists.               |
+-------------------+-----------------------------------------------------+
| Quick Discovery   | Ad-hoc, single-target scan executed manually for    |
|                   | immediate debugging or provisioning validation.     |
+-------------------+-----------------------------------------------------+
| Subnets           | Automatically discovers routable subnets from       |
|                   | network router ARP and routing tables.              |
+-------------------+-----------------------------------------------------+
| Configuration     | Targeted re-scan of specific existing CMDB CIs to   |
| Items (CI List)   | refresh configuration attributes without IP sweeps. |
+-------------------+-----------------------------------------------------+
| Cloud Onboarding  | API-driven discovery for AWS, Azure, and GCP        |
|                   | resources (VMs, VPCs, managed databases).           |
+-------------------+-----------------------------------------------------+
```

### Execution Cadence Models
1. **Daily Schedules:** Best for dynamic datacenter and cloud subnets where virtual machines, containers, and microservices are frequently deployed or decommissioned. Typically scheduled during off-peak hours (e.g., 00:00 to 05:00 local time).
2. **Weekly Schedules:** Best for stable network infrastructure, physical core routers, SAN arrays, and storage filers that rarely change configuration.
3. **Continuous Discovery:** Discovery re-triggers immediately after the previous run completes. Caution: Only use on small, critical subnets due to high CPU and ECC Queue consumption.
4. **Triggered / Event-Driven Discovery:** Initiated via REST API from CI/CD deployment pipelines (e.g., Jenkins, GitLab CI, or Terraform) when a new server instance is provisioned.

---

## IP Address Ranges and Strict Exclusion Filters

Defining discovery scope requires configuring two opposing sets of rules: **Inclusions** (what to scan) and **Exclusions** (what must never be touched).

```mermaid
flowchart TD
    Init["Schedule Triggered<br/>(e.g., 01:00 AM Execution)"] --> LoadInc["Load Included IP Ranges<br/>(discovery_range_item)<br/>Example: 10.20.0.0/20 (4,096 IPs)"]
    
    LoadInc --> LoadExc["Load Excluded IP Ranges<br/>(discovery_range_item_exclude)<br/>Filter: Gateway VIPs, VoIP, Medical Gear"]
    
    LoadExc --> CalcDelta["Calculate Target IP Set<br/>Set Difference: (Inclusions - Exclusions)"]
    
    CalcDelta --> Slicing["Slice into Shazzam Batches<br/>Batch Size: 1,000 IPs per probe"]
    
    Slicing --> Dispatch["Generate ECC Queue Outputs<br/>Queue: output, Topic: Shazzam, State: Ready"]
    
    Dispatch --> MIDExec["Assigned MID Server / Cluster<br/>Executes Port Probes concurrently"]
```

### IP Range Inclusions (`discovery_range_item`)
Inclusions can be defined using three formats:
* **IP Network:** Standard CIDR notation (e.g., `10.20.100.0/24`).
* **IP Address Range:** Contiguous range specifying start and end IPs (e.g., `192.168.1.50` to `192.168.1.200`).
* **IP Address List:** An explicit, comma-separated list of individual IP addresses.

### The Critical Need for IP Range Exclusions (`discovery_range_item_exclude`)
Failure to define comprehensive exclusion lists is one of the most common causes of production incidents triggered by ITOM Discovery.

Critical systems to exclude from horizontal discovery sweeps include:
1. **Gateway Virtual IPs (VIPs):** HSRP, VRRP, and CARP addresses. Probing a gateway VIP can trigger virtual router state flips, disrupting network routing.
2. **Load Balancer Virtual Servers:** Scanning a VIP on an F5 BIG-IP or NetScaler causes Discovery to interrogate the load balancer's virtual front-end instead of the actual back-end application servers, generating corrupt CIs.
3. **VoIP Telephony Handsets:** Voice-over-IP phones (Cisco, Polycom, Avaya) often run lightweight web services. Port-scanning these embedded web daemons can cause phones to reboot during active customer calls.
4. **Fragile Operational Technology (OT) & IoT Devices:** Medical equipment (infusion pumps, MRI controllers) and industrial PLCs lack robust TCP/IP stacks and can hang when subjected to SYN port sweeps.

---

## Shazzam Batch Sizing & Port Probe Optimization

The **Shazzam** probe is the workhorse of the Scanning phase. To prevent network and MID Server resource exhaustion, its execution parameters must be tuned.

```
+-------------------------------------------------------------------------------+
|                       Shazzam Batching & Thread Slicing                       |
|                                                                               |
|  Total Schedule Scope: 10,000 Target IPs                                      |
|  glide.discovery.shazzam.batch_size = 2000                                    |
|                                                                               |
|  [Batch 1: 2,000 IPs] ---> MID Server Worker Thread 1 (Ports: 22, 135, 161)   |
|  [Batch 2: 2,000 IPs] ---> MID Server Worker Thread 2 (Ports: 22, 135, 161)   |
|  [Batch 3: 2,000 IPs] ---> MID Server Worker Thread 3 (Ports: 22, 135, 161)   |
|  [Batch 4: 2,000 IPs] ---> MID Server Worker Thread 4 (Ports: 22, 135, 161)   |
|  [Batch 5: 2,000 IPs] ---> MID Server Worker Thread 5 (Ports: 22, 135, 161)   |
+-------------------------------------------------------------------------------+
```

### Core Shazzam System Properties
* **`glide.discovery.shazzam.batch_size`:** Defines how many IP addresses are bundled into a single Shazzam probe payload (default is `5000`). For firewalled or rate-limited environments, reduce this value to `1000` or `2000`.
* **`glide.discovery.shazzam.max_threads`:** Controls how many concurrent worker threads the MID Server allocates to Shazzam port scanning (default is `5`).
* **`discovery.shazzam.tcp_timeout`:** Timeout in milliseconds waiting for a TCP SYN-ACK response (default is `1000` ms). Increasing this value allows scanning high-latency WAN links, but lengthens total discovery duration.

### Port Probe Configuration (`discovery_port_probe`)
By default, Shazzam scans for 15+ different port probes. Deactivating unused port probes dramatically accelerates discovery performance:
1. Navigate to **Discovery Definition > Port Probes**.
2. If your scheduled subnet contains only Linux servers, set **Active** to `false` for `wmi`, `winrm`, `snmp`, and `hp-jetdirect`.
3. Reducing the number of ports tested per IP from 15 down to 1 (port 22) reduces total network packets transmitted by **93%**, accelerating the scanning phase by orders of magnitude.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `discovery_schedule` | Discovery Schedule | Defines schedule frequency, discover mode, and assigned MID Server or Cluster. |
| `discovery_range_set` | IP Range Sets | Reusable logical collections of IP inclusions and exclusions. |
| `discovery_range_item` | IP Address Ranges | Individual CIDR blocks, ranges, or lists included in a discovery schedule. |
| `discovery_range_item_exclude` | Excluded IP Ranges | Global or schedule-specific IP ranges blocked from discovery scans. |
| `discovery_port_probe` | Port Probes | Defines protocols, TCP/UDP port numbers, and triggered classification probes. |
| `discovery_schedule_run` | Schedule Runs | Historical log of every execution of a schedule, recording duration and CI statistics. |

---

## Practical Configuration Walkthrough

### Step 1: Creating a Production Datacenter Schedule
1. In ServiceNow, navigate to **Discovery > Discovery Schedules**.
2. Click **New**.
3. Configure the schedule:
   * **Name:** `DC-PROD-APP-TIER-01`
   * **Discover:** Select `IP Networks`
   * **MID Server / Cluster:** Select `CLUSTER-PROD-EAST`
   * **Run:** Select `Weekly`
   * **Day:** Select `Saturday`
   * **Time:** Set to `02:00:00`
4. Click **Submit**.

### Step 2: Defining Inclusions and IP Exclusions
1. Re-open the `DC-PROD-APP-TIER-01` schedule.
2. In the **Include IP Ranges** related list, click **New**.
   * Set **Type** to `IP Network`
   * Set **Network IP** to `10.50.0.0`
   * Set **Netmask** to `255.255.240.0` (CIDR `/20` = 4,096 IPs)
   * Click **Submit**.
3. In the **Exclude IP Ranges** related list, click **New**.
   * Set **Name** to `Exclude Default Gateway VIPs`
   * Set **Type** to `IP Address Range`
   * Set **Start IP** to `10.50.0.1`
   * Set **End IP** to `10.50.0.10`
   * Click **Submit**.
4. Click the **Validate Ranges** UI Action to confirm there are no overlapping subnet syntax errors.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Network Outage Triggered by VoIP Phone Crashes
* **Symptom:** During an overnight discovery of a newly acquired regional office subnet (`10.140.0.0/18`), hundreds of Cisco IP phones dropped active calls and entered a continuous reboot cycle. The enterprise telecom team escalated a P1 priority network incident.
* **Diagnosis:**
  1. The discovery schedule was configured with an entire `/18` subnet (16,384 IP addresses) without checking corporate VLAN maps.
  2. The subnet contained a mixed voice and data architecture where the voice VLAN (`10.140.32.0/20`) was assigned to VoIP desk phones.
  3. The Shazzam port probe tested ports 80, 443, and 8080 against every IP in the range.
  4. The phone models had an unpatched firmware vulnerability: when their mini web management daemon received simultaneous half-open SYN connections across multiple web ports, the phone's memory buffer overflowed, forcing an immediate hardware reboot.
* **Resolution:**
  1. Immediately cancel the running Discovery Status record.
  2. Create an **IP Address Range Exclusion** in `discovery_range_item_exclude` covering the entire voice VLAN: `10.140.32.0/20`.
  3. Add the exclusion to the **Global Discovery Exclusions** list, ensuring that no future discovery schedule will ever scan the voice network.
  4. Work with the enterprise network engineering team to restrict voice VLAN access using switchport access-control lists (ACLs).

---

## Best Practices and Common Antipatterns

### Best Practices
* **Use Reusable IP Range Sets:** Create modular IP Range Sets based on data center rows, racks, or business tiers. Reuse these sets across multiple schedules rather than defining ad-hoc IP ranges.
* **Stagger Schedule Start Times:** If discovering 50,000 IPs across an enterprise, never trigger all schedules at midnight. Stagger schedules at 30-minute intervals (e.g., 00:00, 00:30, 01:00) to distribute database I/O on the ServiceNow instance.
* **Maintain Global IP Exclusions:** Create a centralized global exclusion range set containing default gateway HSRP addresses, SAN storage interconnects, and sensitive medical/OT subnets.

### Antipatterns to Avoid
* **Scanning Single Massive `/16` Subnets:** Never place an entire `/16` network (65,536 IPs) into a single discovery schedule. A network glitch or timeout will fail the entire job. Split large networks into `/23` or `/24` subnets.
* **Discovering During Peak Business Hours:** Avoid running horizontal IP discovery against core database or transactional application subnets during peak operational hours.
* **Leaving All Port Probes Active Everywhere:** Never leave all 15+ port probes active when discovering a dedicated subnet containing only a known asset type (such as an ESXi hypervisor management VLAN).
