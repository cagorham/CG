# Meridian PM — Software Project Management Simulator

An interactive, step-by-step Software Project Management simulation with a **$1,000,000 budget tracker**, **role selection** (you choose your role while AI takes the counterpart role), **live phase-gate quality checks**, and **Google Gemini API** communication.

## Key Features
- **Choose Your Role (AI Takes the Counterpart)**:
  - **Project Manager** (AI plays Executive Sponsor & Engineering Stakeholders)
  - **Executive Sponsor / Product Owner** (AI plays the Project Manager)
  - **Technical Lead / Engineering Manager** (AI plays Project Manager & Business Sponsor)
- **6-Phase Software Project Lifecycle**:
  1. Initiation & Project Charter
  2. Requirements & Scope Baseline
  3. Architecture, Planning & Staffing
  4. Execution & Sprint Delivery
  5. QA, Security & UAT Sign-Off
  6. Deployment, Closure & Post-Mortem
- **$1,000,000 Budget & Earned Value Tracker**:
  - Category allocations (Engineering, Cloud/Architecture, QA & Security, Design/PM, Management Reserve)
  - Live ledger of every financial decision, Actual Cost (AC), Earned Value (EV), Cost Performance Index (CPI), and Schedule Performance Index (SPI)
  - Budget reallocation controls and automatic threshold alerts
- **Step-by-Step Governance & Phase Gate Checks**:
  - Each phase tracks mandatory deliverables, structured trade-off decisions, and live AI evaluation
  - Phase Gate Audit verifies whether project management best practices were followed before approving advancement
- **Google Gemini API Integration**:
  - Supports server-side `GEMINI_API_KEY` via `/api/gemini` proxy (`server.js`) **or** direct browser API key entry (`generativelanguage.googleapis.com`)
  - Selectable Gemini models (`gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-4-hydrogen`, `gemini-4-neon`, or custom model ID)
  - Optional Offline Guided Preview mode when exploring without an API key

## Quick Start

```bash
cd pm-simulator
cp .env.example .env
# Add your GEMINI_API_KEY in .env (optional — you can also enter it in the UI)
npm start
```

Then open the printed URL in your browser.
