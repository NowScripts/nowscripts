# Probes, Sensors, and Discovery Patterns

## The Evolution of Discovery Technology

Over the history of the ServiceNow platform, the mechanism for executing commands against target infrastructure and parsing configuration telemetry has undergone a major architectural evolution.

For many years, Discovery relied on **Legacy Probes and Sensors**. While functional, this older model imposed a heavy maintenance burden on enterprise teams:
* A **Probe** was dispatched to the MID Server to run a specific command (such as `df -k`, `uname -a`, or an SNMP OID walk).
* The raw, unstructured command output was returned to the ServiceNow instance via the ECC Queue.
* A server-side JavaScript **Sensor** (`sys_script_discovery`) had to parse the raw text using complex, fragile regular expressions before inserting records into the CMDB.

Whenever an operating system vendor introduced a minor formatting change in a CLI command output, the JavaScript sensor would fail silently, corrupting CMDB records. Debugging required extracting raw XML payloads from the ECC Queue and manually stepping through hundreds of lines of procedural JavaScript.

To solve these maintainability bottlenecks, ServiceNow introduced **Discovery Patterns** (powered by the **Pattern Designer**).

```
+-------------------------------------------------------------------------------+
|                       The Discovery Architecture Shift                        |
|                                                                               |
|   Legacy Architecture (Probes & Sensors):                                     |
|   [ServiceNow Instance]            [MID Server]               [Target Host]   |
|   +--------------------+           +---------------+          +-------------+ |
|   | Probe XML Dispatched --------> | Execute Cmd   ---------> | CLI Command | |
|   |                    |           +---------------+          +------+------+ |
|   | Sensor JS Engine   | <-------- Raw Text Returned <---------------+        |
|   | (Complex Regex)    |                                                      |
|   +--------------------+                                                      |
|                                                                               |
|   Modern Architecture (Discovery Patterns):                                   |
|   [ServiceNow Instance]            [MID Server]               [Target Host]   |
|   +--------------------+           +---------------+          +-------------+ |
|   | Declarative Pattern ---------> | Pattern Engine --------> | Direct WMI, | |
|   | Definition Table   |           | Visual Steps  |          | SSH, REST,  | |
|   | (sa_pattern)       |           | Tabular Data  |          | SNMP queries| |
|   |                    |           +-------+-------+          +------+------+ |
|   | Structured Payload | <-----------------+                         |        |
|   | directly to IRE    | <--------- Parsed In-Memory Telemetry <-----+        |
|   +--------------------+                                                      |
+-------------------------------------------------------------------------------+
```

---

## Architectural Comparison: Probes/Sensors vs. Discovery Patterns

```mermaid
flowchart TD
    subgraph Legacy["Legacy Probes & Sensors"]
        direction TB
        LProbe["Probe Definition<br/>(sys_probe)"] --> LECC["ECC Queue Output<br/>Raw Shell String"]
        LECC --> LMID["MID Server runs Command"]
        LMID --> LResp["Raw String / XML Payload"]
        LResp --> LSensor["JavaScript Sensor<br/>(sys_script_discovery)<br/>Complex Regex Parsing"]
        LSensor --> LCMDB["CMDB Insert"]
    end

    subgraph Modern["Modern Discovery Patterns"]
        direction TB
        MPattern["Pattern Designer<br/>(sa_pattern)"] --> MDeploy["Pattern Synchronized to MID"]
        MDeploy --> MEngine["MID Pattern Engine<br/>Declarative Multi-Step Execution"]
        MEngine --> MSteps["SSH / WMI / Parse Regex / Filter Tables"]
        MSteps --> MIRE["Structured JSON Payload<br/>Direct to IRE Engine"]
        MIRE --> MCMDB["CMDB Insert / Reconciliation"]
    end
```

### Why ServiceNow Transitioned to Discovery Patterns
1. **No Complex JavaScript Required:** Patterns use declarative step operations (Match, Parse File, Parse Regex, Filter Table, Set Parameter Value) instead of manual procedural scripting.
2. **Interactive Visual Debugger:** The Pattern Designer features a real-time debugger. Administrators can connect directly to a live target server through a MID Server, step through each command, and immediately inspect variable tables.
3. **Resilience Against Vendor Output Variations:** Pattern parsing operations accommodate variations across Linux distributions (RHEL, Ubuntu, Debian, SUSE) without rewriting core logic.
4. **Unified Top-Down & Horizontal Mapping:** The exact same pattern technology powers both **Horizontal Discovery** (discovering standalone server specifications) and **Service Mapping** (discovering application services and process connections).

---

## Pattern Designer Anatomy & Step Types

A Discovery Pattern (`sa_pattern`) consists of two primary operational blocks:

```
+-------------------------------------------------------------------------------+
|                       Pattern Designer Structural Anatomy                     |
|                                                                               |
|   Pattern: Linux Server (Table: cmdb_ci_linux_server)                         |
|   +-----------------------------------------------------------------------+   |
|   | 1. Identification Section (OOTB Core Logic - Read Only)               |   |
|   |    Step 1.1: Get OS Details (uname -a)                                |   |
|   |    Step 1.2: Get Serial Number (dmidecode / sysfs)                    |   |
|   |    Step 1.3: Get CPU Cores (lscpu / /proc/cpuinfo)                     |   |
|   |    Step 1.4: Get Storage Disks (lsblk / fdisk)                        |   |
|   +-----------------------------------------------------------------------+   |
|                                     |                                         |
|                                     v Extends Without Overwriting             |
|   +-----------------------------------------------------------------------+   |
|   | 2. Extension Sections (Enterprise Customizations - Upgrade Safe)      |   |
|   |    Step 2.1: Discover Custom Corporate Security Agent File            |   |
|   |    Step 2.2: Extract Business Application Environment Tag             |   |
|   |    Step 2.3: Populate Custom Field u_compliance_tier                  |   |
|   +-----------------------------------------------------------------------+   |
+-------------------------------------------------------------------------------+
```

### Core Step Types in Pattern Designer
The Pattern Designer provides specialized building blocks to interact with operating systems:

* **WMI Query:** Executes a WQL query against a Windows host namespace (e.g., `SELECT TotalPhysicalMemory FROM Win32_ComputerSystem`).
* **SSH Command:** Executes a shell command on Linux/UNIX (e.g., `cat /etc/os-release`).
* **SNMP Query:** Fetches tabular or scalar data from a network MIB via SNMP GET or GETBULK.
* **Parse File:** Reads a target configuration file (e.g., `/etc/nginx/nginx.conf` or `httpd.conf`) and parses its contents.
* **Parse Regular Expression:** Applies regex capture groups to extract specific parameters into named pattern variables.
* **Match:** Evaluates conditional boolean criteria (e.g., `If $os_name matches "Red Hat", execute block`).
* **Filter Table:** Filters rows in a memory table based on logical conditions (e.g., eliminate loopback interfaces `lo` from network adapter tables).
* **Merge Tables:** Combines two tabular datasets into a single consolidated table using a shared key.
* **Set Parameter Value:** Assigns a scalar string or variable value to a target CI field.

---

## Pattern Variables & Tabular Transformations

Pattern execution relies heavily on **Pattern Variables** and **In-Memory Tables**:
* **Scalar Variables:** Preceded by a dollar sign (e.g., `$computer_system.name`, `$os_version`, `$serial_number`).
* **Table Variables:** Two-dimensional in-memory datasets representing repeating child components (e.g., `$disk_table`, `$network_adapters`, `$installed_software`).

### Example: Transforming Disk Partition Telemetry
When discovering storage, a pattern step executes `df -k` on Linux. The resulting tabular string is parsed into an in-memory table `$storage_table` with columns:
* `mount_point`
* `total_blocks`
* `available_blocks`
* `file_system`

Subsequent pattern steps apply mathematical transformations (converting 1K-blocks to gigabytes) and map the table columns directly into the `cmdb_ci_file_system` table, linking each file system to the parent server CI via the IRE.

---

## Customizing Patterns Safely via Extension Sections

One of the greatest hazards in ServiceNow ITOM maintenance is modifying **Out-of-the-Box (OOTB)** patterns directly. 

When you modify an OOTB pattern's main Identification Section, the platform marks that record as customized. During future family upgrades (e.g., upgrading from Washington DC to Xanadu), ServiceNow's upgrade engine detects the customization and **skips updating the pattern**, locking your instance out of new OS support, bug fixes, and security patches.

```
+-------------------------------------------------------------------------------+
|                       Upgradability Preservation Model                        |
|                                                                               |
|   OOTB Identification Section:             Custom Extension Section:          |
|   +---------------------------------+     +---------------------------------+ |
|   | Owned by ServiceNow Product     |     | Owned by Enterprise Customer    | |
|   | Overwritten on Platform Upgrade |     | PRESERVED on Platform Upgrade   | |
|   | DO NOT TOUCH DIRECTLY           |     | Put All Custom Steps Here       | |
|   +---------------------------------+     +---------------------------------+ |
+-------------------------------------------------------------------------------+
```

### How to Create a Pattern Extension Section
1. In ServiceNow, navigate to **Pattern Designer > Discovery Patterns**.
2. Open the target pattern (e.g., `Linux Server`).
3. Click the **Extension Sections** tab at the bottom of the form.
4. Click **New** to create an extension section (e.g., `Enterprise Custom Tag Discovery`).
5. Add your custom commands, regex parsers, and custom field assignments inside this extension.
6. Save and publish the pattern. During discovery, ServiceNow automatically runs the main Identification Section first, followed immediately by your custom Extension Section. Future ServiceNow platform upgrades will cleanly update the main section while leaving your extension intact.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `sa_pattern` | Discovery Patterns | Contains the master pattern definitions, target CI types, and identification steps. |
| `sa_pattern_pre_post_script` | Pre/Post Pattern Scripts | JavaScript scripts that execute before or after pattern execution to manipulate payloads. |
| `discovery_pattern_extension` | Pattern Extensions | Stores modular, upgrade-safe custom extension sections attached to base patterns. |
| `discovery_proc_spec` | Process Classifiers | Maps running processes (e.g., `postgres`, `mongod`) to trigger application-specific patterns. |
| `discovery_classy` | Discovery Classifiers | Classifies devices based on open ports/OS strings to trigger horizontal patterns. |

---

## Practical Configuration Walkthrough

### Step 1: Launching the Pattern Designer Debugger
1. Navigate to **Pattern Designer > Discovery Patterns**.
2. Open the **Linux Server** pattern.
3. Click the **Debug** button in the header.
4. In the Debug window:
   * **Host IP:** Enter the IP address of a reachable Linux server (e.g., `10.10.40.15`).
   * **MID Server:** Select the assigned MID Server.
5. Click **Connect**. The MID Server opens a live interactive SSH session to the target host.

### Step 2: Adding a Step in an Extension Section
1. Under the **Extension Sections** tree, click **Add Step**.
2. Set **Operation** to `SSH Command`.
3. Set **Command** to:
   ```bash
   cat /etc/corporate_release | grep "ENVIRONMENT" | awk -F '=' '{print $2}'
   ```
4. Set **Target Variable** to `$environment_tag`.
5. Click **Test with Debugger**. The Pattern Designer executes the command in real-time against the live server and displays the output (`PRODUCTION`) in the variable pane.
6. Add a second step:
   * Set **Operation** to `Set Parameter Value`.
   * Set **Field Name** to `u_environment_tier`.
   * Set **Value** to `$environment_tag`.
7. Click **Save** and **Publish**.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Broken Custom Extension After Platform Upgrade
* **Symptom:** Following a platform upgrade from Tokyo to Washington DC, Discovery continues to populate Linux servers, but the enterprise's custom fields (`u_datacenter_rack_unit` and `u_asset_tag_barcode`) are suddenly completely empty for all 5,000 Linux servers.
* **Diagnosis:**
  1. An audit of `sys_upgrade_history_log` revealed that the previous ITOM administrator had edited the OOTB `Linux Server` pattern's main Identification Section directly.
  2. Because the record had been altered, the platform upgrade skipped updating the Linux Server pattern to preserve the customer's changes.
  3. However, newer Linux target operating systems (RHEL 9) had changed their default partition output format. The old, un-upgraded pattern step failed to parse the partition table, terminating exploration before the custom steps could execute.
* **Resolution:**
  1. Revert the OOTB `Linux Server` pattern back to the standard ServiceNow Washington DC baseline version via the **Upgrade History** module.
  2. Create a clean **Pattern Extension Section** named `Corporate Linux Attributes Extension`.
  3. Migrate the custom commands and field mappings into the Extension Section.
  4. Test the pattern using the Pattern Debugger; both the Washington DC base OS telemetry and custom enterprise fields populate accurately into the CMDB.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Always Use Extension Sections:** Never edit an OOTB pattern's main Identification Section directly. Always isolate customizations in Extension Sections.
* **Test with Pattern Debugger Before Publishing:** Always validate new steps on a live development host using the Pattern Debugger to inspect variable tables and exit codes.
* **Filter Unneeded Table Rows:** Use the **Filter Table** step operation to prune loopback addresses, virtual dummy interfaces, and temporary swap mounts before sending data to the IRE.

### Antipatterns to Avoid
* **Heavy Disk-Searching Commands:** Never execute unrestricted file system searches (such as `find / -name "*.conf"`) in pattern steps. This spikes target server storage I/O to 100%, causing performance degradation on production database servers.
* **Hardcoded Hostnames or Credentials:** Never embed plaintext passwords, API tokens, or hardcoded IP addresses inside pattern steps.
* **Writing Legacy Probes for New CI Classes:** Avoid authoring legacy JavaScript probes and sensors for new infrastructure. Always use the Pattern Designer.
