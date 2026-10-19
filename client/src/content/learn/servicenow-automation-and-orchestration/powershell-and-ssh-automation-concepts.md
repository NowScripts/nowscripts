# PowerShell and SSH Automation Concepts

## Overview
Automated incident remediation and IT operations orchestration ultimately require making surgical, authoritative state changes on target operating systems. While API-driven management exists for modern SaaS and cloud platforms, millions of enterprise workloads run on bare-metal and virtualized Windows and Linux hosts. 

Executing administrative actions on these endpoints requires deep mastery of two fundamental remote protocols: **PowerShell (via WinRM)** for Microsoft Windows environments and **SSH (Secure Shell)** for Linux and UNIX distributions. 

However, orchestrating remote execution at enterprise scale introduces significant engineering challenges: managing remote security contexts, capturing process exit codes, parsing unformatted standard output, and strictly preventing **remote command injection vulnerabilities**.

---

## Enterprise Analogy: The Dual-Lock Armored Vault & Safe Dialing

```
+---------------------------------------------------------------------------------------------------------+
|                                    THE SAFE DIALING ANALOGY                                             |
|                                                                                                         |
|  [ Central Vault Command ]   ====>  [ Armored Courier with Lockbox ] ====>  [ High-Security Endpoint ]  |
|  Pre-defined Combination            Delivers only certified keycard         Accepts verified keycard    |
|  Restricted, Fixed Values           No arbitrary tools allowed              Executes internal operation |
|                                                                                                         |
|  [ Unsanitized Input Risk ]  ====>  [ Malicious Explosive Insert ]   ====>  [ Compromised Target ]      |
|  String Concatenation:              Explodes inner lock mechanism           Complete system takeover    |
|  "svc_name; rm -rf /"               Bypasses security boundary              Data destruction            |
+---------------------------------------------------------------------------------------------------------+
```

Consider a bank headquarters dispatching instructions to open automated night deposit boxes at branches nationwide:
- In a **secure parameterized architecture**, the central bank sends a certified electronic keycard configured only to unlock Deposit Box #4. The branch vault mechanism accepts only that exact parameter and triggers the safe mechanism.
- In a **flawed, un-sanitized architecture**, the headquarters sends a courier with a blank authorization slip allowing the bearer to write down any instruction. A malicious actor intercepts the slip, writes "Open vault door AND detonate internal alarm," leading to complete breach.

In ServiceNow automation, directly concatenating user inputs into shell strings (`"systemctl restart " + userInput`) is equivalent to handing attackers a blank authorization slip. Robust automation requires parameterized execution, strict whitelist validation, and isolated protocol handling.

---

## Windows Automation: PowerShell and WinRM

ServiceNow MID Servers execute remote Windows commands by establishing remote **Windows Remote Management (WinRM)** sessions or leveraging PowerShell Direct.

```mermaid
flowchart TD
    subgraph ServiceNowCloud ["ServiceNow Cloud Instance"]
        ACT["Action Designer: PowerShell Step"]
        INP["Inputs: target_host, service_name"]
        VAL["Validation: Whitelist Regex Check"]
        ACT --> INP --> VAL
    end

    subgraph MIDHost ["MID Server (Windows Host)"]
        ECC["ECC Queue Pickup"]
        SEC["Local Credential Keystore"]
        JEA["PowerShell Wrapper Engine"]
        ECC --> SEC --> JEA
    end

    subgraph WindowsEndpoint ["Target Windows Server"]
        WINRM["WinRM Listener (Port 5985/5986)"]
        POW["PowerShell Remoting Session"]
        CMD["Execution: Restart-Service / Get-WinEvent"]
        WINRM --> POW --> CMD
    end

    VAL -->|ECC Output XML| ECC
    JEA -->|WS-Man HTTPS| WINRM
    CMD -->|JSON Output & ExitCode| JEA
    JEA -->|ECC Input XML| ServiceNowCloud

    style ServiceNowCloud fill:#e6f7ff,stroke:#1890ff,stroke-width:1px
    style MIDHost fill:#fffbe6,stroke:#faad14,stroke-width:1px
    style WindowsEndpoint fill:#f6ffed,stroke:#52c41a,stroke-width:1px
```

### 1. Key PowerShell Operations in ITOM
- **Managing Windows Services:**
  ```powershell
  # Safe idempotent service restart with status verification
  param(
      [Parameter(Mandatory=$true)]
      [ValidatePattern('^[a-zA-Z0-9_\-]+$')]
      [string]$ServiceName
  )

  $service = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
  if (-not $service) {
      throw "Service $ServiceName does not exist on target host."
  }

  Restart-Service -Name $ServiceName -Force -ErrorAction Stop
  $refreshed = Get-Service -Name $ServiceName
  [PSCustomObject]@{
      ServiceName = $refreshed.Name
      Status      = $refreshed.Status.ToString()
      Success     = ($refreshed.Status -eq 'Running')
  } | ConvertTo-Json
  ```

- **Querying Windows Event Logs for Anomalies:**
  ```powershell
  # Querying critical system events within the last 30 minutes
  $startTime = (Get-Date).AddMinutes(-30)
  Get-WinEvent -FilterHashtable @{
      LogName   = 'System'
      Level     = 1,2 # Critical, Error
      StartTime = $startTime
  } -MaxEvents 20 -ErrorAction SilentlyContinue | 
  Select-Object TimeCreated, Id, ProviderName, Message | 
  ConvertTo-Json
  ```

- **Inspecting & Managing Disk Volumes:**
  ```powershell
  # Querying volume capacity to determine remediation requirements
  Get-Volume | Where-Object { $_.DriveType -eq 'Fixed' } | 
  Select-Object DriveLetter, FileSystemLabel, 
                @{Name='PercentFree'; Expression={[math]::Round(($_.SizeRemaining / $_.Size) * 100, 2)}},
                @{Name='FreeGB'; Expression={[math]::Round($_.SizeRemaining / 1GB, 2)}} | 
  ConvertTo-Json
  ```

### 2. WinRM Security and Execution Policies
- **Execution Policy:** Ensure target endpoints allow automation by configuring `Set-ExecutionPolicy RemoteSigned -Scope LocalMachine` via Group Policy (GPO).
- **Transport Security:** WinRM should enforce HTTPS over port 5986 or rely on Kerberos encrypted communication over port 5985.
- **Just Enough Administration (JEA):** Restrict the automation service account using PowerShell JEA role capability files (`.psrc`), allowing only non-destructive cmdlets (e.g., `Restart-Service`) while blocking shell escapes.

---

## Linux/UNIX Automation: SSH Remote Execution

For Linux distributions (Red Hat, Ubuntu, CentOS, SUSE), the MID Server connects via SSH using standard TCP port 22, executing POSIX shell commands and evaluating terminal output.

```
+---------------------------------------------------------------------------------------------------+
|                                      SSH EXECUTION PIPELINE                                       |
|                                                                                                   |
|  [ MID Server (JSch SSH Client) ]  ==== SSH Handshake (Port 22) ====>  [ Linux Target Host ]     |
|  Presents SSH Private Key / Secret                                     sshd Validates Key         |
|  Allocates Non-Interactive PTY                                         Opens Restricted Shell     |
|                                                                                                   |
|  [ Command Execution & Return ]    <==== Structured Output Stream <=== [ Shell Execution ]       |
|  Parses stdout, stderr, & exit code                                    systemctl restart nginx    |
|  Converts POSIX stream into JSON data pills                            echo $? (Exit Status)      |
+---------------------------------------------------------------------------------------------------+
```

### 1. Key Linux Operations in ITOM
- **Managing System Daemons with Systemd:**
  ```bash
  #!/usr/bin/env bash
  set -euo pipefail

  SERVICE_NAME="$1"

  # Whitelist check
  if [[ ! "$SERVICE_NAME" =~ ^[a-zA-Z0-9_\-]+$ ]]; then
      echo "ERROR: Invalid service name format" >&2
      exit 1
  fi

  # Restart service and capture exit status
  systemctl restart "${SERVICE_NAME}"
  STATUS=$(systemctl is-active "${SERVICE_NAME}")

  echo "{\"service\":\"${SERVICE_NAME}\",\"status\":\"${STATUS}\",\"exit_code\":0}"
  ```

- **Querying File System Disk Utilization:**
  ```bash
  # Check partition usage on root mount
  df -Pk / | awk 'NR==2 {printf "{\"mount\":\"%s\",\"used_pct\":%d,\"free_kb\":%d}\n", $6, $5, $4}'
  ```

- **Process Management and Safe Termination:**
  ```bash
  # Terminate unresponsive zombie workers gracefully before force-killing
  PID=$(pgrep -f "worker_daemon" || true)
  if [ -n "$PID" ]; then
      kill -15 "$PID"
      sleep 2
      if kill -0 "$PID" 2>/dev/null; then
          kill -9 "$PID"
      fi
  fi
  ```

### 2. Capturing POSIX Exit Codes and Error Streams
In UNIX environments, every command returns an integer exit code between `0` and `255`:
- `Exit Code 0`: Success.
- `Exit Code 1-255`: Specific runtime failure (e.g., `127` = command not found, `126` = permission denied).
- Robust IntegrationHub SSH actions must capture both **Standard Output (`stdout`)** and **Standard Error (`stderr`)** separately, evaluating `$?` before declaring an action successful.

---

## Defense-in-Depth: Preventing Command Injection Vulnerabilities

The most catastrophic security vulnerability in infrastructure orchestration is **Command Injection**. When user-supplied or alert-derived parameters are concatenated directly into a command string, attackers can execute arbitrary malicious code.

```
+---------------------------------------------------------------------------------------------------+
|                                  COMMAND INJECTION ATTACK VECTOR                                  |
|                                                                                                   |
|  Concatenated Script:                                                                             |
|  $command = "Restart-Service -Name " + $serviceInput;                                             |
|                                                                                                   |
|  Malicious Input:                                                                                 |
|  "bits; Remove-Item C:\Windows\System32 -Recurse -Force"                                          |
|                                                                                                   |
|  Executed Payload on Endpoint:                                                                    |
|  Restart-Service -Name bits; Remove-Item C:\Windows\System32 -Recurse -Force                       |
|  ===================================> CATASTROPHIC OS CORRUPTION <==============================  |
+---------------------------------------------------------------------------------------------------+
```

### Mitigation Strategies in Action Designer
1. **Never Concatenate Raw Strings:** Always use parameterized script headers (`param([string]$Arg)`) in PowerShell or pass arguments as positional parameters (`"$1"`, `"$2"`) in Bash.
2. **Strict Whitelist Validation:** Enforce regex validation in the Flow Action's input pre-processing step:
   ```javascript
   // Input pre-processing script in Action Designer
   var inputPattern = /^[a-zA-Z0-9_\-\.]+$/;
   if (!inputPattern.test(inputs.service_name)) {
       throw new Error("Security Violation: Parameter contains illegal characters.");
   }
   ```
3. **Avoid Interactive Prompts:** Always append non-interactive flags (e.g., `-Force`, `-Confirm:$false`, `-y`) to prevent remote sessions from hanging indefinitely waiting for standard input (`stdin`).

---

## Architectural Data Model & Platform Tables

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `ecc_queue` | ECC Queue | Message transport carrying raw script commands and return streams. | `agent`, `topic` (`PowerShell`, `SSH`), `name`, `payload`, `state` |
| `discovery_credentials` | Credentials | Stores Windows domain accounts and SSH private keys. | `type` (`Windows`, `SSH Private Key`), `user_name`, `header_name` |
| `sys_alias` | Connection Alias | Decouples target IP from endpoint credentials. | `id`, `connection_type`, `default_credential` |
| `sys_hub_action_type_definition` | Action Definition | Encapsulates the PowerShell/SSH execution step. | `name`, `inputs`, `outputs`, `execution_type` |
| `ecc_agent_script_include` | MID Script Include | Reusable helper scripts cached locally on the MID Server. | `name`, `script`, `active` |

---

## Practical Configuration Walkthrough: Building a Secure PowerShell Action in Action Designer

### Step 1: Define Action Inputs and Validation
1. In Flow Designer, click **New > Action**. Name: `Windows - Restart Service Securely`.
2. In **Inputs**, add:
   - `target_host` (String, Mandatory)
   - `service_name` (String, Mandatory)
3. In **Input Evaluation**, add a script step to sanitize:
   ```javascript
   (function execute(inputs, outputs) {
       var regex = /^[a-zA-Z0-9_\-]+$/;
       if (!regex.test(inputs.service_name)) {
           throw new Error("Invalid service name format");
       }
       outputs.clean_service = inputs.service_name.trim();
   })(inputs, outputs);
   ```

### Step 2: Configure the PowerShell Step
1. Click **+ Add Step > PowerShell**.
2. **MID Server Selection:** Select `Auto-select MID Server` with capability `PowerShell`.
3. **Target Host:** Bind to Data Pill `Inputs -> target_host`.
4. **Execution Script:**
   ```powershell
   param(
       [string]$ServiceName
   )
   try {
       Restart-Service -Name $ServiceName -Force -ErrorAction Stop
       $svc = Get-Service -Name $ServiceName
       Write-Output "{""status"":""$($svc.Status)"",""code"":0}"
   } catch {
       Write-Error $_.Exception.Message
       exit 1
   }
   ```
5. In **Script Arguments**, map `$ServiceName` to `Step 1 -> clean_service`.

### Step 3: Parse Output and Define Action Outputs
1. Add a **JSON Parser Step** to parse the returned stdout.
2. Map `Action Outputs -> ServiceStatus` to the parsed JSON property.
3. Click **Save** and **Publish**.

---

## Enterprise Troubleshooting Scenario: Kerberos Double-Hop Failure in WinRM

### Symptom
A PowerShell step runs successfully when querying local registry keys on a target Windows server. However, when the script attempts to copy an installer file from an internal corporate network share (`\\fileshare.corp.local\packages`), the step fails with: `Access is denied (Exception from HRESULT: 0x80070005)`.

### Diagnosis
1. This is the classic **Windows Kerberos Double-Hop Problem**.
2. When the MID Server connects to Target Server A via WinRM, it passes Kerberos credentials.
3. By default, Windows security policy prohibits Target Server A from delegating those credentials a second time to access Network Share B.
4. As a result, the request to the network share arrives as an unauthenticated anonymous session, which is rejected.

### Resolution
1. **Option A: Enable CredSSP (Credential Security Support Provider):**
   - On the MID Server host, configure WinRM to allow CredSSP client delegation:
     ```powershell
     Enable-WSManCredSSP -Role Client -DelegateComputer "*.corp.local"
     ```
   - On the target servers, enable CredSSP server role:
     ```powershell
     Enable-WSManCredSSP -Role Server
     ```
   - In ServiceNow, update the PowerShell step configuration to select **Authentication Type: CredSSP**.
2. **Option B: Staging via MID Server Local Filesystem (Recommended):**
   - Instead of forcing the target server to pull files from a second-hop network share, have the MID Server download the package locally via HTTPS, and push it directly to the target server in the primary authenticated session.

---

## Best Practices and Antipatterns

### Best Practices
- **Enforce Non-Interactive Mode:** Always execute commands with flags that suppress interactive prompts (`systemctl --no-pager`, `Restart-Service -Force`).
- **Convert Output to Structured JSON:** Always design scripts to emit clean JSON strings (`ConvertTo-Json` in PowerShell, or manual JSON formatting in Bash). This allows Flow Designer to parse outputs directly into data pills.
- **Implement Strict Whitelist Sanitization:** Validate all string parameters against strict alphanumeric regular expressions before command construction.
- **Set Explicit Execution Timeouts:** Define hard timeout thresholds (e.g., 60 seconds) on every remote command step to prevent zombie processes.

### Antipatterns
- **Direct String Interpolation of User Inputs:** Constructing shell commands via string concatenation, exposing the infrastructure to catastrophic command injection.
- **Ignoring Return Exit Codes:** Assuming an SSH command succeeded simply because the SSH connection completed, without evaluating `$?`.
- **Using Privileged Domain Admin Accounts for Basic Health Probes:** Running lightweight read-only queries with high-privilege credentials, violating the principle of least privilege.
