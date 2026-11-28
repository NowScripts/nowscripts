<p align="center">
  <a href="https://nowscripts.in" target="_blank" rel="noopener noreferrer">
    <img src="client/public/logo.png" alt="NowScripts Logo" width="220" />
  </a>
</p>

<h1 align="center">NowScripts — Open-Source ServiceNow Learning &amp; Developer Ecosystem</h1>

<p align="center">
  <strong>Master the Now Platform through interactive paths, real-world sprint projects, Now Assist AI, and industry-grade curriculum.</strong>
</p>

<p align="center">
  <a href="https://github.com/kRamu81/nowscripts/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-Apache%202.0-blue.svg" alt="License: Apache 2.0" />
  </a>
  <a href="https://github.com/kRamu81/nowscripts/releases">
    <img src="https://img.shields.io/badge/Release-v1.0.0-emerald.svg" alt="Latest Release" />
  </a>
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20.x-green.svg" alt="Node Version" />
  </a>
  <a href="https://www.typescriptlang.org">
    <img src="https://img.shields.io/badge/TypeScript-5.x-blue.svg" alt="TypeScript" />
  </a>
  <a href="https://docker.com">
    <img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker&logoColor=white" alt="Docker Ready" />
  </a>
  <a href="https://discord.gg/nowscripts">
    <img src="https://img.shields.io/badge/Community-Discord-5865F2.svg?logo=discord&logoColor=white" alt="Discord Community" />
  </a>
</p>

<p align="center">
  <a href="https://nowscripts.in"><strong>Live Platform</strong></a> &nbsp;&bull;&nbsp;
  <a href="#-quick-start"><strong>Quick Start</strong></a> &nbsp;&bull;&nbsp;
  <a href="#-core-capabilities"><strong>Core Capabilities</strong></a> &nbsp;&bull;&nbsp;
  <a href="#-learning-paths"><strong>Learning Paths</strong></a> &nbsp;&bull;&nbsp;
  <a href="CONTRIBUTING.md"><strong>Contributing</strong></a> &nbsp;&bull;&nbsp;
  <a href="SECURITY.md"><strong>Security Policy</strong></a>
</p>

---

## 📖 Overview

**NowScripts** is an open-source educational platform and developer ecosystem built exclusively for the ServiceNow ecosystem. Going beyond static documentation and fragmented tutorials, NowScripts provides structured, project-driven learning paths, browser-based sandboxes, certification preparation, and intelligent AI assistance to accelerate your journey from platform fundamentals to enterprise architect.

Whether you are a budding **System Administrator (CSA)**, an **Application Developer (CAD)**, an **Implementation Specialist (ITSM/HAM/SAM)**, or exploring **Now Assist and Generative AI**, NowScripts equips you with the mental models, practical patterns, and production-tested knowledge needed to succeed in enterprise environments.

NowScripts is open source and community-driven, created and maintained by **[Kanam Ramu](https://github.com/kRamu81)** and the NowScripts Community.

---

## ✨ Core Capabilities

| Capability | Description |
| :--- | :--- |
| 🎓 **Structured Learning Paths** | Comprehensive curricula organized into role-based paths (System Administrator, Application Developer, Technical Architect) and module deep-dives (ITSM, Flow Designer, CMDB). |
| 🧠 **Now Assist & AI Workflows** | In-depth coverage of GenAI on ServiceNow, including Now Assist Skill Kit, Prompt Engineering, Agentic Workflows, and Creator Studio integration. |
| 🛠️ **Hands-on Simulators** | Interactive browser-based environments to explore form anatomy, condition builders, business logic execution sequence, and update sets without exhausting PDI quotas. |
| 🏆 **Certification Readiness** | Scenario-based practice assessments modeled on actual CSA, CAD, and CIS certification blueprints, complete with detailed architectural explanations. |
| 🚀 **Enterprise Sprint Projects** | Guided, real-world portfolio projects simulating enterprise change management, custom scoped apps, integration hubs, and incident automation. |
| 🌓 **Dual-Theme Modern UI** | Built with React, TypeScript, Tailwind CSS, and Framer Motion, offering full responsive support and optimized dark/light modes. |
| 🐳 **One-Click Containerization** | Docker and Docker Compose setups for rapid self-hosting, team onboarding, and isolated development environments. |

---

## 🧭 Learning Paths & Curriculum

NowScripts provides comprehensive learning tracks covering both platform core and specialized workflows:

```
NowScripts Curriculum Architecture
 ├── Platform Foundations (Architecture, Next Experience UI, Lists, Forms, ACLs, Update Sets)
 ├── IT Service Management (Incident, Problem, Change, Request, Service Catalog, SLA Management)
 ├── Flow Designer & Automation (Triggers, Actions, Subflows, IntegrationHub Spokes)
 ├── Scoped Application Development (Tables, Studio, UI Actions, Script Includes, Client Scripts)
 ├── Now Assist & Generative AI (LLMs, Prompt Engineering, Skill Kit, Agentic Workflows)
 ├── Data Foundations & CMDB (Common Service Data Model - CSDM 4.0, Discovery, Service Mapping)
 └── Certification Preparation (CSA Mock Labs, CAD Developer Assessment, CIS Implementation)
```

---

## 🚀 Quick Start

Get NowScripts running locally in minutes using Docker or manual Node.js setup.

### Option A: Docker Compose (Recommended)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kRamu81/nowscripts.git
   cd nowscripts
   ```

2. **Configure environment files:**
   ```bash
   cp client/.env.example client/.env
   cp server/.env.example server/.env
   ```

3. **Launch the stack:**
   ```bash
   docker-compose up -d --build
   ```

4. **Access the platform:**
   - **Web UI:** `http://localhost:80`
   - **Backend API:** `http://localhost:5000`
   - **Live Logs:** `docker-compose logs -f`

---

### Option B: Local Node.js Development

#### Prerequisites
- **Node.js** >= 20.x
- **npm** >= 10.x
- **MongoDB** instance running locally or via MongoDB Atlas

#### 1. Setup Backend Server
```bash
cd server
npm install
npm run dev
```
*Backend runs on `http://localhost:5000`.*

#### 2. Setup Frontend Client
In a new terminal window:
```bash
cd client
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🏗️ Tech Stack & Architecture

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Markdown Renderer, KaTeX
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io, JWT Authentication
- **DevOps & Hosting:** Docker, Docker Compose, Nginx, PM2, Render, Vercel
- **SEO & Performance:** Automated dynamic XML sitemaps, lazy-loaded chunk splitting, responsive layouts

---

## 🤝 Contributing

We welcome contributions from developers, technical instructors, and ServiceNow professionals worldwide! 

Whether you want to fix a bug, expand a lesson, propose a new learning path, or polish the user experience:
1. Review our [Code of Conduct](CODE_OF_CONDUCT.md).
2. Read the [Contributing Guide](CONTRIBUTING.md) for branch naming conventions, PR guidelines, and local verification steps.
3. Check open issues on [GitHub Issues](https://github.com/kRamu81/nowscripts/issues).

---

## 🔒 Security Policy

For vulnerability reporting guidelines, supported versions, and our coordinated disclosure timeline, please read our [Security Policy](SECURITY.md).

Please report security issues confidentially to **kanamramu18@gmail.com** rather than using public issue trackers.

---

## 📄 License

NowScripts is licensed under the **[Apache License, Version 2.0](LICENSE)**.

```
Copyright 2026 NowScripts Authors and Contributors

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0
```

---

<p align="center">
  Built with ❤️ for the global ServiceNow community by <a href="https://github.com/kRamu81"><strong>Kanam Ramu</strong></a> and contributors.
</p>
