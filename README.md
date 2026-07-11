# CyberShield AI – Network Intrusion Detection & Threat Intelligence Platform

CyberShield AI is an enterprise-grade, modern cybersecurity platform designed to function like a professional **Security Operations Center (SOC)** console. The platform analyzes network flows, predicts malicious traffic using **Machine Learning**, computes real-time threat scores, displays visual global attack maps, and logs auditable security incidents.

---

## 🚀 Key Platform Features

*   **SOC Command Dashboard**: Circular gauges showing overall system health, interactive Recharts timelines, protocol distribution indicators, and high-priority alarms.
*   **Batch AI Traffic Analyzer**: Drag-and-drop CSV logs parser that sends rows to the Scikit-Learn model to evaluate and display batch prediction results with ML confidence percentages.
*   **Real-Time Packet Monitor**: Renders a scrolling terminal intercepting TCP/UDP/ICMP packets, triggering flashing warning banner overlays if an intrusion occurs.
*   **SVG Threat Intelligence Radar**: Flashing ping animations drawing vector arcs from attacker countries straight to your SOC nodes, alongside command-line mitigation checklists.
*   **Incident Audits Table**: Filterable logs of all categorized threats, enabling analysts to mitigate incidents (restoring the health index score) and download Excel CSV audit reports.
*   **Audit Logger & System Specs**: Inspects MongoDB database connection modes (with automatic standby fallbacks), memory process diagnostic heap usages, and global activity audit trails.

---

## 🛠️ Microservices Architecture & Flow

The system runs as three independent microservices communicating in parallel:

```
                  +--------------------------------+
                  |  You: The Security Analyst     |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  1. React Frontend (Port 5173) |  <-- Vite / Tailwind v4 SOC Console
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  2. Node Backend (Port 5000)   |  <-- Express API Gateways
                  +--------------------------------+
                     /                          \
                    v                            v
  +-----------------------------------+   +------------------------------------+
  | 3. MongoDB / In-Memory Database   |   | 4. Python ML Service (Port 5001)   |
  |  (Incident records & audit logs)  |   |   (Flask / Random Forest Classifier)
  +-----------------------------------+   +------------------------------------+
```

1.  **Incoming Flow**: Network packets logging 8 variables (`duration`, `protocol_type`, `service`, `src_bytes`, `dst_bytes`, `count`, `srv_count`, `serror_rate`) pass through the sensor gateway.
2.  **AI Classification**: The Express backend routes variables to the Python ML server.
3.  **Model Inference**: The **Random Forest Classifier** processes features, maps probability vectors, and responds with label classifications (DoS, DDoS, Port Scan, Brute Force, Probe, Botnet, Normal) and confidence percentages.
4.  **Audit Trail**: The backend logs threats, triggers alarm indicators for malicious flows, and writes records to the database.

---

## ⚙️ Prerequisites & Requirements

Before booting, ensure the host machine has the following baseline software installed:

1.  **Node.js (LTS Version)**: [Download Node.js](https://nodejs.org)
2.  **Python (3.10 to 3.13)**: [Download Python](https://www.python.org/downloads/)
    *   *Important*: Ensure the checkbox **"Add Python to PATH"** is checked during installation.
3.  **MongoDB (Optional)**: If MongoDB is offline or not installed, the platform **automatically falls back to a mock In-Memory database store** loaded with realistic starting incidents, so you don't need MongoDB running to test the app!

---

## ⚡ Setup & Execution Guide

Follow these three steps to download libraries and launch the platform:

### Step 1: Install Python Libraries
Navigate to the `ml-service` folder inside the project and install requirements via terminal:
```cmd
cd ml-service
pip install -r requirements.txt
```

### Step 2: Boot Platform Launcher
Return to the root workspace folder and launch the orchestrator script:
```cmd
run.bat
```
*   **What this does**: Automatically installs Express backend and React frontend node modules, runs model training to output `model.pkl` and `sample_network_traffic.csv` in the root, and starts all three servers simultaneously!

### Step 3: Browse to the SOC Portal
Vite will automatically open your browser. If not, go to:
🔗 **http://localhost:5173**

Log in using the pre-seeded Analyst profiles:
*   **Administrator Access**:
    *   **Email**: `admin@cybershield.ai` | **Password**: `admin123`
*   **Tier 1 Analyst Access**:
    *   **Email**: `analyst@cybershield.ai` | **Password**: `user123`

---

## 📁 Key File Structure

*   [run.bat](run.bat) — Microservices parallel orchestrator script.
*   [sample_network_traffic.csv](sample_network_traffic.csv) — 150-row network flow dataset ready for drag-and-drop analysis.
*   [SOC_ANALYST_GUIDE.md](SOC_ANALYST_GUIDE.md) — Comprehensive guide for analysts explaining threat parameters and features.
*   **`ml-service/`**:
    *   `train.py` — program to train and serialize the Random Forest Classifier.
    *   `app.py` — Flask prediction server.
*   **`backend/`**:
    *   `server.js` — Main Express driver.
    *   `db.js` — Mongoose / In-memory storage abstraction broker.
    *   `models/Schemas.js` — DB schema collections.
*   **`frontend/`**:
    *   `src/App.jsx` — React router & notifications manager.
    *   `src/pages/` — SOC submodules (Dashboard, Analyzer, Intel, History, Admin).
