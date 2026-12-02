export const siteData = {
  ui: {
    search: "Search // CMD+K",
    searchTitle: "Global intelligence search",
    searchPlaceholder: "Search offerings, nodes, capabilities, controls or scenarios…",
    close: "[ Close × ]",
    inspector: "Contextual inspector",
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
  profile: {
    name: "CENTILLION",
    roleTag: "END-TO-END DATA & AI SOLUTIONS",
    status: "SYS: OPERATIONAL",
    headline: "FROM AMBITION TO PRODUCTION EXECUTION",
    summary:
      "We help organizations move from ambition to execution. Centillion designs, builds, and deploys data and AI solutions in production, combining deep technical expertise with a sharp focus on business impact and long-term ownership.",
  },
  nav: [
    { id: "ontology", label: "01 // ARCHITECTURE" },
    { id: "systems", label: "02 // OFFERINGS" },
    { id: "index", label: "03 // GOVERNANCE & SCALE" },
  ],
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
    ],
    scenarios: [
      { name: "Supply Chain Disruption", event: "Regional fulfilment queue exceeds dispatch SLA", action: "ReallocateInventory()", objects: 14200, baseline: [286, 184, 89], target: [78, 139, 98] },
      { name: "Cloud FinOps Spike", event: "Compute spend exceeds the hourly budget envelope", action: "OptimizeComputeCluster()", objects: 6840, baseline: [210, 462, 84], target: [112, 271, 97] },
      { name: "Enterprise Access Audit", event: "Entitlement drift detected across service principals", action: "EnforceRBACQuota()", objects: 23510, baseline: [168, 158, 71], target: [92, 142, 99] },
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
  ontology: [
    {
      id: "01",
      object: "FOUNDRY & AIP DEPLOYMENT",
      action: "PRODUCTION APPLICATIONS",
      targetSystem: "OFFERING-01",
      summary:
        "We build production-grade applications on the Palantir platform to solve real operational problems. Our teams design scalable data pipelines, ontologies, models, and applications using proven technical patterns that hold up in production.",
      metrics: ["PIPELINES: SCALABLE", "ONTOLOGY: PRODUCTION"],
    },
    {
      id: "02",
      object: "DATA & AI STRATEGY",
      action: "EXECUTION ROADMAPS",
      targetSystem: "OFFERING-02",
      summary:
        "We identify where data and AI can genuinely create value and translate those opportunities into execution-ready roadmaps. Our strategies are grounded in technical feasibility, operational constraints, and clear paths to production.",
      metrics: ["FEASIBILITY: VERIFIED", "PATH: PRODUCTION"],
    },
    {
      id: "03",
      object: "PLATFORM ENABLEMENT",
      action: "CAPABILITY ACCELERATION",
      targetSystem: "OFFERING-03",
      summary:
        "We combine hands-on delivery with structured knowledge transfer to accelerate outcomes and build lasting internal capability.",
      metrics: ["DELIVERY: HANDS-ON", "OWNERSHIP: INTERNAL"],
    },
    {
      id: "04",
      object: "PLATFORM GOVERNANCE",
      action: "ENTERPRISE SCALING",
      targetSystem: "OFFERING-04",
      summary:
        "We establish the structures, tooling, and processes needed to scale the Palantir platform enterprise-wide. From access control and FinOps to project intake and value tracking, we help scale with confidence and control.",
      metrics: ["FINOPS: ACTIVE", "CONTROL: ENTERPRISE"],
    },
  ],
  projects: [
    {
      id: "01",
      code: "01 // FOUNDRY & AIP",
      title: "Foundry & AIP Deployment",
      category: "PRODUCTION ENGINEERING",
      status: "PRODUCTION",
      description:
        "We build production-grade applications on the Palantir platform to solve real operational problems. Our teams design scalable data pipelines, ontologies, models, and applications using proven technical patterns that hold up in production.",
      tech: ["Scalable Data Pipelines", "Enterprise Ontologies", "AI Models", "Operational Applications"],
      architectureFlow: ["DATA PIPELINES", "ONTOLOGY LAYER", "AI MODELS", "PRODUCTION APPS"],
    },
    {
      id: "02",
      code: "02 // STRATEGY",
      title: "Data & AI Strategy",
      category: "EXECUTION ROADMAPS",
      status: "ACTIVE",
      description:
        "We identify where data and AI can genuinely create value and translate those opportunities into execution-ready roadmaps. Our strategies are grounded in technical feasibility, operational constraints, and clear paths to production.",
      tech: ["Value Identification", "Technical Feasibility", "Operational Constraints", "Production Roadmaps"],
      architectureFlow: ["VALUE DISCOVERY", "FEASIBILITY CHECK", "CONSTRAINT MAPPING", "EXECUTION ROADMAP"],
    },
    {
      id: "03",
      code: "03 // ENABLEMENT",
      title: "Platform Enablement & Acceleration",
      category: "KNOWLEDGE TRANSFER",
      status: "ACTIVE",
      description:
        "We combine hands-on delivery with structured knowledge transfer to accelerate outcomes and build lasting internal capability.",
      tech: ["Hands-On Delivery", "Structured Knowledge Transfer", "Outcome Acceleration", "Internal Capability"],
      architectureFlow: ["HANDS-ON BUILD", "KNOWLEDGE TRANSFER", "TEAM ENABLEMENT", "LASTING OWNERSHIP"],
    },
    {
      id: "04",
      code: "04 // GOVERNANCE",
      title: "Palantir Platform Governance",
      category: "ENTERPRISE CONTROL & FINOPS",
      status: "ENFORCED",
      description:
        "We establish the structures, tooling, and processes needed to scale the Palantir platform enterprise-wide. From access control and FinOps to project intake and value tracking, we help scale with confidence and control.",
      tech: ["Access Control", "FinOps", "Project Intake", "Value Tracking"],
      architectureFlow: ["PROJECT INTAKE", "ACCESS CONTROL", "FINOPS MONITORING", "VALUE TRACKING"],
    },
  ],
  blueprintDeliverables: {
  '01': ['Versioned source contracts and replayable ingestion jobs.', 'Object types, link mappings, and lineage validation.', 'AIP action definitions and an evaluation suite.', 'Operator console, deployment checklist, and support runbook.'],
  '02': ['Stakeholder inventory and quantified opportunity register.', 'Source-readiness assessment and integration constraints.', 'Use-case portfolio scored by value and delivery risk.', 'Funded roadmap with named owners and decision gates.'],
  '03': ['Workspace access plan and delivery-team onboarding.', 'Reference repositories and reusable implementation patterns.', 'Role-based workshops and supervised delivery.', 'Handover checklist, runbooks, and a support cadence.'],
  '04': ['Intake workflow and approval criteria for new projects.', 'Workspace roles, audit policies, and access reviews.', 'Budget thresholds, spend attribution, and cost alerts.', 'Value scorecard and an executive review cadence.'],
},
  capabilityImpact: {
    "Foundry & AIP Deployment": "Move workflows from prototype to governed production.",
    "Data & AI Strategy": "Prioritize use cases against measurable business outcomes.",
    "Platform Enablement & Acceleration": "Give delivery teams reusable tools and runbooks.",
    "Palantir Platform Governance": "Set access and spending rules across workspaces.",
    "Scalable Data Pipelines": "Keep downstream data current as volume rises.",
    "Enterprise Ontologies": "Give teams a shared model for operational decisions.",
    "Production Models & Apps": "Put model outputs into operator workflows.",
    "Execution-Ready Roadmaps": "Sequence delivery around dependencies and milestones.",
    "Access Control & Security": "Limit who can see data and execute actions.",
    "Platform FinOps": "Attribute compute cost to the teams that incur it.",
    "Project Intake Frameworks": "Route requests through a consistent approval process.",
    "Continuous Value Tracking": "Compare delivered outcomes with target KPIs.",
  },
  skills: [
    {
      domain: "01 // END-TO-END OFFERINGS",
      items: [
        "Foundry & AIP Deployment",
        "Data & AI Strategy",
        "Platform Enablement & Acceleration",
        "Palantir Platform Governance",
      ],
    },
    {
      domain: "02 // PLATFORM ARCHITECTURE",
      items: [
        "Scalable Data Pipelines",
        "Enterprise Ontologies",
        "Production Models & Apps",
        "Execution-Ready Roadmaps",
      ],
    },
    {
      domain: "03 // ENTERPRISE GOVERNANCE",
      items: [
        "Access Control & Security",
        "Platform FinOps",
        "Project Intake Frameworks",
        "Continuous Value Tracking",
      ],
    },
  ],
  credentials: [
    "AMBITION TO EXECUTION // Designing, building, and deploying data and AI solutions in production",
    "BUSINESS IMPACT // Combining deep technical expertise with measurable operational outcomes",
    "LONG-TERM OWNERSHIP // Hands-on delivery paired with structured internal capability transfer",
    "SCALE WITH CONTROL // Enterprise-wide Palantir governance, FinOps, and value tracking",
  ],
  contact: {
    heading: "INITIATE ENGAGEMENT",
    subheading: "Move from ambition to production execution with Centillion’s Palantir & AI engineering teams.",
    email: "connect@centillionlabs.com",
    github: "",
    linkedin: "",
  },
};

