<div align="center">

# 🧠 Enterprise Context Intelligence Platform

### *Stop searching for context. Let it arrive.*

**An AI engine that reconstructs the complete working context of any enterprise task — instantly.**

![banner-placeholder](https://via.placeholder.com/1200x300/0F172A/FFFFFF?text=Enterprise+Context+Intelligence+Platform)

<!-- BADGES -->
![Status](https://img.shields.io/badge/status-hackathon--build-orange?style=for-the-badge)
![Hackathon](https://img.shields.io/badge/HackVerse-2.0-blueviolet?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)
![Made with TypeScript](https://img.shields.io/badge/Made%20with-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Frontend-Next.js-000000?style=for-the-badge&logo=nextdotjs)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/DB-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

*Built for **HackVerse 2.0** — a 36-hour enterprise AI hackathon at MIT Bengaluru, in collaboration with IBM.*

</div>

<br>

> ### ⚡ The Pitch
> *"Would you rather spend 45 minutes reconstructing what happened — or 30 seconds reviewing it?"*
>
> Knowledge workers lose thousands of hours every month re-piecing together context scattered across emails, chats, tickets, spreadsheets, and documents. We built the engine that reconstructs it for them, automatically.

<br>

---

## 📑 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Workflow](#-workflow)
- [Tech Stack](#-tech-stack)
- [Why This Solution?](#-why-this-solution)
- [Innovation Highlights](#-innovation-highlights)
- [Scalability](#-scalability)
- [Impact](#-impact)
- [Target Users](#-target-users)
- [Future Scope](#-future-scope)
- [Repository Structure](#-repository-structure)
- [Installation](#-installation)
- [Usage](#-usage)
- [Screenshots](#-screenshots)
- [Demo](#-demo)
- [Team](#-team)
- [Roadmap](#-roadmap)
- [License](#-license)
- [Acknowledgements](#-acknowledgements)
- [Final Word](#-final-word)

---

## 🎯 The Problem

Modern enterprise work isn't blocked because information doesn't exist — it's blocked because information exists **everywhere**, and no single person ever has the complete picture.

Every day, employees interrupt real work to answer the same recurring questions:

| ❓ Question | 😩 Why It Hurts |
|---|---|
| Where did this start? | No single source of truth exists |
| Which document is the latest? | Versions live in silos, not systems |
| Who approved this? | Approvals are buried in email/chat threads |
| Why was this changed? | Reasoning isn't attached to the artifact |
| Which version is correct? | Conflicting copies across tools |
| What happened before I joined? | Institutional memory walks out the door |

A single procurement request might touch **Outlook, Teams, Excel, SAP, Jira, PDFs, Word docs, shared drives, Slack, and internal portals** — and reconstructing that history is manual, repeated, expensive, and completely invisible on any balance sheet.

**Who's affected?** Every knowledge worker who inherits a task, every new hire, every manager auditing a decision, and every AI agent that's asked to "just handle it" without the context to do so.

### Why existing tools fall short

Current platforms each store *a piece* of the puzzle — none of them own reconstruction:

| Tool | What it does | What it's missing |
|---|---|---|
| Microsoft Teams | Stores messages | No cross-tool linking |
| Slack | Stores conversations | No unified timeline |
| Jira | Stores tickets | No document/email context |
| SAP | Stores transactions | No narrative reasoning |
| SharePoint | Stores documents | No decision history |
| Celonis | Understands *processes* | Doesn't answer "what do I need to know *now*?" |
| IBM Enterprise AI | Provides enterprise intelligence | Needs richer, reconstructed context to reason over |

> **The gap:** none of them answer — *"When someone resumes work, can they instantly recover every piece of relevant context without manually searching across systems?"*

---

## 💡 Our Solution

We're not building another chatbot. We're not building another dashboard.

The **Enterprise Context Intelligence Platform** continuously connects fragmented enterprise artifacts — emails, chats, tickets, documents, spreadsheets — and reconstructs the complete working context for any task, project, approval, or incident.

**Instead of searching, the context arrives.**

<table>
<tr>
<th>🔴 Current Reality</th>
<th>🟢 With Our System</th>
</tr>
<tr>
<td>

Vendor Complaint → Email → Teams Discussion → Spreadsheet Updated → Manager Approval → PDF Generated → Employee Leaves / New Hire Joins → **2 hours spent understanding everything**

</td>
<td>

Vendor Complaint → AI Links Every Artifact → Builds Complete History → Shows Timeline → Explains Decisions → Highlights Missing Info → **Work resumes in minutes**

</td>
</tr>
</table>

### What makes it fundamentally different

| We are NOT | We ARE |
|---|---|
| **Process mining** *(asks "what happened?")* | Asking *"what does the next person need to continue instantly?"* |
| **Search** *(returns documents)* | Reconstructing *work* |
| **RAG** *(answers questions)* | Rebuilding *enterprise memory* |
| **Another Copilot** *(helps you write)* | Eliminating context rebuilding entirely |

---

## ✨ Key Features

| Feature | Benefit |
|---|---|
| 🔗 **Cross-Artifact Linking** | Automatically connects emails, chats, tickets, and documents that relate to the same task — no manual tagging required |
| 🕒 **Unified Timeline Generation** | Turns scattered fragments into a single chronological narrative of how a task evolved |
| ✅ **Decision & Approval Tracing** | Surfaces *who* approved *what*, and *why*, without digging through inboxes |
| ⚠️ **Contradiction Detection** | Flags conflicting versions or statements across sources before they cause costly mistakes |
| 🧩 **Missing-Info Highlighting** | Identifies gaps in the record — the questions nobody answered yet |
| 📝 **Instant Handover Briefings** | Generates a concise summary so a new hire or returning employee can resume work in minutes, not hours |

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Sources["📥 Fragmented Enterprise Sources"]
        A1[Outlook Email]
        A2[Teams / Slack Chat]
        A3[Excel / SAP]
        A4[Jira Tickets]
        A5[PDF / Word Docs]
        A6[Shared Drive / Portal]
    end

    subgraph Ingestion["🔄 Ingestion & Normalization Layer"]
        B1[Connectors / Parsers]
        B2[Entity & Metadata Extraction]
    end

    subgraph Core["🧠 Context Reconstruction Engine"]
        C1[Artifact Linking Graph]
        C2[Timeline Builder]
        C3[Decision & Approval Tracer]
        C4[Contradiction Detector]
        C5[Gap / Missing-Info Analyzer]
    end

    subgraph Data["🗄️ Persistence Layer"]
        D1[(PostgreSQL via Supabase)]
        D2[Prisma ORM]
    end

    subgraph Experience["🖥️ Application Layer"]
        E1[Next.js + React + TypeScript UI]
        E2[React Flow Timeline & Graph View]
        E3[Node.js + Express API]
    end

    Sources --> Ingestion
    Ingestion --> Core
    Core --> D2 --> D1
    Core --> E3
    E3 --> E1
    E1 --> E2
```

**Module breakdown:**

- **Ingestion & Normalization** — pulls raw artifacts from every enterprise source and normalizes them into a common schema.
- **Artifact Linking Graph** — the heart of the engine; connects related fragments across tools into a single relationship graph.
- **Timeline Builder** — orders linked artifacts chronologically into a human-readable narrative.
- **Decision & Approval Tracer** — extracts who decided what, and attaches the reasoning to the artifact.
- **Contradiction Detector** — cross-checks versions and statements to flag inconsistencies.
- **Application Layer** — a Next.js interface visualizing the reconstructed context as an interactive timeline/graph via React Flow.

---

## 🔀 Workflow

```mermaid
flowchart LR
    A[👤 New Hire / Returning Employee\nReceives a Task] --> B[📤 Upload / Connect Artifacts]
    B --> C[🤖 AI Links Related Information]
    C --> D[🕒 Generates Unified Timeline]
    D --> E[✅ Identifies Key Decisions]
    E --> F[⚠️ Flags Contradictions]
    F --> G[📋 Highlights Missing Approvals]
    G --> H[📝 Produces Handover Briefing]
    H --> I[🚀 Work Resumes in Minutes]
```

<details>
<summary><b>📖 Click to see the demo scenario used to showcase this workflow</b></summary>

<br>

A messy, realistic enterprise scenario is fed into the system live, in front of judges:

| Artifact Type | Count |
|---|---|
| 📧 Emails | 25 |
| 💬 Teams Messages | 15 |
| 📊 Spreadsheets | 4 |
| 📄 PDFs | 3 |
| 🎫 Jira Tickets | 2 |
| 💭 Comments | 6 |

A new employee would normally spend **45 minutes** piecing this together manually. Our platform compresses that into a **30-second review**.

</details>

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · React Flow |
| **Backend** | Node.js · Express · TypeScript |
| **Database** | PostgreSQL (via Supabase) |
| **ORM** | Prisma |
| **AI / ML** | *TBD — LLM-based reasoning & entity-linking engine* |
| **Cloud** | *TBD* |
| **APIs** | *TBD — enterprise connectors (email, chat, ticketing)* |
| **DevOps** | *TBD* |
| **Other Tools** | *TBD* |

> 📌 Sections marked **TBD** are intentionally left open — to be finalized as the architecture solidifies during the build.

---

## ⚖️ Why This Solution?

| Approach | What it optimizes for | Where it stops |
|---|---|---|
| Generic LLM summarizer over uploaded files | Quick Q&A over documents | No cross-system linking, no timeline, no memory |
| Search tools (enterprise search, RAG) | Finding *a* document | Doesn't reconstruct *work* or *decisions* |
| Process mining (e.g. Celonis) | Understanding what happened | Doesn't tell you what you need *right now* |
| **Our Platform** | Reconstructing complete working context | Built specifically to close this gap |

---

## 🚀 Innovation Highlights

- ✅ Treats **context reconstruction** as its own first-class problem — not a side effect of search or chat.
- ✅ Designed to **complement IBM's enterprise AI stack** rather than compete with it, by feeding agents richer, reconstructed context.
- ✅ Focused on a **technically distinctive reconstruction approach** — the goal is a real data model and linking engine, not just an LLM wrapper over a bundle of files.
- ✅ Solves a problem that is **universal, unmeasured, and unowned** across every enterprise tool stack today.

---

## 📈 Scalability

The platform is designed around a connector-based ingestion model, meaning:

- New enterprise sources (email, chat, ticketing, ERP) can be added as independent connectors without reworking the core engine.
- The artifact-linking graph and timeline engine are source-agnostic — they operate on normalized data, not raw formats.
- A managed Postgres backend (Supabase) provides a scalable data layer as artifact volume grows.
- The architecture is intended to scale from a single team's workflow to organization-wide deployment as adoption grows.

---

## 🌍 Impact

| Dimension | Impact |
|---|---|
| **Social** | Reduces burnout from repetitive, low-value "context hunting" work; smoother onboarding for new hires |
| **Business** | Reclaims thousands of lost hours per month; faster incident resolution and handovers |
| **Economic** | Converts an invisible, unmeasured cost into a solvable, budget-worthy problem |
| **Environmental** | *Not a primary focus of this solution* |

---

## 🎭 Target Users

| Persona | Role | Pain Point Solved |
|---|---|---|
| 🆕 **New Hire** | Joins mid-project | Instantly understands "what happened before I joined" |
| 🔁 **Returning Employee** | Resumes a task after time away | Recovers full context in seconds, not hours |
| 🧑‍💼 **Manager** | Approves / audits decisions | Traces who approved what, and why |
| 🚨 **Incident Responder** | Handles urgent escalations | Gets a complete timeline instantly, without hunting across tools |
| 🤖 **AI Agent** | Automates enterprise tasks | Operates on reconstructed, reliable context instead of fragments |

---

## 🔮 Future Scope

- [ ] Native connectors for Outlook, Slack, Teams, Jira, and SAP
- [ ] Real-time context updates as new artifacts arrive
- [ ] Enterprise-grade permissioning and access control per artifact
- [ ] Agent-facing API so AI agents can query reconstructed context directly
- [ ] Multi-language support for global enterprise teams
- [ ] On-prem / private-cloud deployment option for regulated industries

---

## 📁 Repository Structure

```
enterprise-context-intelligence-platform/
├── apps/
│   ├── web/                  # Next.js + React + TypeScript frontend
│   │   ├── components/
│   │   ├── pages/
│   │   └── styles/
│   └── api/                  # Node.js + Express backend
│       ├── routes/
│       ├── services/
│       └── connectors/       # Source-specific ingestion connectors
├── packages/
│   ├── db/                   # Prisma schema + migrations
│   └── core-engine/          # Context reconstruction engine (linking, timeline, tracing)
├── docs/
│   └── architecture.md
├── .env.example
├── README.md
└── package.json
```

---

## ⚙️ Installation

> ⚠️ Placeholder commands — update once the repository is finalized.

```bash
# Clone the repository
git clone https://github.com/<your-org>/enterprise-context-intelligence-platform.git
cd enterprise-context-intelligence-platform

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Fill in Supabase / Postgres connection string, API keys, etc.

# Run database migrations
npx prisma migrate dev

# Start the backend
npm run dev --workspace=apps/api

# Start the frontend
npm run dev --workspace=apps/web
```

---

## 🖱️ Usage

1. **Connect or upload** enterprise artifacts (emails, chats, tickets, documents, spreadsheets).
2. The engine **automatically links related artifacts** into a single context graph.
3. View the **reconstructed timeline** in the React Flow-powered interface.
4. Review **flagged decisions, approvals, and contradictions**.
5. Generate a **handover briefing** to instantly resume or hand off work.

---

## 📸 Screenshots

| Timeline View | Context Graph | Handover Briefing |
|---|---|---|
| ![placeholder](https://via.placeholder.com/350x220?text=Timeline+View) | ![placeholder](https://via.placeholder.com/350x220?text=Context+Graph) | ![placeholder](https://via.placeholder.com/350x220?text=Handover+Briefing) |

---

## 🎬 Demo

| Resource | Link |
|---|---|
| 🔴 Live Demo | *[placeholder]* |
| 🎥 Video Walkthrough | *[placeholder]* |
| 📊 Pitch Deck (PPT) | *[placeholder]* |
| 📚 Documentation | *[placeholder]* |

---

## 👥 Team

<div align="center">

| Avatar | Name | Role | GitHub |
|---|---|---|---|
| 🧑‍💻 | *Team Member 1* | *Role* | *[@placeholder](#)* |
| 🧑‍💻 | *Team Member 2* | *Role* | *[@placeholder](#)* |
| 🧑‍💻 | *Team Member 3* | *Role* | *[@placeholder](#)* |
| 🧑‍💻 | *Team Member 4* | *Role* | *[@placeholder](#)* |

</div>

---

## 🗺️ Roadmap

- [x] Problem locked: Enterprise Context Reconstruction
- [x] Solution direction defined
- [ ] Core reconstruction engine prototype
- [ ] Artifact linking graph implementation
- [ ] Timeline + contradiction detection UI
- [ ] Live demo scenario built and rehearsed
- [ ] Handover briefing generation
- [ ] Final pitch deck & submission

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- Built for **HackVerse 2.0**, in collaboration with **IBM**, hosted at **MIT Bengaluru**.
- Thanks to the mentors and organizers for the problem-framing challenge that shaped this direction.

---

## 🌟 Final Word

<div align="center">

**Every enterprise is drowning in fragments — emails, tickets, chats, documents — and starving for the story they tell together.**

We're not building a tool that helps you search harder.
We're building the layer that means you never have to search again.

*Because the best answer to "what happened here?" isn't a better search bar — it's not having to ask at all.*

</div>