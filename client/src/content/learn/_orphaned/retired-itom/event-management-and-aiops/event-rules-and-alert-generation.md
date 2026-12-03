# Event Rules and Alert Generation: Filtering, Transformation, and CI Binding

Raw telemetry arriving from external monitoring platforms is notoriously messy. A single server might be identified as an IP address (`10.42.18.91`) by SolarWinds, a short hostname (`db-prod-01`) by Nagios, a fully qualified domain name (`db-prod-01.corp.internal`) by Dynatrace, or an instance ARN (`arn:aws:ec2:us-east-1:123456789:instance/i-0abcdef123`) by AWS CloudWatch. Furthermore, telemetry often includes low-priority noise, such as transient CPU spikes that normalize within seconds.

**Event Rules** (`em_event_rule`) serve as the platform's core data-transformation engine. They intercept raw records in `em_event`, filter out unneeded noise, normalize disparate naming conventions, calculate threshold counters, bind events to the correct Configuration Items (CIs) in the CMDB via the **Identification and Reconciliation Engine (IRE)**, and generate actionable records in `em_alert`.

---

## 1. Event Rule Architecture & Execution Flow

When an event transitions from `Ready` to `Processing`, the rule engine evaluates active Event Rules sequentially based on their numerical **Order** attribute.

```mermaid
flowchart TD
    RAW["Raw Inbound Event\n(em_event: State = Processing)"]
    
    subgraph RuleEngine ["Event Rule Processing Loop (Order 100 -> 900)"]
        MATCH{"Rule Filter Matches?\n(source, type, node regex)"}
        TRANS["Transform & Compose\n- Extract regex variables\n- Standardize node & resource\n- Calculate message_key"]
        THRESH{"Threshold Rule\nConfigured?"}
        THRESH_EVAL{"Threshold Met?\n(e.g., 5 events in 10 mins)"}
        THRESH_COUNT["Increment Counter in Memory\nMark Event Processed\n(No Alert Created Yet)"]
        IRE_BIND["CMDB CI Binding via IRE\n(Lookup against cmdb_ci)"]
        STOP{"'Stop Processing'\nEnabled?"}
    end

    CREATE["Create or Update em_alert Record\n- Bind CI (cmdb_ci)\n- Set Severity & Priority\n- Link Impacted Services"]
    NEXT_RULE["Evaluate Next Event Rule\n(Order + 10)"]
    IGNORE["Mark Event 'Ignored'\n(No Alert Created)"]

    RAW --> MATCH
    MATCH -->|"No Match"| NEXT_RULE
    MATCH -->|"Match"| TRANS
    TRANS --> THRESH
    THRESH -->|"No"| IRE_BIND
    THRESH -->|"Yes"| THRESH_EVAL
    THRESH_EVAL -->|"Counter < Target"| THRESH_COUNT
    THRESH_EVAL -->|"Counter >= Target"| IRE_BIND

    IRE_BIND --> CREATE
    CREATE --> STOP
    STOP -->|"Yes"| END_CYCLE["Exit Rule Loop"]
    STOP -->|"No"| NEXT_RULE

    classDef proc fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef rule fill:#0f172a,stroke:#f59e0b,stroke-width:2px,color:#fff;
    classDef alert fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef stop fill:#831843,stroke:#f43f5e,stroke-width:2px,color:#fff;

    class RAW,NEXT_RULE,THRESH_COUNT,IGNORE,END_CYCLE proc;
    class MATCH,TRANS,THRESH,THRESH_EVAL,IRE_BIND,RuleEngine rule;
    class CREATE alert;
    class STOP stop;
```

### The Four Core Tabs of an Event Rule

Every Event Rule configuration in ServiceNow consists of four dedicated sections:

1. **Event Filter:** Evaluates whether an incoming event qualifies for this rule based on conditions (e.g., `Source = Datadog`, `Type CONTAINS CPU`, `Node MATCHES REGEX ^prod-.*`).
2. **Transform and Compose:** Extracts specific strings from raw payload fields using regular expressions, sets standard fields (`Node`, `Type`, `Resource`, `Metric Name`), and builds a unified `message_key`.
3. **Threshold:** Defines stateful criteria so that transient spikes do not generate an alert immediately. For example: generate an alert only if the event fires **5 times within a 10-minute sliding window**.
4. **CI Binding:** Specifies how the event will resolve to a real Configuration Item in `cmdb_ci`. It can leverage IRE identification rules, explicit class lookups, or custom matching scripts.

---

## 2. Key ITOM Schema Tables for Event Rules

| Table Label | System Identifier | Critical Fields | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Event Rule** | `em_event_rule` | `name`, `order`, `active`, `filter_condition`, `stop_processing`, `threshold_active`, `ci_identification_rule` | The primary container for event matching, transformation, and binding logic. |
| **Event Rule Transform** | `em_event_rule_transform` | `event_rule`, `target_field`, `transform_type`, `regex`, `variable_name` | Individual field transformations and regex variable extractions. |
| **Event Threshold Rule** | `em_threshold_rule` | `event_rule`, `duration`, `count`, `reset_time`, `threshold_field`, `threshold_operator`, `threshold_value` | Stateful tracking parameters governing time-windowed alert generation. |
| **CI Identification Rule** | `sa_ci_identifier` | `name`, `ci_class`, `search_fields`, `ire_rule` | Bridges Event Management to the CMDB Identification and Reconciliation Engine (IRE). |

---

## 3. Dynamic Field Mapping & Regex Variable Composition

Monitoring tools often bury critical device names inside deeply nested strings or custom JSON structures within `description` or `additional_info`. Event Rules allow you to extract these tokens into reusable variables using regex capture groups.

### Example: Extracting Hostname and Mount Point from Unstructured Syslog
Suppose a raw syslog event arrives with:
- **Source:** `Syslog-Parser`
- **Description:** `CRITICAL: High disk usage on storage volume /mnt/data01 for server srv-linux-db42.internal.net (used 98.7%)`

To bind this to both the host server and the specific file system:
1. Define a regex extraction rule on the `description` field:
   - **Regex Pattern:** `storage volume (?<mount_point>\S+) for server (?<host_fqdn>[a-zA-Z0-9.-]+)`
2. The engine creates two temporary runtime variables:
   - `${mount_point}` = `/mnt/data01`
   - `${host_fqdn}` = `srv-linux-db42.internal.net`
3. Map these variables in the **Transform and Compose** tab:
   - **Target Field `Node`:** `${host_fqdn}`
   - **Target Field `Resource`:** `${mount_point}`
   - **Target Field `Message Key`:** `${source}_${host_fqdn}_${mount_point}_DiskUtilization`

```
[Raw Event Description]
"CRITICAL: High disk usage on storage volume /mnt/data01 for server srv-linux-db42.internal.net"
                                    │                                  │
                  Regex Group 1: (?<mount_point>\S+)  Regex Group 2: (?<host_fqdn>[a-zA-Z0-9.-]+)
                                    │                                  │
                                    ▼                                  ▼
                              ${mount_point}                    ${host_fqdn}
                                    │                                  │
                   ┌────────────────┴──────────────────────────────────┴───────────────┐
                   ▼                                                                   ▼
       em_alert.resource = "/mnt/data01"                              em_alert.node = "srv-linux-db42.internal.net"
       
       em_alert.message_key = "Syslog-Parser_srv-linux-db42.internal.net_/mnt/data01_DiskUtilization"
```

---

## 4. Deep Dive: CMDB CI Binding via IRE

An alert that is not linked to a Configuration Item in the CMDB is considered an **orphan alert**. Orphan alerts cannot leverage Service Mapping topologies, cannot identify impacted business applications, and cannot trigger automated infrastructure remediation.

ServiceNow resolves CIs using the **Identification and Reconciliation Engine (IRE)** to guarantee data integrity.

### The CI Binding Resolution Hierarchy

```mermaid
flowchart TD
    START["Event Rule Processing: CI Binding Stage"]
    B1{"Strategy 1: IRE Binding\n(Match via FQDN, MAC, IP, Cloud ARN)"}
    B2{"Strategy 2: CI Type + Node Exact Match\n(Search cmdb_ci by name/dns_domain)"}
    B3{"Strategy 3: Manual Binding Rule\n(Custom scripted resolution / IRE payload)"}
    SUCCESS["CI Found!\nPopulate em_alert.cmdb_ci\nResolve Service Relationships"]
    FALLBACK["CI Unresolved\nem_alert.cmdb_ci left empty\nFlagged as Unbound Alert"]

    START --> B1
    B1 -->|"Exact IRE Match Found"| SUCCESS
    B1 -->|"No Match / Ambiguous"| B2
    B2 -->|"Direct Match Found"| SUCCESS
    B2 -->|"No Match"| B3
    B3 -->|"Custom Match Found"| SUCCESS
    B3 -->|"Failure"| FALLBACK

    classDef pass fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#831843,stroke:#f43f5e,stroke-width:2px,color:#fff;
    classDef eval fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;

    class B1,B2,B3 eval;
    class SUCCESS pass;
    class FALLBACK fail;
```

1. **Strategy 1: IRE Identification (Recommended):** The Event Rule passes the `node` (FQDN, IP address) and `resource` to the IRE identifier configured for the CI Class (e.g., `cmdb_ci_linux_server`). The IRE evaluates standard identification rules (e.g., matching FQDN first; if absent, matching primary IP + MAC; if cloud, matching AWS ARN).
2. **Strategy 2: CI Type & Node Query:** If IRE is bypassed, the engine executes a direct database query against the specified CI class where `name = ${node}` or `ip_address = ${node}`.
3. **Strategy 3: Scripted CI Resolution:** In complex enterprise architectures with multi-tenant domain separation or non-standard device tags, an administrator can write a scripted lookup using `new CIRelatedListMatcher()` to evaluate custom relationships or lookup tables.
4. **Binding to Application Services vs Infrastructure:** If the incoming event specifies a business service name in the `node` field, the binding engine targets `cmdb_ci_service_discovered` rather than a hardware server CI.

---

## 5. Event Threshold Rules: Suppressing Transient Noise

In cloud and virtualization platforms, CPU usage or disk latency often spikes momentarily during scheduled cron jobs, virus scans, or container spin-ups. Generating an immediate P1 alert every time CPU touches 95% creates intolerable alert fatigue.

**Event Threshold Rules** enforce temporal qualification before generating an operational alert.

### Threshold Rule Configuration Parameters

| Configuration Field | Example Setting | Operational Meaning |
| :--- | :--- | :--- |
| **Duration (Seconds)** | `600` (10 minutes) | The sliding temporal window within which incoming duplicate events are measured. |
| **Count** | `5` | The minimum number of qualifying events required within the window to generate an alert. |
| **Reset Time (Seconds)** | `900` (15 minutes) | If no matching events arrive within this interval, the internal counter resets to 0. |
| **Field to Evaluate** | `metric_name` or `severity` | The specific attribute tested for the threshold condition. |
| **Operator & Value** | `>= 90.0` | Mathematical comparison evaluated against the extracted metric. |

### The Threshold Engine State Loop
1. **Event 1 arrives (CPU = 96%):** The engine checks the in-memory cache for an active threshold bucket matching `${source}_${node}_${type}`. Counter initializes to `1`. Event `state` is set to `Processed`, but **no record is created in `em_alert`**.
2. **Events 2, 3, 4 arrive (within 6 minutes):** Counter increments to `4`. Events are marked `Processed`.
3. **Event 5 arrives (at minute 7):** Counter reaches `5`. The threshold is satisfied. The engine creates an `em_alert` with `Severity = Critical` and `Event Count = 5`.
4. **Subsequent Events (6 to 20):** While the alert remains open, incoming events continue to increment the alert's event counter and update its timestamp without creating duplicate alerts.

---

## 6. Execution Order and "Stop Processing" Logic

Because an enterprise may have hundreds of Event Rules, execution sequence is paramount:

```
[Event Arrives]
      │
      ▼
Order 100: "Drop Heartbeat Traps" ─── Filter Match? ──► Set Ignored & [Stop Processing] ──► (Exit)
      │ (No Match)
      ▼
Order 200: "AWS CloudWatch Production" ── Filter Match? ──► Transform & Compose & [Stop Processing] ──► (Exit)
      │ (No Match)
      ▼
Order 300: "Generic SolarWinds Rule" ─── Filter Match? ──► Default Transform (No Stop Processing)
      │
      ▼
Order 900: "Fallback Catch-All Rule" ─── Catches remaining unmatched telemetry
```

### The "Stop Processing" Checkbox
- When **Stop processing further rules** is **checked** (the default and best practice for specific rules), rule evaluation halts immediately upon a successful match. This prevents downstream catch-all rules from overwriting normalized fields or duplicate keys.
- When **unchecked**, the transformed event passes to the next sequential rule. This is typically used only for modular, multi-step pipeline architectures (e.g., Rule 10 extracts regex; Rule 20 applies thresholds).

---

## 7. Real-World Troubleshooting Scenario: The Broken Regex & Orphan Alerts

### Symptoms
Following the onboarding of a new Kubernetes monitoring integration via Datadog, operators in the Network Operations Center notice that hundreds of alerts are appearing with empty **Configuration Item** fields. Because `cmdb_ci` is null, the alerts fail to appear on the Service Operations Workspace service health dashboard, and automated PagerDuty notifications are not dispatched.

### Diagnosis Steps
1. Navigate to **Event Management > All Events** (`em_event.list`).
2. Filter for `Source = Datadog-K8s` and open an affected event.
3. Review the **Event Rule** related link on the form. The system indicates that Rule `K8s-Pod-Normalization (Order 250)` matched.
4. Inspect the **Transform and Compose** settings:
   - The regex was configured as: `pod:(?<pod_name>[a-z]+-[0-9]+)`
   - The actual inbound `resource` string was: `pod:checkout-service-prod-7d9f8c4-x12kl`
   - Because the pod name contained hyphens and alphanumeric characters that did not match `[a-z]+-[0-9]+`, the regex extraction failed silently, returning an empty `${pod_name}` variable.
5. With `${pod_name}` empty, the IRE identification rule attempted to search `cmdb_ci_docker_container` with an empty string, failing CI resolution.

### Resolution
1. Correct the regular expression in the Event Rule transform:
   ```regex
   pod:(?<pod_name>[a-zA-Z0-9_-]+)
   ```
2. In the **CI Binding** tab, update the binding strategy to search by both `Name` and `Cloud Resource ID` (retrieved from `additional_info.pod_uid`).
3. Reprocess the failed event by clicking the **Reprocess Event** UI action.
4. Verify that the event successfully binds to the existing Kubernetes pod CI in `cmdb_ci_kubernetes_pod`.

---

## 8. Best Practices and Antipatterns

| Operational Area | Antipattern | Recommended Best Practice |
| :--- | :--- | :--- |
| **Rule Ordering** | Setting all Event Rules with order `100` or random intervals like `101`, `102`. | Order rules in clean increments of 50 or 100 (`100`, `200`, `300`). Place hyper-specific exclusion rules at the top (`100-200`) and generic vendor catch-alls at the bottom (`800-900`). |
| **Stop Processing** | Leaving "Stop processing further rules" unchecked on specific vendor rules. | Always enable "Stop processing" once an event has been definitively matched, transformed, and bound. Unnecessary downstream rule evaluations waste platform CPU cycles. |
| **Threshold Design** | Applying threshold rules to critical hardware alarms (e.g., "Firewall Power Supply Failed"). | Reserve threshold rules for volatile, continuous metrics (CPU, Memory, Disk Latency). Never apply thresholds to discrete binary hardware failures; process them immediately. |
| **CI Binding** | Attempting to bind every event to the top-level Business Service CI directly. | Always bind the event to the lowest-level concrete infrastructure CI (e.g., the specific virtual disk or database instance). Let Service Mapping bubble up the service impact automatically. |
| **Regex Overhead** | Writing complex, catastrophic backtracking regular expressions (e.g., `(.*)+`). | Write tight, non-backtracking regex patterns (`^[a-zA-Z0-9_.-]+$`). Test regex patterns against production telemetry samples using online regex debuggers before deploying. |

---

## 9. Summary

Event Rules transform raw, ambiguous telemetry streams into pristine, actionable operational intelligence. By properly configuring **Event Filters**, **Regex Variable Extraction**, **Stateful Thresholds**, and **IRE CI Binding**, ITOM architects ensure that every alert in ServiceNow represents a verified technical reality linked directly to the enterprise CMDB.
