# CyberShield AI – SOC Threat Platform Analyst Guide

Welcome, Analyst! This guide contains everything you need to understand the platform's architecture, threat definitions, and a step-by-step manual to run your first batch intrusion analysis.

---

## 🧠 1. Platform Architecture

CyberShield AI is built as a three-tier microservice architecture:

```
                  +--------------------------------+
                  |  You: The Security Analyst     |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  1. React Frontend (Port 5173) |  <-- Glassmorphic SOC Console
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  2. Node Backend (Port 5000)   |  <-- Security API Gateway
                  +--------------------------------+
                     /                          \
                    v                            v
  +-----------------------------------+   +------------------------------------+
  | 3. MongoDB / In-Memory Database   |   | 4. Python ML Service (Port 5001)   |
  |  (Incident records & audit logs)  |   |   (Random Forest Threat Classifier)|
  +-----------------------------------+   +------------------------------------+
```

*   **Frontend (Port 5173)**: React.js console displaying dashboard metrics, charts, live terminal scrolls, global ping maps, and reports.
*   **Backend (Port 5000)**: Express.js server managing authentications, uploader parsers, alert queues, and DB broker fallbacks.
*   **Machine Learning Service (Port 5001)**: Flask API hosting a pre-trained **Random Forest Classifier** trained using Scikit-Learn to evaluate network telemetry variables.

---

## 🛡️ 2. Network Flow Features & AI Intrusions Definitions

When network traffic passes through our virtual gateway, the interceptor logs **8 key variables**:

| Variable | Description |
| :--- | :--- |
| `duration` | Length of connection in seconds. |
| `protocol_type` | Network protocol used (`tcp`, `udp`, `icmp`). |
| `service` | Web service target port (`http`, `dns`, `ftp`, `ssh`, `smtp`, `private`). |
| `src_bytes` | Bytes sent from source to destination. |
| `dst_bytes` | Bytes returned from destination to source. |
| `count` | Number of connections to the same host in past 2 seconds. |
| `srv_count` | Number of connections to the same service in past 2 seconds. |
| `serror_rate` | Ratio of connections with SYN errors (abnormal handshakes). |

The **AI Predictor Engine** parses these metrics to classify traffic into **7 threat categories**:

1.  **NORMAL**: Standard, secure web traffic. No alerts generated.
2.  **DoS (Denial of Service)**: High-connection rates with high SYN errors (`serror_rate > 0.7`) target private ports (TCP).
3.  **DDoS**: High speed flood of incoming UDP packet bursts (high connection counts, zero destination bytes returned).
4.  **BRUTE FORCE**: Slow, long-duration TCP connections targeting secure remote access ports (`ssh` or `ftp`) repeatedly.
5.  **PORT SCAN**: Large connection counts targeting a single host while sweeping across multiple ports (`srv_count = 1`).
6.  **BOTNET**: Outbound HTTP traffic with medium connection rates containing signature high-byte payloads.
7.  **PROBE**: Small ICMP sweeping packets targeting DNS/route ports to map network layouts.

---

## 🔎 3. How to Run Your First Security Audit (Step-by-Step)

Follow these steps to run a full network analysis as a SOC analyst:

### Step 1: Sign in to the Console
1.  Open **http://localhost:5173** in your browser.
2.  In the portal screen, sign in with the Administrator keys:
    *   **Email**: `admin@cybershield.ai`
    *   **Password**: `admin123`
3.  Click **Access Command Module**.

### Step 2: Investigate the Dashboard
*   **Security Index**: Shows the overall health score of the network (e.g. `98%`). If active, unmitigated critical alerts are registered in the database, this score automatically drops to alert you!
*   **Assessment Timeline**: Area charts showing risk levels calculated over the last 30 network incidents.
*   **Protocol distribution**: Interactive pie chart displaying TCP vs UDP vs ICMP packets.
*   **Live Alarms Feed**: Displays recent critical threat alerts logged by the system.

### Step 3: Run Batch AI Traffic Analysis (Upload a CSV!)
1.  Click the **Traffic Analyzer** tab in the top navigation bar.
2.  Open your file manager and go to the project root folder: `C:\Users\Bharath\NIDS`.
3.  Locate the generated mock trace log file: **`sample_network_traffic.csv`**.
4.  **Drag and drop** this CSV file directly into the dotted upload card.
5.  Click **Execute Machine Inference**.
6.  **Analyze the Output**: The AI immediately parses all flow features and displays a **Threat Classification Matrix**! It charts normal vs malicious shares and shows a live trace log indicating source IPs and individual ML classification confidence scores (e.g. `99.2%`).

### Step 4: Inspect the Live Monitor & Warning Alarms
1.  Go to the **Real-Time Monitor** tab.
2.  Toggle **Resume Telemetry** to start the scrolling packet monitor.
3.  You will watch live connection packets flowing through the system.
4.  **The Alarms**: The moment a simulated package triggers an attack signature (e.g. DoS or DDoS), a **glowing warning banner** will pop up at the top of your screen: `CRITICAL ALARM: DDoS Attack vector active from IP 185.220.101.44`! 
5.  Click **Acknowledge Alert** on the right side to log it in the incident logs.

### Step 5: Mitigate Logs & Export Security Reports
1.  Go to the **Attack History** tab.
2.  You will see a detailed tabular spreadsheet of all threats logged in the database.
3.  You can filter by attack type or search for specific source IPs.
4.  To resolve a threat, click the green **Mitigate** button. The status instantly updates to `Mitigated`, automatically resolving the corresponding alarm and restoring your main Security Index score!
5.  Click the blue **Export CSV** button to download a complete, structured security spreadsheet audit report onto your computer! You can also click **Print Report** to generate a clean PDF summary report layout.
