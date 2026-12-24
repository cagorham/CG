(() => {
  'use strict';

  const TOTAL_BUDGET = 1000000;
  const STORAGE_KEY = 'meridian_pm_sim_state_v1';
  const API_STORAGE_KEY = 'meridian_pm_gemini_cfg_v1';

  const DEFAULT_ALLOCATION = {
    eng: 460000,
    arch: 150000,
    qa: 140000,
    pm: 130000,
    reserve: 120000
  };

  const CATEGORY_META = {
    eng: { label: 'Engineering & Dev' },
    arch: { label: 'Cloud & Architecture' },
    qa: { label: 'QA, Security & UAT' },
    pm: { label: 'Design, Product & PM' },
    reserve: { label: 'Contingency Reserve' }
  };

  const ROLES = {
    pm: {
      id: 'pm',
      userTitle: 'Project Manager (PM)',
      userShort: 'Project Manager',
      aiTitle: 'Elena Vance — Executive Sponsor & VP of Product',
      aiShort: 'Executive Sponsor',
      aiPersona:
        'You are Elena Vance, the Executive Sponsor and VP of Product funding a $1,000,000 software initiative. The user is your Project Manager. Challenge vague estimates, protect ROI, ask about risk and budget variance, occasionally push business urgency, and reward clear PMBOK/Agile rigor (scope boundaries, WBS, change control, reserve protection, transparent status).'
    },
    sponsor: {
      id: 'sponsor',
      userTitle: 'Executive Sponsor / Product Owner',
      userShort: 'Executive Sponsor',
      aiTitle: 'Marcus Chen — Senior Project Manager (PMP)',
      aiShort: 'Project Manager',
      aiPersona:
        'You are Marcus Chen, Senior Project Manager running a $1,000,000 software project. The user is your Executive Sponsor / Product Owner. Present crisp status updates, flag budget/schedule risks, propose change requests for approval, and test whether the sponsor governs responsibly rather than forcing reckless shortcuts or unmanaged scope creep.'
    },
    techlead: {
      id: 'techlead',
      userTitle: 'Technical Lead / Engineering Manager',
      userShort: 'Technical Lead',
      aiTitle: 'Priya Patel — Delivery PM & Business Sponsor',
      aiShort: 'PM & Sponsor',
      aiPersona:
        'You are Priya Patel, Delivery Project Manager representing executive leadership on a $1,000,000 software initiative. The user is your Technical Lead / Engineering Manager. Negotiate delivery milestones, cloud and engineering budget trade-offs, security remediation, and architectural risk while demanding clear business-ready explanations.'
    }
  };

  const SCENARIOS = {
    fintech: {
      id: 'fintech',
      defaultName: 'Project Meridian — Payments & Ledger Modernization',
      summary: 'Modernize legacy batch payments into an event-driven ISO 20022 platform with zero-downtime cutover and PCI-DSS compliance.'
    },
    healthcare: {
      id: 'healthcare',
      defaultName: 'CareBridge — HIPAA Patient Portal & EHR Sync',
      summary: 'Build a unified patient portal integrating real-time FHIR/EHR records, telehealth scheduling, and strict HIPAA audit controls.'
    },
    erp: {
      id: 'erp',
      defaultName: 'Atlas Cloud — ERP & Supply Chain Analytics',
      summary: 'Migrate regional warehouse and procurement workflows onto a cloud-native ERP platform with real-time inventory forecasting.'
    }
  };

  const PHASES = [
    {
      index: 0,
      code: 'PHASE 01',
      shortName: 'Initiation',
      title: 'Initiation & Project Charter',
      weeks: 'Weeks 1–3',
      plannedBudget: 65000,
      baseCosts: [
        { category: 'pm', amount: 40000, desc: 'Charter workshops, business case & stakeholder alignment' },
        { category: 'arch', amount: 25000, desc: 'Initial technical feasibility & discovery spike' }
      ],
      objective: 'Establish the formal Project Charter, measurable business KPIs, governance authority, and initial $1,000,000 cost baseline before committing engineering burn.',
      checks: [
        { id: 'c1_charter', title: 'Project Charter & Success KPIs Defined', hint: 'Clear business goals, measurable success criteria, and out-of-scope boundaries.' },
        { id: 'c1_stakeholders', title: 'Stakeholder Roles & Governance Matrix', hint: 'Decision rights (RACI) and sponsor sign-off cadence agreed.' },
        { id: 'c1_baseline', title: 'Cost Baseline & Reserve Verified', hint: 'All $1,000,000 allocated with a healthy contingency reserve (>=10%).' },
        { id: 'c1_discovery', title: 'Discovery & Feasibility Validated', hint: 'Key assumptions tested before full team ramp-up.' }
      ],
      dilemma: {
        title: 'Kickoff Pressure: Skip Discovery or Run Structured Chartering?',
        promptByRole: {
          pm: 'The Executive Board wants visible code in Week 2 and asks you to skip formal discovery/chartering to "save $30k and look fast." How do you respond?',
          sponsor: 'Your PM Marcus presents three kickoff approaches. The COO is pressuring you to show UI screens immediately. Which chartering path do you authorize?',
          techlead: 'PM Priya asks whether engineering can start writing production microservices on Day 3 without a signed charter or legacy integration spike. What do you recommend?'
        },
        options: [
          {
            id: 'p1_opt_a',
            label: 'Disciplined 3-Week Charter + Technical Feasibility Spike (Recommended PM Practice)',
            costDelta: 0,
            category: 'pm',
            summary: 'Stays on $65k phase baseline. Locks KPIs, out-of-scope list, and legacy API constraints before full engineering staffing.',
            qualityRating: 'optimal',
            healthDelta: { schedule: 2, scope: 8, quality: 8, trust: 6 },
            checksPass: [0, 1, 3],
            riskAdded: { title: 'Executive impatience during discovery', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p1_opt_b',
            label: 'Skip Formal Charter & Start Coding Immediately',
            costDelta: 35000,
            category: 'eng',
            summary: '+$35k early eng ramp. Saves 1 week optics now, but creates severe rework and unaligned scope risk later.',
            qualityRating: 'poor',
            healthDelta: { schedule: 4, scope: -14, quality: -10, trust: -6 },
            checksWarn: [0, 3],
            checksPass: [1],
            riskAdded: { title: 'Undefined charter causing costly rework', severity: 'High', status: 'Open' }
          },
          {
            id: 'p1_opt_c',
            label: 'Hire External Strategy Consultancy for 6-Week Deep Audit',
            costDelta: 85000,
            category: 'pm',
            summary: '+$85k consulting fees. Thorough documentation, but drains budget early and delays engineering kickoff.',
            qualityRating: 'mixed',
            healthDelta: { schedule: -10, scope: 6, quality: 6, trust: -4 },
            checksPass: [0, 1, 3],
            riskAdded: { title: 'Early budget burn & schedule compression', severity: 'Medium', status: 'Open' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Propose clear measurable KPIs, RACI governance, and explicit out-of-scope items for the Charter.',
          'Explain why protecting our contingency reserve and running a feasibility spike prevents mid-project overruns.',
          'Request formal Sponsor sign-off on Phase 1 Charter and $1M cost baseline.'
        ],
        sponsor: [
          'Challenge the PM: what measurable business ROI and exit criteria justify this $1M investment?',
          'Approve the 3-week Charter & Discovery sprint, but require weekly CPI/SPI budget reporting.',
          'Clarify my executive priorities and confirm what is strictly out of scope for Release 1.'
        ],
        techlead: [
          'Outline the top 3 legacy technical unknowns we must validate before locking engineering estimates.',
          'Confirm what architecture discovery artifacts we will deliver to support the Phase 1 Charter.',
          'Flag why premature coding without defined NFRs will inflate cloud and engineering spend.'
        ]
      }
    },
    {
      index: 1,
      code: 'PHASE 02',
      shortName: 'Requirements',
      title: 'Requirements & Scope Baseline',
      weeks: 'Weeks 4–7',
      plannedBudget: 105000,
      baseCosts: [
        { category: 'pm', amount: 45000, desc: 'Product specs, UX prototypes & WBS decomposition' },
        { category: 'eng', amount: 40000, desc: 'Technical specification & backlog estimation' },
        { category: 'qa', amount: 20000, desc: 'Acceptance criteria & compliance test mapping' }
      ],
      objective: 'Lock the Work Breakdown Structure (WBS), prioritized MoSCoW requirements, non-functional SLAs, and formal Change Control Board (CCB) workflow.',
      checks: [
        { id: 'c2_moscow', title: 'Requirements Prioritized (MoSCoW)', hint: 'Must-have vs. Should/Could-have capabilities explicitly separated.' },
        { id: 'c2_nfr', title: 'Non-Functional Requirements & Compliance Signed', hint: 'Latency, uptime, security, and audit criteria quantified.' },
        { id: 'c2_wbs', title: 'WBS & Bottom-Up Effort Baseline Approved', hint: 'Deliverables mapped to realistic story points and cost envelopes.' },
        { id: 'c2_ccb', title: 'Change Control Process Established', hint: 'Formal rule requiring cost/schedule impact review before adding scope.' }
      ],
      dilemma: {
        title: 'Late Stakeholder Scope Injection (+3 Unfunded Features)',
        promptByRole: {
          pm: 'During Requirements Sign-off, the Head of Operations demands 3 major reporting & custom-workflow features for Day 1 — with zero added budget or timeline. How do you handle it?',
          sponsor: 'Your PM Marcus flags that Operations is demanding 3 major unbudgeted features (~$110k effort) inside Release 1. What executive call do you make?',
          techlead: 'PM Priya asks if your engineers can "squeeze in" 3 extra reporting workflows during Phase 2 without moving the 24-week deadline. How do you respond?'
        },
        options: [
          {
            id: 'p2_opt_a',
            label: 'Enforce Change Control: Keep MVP Lean & Defer Extras to Release 2 Backlog',
            costDelta: 0,
            category: 'pm',
            summary: '$0 added cost. Preserves WBS baseline and schedule; documents the 3 requests transparently in the Release 2 roadmap.',
            qualityRating: 'optimal',
            healthDelta: { schedule: 5, scope: 10, quality: 5, trust: 4 },
            checksPass: [0, 2, 3],
            riskAdded: { title: 'Operations stakeholder pushback on R2 deferral', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p2_opt_b',
            label: 'Approve Formal Change Request for 1 Critical Feature via Reserve',
            costDelta: 45000,
            category: 'eng',
            summary: '+$45k funded explicitly via documented trade-off (and deprioritize 1 low-value feature). Balanced governance.',
            qualityRating: 'good',
            healthDelta: { schedule: 0, scope: 4, quality: 3, trust: 7 },
            checksPass: [0, 2, 3],
            riskAdded: { title: 'Reduced reserve cushion for execution', severity: 'Medium', status: 'Mitigated' }
          },
          {
            id: 'p2_opt_c',
            label: 'Absorb All 3 Features Silently Without Adjusting Budget or Schedule',
            costDelta: 95000,
            category: 'eng',
            summary: '+$95k hidden overrun & severe scope creep. Destroys WBS integrity and guarantees downstream QA/schedule failure.',
            qualityRating: 'poor',
            healthDelta: { schedule: -14, scope: -18, quality: -12, trust: -8 },
            checksWarn: [0, 2],
            checksFail: [3],
            riskAdded: { title: 'Uncontrolled scope creep & WBS collapse', severity: 'High', status: 'Open' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Walk through our MoSCoW prioritization and explain our Change Control Board criteria.',
          'Quantify the NFRs (99.95% uptime, security audit logs, p95 latency) and confirm WBS sign-off.',
          'Offer a structured trade-off: swap out lower-priority items if Operations insists on adding scope.'
        ],
        sponsor: [
          'Ask the PM for the exact cost and schedule impact of each requested feature before deciding.',
          'Direct the team to enforce strict Change Control and lock the Release 1 Scope Baseline.',
          'Confirm non-functional security and compliance requirements are non-negotiable.'
        ],
        techlead: [
          'Provide bottom-up engineering estimates showing why unbudgeted features jeopardize NFRs.',
          'Propose an extensible data schema so Release 2 features can be added cleanly later.',
          'Confirm our WBS dependencies and technical acceptance criteria with the PM.'
        ]
      }
    },
    {
      index: 2,
      code: 'PHASE 03',
      shortName: 'Architecture',
      title: 'Architecture, Planning & Staffing',
      weeks: 'Weeks 8–10',
      plannedBudget: 140000,
      baseCosts: [
        { category: 'arch', amount: 65000, desc: 'Reference architecture, cloud IaC setup & security blueprint' },
        { category: 'eng', amount: 55000, desc: 'Core squad onboarding, CI/CD pipelines & dev environments' },
        { category: 'pm', amount: 20000, desc: 'Integrated master schedule, critical path & risk register' }
      ],
      objective: 'Finalize system architecture (build vs. buy), cloud FinOps cost model, squad staffing, critical path schedule, and funded risk mitigations.',
      checks: [
        { id: 'c3_adr', title: 'Architecture Decision Records (ADRs) Approved', hint: 'Build-vs-buy and scalability choices documented with trade-offs.' },
        { id: 'c3_finops', title: 'Cloud Cost & Licensing Modeled', hint: 'Infrastructure spend projected within the Cloud & Architecture envelope.' },
        { id: 'c3_staffing', title: 'Cross-Functional Squad & Skills Verified', hint: 'Backend, frontend, QA automation, and security expertise staffed.' },
        { id: 'c3_risks', title: 'Top Technical & Vendor Risks Logged', hint: 'Probability, impact, owner, and mitigation plan assigned.' }
      ],
      dilemma: {
        title: 'Architecture Decision: Managed Cloud Platform vs. Custom Build',
        promptByRole: {
          pm: 'Engineering is split: building a custom messaging/auth stack saves SaaS fees later, while managed cloud services keep the 24-week schedule safe. Which direction do you baseline?',
          sponsor: 'Your PM Marcus brings an Architecture Review Board decision with major cost and risk implications. Which platform strategy do you approve?',
          techlead: 'PM Priya needs your final Architecture Decision Record (ADR) to lock cloud spend and squad hiring. What architecture do you select?'
        },
        options: [
          {
            id: 'p3_opt_a',
            label: 'Managed Cloud Core + Automated CI/CD & IaC (Balanced Build-vs-Buy)',
            costDelta: 15000,
            category: 'arch',
            summary: '+$15k cloud/tooling setup. Proven reliability, predictable FinOps, keeps critical path healthy and reduces security burden.',
            qualityRating: 'optimal',
            healthDelta: { schedule: 6, scope: 4, quality: 10, trust: 6 },
            checksPass: [0, 1, 2],
            riskAdded: { title: 'Cloud vendor rate/usage variance', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p3_opt_b',
            label: 'Custom In-House Infrastructure Stack (Zero Managed Services)',
            costDelta: 80000,
            category: 'eng',
            summary: '+$80k custom engineering effort. High architectural complexity and delays feature delivery by 3+ weeks.',
            qualityRating: 'poor',
            healthDelta: { schedule: -12, scope: -4, quality: -6, trust: -6 },
            checksWarn: [0, 1],
            checksPass: [2],
            riskAdded: { title: 'Custom infrastructure maintenance & schedule slip', severity: 'High', status: 'Open' }
          },
          {
            id: 'p3_opt_c',
            label: 'Cut Dedicated QA Automation & Security Architect to Save Money',
            costDelta: -30000,
            category: 'qa',
            summary: '-$30k immediate savings, but removes critical quality gates — creating massive defect & compliance exposure in Phase 5.',
            qualityRating: 'poor',
            healthDelta: { schedule: 2, scope: 0, quality: -18, trust: -8 },
            checksFail: [2, 3],
            checksPass: [0],
            riskAdded: { title: 'Understaffed QA/Security causing late defect explosion', severity: 'High', status: 'Open' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Review our Architecture Decision Record, FinOps cloud ceiling, and critical path milestones.',
          'Present our top 4 project risks with owners, triggers, and funded contingency responses.',
          'Confirm squad capacity and onboarding readiness before entering Execution sprints.'
        ],
        sponsor: [
          'Question the build-vs-buy total cost of ownership and long-term operational support cost.',
          'Verify whether our QA, security, and cloud staffing plan has single points of failure.',
          'Ask to review the Risk Register before releasing Execution phase funding.'
        ],
        techlead: [
          'Defend the managed cloud ADR with concrete latency, security, and engineering velocity data.',
          'Explain our CI/CD, IaC, and observability plan to prevent integration surprises during sprints.',
          'Identify our top technical bottleneck risk and propose a funded mitigation.'
        ]
      }
    },
    {
      index: 3,
      code: 'PHASE 04',
      shortName: 'Execution',
      title: 'Execution & Sprint Delivery',
      weeks: 'Weeks 11–18',
      plannedBudget: 320000,
      baseCosts: [
        { category: 'eng', amount: 230000, desc: 'Sprints 1–4 full-stack & integration engineering burn' },
        { category: 'arch', amount: 40000, desc: 'Staging environments, observability & API gateways' },
        { category: 'qa', amount: 30000, desc: 'Continuous automated test suite & sprint QA' },
        { category: 'pm', amount: 20000, desc: 'Sprint ceremonies, EVM tracking & stakeholder demos' }
      ],
      objective: 'Execute iterative sprints, monitor Earned Value (CPI/SPI), manage mid-flight technical blockers, and prevent technical debt or burnout.',
      checks: [
        { id: 'c4_velocity', title: 'Sprint Velocity & Burndown Monitored', hint: 'Working software demoed every 2 weeks with transparent metrics.' },
        { id: 'c4_evm', title: 'Earned Value (CPI / SPI) Variance Managed', hint: 'Cost and schedule deviations addressed with corrective actions.' },
        { id: 'c4_blocker', title: 'Legacy API Integration Bottleneck Resolved', hint: 'Critical path unblocked without sacrificing system integrity.' },
        { id: 'c4_debt', title: 'Technical Debt & Team Morale Protected', hint: 'Sustainable pace maintained; no reckless shortcuts hidden.' }
      ],
      dilemma: {
        title: 'Sprint 4 Crisis: Legacy Vendor API Fails Under Load (3-Week Slip Threat)',
        promptByRole: {
          pm: 'Mid-execution, the legacy third-party API throttles at 10% of expected throughput, threatening a 3-week critical path slip. How do you intervene?',
          sponsor: 'Your PM Marcus escalates a Red status alert in Sprint 4: a legacy vendor API bottleneck threatens a 3-week slip. What recovery plan do you approve?',
          techlead: 'Sprint 4 load benchmarks fail against the legacy vendor API. PM Priya asks for an immediate recovery strategy that protects launch quality and budget. What do you propose?'
        },
        options: [
          {
            id: 'p4_opt_a',
            label: 'Build Async Queue Adapter + Bring Short-Term Integration Specialist (Use Reserve)',
            costDelta: 55000,
            category: 'reserve',
            summary: '+$55k drawn cleanly from Contingency Reserve. Unblocks critical path in 5 days with resilient architecture and zero burnout.',
            qualityRating: 'optimal',
            healthDelta: { schedule: 5, scope: 4, quality: 9, trust: 7 },
            checksPass: [0, 2, 3],
            riskAdded: { title: 'Vendor API SLA dependency', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p4_opt_b',
            label: 'Mandate 70-Hour Crunch Weeks Across Engineering (No Extra Budget)',
            costDelta: 15000,
            category: 'eng',
            summary: '+$15k overtime/attrition cost. Temporarily masks schedule slip, but triggers severe defect spike and team burnout.',
            qualityRating: 'poor',
            healthDelta: { schedule: -4, scope: 0, quality: -14, trust: -10 },
            checksWarn: [2],
            checksFail: [3],
            riskAdded: { title: 'Engineer burnout & defect injection surge', severity: 'High', status: 'Open' }
          },
          {
            id: 'p4_opt_c',
            label: 'Descoping Non-Critical Sprint 4 Stories & Re-Sequencing Critical Path',
            costDelta: 10000,
            category: 'eng',
            summary: '+$10k minor refactor. Protects budget & quality via smart scope trade-off, with a modest reduction in secondary features.',
            qualityRating: 'good',
            healthDelta: { schedule: 4, scope: -3, quality: 6, trust: 4 },
            checksPass: [0, 1, 2, 3],
            riskAdded: { title: 'Deferred Sprint 4 nice-to-have stories', severity: 'Low', status: 'Mitigated' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Present our Sprint 4 Earned Value status (CPI, SPI, burn rate) and our recovery plan for the API blocker.',
          'Explain how we are using Contingency Reserve responsibly rather than burning out the team.',
          'Confirm updated sprint milestones and risk status with the Sponsor.'
        ],
        sponsor: [
          'Ask for our exact CPI, remaining reserve, and Forecast at Completion (EAC) after this blocker.',
          'Approve controlled reserve usage only with clear success benchmarks and a weekly recovery checkpoint.',
          'Push back against crunch time — ask how scope re-sequencing protects quality and launch.'
        ],
        techlead: [
          'Explain the async queue & circuit-breaker architecture to isolate the flaky legacy API.',
          'Show why crunch weeks create higher defect remediation cost during QA than a targeted specialist.',
          'Provide updated sprint completion confidence and technical debt metrics.'
        ]
      }
    },
    {
      index: 4,
      code: 'PHASE 05',
      shortName: 'QA & UAT',
      title: 'QA, Security & UAT Sign-Off',
      weeks: 'Weeks 19–22',
      plannedBudget: 155000,
      baseCosts: [
        { category: 'qa', amount: 85000, desc: 'Automated regression, performance load tests & third-party pen-test' },
        { category: 'eng', amount: 50000, desc: 'Defect triage, bug fixing & hardening sprints' },
        { category: 'pm', amount: 20000, desc: 'Business UAT facilitation & compliance sign-off' }
      ],
      objective: 'Verify functional correctness, load resilience, independent security penetration testing, and formal business User Acceptance Testing (UAT).',
      checks: [
        { id: 'c5_regression', title: 'Automated Regression & Performance Passed', hint: 'Zero P0/P1 functional defects; load tests meet SLA.' },
        { id: 'c5_security', title: 'Security Pen-Test Vulnerabilities Remediated', hint: 'All Critical/High security findings patched and re-verified.' },
        { id: 'c5_uat', title: 'Formal Business UAT Sign-Off Captured', hint: 'End-user acceptance criteria verified with business owners.' },
        { id: 'c5_readiness', title: 'Go / No-Go Release Readiness Criteria Met', hint: 'Objective release checklist verified before production cutover.' }
      ],
      dilemma: {
        title: 'Pre-Launch Security Alert: 2 High-Severity Auth Flaws Found 10 Days Before Launch',
        promptByRole: {
          pm: 'External penetration testers uncover 2 High-Severity authentication bypass vulnerabilities 10 days before launch. Marketing has already announced the date. What do you decide?',
          sponsor: 'Your PM Marcus escalates 2 High-Severity pen-test flaws 10 days before the press release date. Do you hold launch to remediate or ship with a waiver?',
          techlead: 'Security pen-testing flagged 2 High-Severity auth vulnerabilities. Leadership asks if we can "ship on Friday and hotfix next week." What is your engineering stance?'
        },
        options: [
          {
            id: 'p5_opt_a',
            label: 'Enforce No-Go Gate: Fund 5-Day Security Remediation & Re-Test Before Launch',
            costDelta: 38000,
            category: 'qa',
            summary: '+$38k remediation + re-test verification. Shifts launch by 1 week, guarantees compliance, and prevents catastrophic breach.',
            qualityRating: 'optimal',
            healthDelta: { schedule: -3, scope: 4, quality: 14, trust: 9 },
            checksPass: [0, 1, 3],
            riskAdded: { title: '1-week marketing launch communication adjustment', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p5_opt_b',
            label: 'Ship on Original Date with Security Waiver & Plan a Post-Launch Hotfix',
            costDelta: 0,
            category: 'qa',
            summary: '$0 now, but launches with exploitable High-Severity vulnerabilities — catastrophic audit, compliance, and trust failure.',
            qualityRating: 'poor',
            healthDelta: { schedule: 5, scope: 0, quality: -26, trust: -18 },
            checksFail: [1, 3],
            checksPass: [0],
            riskAdded: { title: 'Production security breach & regulatory fine exposure', severity: 'Critical', status: 'Open' }
          },
          {
            id: 'p5_opt_c',
            label: 'Launch Restricted Internal Beta While Patching Auth Flaws for Public GA',
            costDelta: 22000,
            category: 'eng',
            summary: '+$22k feature-flagging & patch cycle. Keeps internal UAT momentum while blocking public exposure until re-test passes.',
            qualityRating: 'good',
            healthDelta: { schedule: 2, scope: 2, quality: 9, trust: 6 },
            checksPass: [0, 1, 2, 3],
            riskAdded: { title: 'Dual-track beta/GA coordination', severity: 'Low', status: 'Mitigated' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Present the Go/No-Go release criteria and explain why High-Severity security defects are hard blockers.',
          'Coordinate UAT sign-off and align executive communications around the remediation plan.',
          'Verify our remaining budget covers security re-testing without breaching $1,000,000.'
        ],
        sponsor: [
          'Insist on zero Critical/High security defects before public GA and approve remediation funding.',
          'Review UAT pass rates and ask what operational risks remain before final cutover.',
          'Ask the PM for a clear Go/No-Go checklist with named sign-off owners.'
        ],
        techlead: [
          'Detail the root cause of the auth vulnerabilities, the exact fix, and our automated regression guardrails.',
          'Recommend an internal feature-flagged beta or 5-day hold to protect production security.',
          'Confirm load-test latency and observability alerts are green.'
        ]
      }
    },
    {
      index: 5,
      code: 'PHASE 06',
      shortName: 'Launch & Close',
      title: 'Deployment, Closure & Post-Mortem',
      weeks: 'Weeks 23–24',
      plannedBudget: 95000,
      baseCosts: [
        { category: 'eng', amount: 45000, desc: 'Production cutover, hypercare & stabilization' },
        { category: 'arch', amount: 25000, desc: 'Production scaling, DR failover verification & monitoring' },
        { category: 'pm', amount: 25000, desc: 'Runbooks, training handover, final audit & closure report' }
      ],
      objective: 'Execute a low-risk production rollout with tested rollback procedures, hand over runbooks to operations, reconcile the $1,000,000 budget, and capture lessons learned.',
      checks: [
        { id: 'c6_rollout', title: 'Canary / Blue-Green Rollout & Rollback Verified', hint: 'Traffic ramped safely with tested instant rollback.' },
        { id: 'c6_handover', title: 'Operational Runbooks & Support Handover Signed', hint: 'On-call SRE/support trained with SLAs and dashboards.' },
        { id: 'c6_finance', title: 'Final $1,000,000 Budget Reconciled', hint: 'All vendor invoices, reserve transfers, and variances closed.' },
        { id: 'c6_retro', title: 'Lessons Learned & Benefits Realization Logged', hint: 'Post-mortem findings archived for organizational learning.' }
      ],
      dilemma: {
        title: 'Production Cutover Strategy & Operational Handover',
        promptByRole: {
          pm: 'You are ready for production cutover. How will you execute go-live, hypercare, and project closure within your remaining $1,000,000 budget?',
          sponsor: 'Your PM Marcus presents three cutover and closure options for final executive sign-off. Which deployment approach do you authorize?',
          techlead: 'PM Priya asks you to sign off on the production deployment and SRE handover plan. Which rollout architecture do you execute?'
        },
        options: [
          {
            id: 'p6_opt_a',
            label: 'Phased Canary Cutover (5% → 25% → 100%) + Runbooks & 2-Week Hypercare',
            costDelta: 0,
            category: 'arch',
            summary: 'Stays on $95k closure baseline. Zero-downtime rollback capability, thorough SRE handover, and clean financial closure.',
            qualityRating: 'optimal',
            healthDelta: { schedule: 5, scope: 6, quality: 10, trust: 10 },
            checksPass: [0, 1, 2, 3],
            riskAdded: { title: 'Post-launch minor telemetry tuning', severity: 'Low', status: 'Mitigated' }
          },
          {
            id: 'p6_opt_b',
            label: 'Big-Bang Friday Midnight Cutover & Disband Squad Immediately',
            costDelta: -25000,
            category: 'pm',
            summary: '-$25k savings, but no rollback rehearsal and no hypercare — high outage risk and poor operational handover.',
            qualityRating: 'poor',
            healthDelta: { schedule: 2, scope: 0, quality: -16, trust: -14 },
            checksFail: [0, 1],
            checksWarn: [3],
            riskAdded: { title: 'Unrecovered production outage without hypercare', severity: 'High', status: 'Open' }
          },
          {
            id: 'p6_opt_c',
            label: 'Run Full Dual-System Parallel Operation for 6 Extra Weeks',
            costDelta: 75000,
            category: 'arch',
            summary: '+$75k dual-run cloud & ops spend. Ultra-conservative safety, but risks pushing the project over the $1,000,000 cap.',
            qualityRating: 'mixed',
            healthDelta: { schedule: -8, scope: 4, quality: 8, trust: 2 },
            checksPass: [0, 1, 3],
            checksWarn: [2],
            riskAdded: { title: 'Budget overrun during extended parallel run', severity: 'Medium', status: 'Open' }
          }
        ]
      },
      quickPrompts: {
        pm: [
          'Confirm our canary rollout stages, automated rollback triggers, and SRE runbook handover.',
          'Present final $1,000,000 budget reconciliation, CPI/SPI performance, and unused reserve return.',
          'Summarize top 3 lessons learned and request formal Project Closure sign-off.'
        ],
        sponsor: [
          'Confirm customer support and SRE teams have accepted operational ownership before closing.',
          'Review final financial reconciliation against our $1,000,000 authorized budget.',
          'Sign off on Project Closure and define 90-day business benefits realization tracking.'
        ],
        techlead: [
          'Detail our canary metrics, error-budget rollback thresholds, and production DR verification.',
          'Confirm all runbooks, architecture diagrams, and on-call alerts are handed over to SRE.',
          'Share engineering retrospective highlights and technical debt follow-ups.'
        ]
      }
    }
  ];

  // Application State
  let serverConfig = { serverKeyConfigured: false, defaultModel: 'gemini-2.5-flash', serverAvailable: false };
  let apiConfig = loadApiConfig();
  let state = null;
  let isBusy = false;

  // DOM helpers
  const $ = id => document.getElementById(id);

  function fmtMoney(n) {
    const abs = Math.abs(Math.round(n));
    const formatted = '$' + abs.toLocaleString('en-US');
    return n < 0 ? '-' + formatted : formatted;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function loadApiConfig() {
    try {
      const raw = sessionStorage.getItem(API_STORAGE_KEY) || localStorage.getItem(API_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { apiKey: '', model: 'gemini-2.5-flash', customModel: '' };
  }

  function saveApiConfig(cfg) {
    apiConfig = { ...apiConfig, ...cfg };
    try {
      sessionStorage.setItem(API_STORAGE_KEY, JSON.stringify(apiConfig));
    } catch { /* ignore */ }
    updateApiStatusUI();
  }

  function getActiveModel() {
    return (apiConfig.customModel || '').trim() || apiConfig.model || serverConfig.defaultModel || 'gemini-2.5-flash';
  }

  function hasLiveGeminiKey() {
    return Boolean((apiConfig.apiKey || '').trim()) || Boolean(serverConfig.serverKeyConfigured);
  }

  async function detectServerConfig() {
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        serverConfig = {
          serverKeyConfigured: Boolean(data.serverKeyConfigured),
          defaultModel: data.defaultModel || 'gemini-2.5-flash',
          serverAvailable: true
        };
        if (serverConfig.serverKeyConfigured) {
          $('setup-server-key-banner').classList.remove('hidden');
          $('modal-server-key-note').classList.remove('hidden');
        }
        updateApiStatusUI();
      }
    } catch {
      serverConfig.serverAvailable = false;
    }
  }

  function updateApiStatusUI() {
    const dot = $('api-status-dot');
    const txt = $('api-status-text');
    const modeTag = $('chat-mode-tag');
    const live = hasLiveGeminiKey();
    const offlineMode = state && state.offlineMode;

    if (live && !offlineMode) {
      dot.className = 'status-dot connected';
      txt.textContent = `Gemini API: ${getActiveModel()}`;
      if (modeTag) modeTag.textContent = `Gemini (${getActiveModel()})`;
    } else if (offlineMode) {
      dot.className = 'status-dot offline';
      txt.textContent = live ? `Offline Preview (Key Ready)` : `Offline Guided Preview`;
      if (modeTag) modeTag.textContent = 'Offline Guided Mode';
    } else {
      dot.className = 'status-dot offline';
      txt.textContent = 'Gemini API: Add Key';
      if (modeTag) modeTag.textContent = 'API Key Needed';
    }
  }

  // ==================== GEMINI API CLIENT ====================
  async function callGemini({ systemPrompt, contents, jsonMode = true, temperature = 0.65 }) {
    const model = getActiveModel();
    const userKey = (apiConfig.apiKey || '').trim();

    const bodyPayload = {
      model,
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {})
      }
    };

    let response;
    if (serverConfig.serverAvailable && (serverConfig.serverKeyConfigured || userKey)) {
      const headers = { 'Content-Type': 'application/json' };
      if (userKey) headers['x-gemini-api-key'] = userKey;
      response = await fetch('/api/gemini', {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyPayload)
      });
    } else {
      if (!userKey) {
        throw new Error('No Gemini API key configured.');
      }
      const directUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const directBody = {
        system_instruction: bodyPayload.systemInstruction,
        contents: bodyPayload.contents,
        generationConfig: bodyPayload.generationConfig
      };
      response = await fetch(directUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': userKey
        },
        body: JSON.stringify(directBody)
      });
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errMsg = data?.error?.message || data?.error || `Gemini HTTP ${response.status}`;
      throw new Error(errMsg);
    }

    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    if (!text) {
      throw new Error('Gemini returned an empty response.');
    }

    if (!jsonMode) return text;

    try {
      return JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      return { reply: text, checksUpdate: [], healthDelta: {}, budgetAdjustment: null, coachTip: '' };
    }
  }

  async function testGeminiConnection(statusEl) {
    statusEl.textContent = 'Testing Gemini API connection...';
    statusEl.className = 'inline-alert info';
    statusEl.classList.remove('hidden');
    try {
      const reply = await callGemini({
        systemPrompt: 'Respond with a brief JSON object: {"status":"ok","message":"Connected to Gemini."}',
        contents: [{ role: 'user', parts: [{ text: 'Ping test.' }] }],
        jsonMode: true,
        temperature: 0.1
      });
      statusEl.textContent = `Connected successfully (${getActiveModel()}): ${reply.message || 'Ready.'}`;
      statusEl.className = 'inline-alert success';
      if (state && state.offlineMode) {
        state.offlineMode = false;
        saveState();
      }
      updateApiStatusUI();
    } catch (err) {
      statusEl.textContent = `Connection failed: ${err.message}`;
      statusEl.className = 'inline-alert danger';
    }
  }

  // ==================== STATE INITIALIZATION ====================
  function createFreshState({ roleId, scenarioId, projectName, allocation, offlineMode }) {
    const scenario = SCENARIOS[scenarioId] || SCENARIOS.fintech;
    const phasesState = PHASES.map(p => ({
      index: p.index,
      decisionId: null,
      decisionSummary: '',
      gateVerdict: null, // 'PASS' | 'CONDITIONAL' | 'HOLD'
      gateScore: null,
      gateSummary: '',
      gateStrengths: [],
      gateGaps: [],
      checks: p.checks.map(c => ({
        id: c.id,
        title: c.title,
        hint: c.hint,
        status: 'pending',
        note: ''
      })),
      messages: [],
      baseCharged: false
    }));

    // Auto-check Phase 1 baseline if reserve >= 10%
    if (allocation.reserve >= 100000) {
      phasesState[0].checks[2].status = 'pass';
      phasesState[0].checks[2].note = `Healthy ${Math.round((allocation.reserve / TOTAL_BUDGET) * 100)}% Contingency Reserve ($${allocation.reserve.toLocaleString()}) allocated.`;
    } else {
      phasesState[0].checks[2].status = 'warn';
      phasesState[0].checks[2].note = `Reserve is below the 10% PM best-practice minimum (${fmtMoney(allocation.reserve)}).`;
    }

    return {
      startedAt: new Date().toISOString(),
      completed: false,
      offlineMode: Boolean(offlineMode),
      roleId,
      scenarioId,
      projectName: (projectName || '').trim() || scenario.defaultName,
      scenarioSummary: scenario.summary,
      currentPhase: 0,
      viewingPhase: 0,
      allocation: { ...allocation },
      spentByCategory: { eng: 0, arch: 0, qa: 0, pm: 0, reserve: 0 },
      ledger: [],
      health: {
        schedule: 85,
        scope: 85,
        quality: 85,
        trust: 85
      },
      risks: [
        {
          title: 'Legacy system data migration & integration complexity',
          severity: 'Medium',
          status: 'Open',
          phase: 'PHASE 01'
        }
      ],
      phases: phasesState,
      finalDebrief: ''
    };
  }

  function saveState() {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return null;
  }

  function clearSavedState() {
    state = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
  }

  // ==================== BUDGET & EVM CALCULATIONS ====================
  function getBudgetMetrics() {
    const totalSpent = Object.values(state.spentByCategory).reduce((a, b) => a + b, 0);
    const remaining = TOTAL_BUDGET - totalSpent;
    const pctSpent = (totalSpent / TOTAL_BUDGET) * 100;

    // Planned Value (PV) up through current phase (if base charged or completed)
    let pv = 0;
    for (let i = 0; i <= state.currentPhase; i++) {
      const ps = state.phases[i];
      if (ps.baseCharged || i < state.currentPhase || state.completed) {
        pv += PHASES[i].plannedBudget;
      }
    }

    // Earned Value (EV) scaled by scope & quality delivery health
    const deliveryEfficiency = clamp((state.health.scope * 0.5 + state.health.quality * 0.5) / 85, 0.65, 1.12);
    const ev = Math.round(pv * deliveryEfficiency);
    const ac = totalSpent;
    const cpi = ac > 0 ? ev / ac : 1.0;
    const spi = clamp(state.health.schedule / 85, 0.65, 1.15);
    const cv = ev - ac;

    return { totalSpent, remaining, pctSpent, pv, ev, ac, cpi, spi, cv };
  }

  function recordExpense({ category, amount, desc, phaseCode }) {
    if (!amount) return;
    const cat = CATEGORY_META[category] ? category : 'eng';
    state.spentByCategory[cat] = (state.spentByCategory[cat] || 0) + amount;
    state.ledger.unshift({
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      category: cat,
      amount,
      desc,
      phaseCode: phaseCode || PHASES[state.currentPhase].code,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }

  function applyHealthDelta(delta) {
    if (!delta) return;
    for (const key of ['schedule', 'scope', 'quality', 'trust']) {
      if (typeof delta[key] === 'number' && !Number.isNaN(delta[key])) {
        state.health[key] = clamp(Math.round(state.health[key] + delta[key]), 10, 100);
      }
    }
  }

  // ==================== AI PROMPTING & OFFLINE ENGINE ====================
  function buildPhaseSystemPrompt(phaseIndex) {
    const role = ROLES[state.roleId];
    const phase = PHASES[phaseIndex];
    const ps = state.phases[phaseIndex];
    const metrics = getBudgetMetrics();

    const checkSummary = ps.checks
      .map((c, idx) => `[${idx}] ${c.title}: ${c.status.toUpperCase()} (${c.note || c.hint})`)
      .join('\n');

    return `${role.aiPersona}

PROJECT CONTEXT:
- Project Name: ${state.projectName}
- Summary: ${state.scenarioSummary}
- User Role: ${role.userTitle}
- Your Role: ${role.aiTitle}
- Current Phase: ${phase.code} — ${phase.title} (${phase.weeks})
- Phase Objective: ${phase.objective}
- Phase Planned Budget: ${fmtMoney(phase.plannedBudget)}
- Decision Taken This Phase: ${ps.decisionSummary || 'None chosen yet'}

LIVE $1,000,000 BUDGET STATUS:
- Total Authorized: $1,000,000
- Actual Cost Spent (AC): ${fmtMoney(metrics.totalSpent)} (${metrics.pctSpent.toFixed(1)}%)
- Remaining Budget: ${fmtMoney(metrics.remaining)}
- Contingency Reserve Remaining: ${fmtMoney(state.allocation.reserve - state.spentByCategory.reserve)}
- CPI: ${metrics.cpi.toFixed(2)} | SPI: ${metrics.spi.toFixed(2)}
- Health Scores (0-100): Schedule ${state.health.schedule}, Scope ${state.health.scope}, Quality ${state.health.quality}, Trust ${state.health.trust}

CURRENT PHASE PROCESS CHECKLIST:
${checkSummary}

INSTRUCTIONS:
1. Reply naturally, concisely (2–4 short paragraphs max), and realistically in your assigned role (${role.aiShort}). Reference actual numbers from the $1,000,000 budget or phase deliverables when relevant.
2. Evaluate whether the user's message demonstrates strong software project management practices for this phase. Update any checklist items they meaningfully addressed in "checksUpdate".
3. Only apply a non-zero "budgetAdjustment" if the user explicitly commits to spending or saving money not already captured by the phase decision button (otherwise amount: 0).
4. Return ONLY valid JSON matching this exact schema:
{
  "reply": "string (your in-character message to the user)",
  "checksUpdate": [
    { "index": 0, "status": "pass|warn|fail|pending", "note": "short reason" }
  ],
  "healthDelta": { "schedule": 0, "scope": 0, "quality": 0, "trust": 0 },
  "budgetAdjustment": { "amount": 0, "category": "eng|arch|qa|pm|reserve", "reason": "" },
  "coachTip": "one concise PM governance tip (<= 22 words) evaluating their move"
}`;
  }

  function buildGateAuditSystemPrompt(phaseIndex) {
    const role = ROLES[state.roleId];
    const phase = PHASES[phaseIndex];
    const ps = state.phases[phaseIndex];
    const metrics = getBudgetMetrics();

    return `You are an Independent PMO Governance Auditor conducting a formal Software Project Management Phase Gate Review.
- Project: ${state.projectName}
- User Role: ${role.userTitle}
- Phase Reviewed: ${phase.code} — ${phase.title}
- Phase Objective: ${phase.objective}
- Decision Taken: ${ps.decisionSummary || 'None'}
- Budget Status: Spent ${fmtMoney(metrics.totalSpent)} of $1,000,000 (Remaining ${fmtMoney(metrics.remaining)}, CPI ${metrics.cpi.toFixed(2)}, SPI ${metrics.spi.toFixed(2)})
- Health: Schedule ${state.health.schedule}, Scope ${state.health.scope}, Quality ${state.health.quality}, Trust ${state.health.trust}
- Current Checklist:
${ps.checks.map((c, i) => `[${i}] ${c.title} -> ${c.status} (${c.note})`).join('\n')}

Evaluate strictly whether the project is being managed properly in this phase.
- PASS: strong PM process, key checks passed, acceptable budget discipline (score >= 78).
- CONDITIONAL: minor gaps or cost/quality trade-offs that can advance with caution (score 58–77).
- HOLD: critical deliverables missing, reckless quality/security shortcuts, or severe unmanaged budget risk (score < 58).

Return ONLY valid JSON:
{
  "verdict": "PASS|CONDITIONAL|HOLD",
  "score": 85,
  "summary": "2-3 sentence executive audit verdict referencing budget and PM discipline.",
  "strengths": ["strength 1", "strength 2"],
  "gaps": ["gap or risk to monitor"],
  "checksFinal": [
    { "index": 0, "status": "pass|warn|fail", "note": "brief verification note" }
  ]
}`;
  }

  function generateOfflineReply(phaseIndex, userText) {
    const role = ROLES[state.roleId];
    const phase = PHASES[phaseIndex];
    const ps = state.phases[phaseIndex];
    const metrics = getBudgetMetrics();
    const lower = userText.toLowerCase();

    const updates = [];
    const healthDelta = { schedule: 0, scope: 0, quality: 0, trust: 2 };

    // Heuristic keyword checks to mark relevant phase items cleanly in offline mode
    ps.checks.forEach((chk, idx) => {
      if (chk.status === 'pending') {
        const keywords = (chk.title + ' ' + chk.hint).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3);
        const hits = keywords.filter(k => lower.includes(k)).length;
        if (hits >= 1 || lower.length > 55) {
          if (updates.length < 2) {
            updates.push({
              index: idx,
              status: 'pass',
              note: `Addressed in ${role.userShort} communication.`
            });
          }
        }
      }
    });

    if (lower.includes('budget') || lower.includes('reserve') || lower.includes('cpi') || lower.includes('cost')) {
      healthDelta.trust += 2;
    }
    if (lower.includes('risk') || lower.includes('mitigat') || lower.includes('rollback') || lower.includes('security')) {
      healthDelta.quality += 2;
    }

    const topicNote =
      lower.includes('roi') || lower.includes('kpi') || lower.includes('exit') || lower.includes('metric')
        ? 'I have documented the measurable KPIs and exit criteria in the governance baseline.'
        : lower.includes('budget') || lower.includes('reserve') || lower.includes('cpi') || lower.includes('cost')
          ? `Our Earned Value tracking shows ${fmtMoney(metrics.totalSpent)} spent (${metrics.pctSpent.toFixed(1)}%) with CPI at ${metrics.cpi.toFixed(2)} and ${fmtMoney(state.allocation.reserve - state.spentByCategory.reserve)} left in reserve.`
          : lower.includes('risk') || lower.includes('security') || lower.includes('mitigat') || lower.includes('rollback')
            ? 'That mitigation has been added to our Risk Register with clear ownership and triggers.'
            : lower.includes('scope') || lower.includes('change') || lower.includes('moscow') || lower.includes('wbs')
              ? 'Scope boundaries and Change Control Board rules are updated in the WBS baseline.'
              : `Your direction for ${phase.title} has been logged in the phase governance record.`;

    const nextHint = ps.decisionId
      ? 'When you are satisfied with the checklist coverage, run the Phase Gate Check to verify readiness.'
      : 'Please select a Key Phase Decision above so we can record the phase cost baseline.';

    const roleResponses = {
      pm: `${topicNote} From an executive sponsor view, maintaining ${fmtMoney(metrics.remaining)} remaining of our $1,000,000 cap keeps board confidence strong. ${nextHint}`,
      sponsor: `Understood — ${topicNote} As your PM, I am tracking actual spend at ${fmtMoney(metrics.totalSpent)} of $1,000,000 (CPI ${metrics.cpi.toFixed(2)}). ${nextHint}`,
      techlead: `Appreciate the technical clarity. ${topicNote} Tying engineering choices directly to our ${fmtMoney(metrics.remaining)} remaining budget keeps executive stakeholders aligned. ${nextHint}`
    };

    return {
      reply: roleResponses[state.roleId],
      checksUpdate: updates,
      healthDelta,
      budgetAdjustment: { amount: 0, category: 'pm', reason: '' },
      coachTip: 'Offline Preview active — connect a Gemini API key for dynamic AI pushback and tailored coaching.'
    };
  }

  function generateOfflineGateAudit(phaseIndex) {
    const phase = PHASES[phaseIndex];
    const ps = state.phases[phaseIndex];
    const metrics = getBudgetMetrics();

    const opt = phase.dilemma.options.find(o => o.id === ps.decisionId);
    let score = 62;
    const strengths = [];
    const gaps = [];

    if (opt) {
      if (opt.qualityRating === 'optimal') {
        score += 24;
        strengths.push(`Selected strong PM governance approach: "${opt.label}".`);
      } else if (opt.qualityRating === 'good') {
        score += 18;
        strengths.push(`Balanced trade-off selected: "${opt.label}".`);
      } else if (opt.qualityRating === 'mixed') {
        score += 8;
        gaps.push(`Decision "${opt.label}" created cost or schedule strain.`);
      } else {
        score -= 14;
        gaps.push(`High-risk decision selected ("${opt.label}") weakened delivery controls.`);
      }
    } else {
      score -= 25;
      gaps.push('Key Phase Decision has not been completed.');
    }

    const userMsgs = ps.messages.filter(m => m.sender === 'user').length;
    if (userMsgs >= 1) {
      score += 10;
      strengths.push('Active stakeholder alignment documented in phase communication.');
    } else {
      gaps.push('No direct stakeholder dialogue logged before requesting gate sign-off.');
    }

    if (metrics.remaining < 0) {
      score -= 18;
      gaps.push(`Project exceeded the $1,000,000 authorized budget by ${fmtMoney(Math.abs(metrics.remaining))}.`);
    } else if (metrics.cpi >= 0.94) {
      score += 6;
      strengths.push(`Healthy cost efficiency maintained (CPI ${metrics.cpi.toFixed(2)}, ${fmtMoney(metrics.remaining)} remaining).`);
    } else {
      gaps.push(`Cost Performance Index (${metrics.cpi.toFixed(2)}) indicates rising budget pressure.`);
    }

    const checksFinal = ps.checks.map(c => {
      if (c.status === 'pending') {
        if (opt && (opt.qualityRating === 'optimal' || opt.qualityRating === 'good') && userMsgs >= 1) {
          return { status: 'pass', note: 'Verified during phase gate review.' };
        }
        return { status: 'warn', note: 'Partially evidenced; monitor closely in next phase.' };
      }
      return { status: c.status, note: c.note || 'Audited at gate.' };
    });

    score = clamp(Math.round(score), 28, 99);
    const verdict = score >= 78 ? 'PASS' : score >= 58 ? 'CONDITIONAL' : 'HOLD';

    const summary =
      verdict === 'PASS'
        ? `${phase.code} passed PMO governance audit (${score}/100). Deliverables, stakeholder alignment, and $1,000,000 budget controls are on track.`
        : verdict === 'CONDITIONAL'
          ? `${phase.code} received a Conditional Pass (${score}/100). You may proceed, but monitor open risks and budget variance closely.`
          : `${phase.code} placed on Governance Hold (${score}/100). Address missing controls or communicate a mitigation plan before advancing (or override with risk penalty).`;

    return {
      verdict,
      score,
      summary,
      strengths: strengths.length ? strengths : ['Phase artifacts reviewed.'],
      gaps: gaps.length ? gaps : ['No critical governance gaps identified.'],
      checksFinal: checksFinal.map((cf, index) => ({ index, ...cf }))
    };
  }

  // ==================== PHASE LIFECYCLE ACTIONS ====================
  async function openPhaseBriefing(phaseIndex) {
    const ps = state.phases[phaseIndex];
    if (ps.messages.length > 0) return;

    const phase = PHASES[phaseIndex];
    const role = ROLES[state.roleId];

    // Add initial opening message from AI counterpart
    if (!state.offlineMode && hasLiveGeminiKey()) {
      setBusy(true);
      try {
        const prompt = `Start ${phase.code} (${phase.title}) with a concise 2-paragraph kickoff message to the user (${role.userTitle}) introducing the phase goal and the key dilemma: "${phase.dilemma.promptByRole[state.roleId]}". Ask for their decision and rationale.`;
        const res = await callGemini({
          systemPrompt: buildPhaseSystemPrompt(phaseIndex),
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          jsonMode: true,
          temperature: 0.7
        });
        ps.messages.push({
          sender: 'ai',
          author: role.aiTitle,
          text: res.reply || phase.dilemma.promptByRole[state.roleId],
          time: nowStamp()
        });
      } catch (err) {
        ps.messages.push({
          sender: 'ai',
          author: role.aiTitle,
          text: `${phase.dilemma.promptByRole[state.roleId]}\n\n(Note: Live Gemini call encountered an error: ${err.message}. Check your API key settings or continue in offline mode.)`,
          time: nowStamp()
        });
      } finally {
        setBusy(false);
      }
    } else {
      ps.messages.push({
        sender: 'ai',
        author: role.aiTitle,
        text: `Welcome to ${phase.code}: ${phase.title} (${phase.weeks}).\n\n${phase.dilemma.promptByRole[state.roleId]}`,
        time: nowStamp()
      });
    }
    saveState();
    renderWorkspace();
  }

  async function handleSelectDecision(optionId) {
    if (isBusy) return;
    const phaseIdx = state.viewingPhase;
    if (phaseIdx !== state.currentPhase) return;
    const phase = PHASES[phaseIdx];
    const ps = state.phases[phaseIdx];
    if (ps.decisionId) return; // already decided

    const opt = phase.dilemma.options.find(o => o.id === optionId);
    if (!opt) return;

    // Charge phase base operational costs once
    if (!ps.baseCharged) {
      for (const item of phase.baseCosts) {
        recordExpense({
          category: item.category,
          amount: item.amount,
          desc: item.desc,
          phaseCode: phase.code
        });
      }
      ps.baseCharged = true;
    }

    // Charge decision delta if non-zero
    if (opt.costDelta !== 0) {
      recordExpense({
        category: opt.category,
        amount: opt.costDelta,
        desc: `Decision: ${opt.label}`,
        phaseCode: phase.code
      });
    }

    ps.decisionId = opt.id;
    ps.decisionSummary = `${opt.label} (${opt.costDelta === 0 ? 'On baseline' : (opt.costDelta > 0 ? '+' : '') + fmtMoney(opt.costDelta)})`;
    applyHealthDelta(opt.healthDelta);

    // Apply deterministic baseline check updates from the decision
    (opt.checksPass || []).forEach(idx => {
      if (ps.checks[idx]) {
        ps.checks[idx].status = 'pass';
        ps.checks[idx].note = `Satisfied via decision: ${opt.label}`;
      }
    });
    (opt.checksWarn || []).forEach(idx => {
      if (ps.checks[idx]) {
        ps.checks[idx].status = 'warn';
        ps.checks[idx].note = `Risk flagged from decision: ${opt.label}`;
      }
    });
    (opt.checksFail || []).forEach(idx => {
      if (ps.checks[idx]) {
        ps.checks[idx].status = 'fail';
        ps.checks[idx].note = `Governance failure triggered by: ${opt.label}`;
      }
    });

    if (opt.riskAdded) {
      state.risks.unshift({
        ...opt.riskAdded,
        phase: phase.code
      });
    }

    const role = ROLES[state.roleId];
    ps.messages.push({
      sender: 'user',
      author: `You (${role.userShort})`,
      text: `[Selected Phase Decision] ${opt.label}\nBudget impact: ${opt.costDelta === 0 ? '$0 (on phase baseline)' : (opt.costDelta > 0 ? '+' : '') + fmtMoney(opt.costDelta)}.`,
      time: nowStamp()
    });

    saveState();
    renderWorkspace();

    // Get AI reaction to the decision
    await sendTurnToAI(`I have chosen the following approach for ${phase.title}: "${opt.label}". Please react in role, challenge any blind spots, and tell me what remaining deliverable or governance detail we should lock before the Phase Gate Check.`);
  }

  async function sendTurnToAI(userPromptForAI, appendUserBubble = false) {
    const phaseIdx = state.currentPhase;
    const ps = state.phases[phaseIdx];
    const role = ROLES[state.roleId];

    if (appendUserBubble) {
      ps.messages.push({
        sender: 'user',
        author: `You (${role.userShort})`,
        text: userPromptForAI,
        time: nowStamp()
      });
      saveState();
      renderWorkspace();
    }

    setBusy(true);
    renderTypingIndicator(true);

    try {
      let result;
      if (!state.offlineMode && hasLiveGeminiKey()) {
        // Build multi-turn contents for Gemini from phase history
        const history = ps.messages
          .filter(m => m.sender === 'user' || m.sender === 'ai')
          .slice(-10)
          .map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          }));
        if (history.length === 0 || history[history.length - 1].role !== 'user') {
          history.push({ role: 'user', parts: [{ text: userPromptForAI }] });
        }

        result = await callGemini({
          systemPrompt: buildPhaseSystemPrompt(phaseIdx),
          contents: history,
          jsonMode: true,
          temperature: 0.65
        });
      } else {
        await new Promise(r => setTimeout(r, 420));
        result = generateOfflineReply(phaseIdx, userPromptForAI);
      }

      // Apply structured updates from Gemini
      if (Array.isArray(result.checksUpdate)) {
        for (const u of result.checksUpdate) {
          if (typeof u.index === 'number' && ps.checks[u.index] && ['pass', 'warn', 'fail', 'pending'].includes(u.status)) {
            ps.checks[u.index].status = u.status;
            if (u.note) ps.checks[u.index].note = u.note;
          }
        }
      }

      if (result.healthDelta) {
        applyHealthDelta(result.healthDelta);
      }

      if (result.budgetAdjustment && typeof result.budgetAdjustment.amount === 'number' && result.budgetAdjustment.amount !== 0) {
        const amt = Math.round(clamp(result.budgetAdjustment.amount, -50000, 100000));
        if (amt !== 0) {
          recordExpense({
            category: result.budgetAdjustment.category || 'pm',
            amount: amt,
            desc: result.budgetAdjustment.reason || 'Negotiated phase adjustment',
            phaseCode: PHASES[phaseIdx].code
          });
        }
      }

      const coachLine = result.coachTip ? `\n\nPM Governance Note: ${result.coachTip}` : '';
      ps.messages.push({
        sender: 'ai',
        author: role.aiTitle,
        text: (result.reply || 'Acknowledged. Let us verify our phase deliverables.') + coachLine,
        time: nowStamp()
      });
    } catch (err) {
      ps.messages.push({
        sender: 'audit',
        auditClass: 'audit-warn',
        author: 'Gemini API Error',
        text: `Could not reach Gemini API: ${err.message}\n\nOpen "Gemini API" in the top bar to verify your key/model, or switch to Offline Preview.`,
        time: nowStamp()
      });
    } finally {
      setBusy(false);
      renderTypingIndicator(false);
      saveState();
      renderWorkspace();
    }
  }

  async function runPhaseGateAudit() {
    if (isBusy) return;
    const phaseIdx = state.currentPhase;
    const phase = PHASES[phaseIdx];
    const ps = state.phases[phaseIdx];

    if (!ps.decisionId) {
      alert('Please select a Key Phase Decision above before running the Phase Gate Check.');
      return;
    }

    setBusy(true);
    renderTypingIndicator(true);

    try {
      let audit;
      if (!state.offlineMode && hasLiveGeminiKey()) {
        const transcript = ps.messages
          .filter(m => m.sender !== 'audit')
          .map(m => `${m.author}: ${m.text}`)
          .join('\n---\n');
        audit = await callGemini({
          systemPrompt: buildGateAuditSystemPrompt(phaseIdx),
          contents: [{ role: 'user', parts: [{ text: `Perform the formal Phase Gate Audit for ${phase.code} based on this phase transcript:\n\n${transcript}` }] }],
          jsonMode: true,
          temperature: 0.35
        });
      } else {
        await new Promise(r => setTimeout(r, 500));
        audit = generateOfflineGateAudit(phaseIdx);
      }

      const verdict = ['PASS', 'CONDITIONAL', 'HOLD'].includes(audit.verdict) ? audit.verdict : 'CONDITIONAL';
      ps.gateVerdict = verdict;
      ps.gateScore = clamp(Math.round(audit.score || 75), 0, 100);
      ps.gateSummary = audit.summary || 'Phase gate evaluation complete.';
      ps.gateStrengths = Array.isArray(audit.strengths) ? audit.strengths : [];
      ps.gateGaps = Array.isArray(audit.gaps) ? audit.gaps : [];

      if (Array.isArray(audit.checksFinal)) {
        for (const cf of audit.checksFinal) {
          if (typeof cf.index === 'number' && ps.checks[cf.index] && ['pass', 'warn', 'fail'].includes(cf.status)) {
            ps.checks[cf.index].status = cf.status;
            if (cf.note) ps.checks[cf.index].note = cf.note;
          }
        }
      }

      const auditClass = verdict === 'PASS' ? 'audit-pass' : verdict === 'CONDITIONAL' ? 'audit-warn' : 'audit-hold';
      const strengthsTxt = ps.gateStrengths.length ? `\nStrengths:\n• ${ps.gateStrengths.join('\n• ')}` : '';
      const gapsTxt = ps.gateGaps.length ? `\nGaps / Watch Items:\n• ${ps.gateGaps.join('\n• ')}` : '';

      ps.messages.push({
        sender: 'audit',
        auditClass,
        author: `PMO Gate Audit — ${verdict} (${ps.gateScore}/100)`,
        text: `${ps.gateSummary}${strengthsTxt}${gapsTxt}`,
        time: nowStamp()
      });

      // Automatically switch right sidebar to Process Checks tab so user sees verified checks
      switchSidebarTab('checks');
    } catch (err) {
      ps.messages.push({
        sender: 'audit',
        auditClass: 'audit-warn',
        author: 'Gate Audit Error',
        text: `Gemini audit failed (${err.message}). Running deterministic rubric check instead.`,
        time: nowStamp()
      });
      const fallback = generateOfflineGateAudit(phaseIdx);
      ps.gateVerdict = fallback.verdict;
      ps.gateScore = fallback.score;
      ps.gateSummary = fallback.summary;
      ps.gateStrengths = fallback.strengths;
      ps.gateGaps = fallback.gaps;
    } finally {
      setBusy(false);
      renderTypingIndicator(false);
      saveState();
      renderWorkspace();
    }
  }

  async function advanceToNextPhase() {
    if (isBusy) return;
    const ps = state.phases[state.currentPhase];
    if (!ps.gateVerdict) return;

    if (ps.gateVerdict === 'HOLD') {
      const ok = confirm(
        'This phase is currently on Governance HOLD. Advancing anyway will incur a stakeholder trust & quality penalty. Proceed with executive override?'
      );
      if (!ok) return;
      applyHealthDelta({ quality: -8, trust: -8 });
    }

    if (state.currentPhase >= PHASES.length - 1) {
      await finishSimulation();
      return;
    }

    state.currentPhase += 1;
    state.viewingPhase = state.currentPhase;
    switchSidebarTab('budget');
    saveState();
    renderWorkspace();
    await openPhaseBriefing(state.currentPhase);
  }

  async function finishSimulation() {
    state.completed = true;
    const metrics = getBudgetMetrics();
    const role = ROLES[state.roleId];

    // Generate executive debrief via Gemini if connected
    if (!state.offlineMode && hasLiveGeminiKey()) {
      setBusy(true);
      try {
        const phaseRecap = state.phases
          .map(p => `${PHASES[p.index].code} (${PHASES[p.index].shortName}): ${p.gateVerdict} ${p.gateScore}/100 — ${p.decisionSummary}`)
          .join('\n');
        const text = await callGemini({
          systemPrompt: 'You are an Executive PMO Director writing a crisp 3-sentence post-mortem evaluation of a completed $1,000,000 software project simulation. Be specific about budget discipline, risk management, and leadership in the user role.',
          contents: [{
            role: 'user',
            parts: [{
              text: `Project: ${state.projectName}\nUser Role: ${role.userTitle}\nFinal Spend: ${fmtMoney(metrics.totalSpent)} / $1,000,000 (Remaining: ${fmtMoney(metrics.remaining)})\nCPI: ${metrics.cpi.toFixed(2)}, SPI: ${metrics.spi.toFixed(2)}\nHealth: Schedule ${state.health.schedule}, Scope ${state.health.scope}, Quality ${state.health.quality}, Trust ${state.health.trust}\nPhase Audits:\n${phaseRecap}`
            }]
          }],
          jsonMode: false,
          temperature: 0.5
        });
        state.finalDebrief = text.trim();
      } catch {
        state.finalDebrief = buildFallbackDebrief(metrics);
      } finally {
        setBusy(false);
      }
    } else {
      state.finalDebrief = buildFallbackDebrief(metrics);
    }

    saveState();
    renderView();
  }

  function buildFallbackDebrief(metrics) {
    const budgetOutcome =
      metrics.remaining >= 0
        ? `delivered under the $1,000,000 authorized budget with ${fmtMoney(metrics.remaining)} remaining (CPI ${metrics.cpi.toFixed(2)})`
        : `exceeded the $1,000,000 authorized budget by ${fmtMoney(Math.abs(metrics.remaining))} (CPI ${metrics.cpi.toFixed(2)})`;
    return `Serving as ${ROLES[state.roleId].userTitle}, you guided ${state.projectName} through all 6 software project management phases and ${budgetOutcome}. Final delivery health closed at Quality ${state.health.quality}/100, Schedule ${state.health.schedule}/100, and Stakeholder Trust ${state.health.trust}/100.`;
  }

  function nowStamp() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function setBusy(flag) {
    isBusy = flag;
    const sendBtn = $('btn-send-chat');
    const gateBtn = $('btn-run-gate');
    if (sendBtn) sendBtn.disabled = flag;
    if (gateBtn) gateBtn.disabled = flag;
  }

  function renderTypingIndicator(show) {
    const feed = $('chat-feed');
    if (!feed) return;
    const existing = $('typing-indicator-bubble');
    if (show && !existing) {
      const div = document.createElement('div');
      div.id = 'typing-indicator-bubble';
      div.className = 'msg msg-ai';
      div.innerHTML = `<div class="msg-meta">${ROLES[state.roleId].aiShort} is responding...</div><div class="typing-dots"><span></span><span></span><span></span></div>`;
      feed.appendChild(div);
      feed.scrollTop = feed.scrollHeight;
    } else if (!show && existing) {
      existing.remove();
    }
  }

  // ==================== RENDERING ====================
  function renderView() {
    const hasActive = Boolean(state);
    $('view-setup').classList.toggle('hidden', hasActive);
    $('view-workspace').classList.toggle('hidden', !hasActive || state.completed);
    $('view-closure').classList.toggle('hidden', !hasActive || !state.completed);
    $('btn-reset-top').classList.toggle('hidden', !hasActive);
    $('btn-export-top').classList.toggle('hidden', !hasActive);

    updateApiStatusUI();

    if (!hasActive) {
      $('header-context').textContent = 'Software Lifecycle & $1,000,000 Budget Governance';
      return;
    }

    const role = ROLES[state.roleId];
    $('header-context').textContent = `${state.projectName}  ·  You: ${role.userShort} ↔ AI: ${role.aiShort}`;

    if (state.completed) {
      renderClosure();
    } else {
      renderWorkspace();
    }
  }

  function renderWorkspace() {
    const phaseIdx = state.viewingPhase;
    const phase = PHASES[phaseIdx];
    const ps = state.phases[phaseIdx];
    const isCurrent = phaseIdx === state.currentPhase;
    const role = ROLES[state.roleId];

    // 1. Phase Rail
    const rail = $('phase-rail-list');
    rail.innerHTML = '';
    PHASES.forEach((p, idx) => {
      const pState = state.phases[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'phase-step-btn';
      if (idx === phaseIdx) btn.classList.add('active');
      else if (idx < state.currentPhase) btn.classList.add('completed');
      btn.disabled = idx > state.currentPhase;

      let badgeHtml = '';
      if (pState.gateVerdict === 'PASS') badgeHtml = '<span class="phase-badge pass">Pass</span>';
      else if (pState.gateVerdict === 'CONDITIONAL') badgeHtml = '<span class="phase-badge warn">Cond</span>';
      else if (pState.gateVerdict === 'HOLD') badgeHtml = '<span class="phase-badge hold">Hold</span>';
      else if (idx === state.currentPhase) badgeHtml = '<span class="phase-badge live">Live</span>';

      btn.innerHTML = `
        <div class="phase-step-top">
          <span class="phase-num">0${idx + 1}</span>
          ${badgeHtml}
        </div>
        <div class="phase-name">${p.shortName}</div>
      `;
      btn.addEventListener('click', () => {
        state.viewingPhase = idx;
        renderWorkspace();
      });
      rail.appendChild(btn);
    });

    // 2. Phase Header
    $('phase-code-tag').textContent = `${phase.code} / 06`;
    $('phase-week-tag').textContent = phase.weeks;
    $('phase-role-tag').textContent = `You: ${role.userShort} ↔ AI: ${role.aiShort}`;
    $('phase-title').textContent = phase.title;
    $('phase-objective').textContent = phase.objective;
    $('phase-planned-budget').textContent = fmtMoney(phase.plannedBudget);

    // 3. Key Phase Decision
    $('dilemma-title').textContent = phase.dilemma.title;
    $('dilemma-prompt').textContent = phase.dilemma.promptByRole[state.roleId];
    const dTag = $('dilemma-status-tag');
    if (ps.decisionId) {
      dTag.textContent = 'Decision Recorded';
      dTag.className = 'tag tag-success';
    } else {
      dTag.textContent = 'Action Required';
      dTag.className = 'tag tag-warning';
    }

    const dList = $('decision-list');
    dList.innerHTML = '';
    phase.dilemma.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'decision-btn' + (ps.decisionId === opt.id ? ' chosen' : '');
      btn.disabled = Boolean(ps.decisionId) || !isCurrent || isBusy;
      const costText =
        opt.costDelta === 0
          ? 'On Baseline ($0 delta)'
          : `${opt.costDelta > 0 ? '+' : ''}${fmtMoney(opt.costDelta)} (${CATEGORY_META[opt.category].label})`;
      btn.innerHTML = `
        <div class="decision-top">
          <span class="decision-label">${escapeHtml(opt.label)}</span>
          <span class="decision-cost">${escapeHtml(costText)}</span>
        </div>
        <div class="decision-sub">${escapeHtml(opt.summary)}</div>
      `;
      btn.addEventListener('click', () => handleSelectDecision(opt.id));
      dList.appendChild(btn);
    });

    // 4. Chat Thread
    $('chat-heading').textContent = `Dialogue with ${role.aiTitle}`;
    const feed = $('chat-feed');
    feed.innerHTML = '';
    ps.messages.forEach(msg => {
      const el = document.createElement('div');
      if (msg.sender === 'user') el.className = 'msg msg-user';
      else if (msg.sender === 'audit') el.className = `msg msg-audit ${msg.auditClass || ''}`;
      else el.className = 'msg msg-ai';

      el.innerHTML = `
        <div class="msg-meta">
          <span>${escapeHtml(msg.author)}</span>
          <span>${escapeHtml(msg.time || '')}</span>
        </div>
        <div class="msg-body">${escapeHtml(msg.text)}</div>
      `;
      feed.appendChild(el);
    });
    feed.scrollTop = feed.scrollHeight;

    // Quick Reply Chips
    const chipsBox = $('quick-prompts');
    chipsBox.innerHTML = '';
    if (isCurrent) {
      (phase.quickPrompts[state.roleId] || []).forEach(promptText => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn';
        b.textContent = promptText;
        b.addEventListener('click', () => {
          $('chat-input').value = promptText;
          $('chat-input').focus();
        });
        chipsBox.appendChild(b);
      });
    }

    $('chat-input').disabled = !isCurrent;
    $('btn-send-chat').disabled = !isCurrent || isBusy;

    // 5. Phase Gate Bar
    const gateHeading = $('gate-status-heading');
    const gateSub = $('gate-status-sub');
    const runGateBtn = $('btn-run-gate');
    const nextBtn = $('btn-next-phase');

    if (!isCurrent) {
      gateHeading.textContent = `Historical View (${phase.code} — ${ps.gateVerdict || 'Completed'})`;
      gateSub.textContent = `Return to ${PHASES[state.currentPhase].code} to continue active execution.`;
      runGateBtn.disabled = true;
      nextBtn.disabled = true;
      nextBtn.textContent = 'Viewing Past Phase';
    } else if (!ps.gateVerdict) {
      gateHeading.textContent = `${phase.code} Gate Verification`;
      gateSub.textContent = ps.decisionId
        ? 'Decision logged. Discuss any open risks above, then run the Phase Gate Check.'
        : 'Select a Key Phase Decision first, then run the Phase Gate Check.';
      runGateBtn.textContent = 'Run Phase Gate Check';
      runGateBtn.disabled = !ps.decisionId || isBusy;
      nextBtn.disabled = true;
      nextBtn.textContent = state.currentPhase === PHASES.length - 1 ? 'Complete & Close Project →' : 'Advance to Next Phase →';
    } else {
      gateHeading.textContent = `Gate Verdict: ${ps.gateVerdict} (${ps.gateScore}/100)`;
      gateSub.textContent = ps.gateSummary;
      runGateBtn.disabled = isBusy;
      runGateBtn.textContent = 'Re-Run Gate Check';
      nextBtn.disabled = isBusy;
      nextBtn.textContent =
        state.currentPhase === PHASES.length - 1
          ? 'Finalize & View Post-Mortem →'
          : ps.gateVerdict === 'HOLD'
            ? 'Override Hold & Advance →'
            : `Advance to ${PHASES[state.currentPhase + 1].code} →`;
    }

    // 6. Sidebar: Budget & Process Checks
    renderBudgetSidebar();
    renderChecksSidebar(ps);
  }

  function renderBudgetSidebar() {
    const m = getBudgetMetrics();
    const remEl = $('budget-remaining');
    remEl.textContent = fmtMoney(m.remaining);
    remEl.className = 'budget-big' + (m.remaining < 0 ? ' over' : m.pctSpent > 85 && state.currentPhase < 4 ? ' warn' : '');

    $('budget-spent').textContent = `${fmtMoney(m.totalSpent)} (${m.pctSpent.toFixed(1)}%)`;

    const bar = $('budget-progress-bar');
    bar.style.width = `${clamp(m.pctSpent, 0, 100)}%`;
    bar.className = 'progress-fill' + (m.remaining < 0 ? ' danger' : m.pctSpent > 85 && state.currentPhase < 4 ? ' warn' : '');

    const alertBox = $('budget-alert-box');
    if (m.remaining < 0) {
      alertBox.className = 'inline-alert danger';
      alertBox.textContent = `Budget Overrun Alert: Exceeded $1,000,000 cap by ${fmtMoney(Math.abs(m.remaining))}.`;
      alertBox.classList.remove('hidden');
    } else if (m.pctSpent > 82 && state.currentPhase < 4) {
      alertBox.className = 'inline-alert warning';
      alertBox.textContent = `Burn Rate Warning: ${m.pctSpent.toFixed(1)}% of $1,000,000 spent with ${5 - state.currentPhase} phase(s) still remaining.`;
      alertBox.classList.remove('hidden');
    } else {
      alertBox.classList.add('hidden');
    }

    const cpiEl = $('evm-cpi');
    cpiEl.textContent = m.cpi.toFixed(2);
    cpiEl.className = 'evm-val ' + (m.cpi >= 0.95 ? 'good' : m.cpi >= 0.85 ? 'warn' : 'bad');

    const spiEl = $('evm-spi');
    spiEl.textContent = m.spi.toFixed(2);
    spiEl.className = 'evm-val ' + (m.spi >= 0.95 ? 'good' : m.spi >= 0.85 ? 'warn' : 'bad');

    const cvEl = $('evm-cv');
    cvEl.textContent = (m.cv >= 0 ? '+' : '') + fmtMoney(m.cv);
    cvEl.className = 'evm-val ' + (m.cv >= -15000 ? 'good' : m.cv >= -60000 ? 'warn' : 'bad');

    // Envelopes
    const envList = $('envelope-list');
    envList.innerHTML = '';
    for (const [key, meta] of Object.entries(CATEGORY_META)) {
      const alloc = state.allocation[key] || 0;
      const spent = state.spentByCategory[key] || 0;
      const pct = alloc > 0 ? (spent / alloc) * 100 : spent > 0 ? 100 : 0;
      const over = spent > alloc;

      const row = document.createElement('div');
      row.className = 'envelope-row';
      row.innerHTML = `
        <div class="envelope-top">
          <span class="envelope-name">${meta.label}</span>
          <span class="envelope-nums" style="${over ? 'color:var(--danger);font-weight:700;' : ''}">
            ${fmtMoney(spent)} / ${fmtMoney(alloc)}
          </span>
        </div>
        <div class="envelope-bar">
          <div class="envelope-fill ${over ? 'over' : ''}" style="width:${clamp(pct, 0, 100)}%"></div>
        </div>
      `;
      envList.appendChild(row);
    }

    // Ledger
    $('ledger-count').textContent = `${state.ledger.length} ${state.ledger.length === 1 ? 'entry' : 'entries'}`;
    const ledgerEl = $('ledger-list');
    if (state.ledger.length === 0) {
      ledgerEl.innerHTML = '<div class="field-hint">No expenses recorded yet. Phase costs and decisions will appear here.</div>';
    } else {
      ledgerEl.innerHTML = '';
      state.ledger.forEach(tx => {
        const div = document.createElement('div');
        div.className = 'ledger-item';
        const isCredit = tx.amount < 0;
        div.innerHTML = `
          <div>
            <div class="ledger-desc">${escapeHtml(tx.desc)}</div>
            <div class="ledger-meta">${escapeHtml(tx.phaseCode)} · ${CATEGORY_META[tx.category]?.label || tx.category} · ${tx.timestamp}</div>
          </div>
          <div class="ledger-amount ${isCredit ? 'credit' : 'debit'}">${isCredit ? '+' : '-'}${fmtMoney(Math.abs(tx.amount))}</div>
        `;
        ledgerEl.appendChild(div);
      });
    }
  }

  function renderChecksSidebar(ps) {
    const passedCount = ps.checks.filter(c => c.status === 'pass').length;
    $('checks-progress-tag').textContent = `${passedCount} / ${ps.checks.length} Passed`;

    const list = $('phase-check-list');
    list.innerHTML = '';
    ps.checks.forEach(c => {
      const symbol = c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : c.status === 'fail' ? '✕' : '·';
      const item = document.createElement('div');
      item.className = 'check-item';
      item.innerHTML = `
        <div class="check-icon ${c.status}">${symbol}</div>
        <div>
          <div class="check-title">${escapeHtml(c.title)}</div>
          <div class="check-note">${escapeHtml(c.note || c.hint)}</div>
        </div>
      `;
      list.appendChild(item);
    });

    // Project Health Meters
    const healthMeta = [
      { key: 'schedule', label: 'Schedule' },
      { key: 'scope', label: 'Scope Integrity' },
      { key: 'quality', label: 'Quality & Security' },
      { key: 'trust', label: 'Stakeholder Trust' }
    ];
    const hGrid = $('health-grid');
    hGrid.innerHTML = '';
    healthMeta.forEach(hm => {
      const val = state.health[hm.key];
      const cls = val >= 75 ? '' : val >= 55 ? 'warn' : 'danger';
      const cell = document.createElement('div');
      cell.className = 'health-item';
      cell.innerHTML = `
        <div class="health-top">
          <span>${hm.label}</span>
          <span class="mono">${val}/100</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill ${cls}" style="width:${val}%"></div>
        </div>
      `;
      hGrid.appendChild(cell);
    });

    // Risk Register
    $('risk-count').textContent = `${state.risks.length} logged`;
    const rList = $('risk-list');
    rList.innerHTML = '';
    state.risks.slice(0, 8).forEach(r => {
      const tagClass = r.status === 'Mitigated' ? 'tag-success' : r.severity === 'High' || r.severity === 'Critical' ? 'tag-danger' : 'tag-warning';
      const row = document.createElement('div');
      row.className = 'risk-item';
      row.innerHTML = `
        <div>
          <div style="font-weight:600;">${escapeHtml(r.title)}</div>
          <div class="field-hint">${escapeHtml(r.phase)} · Severity: ${escapeHtml(r.severity)}</div>
        </div>
        <span class="tag ${tagClass}">${escapeHtml(r.status)}</span>
      `;
      rList.appendChild(row);
    });
  }

  function renderClosure() {
    const metrics = getBudgetMetrics();
    const avgGate = Math.round(
      state.phases.reduce((sum, p) => sum + (p.gateScore || 70), 0) / state.phases.length
    );
    const avgHealth = Math.round(
      (state.health.schedule + state.health.scope + state.health.quality + state.health.trust) / 4
    );
    const budgetBonus = metrics.remaining >= 0 ? 10 : Math.max(-20, Math.round((metrics.remaining / 100000) * 15));
    const finalScore = clamp(Math.round(avgGate * 0.55 + avgHealth * 0.35 + budgetBonus), 0, 100);
    const grade =
      finalScore >= 93 ? 'A+' :
      finalScore >= 87 ? 'A' :
      finalScore >= 80 ? 'B+' :
      finalScore >= 73 ? 'B' :
      finalScore >= 65 ? 'C' :
      finalScore >= 55 ? 'D' : 'F';

    $('closure-title').textContent = `${state.projectName} — Closure Audit`;
    $('closure-subtitle').textContent = `Completed as ${ROLES[state.roleId].userTitle} with Gemini AI as ${ROLES[state.roleId].aiShort}.`;
    $('closure-score-num').textContent = `${finalScore} / 100`;
    $('closure-grade').textContent = grade;

    const stats = $('closure-stats');
    stats.innerHTML = `
      <div class="stat-card">
        <span class="stat-label">Final Spend / $1M</span>
        <span class="stat-value" style="color:${metrics.remaining < 0 ? 'var(--danger)' : 'var(--success)'};">${fmtMoney(metrics.totalSpent)}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Budget Variance</span>
        <span class="stat-value">${metrics.remaining >= 0 ? '+' : ''}${fmtMoney(metrics.remaining)}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Final CPI / SPI</span>
        <span class="stat-value">${metrics.cpi.toFixed(2)} / ${metrics.spi.toFixed(2)}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Avg Phase Gate Score</span>
        <span class="stat-value">${avgGate} / 100</span>
      </div>
    `;

    const gateList = $('closure-gate-list');
    gateList.innerHTML = '';
    state.phases.forEach(p => {
      const iconCls = p.gateVerdict === 'PASS' ? 'pass' : p.gateVerdict === 'CONDITIONAL' ? 'warn' : 'fail';
      const sym = p.gateVerdict === 'PASS' ? '✓' : p.gateVerdict === 'CONDITIONAL' ? '!' : '✕';
      const item = document.createElement('div');
      item.className = 'check-item';
      item.innerHTML = `
        <div class="check-icon ${iconCls}">${sym}</div>
        <div>
          <div class="check-title">${PHASES[p.index].code}: ${PHASES[p.index].title} — ${p.gateVerdict || 'N/A'} (${p.gateScore || 0}/100)</div>
          <div class="check-note">${escapeHtml(p.gateSummary || p.decisionSummary)}</div>
        </div>
      `;
      gateList.appendChild(item);
    });

    const bList = $('closure-budget-list');
    bList.innerHTML = '';
    for (const [key, meta] of Object.entries(CATEGORY_META)) {
      const alloc = state.allocation[key] || 0;
      const spent = state.spentByCategory[key] || 0;
      const pct = alloc > 0 ? (spent / alloc) * 100 : 0;
      const over = spent > alloc;
      const row = document.createElement('div');
      row.className = 'envelope-row';
      row.innerHTML = `
        <div class="envelope-top">
          <span class="envelope-name">${meta.label}</span>
          <span class="envelope-nums">${fmtMoney(spent)} / ${fmtMoney(alloc)}</span>
        </div>
        <div class="envelope-bar">
          <div class="envelope-fill ${over ? 'over' : ''}" style="width:${clamp(pct, 0, 100)}%"></div>
        </div>
      `;
      bList.appendChild(row);
    }

    $('closure-debrief-box').textContent = state.finalDebrief || buildFallbackDebrief(metrics);
  }

  function exportMarkdownReport() {
    if (!state) return;
    const m = getBudgetMetrics();
    const role = ROLES[state.roleId];
    const lines = [
      `# Software Project Management Post-Mortem Report`,
      ``,
      `- **Project**: ${state.projectName}`,
      `- **Your Role**: ${role.userTitle}`,
      `- **AI Counterpart**: ${role.aiTitle}`,
      `- **Authorized Budget**: $1,000,000`,
      `- **Actual Spend (AC)**: ${fmtMoney(m.totalSpent)} (${m.pctSpent.toFixed(1)}%)`,
      `- **Remaining Balance**: ${fmtMoney(m.remaining)}`,
      `- **Earned Value Metrics**: CPI ${m.cpi.toFixed(2)} | SPI ${m.spi.toFixed(2)} | Cost Variance ${fmtMoney(m.cv)}`,
      `- **Health Scores**: Schedule ${state.health.schedule}/100, Scope ${state.health.scope}/100, Quality ${state.health.quality}/100, Trust ${state.health.trust}/100`,
      ``,
      `## Phase Gate Audit Trail`,
      ...state.phases.map(p => `- **${PHASES[p.index].code} (${PHASES[p.index].title})**: ${p.gateVerdict || 'In Progress'} (${p.gateScore ?? '—'}/100) — ${p.decisionSummary || 'No decision yet'}`),
      ``,
      `## Budget Envelopes`,
      ...Object.entries(CATEGORY_META).map(([k, meta]) => `- **${meta.label}**: ${fmtMoney(state.spentByCategory[k])} spent / ${fmtMoney(state.allocation[k])} allocated`),
      ``,
      `## Cost Ledger`,
      ...state.ledger.slice().reverse().map(tx => `- [${tx.phaseCode}] ${tx.desc} (${CATEGORY_META[tx.category]?.label}): ${tx.amount < 0 ? '+' : '-'}${fmtMoney(Math.abs(tx.amount))}`),
      ``,
      `## Executive Summary`,
      state.finalDebrief || buildFallbackDebrief(m)
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meridian-pm-report.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  function switchSidebarTab(tab) {
    const isBudget = tab === 'budget';
    $('tab-budget').classList.toggle('active', isBudget);
    $('tab-budget').setAttribute('aria-selected', String(isBudget));
    $('tab-checks').classList.toggle('active', !isBudget);
    $('tab-checks').setAttribute('aria-selected', String(!isBudget));
    $('pane-budget').classList.toggle('hidden', !isBudget);
    $('pane-checks').classList.toggle('hidden', isBudget);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== SETUP FORM WIRING ====================
  function readSetupAllocation() {
    return {
      eng: Math.max(0, parseInt($('alloc-eng').value || '0', 10)),
      arch: Math.max(0, parseInt($('alloc-arch').value || '0', 10)),
      qa: Math.max(0, parseInt($('alloc-qa').value || '0', 10)),
      pm: Math.max(0, parseInt($('alloc-pm').value || '0', 10)),
      reserve: Math.max(0, parseInt($('alloc-reserve').value || '0', 10))
    };
  }

  function updateAllocationReadout() {
    const alloc = readSetupAllocation();
    const total = Object.values(alloc).reduce((a, b) => a + b, 0);
    for (const key of Object.keys(alloc)) {
      const pct = total > 0 ? Math.round((alloc[key] / TOTAL_BUDGET) * 100) : 0;
      $(`pct-${key}`).textContent = `${pct}%`;
    }
    const totalEl = $('alloc-total-display');
    const warnEl = $('alloc-warning-text');
    totalEl.textContent = `${fmtMoney(total)} / $1,000,000`;
    const isValid = total === TOTAL_BUDGET;
    totalEl.className = 'alloc-total ' + (isValid ? 'valid' : 'invalid');

    if (!isValid) {
      const diff = TOTAL_BUDGET - total;
      warnEl.textContent = diff > 0 ? `Allocate ${fmtMoney(diff)} more to reach $1,000,000.` : `Reduce by ${fmtMoney(Math.abs(diff))} to fit $1,000,000.`;
    } else if (alloc.reserve < 100000) {
      warnEl.textContent = 'Tip: Reserve under 10% increases overrun risk during Phase 4–5.';
    } else {
      warnEl.textContent = 'Balanced baseline ready.';
    }
    $('btn-start-sim').disabled = !isValid;
    $('btn-start-offline').disabled = !isValid;
  }

  function wireEvents() {
    let selectedRole = 'pm';

    // Role selector
    document.querySelectorAll('.role-option').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRole = btn.dataset.role;
        document.querySelectorAll('.role-option').forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    // Scenario hint
    $('select-scenario').addEventListener('change', e => {
      const sc = SCENARIOS[e.target.value];
      if (sc) $('scenario-summary-hint').textContent = sc.summary;
    });

    // Setup API key sync
    $('setup-api-key').value = apiConfig.apiKey || '';
    $('setup-model').value = apiConfig.model || 'gemini-2.5-flash';

    $('setup-api-key').addEventListener('input', e => saveApiConfig({ apiKey: e.target.value.trim() }));
    $('setup-model').addEventListener('change', e => saveApiConfig({ model: e.target.value, customModel: '' }));

    $('btn-test-gemini-setup').addEventListener('click', () => {
      saveApiConfig({ apiKey: $('setup-api-key').value.trim(), model: $('setup-model').value });
      testGeminiConnection($('setup-test-status'));
    });

    // Allocation inputs
    ['alloc-eng', 'alloc-arch', 'alloc-qa', 'alloc-pm', 'alloc-reserve'].forEach(id => {
      $(id).addEventListener('input', updateAllocationReadout);
    });

    $('btn-reset-alloc').addEventListener('click', () => {
      for (const [k, v] of Object.entries(DEFAULT_ALLOCATION)) {
        $(`alloc-${k}`).value = v;
      }
      updateAllocationReadout();
    });

    // Start buttons
    async function startNewSimulation(offlineMode) {
      const alloc = readSetupAllocation();
      const total = Object.values(alloc).reduce((a, b) => a + b, 0);
      if (total !== TOTAL_BUDGET) return;

      if (!offlineMode && !hasLiveGeminiKey()) {
        const proceed = confirm(
          'No Gemini API key is configured yet. Click OK to enter your Gemini API key now, or Cancel to launch in Offline Guided Preview instead.'
        );
        if (proceed) {
          $('setup-api-key').focus();
          return;
        }
        offlineMode = true;
      }

      state = createFreshState({
        roleId: selectedRole,
        scenarioId: $('select-scenario').value,
        projectName: $('input-project-name').value,
        allocation: alloc,
        offlineMode
      });
      saveState();
      renderView();
      await openPhaseBriefing(0);
    }

    $('btn-start-sim').addEventListener('click', () => startNewSimulation(false));
    $('btn-start-offline').addEventListener('click', () => startNewSimulation(true));

    // Chat submit
    $('chat-form').addEventListener('submit', async e => {
      e.preventDefault();
      if (isBusy || !state) return;
      const input = $('chat-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      await sendTurnToAI(text, true);
    });

    $('chat-input').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('chat-form').requestSubmit();
      }
    });

    // Phase Gate & Advance
    $('btn-run-gate').addEventListener('click', runPhaseGateAudit);
    $('btn-next-phase').addEventListener('click', advanceToNextPhase);

    // Sidebar tabs
    $('tab-budget').addEventListener('click', () => switchSidebarTab('budget'));
    $('tab-checks').addEventListener('click', () => switchSidebarTab('checks'));

    // Header actions
    $('btn-export-top').addEventListener('click', exportMarkdownReport);
    $('btn-closure-export').addEventListener('click', exportMarkdownReport);

    function confirmRestart() {
      if (!confirm('Start a new simulation? Your current session progress will be cleared.')) return;
      clearSavedState();
      renderView();
    }
    $('btn-reset-top').addEventListener('click', confirmRestart);
    $('btn-closure-restart').addEventListener('click', () => {
      clearSavedState();
      renderView();
    });

    // Gemini API Modal
    function openApiModal() {
      $('modal-api-key').value = apiConfig.apiKey || '';
      $('modal-model').value = apiConfig.model || 'gemini-2.5-flash';
      $('modal-custom-model').value = apiConfig.customModel || '';
      $('modal-api-feedback').classList.add('hidden');
      $('modal-api').classList.remove('hidden');
    }
    function closeApiModal() {
      $('modal-api').classList.add('hidden');
    }
    $('btn-api-modal').addEventListener('click', openApiModal);
    $('btn-close-api').addEventListener('click', closeApiModal);
    $('btn-save-api').addEventListener('click', () => {
      saveApiConfig({
        apiKey: $('modal-api-key').value.trim(),
        model: $('modal-model').value,
        customModel: $('modal-custom-model').value.trim()
      });
      $('setup-api-key').value = apiConfig.apiKey;
      $('setup-model').value = apiConfig.model;
      if (state && hasLiveGeminiKey()) {
        state.offlineMode = false;
        saveState();
      }
      updateApiStatusUI();
      closeApiModal();
    });
    $('btn-clear-api').addEventListener('click', () => {
      saveApiConfig({ apiKey: '', customModel: '' });
      $('modal-api-key').value = '';
      $('setup-api-key').value = '';
      $('modal-custom-model').value = '';
      $('modal-api-feedback').textContent = 'Stored API key cleared.';
      $('modal-api-feedback').className = 'inline-alert info';
      $('modal-api-feedback').classList.remove('hidden');
    });
    $('btn-test-api-modal').addEventListener('click', () => {
      saveApiConfig({
        apiKey: $('modal-api-key').value.trim(),
        model: $('modal-model').value,
        customModel: $('modal-custom-model').value.trim()
      });
      testGeminiConnection($('modal-api-feedback'));
    });

    // Reserve Reallocation Modal
    function openReallocModal() {
      if (!state) return;
      const avail = Math.max(0, state.allocation.reserve - state.spentByCategory.reserve);
      $('realloc-available-hint').textContent = `Available Contingency Reserve: ${fmtMoney(avail)}`;
      $('realloc-amount').max = avail;
      $('realloc-amount').value = Math.min(25000, avail);
      $('realloc-reason').value = '';
      $('realloc-error').classList.add('hidden');
      $('modal-reallocate').classList.remove('hidden');
    }
    function closeReallocModal() {
      $('modal-reallocate').classList.add('hidden');
    }
    $('btn-open-reallocate').addEventListener('click', openReallocModal);
    $('btn-close-realloc').addEventListener('click', closeReallocModal);
    $('btn-cancel-realloc').addEventListener('click', closeReallocModal);
    $('btn-confirm-realloc').addEventListener('click', () => {
      if (!state) return;
      const avail = Math.max(0, state.allocation.reserve - state.spentByCategory.reserve);
      const target = $('realloc-target').value;
      const amt = parseInt($('realloc-amount').value || '0', 10);
      const reason = ($('realloc-reason').value || '').trim() || `Approved reserve transfer to ${CATEGORY_META[target].label}`;
      const errEl = $('realloc-error');

      if (!amt || amt <= 0) {
        errEl.textContent = 'Enter a valid transfer amount greater than $0.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amt > avail) {
        errEl.textContent = `Cannot transfer ${fmtMoney(amt)} — only ${fmtMoney(avail)} available in Contingency Reserve.`;
        errEl.classList.remove('hidden');
        return;
      }

      state.allocation.reserve -= amt;
      state.allocation[target] += amt;
      state.ledger.unshift({
        id: 'cr_' + Date.now(),
        category: target,
        amount: 0,
        desc: `Reserve Transfer (${fmtMoney(amt)} → ${CATEGORY_META[target].label}): ${reason}`,
        phaseCode: PHASES[state.currentPhase].code,
        timestamp: nowStamp()
      });
      saveState();
      renderBudgetSidebar();
      closeReallocModal();
    });
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    wireEvents();
    updateAllocationReadout();
    await detectServerConfig();

    const saved = loadSavedState();
    if (saved && saved.phases && saved.phases.length === PHASES.length) {
      state = saved;
    }
    renderView();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
