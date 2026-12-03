export const siteData = {
  ui: {
    search: "Search // CMD+K",
    searchTitle: "Global intelligence search",
    searchPlaceholder: "Search industries, offerings, nodes, capabilities or scenarios…",
    close: "[ Close × ]",
    inspector: "Centillion // Reference inspector",
    simulator: "[ Jump to simulator ↗ ]",
    addToScope: "[ Add to scope brief + ]",
    noResults: "No matching results.",
    tabs: ["01 // AIP & Ontology", "02 // Governance & FinOps"],
    globe: ["ONTOLOGY_CORE // ACTIVE", "AIP_ENGINE // PRODUCTION"],
    searchGroups: {
      offering: "Offering", node: "Ontology node", capability: "Capability", control: "Governance control",
      scenario: "Scenario", preset: "Preset", engagement: "Engagement",
    },
    capacity: ["Active Users", "Compute Pipelines"],
    engagement: "Open engagement terminal",
  },
  workbench: {
    title: "Centillion Live Ontology & Governance Workbench",
    lineage: [
      { id: "ERP_ORDERS_STREAM", kind: "source", parents: [], rate: 1840, fields: { order_id: "uuid", sku: "string", units: "int32", promised_at: "timestamp" } },
      { id: "SAP_INVENTORY_CDC", kind: "source", parents: [], rate: 760, fields: { material_id: "string", plant_id: "string", available_qty: "int32" } },
      { id: "IOT_FLEET_TELEMETRY", kind: "source", parents: [], rate: 2560, fields: { asset_id: "uuid", location: "geopoint", temperature_c: "float64" } },
      { id: "CLOUD_FINOPS_BILLING", kind: "source", parents: [], rate: 340, fields: { invoice_id: "uuid", account_id: "string", usage_cost: "decimal" } },
      { id: "SupplyChainNode", kind: "model", parents: ["ERP_ORDERS_STREAM", "SAP_INVENTORY_CDC"], rate: 680, fields: { node_id: "uuid", orders: "Order[]", stock_on_hand: "int32" } },
      { id: "OperationalAsset", kind: "model", parents: ["IOT_FLEET_TELEMETRY"], rate: 920, fields: { asset_id: "uuid", health_score: "float64", last_seen: "timestamp" } },
      { id: "GovernancePolicy", kind: "model", parents: ["ERP_ORDERS_STREAM", "CLOUD_FINOPS_BILLING"], rate: 160, fields: { policy_id: "uuid", principal: "string", quota: "decimal" } },
      { id: "CostCenter", kind: "model", parents: ["CLOUD_FINOPS_BILLING"], rate: 210, fields: { center_id: "uuid", budget: "decimal", actual: "decimal" } },
      { id: "ReallocateInventory()", kind: "action", parents: ["SupplyChainNode", "OperationalAsset"], rate: 28, fields: { order_id: "uuid", destination: "SupplyChainNode", units: "int32" } },
      { id: "EnforceRBACQuota()", kind: "action", parents: ["GovernancePolicy"], rate: 12, fields: { principal: "string", policy_id: "uuid", applied_quota: "decimal" } },
      { id: "OptimizeComputeCluster()", kind: "action", parents: ["OperationalAsset", "CostCenter"], rate: 8, fields: { cluster_id: "uuid", target_workers: "int32", cost_limit: "decimal" } },
    ] satisfies LineageNode[],
    scenarios: [
      { name: "Supply Chain Disruption", event: "Regional fulfilment queue exceeds dispatch SLA", action: "ReallocateInventory()", objects: 14200, baseline: [286, 184, 89], target: [78, 139, 98] },
      { name: "Cloud FinOps Spike", event: "Compute spend exceeds the hourly budget envelope", action: "OptimizeComputeCluster()", objects: 6840, baseline: [210, 462, 84], target: [112, 271, 97] },
      { name: "Enterprise Access Audit", event: "Entitlement drift detected across service principals", action: "EnforceRBACQuota()", objects: 23510, baseline: [168, 158, 71], target: [92, 142, 99] },
      { name: "Clinical cohort backlog", event: "Delayed trial records require cohort re-indexing", action: "ReviewCohort()", objects: 8100, baseline: [380,210,88], target: [125,167,99] },
      { name: "Fraud detection surge", event: "Payment burst increases the AML review queue", action: "RouteRiskReview()", objects: 52000, baseline: [145,340,91], target: [48,278,98] },
      { name: "SAP delta replay", event: "Out-of-order changes require ledger reconciliation", action: "ReconcileDelta()", objects: 32100, baseline: [420,260,92], target: [128,220,99] },
    ],
    scales: [
      { name: "Pilot", topology: "Single workspace / isolated sandbox", rollout: "One domain, sampled source data, manual promotion", gate: "Domain owner signs off on the pilot acceptance suite." },
      { name: "Business unit", topology: "Department workspace / staged production", rollout: "Connected departmental sources, canary rollout", gate: "Pass workload SLOs and validate RBAC with the department steward." },
      { name: "Enterprise", topology: "Federated domains / multi-environment production", rollout: "Phased domain onboarding with a shared governance plane", gate: "Approve cross-domain access, budget ceilings and rollback rehearsals." },
    ],
    policies: ["Zero-Trust RBAC", "Automated FinOps Guardrails", "Intake Value Gate"],
    presets: [
      { name: "Supply disruption", tab: "ontology", feeds: ["IOT_FLEET_TELEMETRY", "SAP_INVENTORY_CDC"] },
      { name: "Full enterprise coverage", tab: "ontology", feeds: ["ERP_ORDERS_STREAM", "SAP_INVENTORY_CDC", "IOT_FLEET_TELEMETRY", "CLOUD_FINOPS_BILLING"] },
      { name: "Governed scale-up", tab: "governance", users: 4200, pipelines: 360, policies: [true, true, true] },
    ],
  },
  blueprintDeliverables: {
    '01': ['Source contracts and access approvals.', 'Replayable transforms with quality checks.', 'Object types, links and permission mappings.', 'Evaluated actions and an operator runbook.'],
    '02': ['Cloud source inventory and ingestion contracts.', 'Delta tables with catalog permissions and lineage.', 'Entity resolution rules and graph queries.', 'Container releases with rollback and observability.'],
    '03': ['Prioritized decisions and accountable owners.', 'Data readiness and model risk review.', 'Retrieval evaluation, citations and human approval gates.', 'Baseline costs and measurable rollout criteria.'],
    '04': ['Intake criteria and domain ownership.', 'Role mappings and access reviews.', 'Budget thresholds and spend attribution.', 'Value scorecard and team handover.'],
  },
  profile: {
    name: "CENTILLION",
    roleTag: "CENTILLION // ENTERPRISE DATA, CLOUD & AI ARCHITECTURE",
    status: "CENTILLION // INTERACTIVE DEMO",
    headline: "CENTILLION: FROM AMBITION TO PRODUCTION EXECUTION",
    summary:
      "Centillion designs, builds, and deploys mission-critical Data, Cloud, and AI architectures in production across Pharma, BFSI, and Enterprise ERP/SAP ecosystems—combining deep engineering rigor with measurable business impact and long-term ownership.",
  },

  nav: [
    { id: "ontology", label: "01 // CENTILLION ARCHITECTURE", short: "Architecture" },
    { id: "systems", label: "02 // CENTILLION OFFERINGS", short: "Offerings" },
    { id: "verticals", label: "03 // CENTILLION PHARMA & BFSI", short: "Industries" },
    { id: "index", label: "04 // CENTILLION CLOUD & AI STACK", short: "Cloud & AI" },
  ],

  verticals: [
    {
      id: "PHARMA",
      tab: "Pharma & Life Sciences",
      layers: ["Trial repositories · EDC logs · SAP batch records", "Validated event ingestion and source reconciliation", "Clinical domains · Unity Catalog lineage", "Trial, cohort, biomarker and batch relationships", "Cohort discovery · Safety triage · QA review"],
      code: "VERTICAL-01 // PHARMA & LIFE SCIENCES",
      title: "Centillion Pharma & Life Sciences Architecture",
      headline: "GxP-Compliant Clinical, R&D & Cold-Chain Intelligence",
      summary:
        "Centillion unifies fragmented clinical trial repositories, SAP ERP batch records, and laboratory telemetry into governed AI ontologies—accelerating drug discovery, pharmacovigilance, and regulatory compliance.",

      useCases: [
        {
          name: "Clinical Trial & Biomarker Ontology",
          architecture:
            "SAP ERP + EDC Logs → Centillion Data Mesh → Foundry / Databricks Unity Catalog → AI Cohort Discovery",
          impact:
            "38% faster patient cohort stratification with full HIPAA/GxP lineage",
        },
        {
          name: "Pharmacovigilance & Adverse Event GenAI",
          architecture:
            "Unstructured Safety Reports → RAG + Knowledge Graph → Guardrailed AIP Triage Agent",
          impact:
            "Automated signal detection with 100% auditable regulatory trace",
        },
        {
          name: "Pharma Cold-Chain & Batch Release",
          architecture:
            "IoT Sensor Streams + SAP S/4HANA → Real-Time Go/Spark Pipeline → Automated QA Hold Release",
          impact:
            "Zero-latency excursion alerts across global biologics distribution",
        },
      ],

      metrics: [
        "COMPLIANCE: GxP / HIPAA",
        "INGESTION: SAP + CLINICAL",
        "LINEAGE: 100% AUDITABLE",
      ],
    },

    {
      id: "BFSI",
      tab: "BFSI (Banking, Financial Services & Insurance)",
      layers: ["ISO-20022 payments · SAP ledger · Claims documents", "Go / Kafka streams with event deduplication", "Payment history · Credit feature store", "Customer, account, counterparty and policy graph", "Fraud review · Credit memos · Claims routing"],
      code: "VERTICAL-02 // BFSI (BANKING, FINANCIAL SERVICES & INSURANCE)",
      title: "Centillion BFSI Risk, Core Banking & AI Architecture",
      headline:
        "Real-Time Fraud Defense, Credit Ontology & Regulatory FinOps",
      summary:
        "Centillion modernizes legacy core banking and SAP financial ledgers into cloud-native Lakehouse and Ontology platforms—powering sub-second fraud detection, automated underwriting, and sovereign AI governance.",

      useCases: [
        {
          name: "Real-Time Fraud & AML Graph Intelligence",
          architecture:
            "Core Banking ISO-20022 + Payment Streams → High-Concurrency Go/Kafka → Centillion Entity Graph → AIP Risk Action",
          impact:
            "Sub-50ms transaction scoring with 44% reduction in false positives",
        },
        {
          name: "Enterprise Credit Risk & Underwriting AI",
          architecture:
            "SAP Ledger + Bureau Feeds + KYC Docs → Lakehouse Feature Store → Explainable ML & GenAI Co-Pilot",
          impact:
            "Automated credit memos with full model risk governance (SR 11-7)",
        },
        {
          name: "Insurance Claims & Actuarial Automation",
          architecture:
            "Policy Admin Systems + Claims Documents → Document Intelligence + Ontology → Straight-Through Processing",
          impact:
            "3.2x faster claims settlement with deterministic policy guardrails",
        },
      ],

      metrics: [
        "LATENCY: <50MS SCORING",
        "GOVERNANCE: ZERO-TRUST",
        "LEDGER: SAP + CORE BANKING",
      ],
    },

    {
      id: "ERP_ENTERPRISE",
      tab: "SAP & Enterprise ERP",
      layers: ["SAP S/4HANA · ECC · Enterprise ledgers", "SAP SLT / ODP connectors · Real-time CDC", "Delta Lakehouse integration · Reconciled change history", "Centillion semantic ontology for materials, orders and ledgers", "Operational AIP applications · Inventory and finance reconciliation"],
      code: "VERTICAL-03 // ENTERPRISE ERP & SAP MODERNIZATION",
      title: "Centillion SAP & Enterprise Operations Backbone",
      headline:
        "Bridging Legacy SAP / ERP Systems with Modern AI Ontologies",
      summary:
        "Centillion unlocks trapped operational data from SAP S/4HANA, ECC, and multi-ERP estates—syncing real-time CDC pipelines into Palantir Foundry and Databricks without disrupting core transactional stability.",

      useCases: [
        {
          name: "SAP S/4HANA Real-Time CDC & Ontology Sync",
          architecture:
            "SAP SLT / ODP Connectors → Delta Lakehouse → Centillion Semantic Ontology → Operational AIP Apps",
          impact:
            "Zero-downtime ERP integration across global supply and finance",
        },
      ],

      metrics: [
        "CONNECTORS: SAP / ERP",
        "SYNC: REAL-TIME CDC",
        "RUNTIME: MULTI-CLOUD",
      ],
    },
  ],

  ontology: [
    {
      id: "01",
      object: "CENTILLION FOUNDRY & AIP",
      action: "PRODUCTION DEPLOYMENT",
      targetSystem: "OFFERING-01",
      summary:
        "Centillion builds production-grade applications on Palantir Foundry & AIP—designing scalable data pipelines, enterprise ontologies, models, and operational apps that hold up under mission-critical loads.",
      metrics: [
        "CENTILLION ONTOLOGY: LIVE",
        "PIPELINES: PRODUCTION-GRADE",
      ],
    },

    {
      id: "02",
      object: "CENTILLION DATA & CLOUD ARCH",
      action: "LAKEHOUSE & DATA MESH",
      targetSystem: "OFFERING-02",
      summary:
        "Centillion architects cloud-native Databricks Lakehouses, Modern Data Meshes, Knowledge Graphs, and Kubernetes microservices across AWS, Azure, and GCP.",
      metrics: [
        "DATABRICKS + K8S: ACTIVE",
        "DATA MESH: FEDERATED",
      ],
    },

    {
      id: "03",
      object: "CENTILLION AI & GENAI SYSTEMS",
      action: "AGENTIC & RAG EXECUTION",
      targetSystem: "OFFERING-03",
      summary:
        "Centillion translates AI strategy into execution-ready roadmaps—deploying custom ML, governed RAG, Knowledge Graphs, and Responsible GenAI agents for Pharma and BFSI.",
      metrics: [
        "RESPONSIBLE AI: ENFORCED",
        "PATH: PRODUCTION",
      ],
    },

    {
      id: "04",
      object: "CENTILLION GOVERNANCE & ENABLEMENT",
      action: "FINOPS & TEAM ACCELERATION",
      targetSystem: "OFFERING-04",
      summary:
        "Centillion establishes enterprise access control, FinOps, project intake, and value tracking while pairing hands-on delivery with structured knowledge transfer and CTO-as-a-Service.",
      metrics: [
        "FINOPS: CONTROLLED",
        "OWNERSHIP: INTERNALIZED",
      ],
    },
  ],

  projects: [
    {
      id: "01",
      code: "CENTILLION // 01 — FOUNDRY & AIP",
      title: "Centillion Foundry & AIP Deployment",
      category: "PRODUCTION ONTOLOGY ENGINEERING",
      status: "PRODUCTION",
      description:
        "Centillion builds production-grade applications on the Palantir platform to solve real operational problems across Pharma, BFSI, and SAP enterprises. Our teams design scalable data pipelines, ontologies, models, and applications using proven technical patterns that hold up in production.",

      tech: [
        "Palantir Foundry",
        "Palantir AIP",
        "Enterprise Ontologies",
        "SAP / ERP Connectors",
        "Production Models",
      ],

      architectureFlow: [
        "SAP / PHARMA / BFSI SOURCES",
        "CENTILLION PIPELINES",
        "SEMANTIC ONTOLOGY",
        "PRODUCTION AIP APPS",
      ],
    },

    {
      id: "02",
      code: "CENTILLION // 02 — DATA & CLOUD ARCHITECTURE",
      title: "Centillion Modern Data Architecture & Databricks",
      category: "LAKEHOUSE, DATA MESH & KUBERNETES",
      status: "PRODUCTION",
      description:
        "Centillion architects resilient Data Engineering, Databricks Lakehouse, Modern Data Mesh, and Knowledge Graph platforms—backed by cloud-native Kubernetes orchestration, CI/CD automation, and high-throughput Go and Scala pipelines.",

      tech: [
        "Databricks Lakehouse",
        "Unity Catalog",
        "Modern Data Mesh",
        "Knowledge Graphs",
        "Kubernetes & CI/CD",
        "Go & Scala",
      ],

      architectureFlow: [
        "MULTI-CLOUD INGEST",
        "DELTA LAKEHOUSE",
        "KNOWLEDGE GRAPH",
        "CLOUD-NATIVE APPS",
      ],
    },

    {
      id: "03",
      code: "CENTILLION // 03 — DATA & AI STRATEGY",
      title: "Centillion Data, GenAI & Strategy",
      category: "EXECUTION ROADMAPS & RESPONSIBLE AI",
      status: "ACTIVE",
      description:
        "Centillion identifies where Data, Machine Learning, and Generative AI create measurable business value—translating ambition into execution-ready roadmaps grounded in technical feasibility, regulatory constraints, and responsible AI governance.",

      tech: [
        "AI Execution Roadmaps",
        "Responsible GenAI",
        "Custom ML Models",
        "Synthetic Data",
        "CTO as a Service",
      ],

      architectureFlow: [
        "AMBITION AUDIT",
        "FEASIBILITY & COMPLIANCE",
        "AGENTIC RAG ARCHITECTURE",
        "PRODUCTION ROI",
      ],
    },

    {
      id: "04",
      code: "CENTILLION // 04 — ENABLEMENT & GOVERNANCE",
      title: "Centillion Platform Enablement & Governance",
      category: "ENTERPRISE SCALE, FINOPS & OWNERSHIP",
      status: "ENFORCED",
      description:
        "Centillion combines hands-on delivery with structured knowledge transfer and Data Team-as-a-Service to build lasting internal capability—establishing enterprise access control, FinOps, project intake, and value tracking to scale with confidence.",

      tech: [
        "Platform Governance",
        "Cloud & AI FinOps",
        "Zero-Trust RBAC",
        "Knowledge Transfer",
        "Data Team as a Service",
      ],

      architectureFlow: [
        "PROJECT INTAKE",
        "ACCESS & RBAC",
        "FINOPS GUARDRAILS",
        "VALUE TRACKING",
      ],
    },
  ],

  skills: [
    {
      "domain": "01 // PALANTIR ECOSYSTEM",
      "items": [
        {
          "name": "Palantir Foundry",
          "impact": "Version source transforms and trace downstream dependencies."
        },
        {
          "name": "Palantir AIP",
          "impact": "Bind model outputs to permissioned operator actions."
        },
        {
          "name": "Ontology SDK",
          "impact": "Expose typed objects, links and actions to application developers."
        },
        {
          "name": "Production Application Deployment",
          "impact": "Promote tested releases with rollback and support ownership."
        }
      ]
    },
    {
      "domain": "02 // DATABRICKS & DATA ENGINEERING",
      "items": [
        {
          "name": "Databricks Lakehouse",
          "impact": "Reconcile streaming and batch records in Delta tables."
        },
        {
          "name": "Unity Catalog",
          "scope": 3,
          "impact": "Assign owners, permissions and lineage across domains."
        },
        {
          "name": "Databricks Genie",
          "impact": "Ground natural-language queries in curated business measures."
        },
        {
          "name": "Modern Data Mesh",
          "scope": 3,
          "impact": "Publish domain data products with contracts and named stewards."
        },
        {
          "name": "Knowledge Graphs",
          "impact": "Resolve entities and traverse relationships across systems."
        }
      ]
    },
    {
      "domain": "03 // AI & GENAI",
      "items": [
        {
          "name": "Agentic AI Systems",
          "scope": 4,
          "impact": "Limit tool access and route sensitive actions for review."
        },
        {
          "name": "Governed RAG",
          "scope": 4,
          "impact": "Filter retrieval by entitlement and retain source citations."
        },
        {
          "name": "Responsible GenAI",
          "scope": 4,
          "impact": "Test output quality and document escalation thresholds."
        },
        {
          "name": "Custom ML Models",
          "impact": "Evaluate predictions against held-out data and monitor drift."
        },
        {
          "name": "AI Execution Roadmaps",
          "impact": "Rank use cases by feasibility, value and operational risk."
        }
      ]
    },
    {
      "domain": "04 // CLOUD & DEVOPS",
      "items": [
        {
          "name": "Kubernetes",
          "impact": "Isolate workloads and scale workers with demand."
        },
        {
          "name": "Terraform",
          "scope": 3,
          "impact": "Review repeatable infrastructure changes before deployment."
        },
        {
          "name": "Cloud-Native Architecture",
          "impact": "Define service boundaries, recovery targets and observability."
        },
        {
          "name": "Automated CI/CD",
          "impact": "Gate releases on tests and rehearse rollbacks."
        },
        {
          "name": "Cloud Governance",
          "scope": 5,
          "impact": "Map resource ownership to access reviews and spend policies."
        }
      ]
    },
    {
      "domain": "05 // HIGH-THROUGHPUT ENGINEERING",
      "items": [
        {
          "name": "Go",
          "impact": "Handle concurrent ingestion with bounded queues."
        },
        {
          "name": "Scala",
          "impact": "Build typed transformations for distributed processing."
        },
        {
          "name": "Python",
          "impact": "Automate validation and model evaluation."
        },
        {
          "name": "PySpark",
          "impact": "Partition large datasets and monitor skew in distributed jobs."
        }
      ]
    },
    {
      "domain": "06 // INDUSTRY ARCHITECTURE",
      "items": [
        {
          "name": "Pharma GxP / HIPAA Ontologies",
          "scope": 0,
          "impact": "Map clinical access, consent and audit requirements to object lineage."
        },
        {
          "name": "Pharmacovigilance",
          "scope": 0,
          "impact": "Route safety reports to qualified reviewers with source evidence."
        },
        {
          "name": "Cold-chain telemetry",
          "scope": 0,
          "impact": "Link temperature exceptions to batches for QA review."
        },
        {
          "name": "BFSI Fraud & AML",
          "scope": 1,
          "impact": "Connect payment events to entities and investigator queues."
        },
        {
          "name": "Credit Risk AI",
          "scope": 1,
          "impact": "Record underwriting factors and model review decisions."
        },
        {
          "name": "Insurance Claims",
          "scope": 1,
          "impact": "Link policy terms to claim evidence and exceptions."
        },
        {
          "name": "SAP S/4HANA CDC",
          "scope": 2,
          "impact": "Reconcile change offsets and detect duplicate ledger entries."
        },
        {
          "name": "Enterprise FinOps",
          "scope": 5,
          "impact": "Attribute usage to cost centers and review budget exceptions."
        }
      ]
    },
    {
      "domain": "07 // DELIVERY & OWNERSHIP",
      "items": [
        {
          "name": "Platform Enablement & Acceleration",
          "impact": "Pair delivery teams with internal owners and transfer runbooks."
        },
        {
          "name": "Palantir Platform Governance",
          "impact": "Review project intake, access rights and value measures."
        },
        {
          "name": "Data Team & CTO as a Service",
          "impact": "Assign engineering capacity and technical decision ownership."
        }
      ]
    }
  ],

  credentials: [
    "CENTILLION EXECUTION // Moving organizations from ambition to production execution across Pharma, BFSI & Enterprise ERP",

    "CENTILLION ARCHITECTURE // Unifying Palantir Foundry/AIP, Databricks Lakehouse, Data Mesh & Cloud-Native Kubernetes",

    "CENTILLION OWNERSHIP // Hands-on engineering delivery paired with structured internal capability transfer",

    "CENTILLION GOVERNANCE // Enterprise-wide access control, FinOps guardrails, project intake & value tracking",
  ],

  contact: {
    heading: "INITIATE CENTILLION ENGAGEMENT",
    subheading:
      "Move from ambition to production execution with Centillion’s Palantir, Databricks, Cloud & AI architects.",
    email: "connect@centillionlabs.com",
    github: "github.com",
    linkedin: "",
  },
};

export const layers = [
  'Enterprise data sources', 'Ingestion / CDC / stream processing',
  'Centillion lakehouse & data mesh', 'Centillion semantic ontology',
  'Governed AI / Palantir AIP applications',
];

export const scopes = [
  { name: siteData.verticals[0].tab, projects: ['01','03'], integration: siteData.verticals[0].layers[0],
    governance: 'Review GxP validation, HIPAA applicability, consent, restricted access and audit retention.',
    goal: 'Trace a clinical cohort from source records to reviewer approval.' },
  { name: 'BFSI', projects: ['01','03'], integration: siteData.verticals[1].layers[0],
    governance: 'Document AML review, model explanations, data residency and separation of duties.',
    goal: 'Connect transactions to counterparties and evaluate investigator queues.' },
  { name: 'Enterprise ERP / SAP', projects: ['01','02'], integration: 'SAP S/4HANA or ECC, SLT / ODP change feeds and Delta tables.',
    governance: 'Validate source authorizations, replay checkpoints and ledger reconciliation.',
    goal: 'Reconcile a change stream against source totals before publishing operational objects.' },
  { name: 'Cloud & Data Architecture', projects: ['02','04'], integration: 'Cloud storage, identity federation, Unity Catalog and deployment pipelines.',
    governance: 'Define domain ownership, catalog permissions, retention and cost allocation.',
    goal: 'Publish a governed lakehouse data product with a tested recovery path.' },
  { name: 'AI & GenAI Systems', projects: ['03','01'], integration: 'Approved documents, retrieval index, model endpoint and evaluation set.',
    governance: 'Review source permissions, model evaluations, citations and human approval gates.',
    goal: 'Evaluate a grounded assistant against reviewed examples before rollout.' },
  { name: 'Platform Governance', projects: ['04'], integration: 'Identity directory, billing exports, workspace inventory and intake records.',
    governance: 'Review RBAC, spend thresholds, access recertification and value gates.',
    goal: 'Assign workspace owners and establish a recurring access and budget review.' },
];

export interface LineageNode {
  id: string;
  kind: 'source' | 'model' | 'action';
  parents: string[];
  fields: Record<string, string | undefined>;
  rate: number;
}

function branch(left: string, right: string, model: string, key: string, action: string): LineageNode[] {
  return [
    {id:left, kind:'source', parents:[], rate:1460, fields:{[key]:'string', event_at:'timestamp'}},
    {id:right, kind:'source', parents:[], rate:720, fields:{[key]:'string', revision:'int64'}},
    {id:model, kind:'model', parents:[left,right], rate:420, fields:{[key]:'string', source_refs:'string[]', review_state:'enum'}},
    {id:action, kind:'action', parents:[model], rate:32, fields:{[key]:'string', reviewer_id:'uuid', decision:'enum'}},
  ];
}

const { lineage, scenarios } = siteData.workbench;
export const architectures = [
  { name:'Enterprise overview', nodes:lineage, scenario:0, scope:5, flow:'Enterprise feeds → Operational objects → Governed actions' },
  { name:'Pharma clinical pipeline', scenario:3, scope:0, flow:siteData.verticals[0].useCases[0].architecture,
    nodes:[...branch('EDC_TRIAL_LOGS','SAP_BATCH_RECORDS','ClinicalCohort','trial_id',scenarios[3].action),
      ...branch('LAB_BIOMARKERS','CONSENT_RECORDS','BiomarkerObservation','subject_ref','ReviewEligibility()')] },
  { name:'BFSI fraud & AML stream', scenario:4, scope:1, flow:siteData.verticals[1].useCases[0].architecture,
    nodes:[...branch('ISO20022_PAYMENTS','KYC_ENTITIES','CounterpartyGraph','party_id',scenarios[4].action),
      ...branch('LEDGER_ENTRIES','ALERT_HISTORY','TransactionRisk','account_ref','QueueAMLReview()')] },
  { name:'SAP S/4HANA ERP sync', scenario:5, scope:2, flow:siteData.verticals[2].useCases[0].architecture,
    nodes:[...branch('SLT_CHANGES','ODP_DELTAS','LedgerDelta','document_id',scenarios[5].action),
      ...branch('MATERIAL_MASTER','PLANT_STOCK','MaterialBalance','material_id','ReviewStock()')] },
  { name:'Cloud FinOps & RBAC', scenario:1, scope:5, flow:'Billing + access events → Cost and policy objects → Quota review',
    nodes:[...branch('BILLING_EXPORT','COMPUTE_USAGE','ClusterBudget','cluster_id',scenarios[1].action),
      ...branch('IAM_DIRECTORY','ACCESS_LOGS','WorkspaceRole','principal_id',scenarios[2].action)] },
];
