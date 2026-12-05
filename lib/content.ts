export const c = {
  brand: "Centillion Labs",
  wordmark: "Centillion Labs",
  metaTitle: "Centillion Labs — From Ambition to Production Execution",
  email: "connect@centillionlabs.com",
  heroSubtitle:
    "Production data and AI systems for regulated enterprise decisions.",
  heroCta: "Explore Centillion Labs Architecture",
  heroDisplay: "CENTILLION LABS",
  heroVideo: "/videos/centillion-hero.mp4",
  heroPoster: "/poster/hero.jpg",

  nav: [
    { label: "Foundry & AIP", href: "#architecture" },
    { label: "Pharma & BFSI", href: "#pharma" },
    { label: "Offerings", href: "#offerings" },
    { label: "Advisory", href: "#advisory" },
    { label: "Contact", href: "#contact" },
  ],

  missionTitle: "From ambition to production execution.",
  missionBody:
    "Organizations depend on complex, interconnected systems—from SAP ERP and S/4HANA backbones to regulated Pharma and BFSI operations. Centillion Labs designs, builds, and deploys data and AI solutions in production, combining deep technical expertise with a sharp focus on business impact and long-term ownership.",
  missionCta: "Our offerings",

  pharma: {
    eyebrow: "01 // PHARMA & LIFE SCIENCES",
    title: "Pharma & Clinical Systems",
    image: "/images/centillion-pharma.webp",
    imageAlt:
      "Monochrome architectural view of a pharmaceutical cleanroom and cold-chain logistics facility",
    lines: [
      "Harmonize clinical trial & lab data.",
      "Control SAP S/4HANA cold-chain supply.",
      "Deploy GxP-ready Palantir AIP workflows.",
    ],
    cta: "Explore Pharma Architecture",
  },

  bfsi: {
    eyebrow: "02 // BANKING, FINANCIAL SERVICES & INSURANCE",
    title: "BFSI & Risk Infrastructure",
    image: "/images/centillion-bfsi.webp",
    imageAlt:
      "Monochrome architectural view of a financial headquarters and server vault infrastructure",
    lines: [
      "Unify core banking & SAP ledgers.",
      "Resolve AML/KYC entity graphs.",
      "Automate underwriting with governed AI.",
    ],
    cta: "Explore BFSI Architecture",
  },

  offeringsTitle: "Centillion Labs’ end-to-end service offerings.",
  offeringsLead:
    "We help organizations move from ambition to execution across Palantir Foundry, AIP, and SAP/ERP ecosystems.",
  offerings: [
    {
      num: "01",
      title: "Foundry & AIP Deployment",
      body: "Production-grade applications on the Palantir platform solving real operational problems—scalable data pipelines, ontologies, models, and applications built to hold up in production.",
    },
    {
      num: "02",
      title: "Data & AI Strategy",
      body: "Identify where data and AI genuinely create value and translate opportunities into execution-ready roadmaps grounded in technical feasibility and operational constraints.",
    },
    {
      num: "03",
      title: "Platform Enablement & Acceleration",
      body: "Hands-on delivery combined with structured knowledge transfer to accelerate outcomes and build lasting internal capability.",
    },
    {
      num: "04",
      title: "Palantir Platform Governance",
      body: "Structures, tooling, and processes needed to scale Palantir enterprise-wide—from access control and FinOps to project intake and value tracking.",
    },
  ],

  backbone: {
    eyebrow: "FOUNDRY & AIP // ENTERPRISE BACKBONE",
    title: "SAP / ERP to Palantir Ontology.",
    body: "Seamless ingestion and bi-directional write-back across SAP S/4HANA, OData/SLT, legacy warehouses, and cloud lakes—built for zero-downtime enterprise ownership.",
    image: "/images/centillion-erp.webp",
    imageAlt:
      "Monochrome aerial view of automated supply-chain and high-voltage industrial grid infrastructure",
  },

  advisory: {
    title: "Advisory",
    subheadline: "Find out where Palantir fits before you commit.",
    body: "We look at the decision you want to improve, the data behind it (including SAP/ERP and regulated silos), and the options in front of you. You get a clear recommendation, including when Palantir is the wrong choice.",
    qualifications: [
      {
        label: "Best fit",
        body: "You are weighing Palantir against other options, or you have the platform and need your first Pharma or BFSI use case chosen well.",
      },
      {
        label: "First engagement",
        body: "A readiness and use-case assessment with your business and technology owners.",
      },
      {
        label: "What you need",
        body: "A sponsor, time with the people who own the process, and a view of the systems involved.",
        emphasis: "No Palantir licence is needed.",
      },
    ],
    timingTitle: "How advisory runs",
    timingNote:
      "Timing. Scope sets the length. We agree the sessions, the people involved and the output before we start.",
    steps: [
      {
        num: "01",
        title: "Start with the decision",
        body: "Meet the people who own the process. Agree which decision or workflow matters most and how you would measure an improvement.",
      },
      {
        num: "02",
        title: "Look at the data",
        body: "Review the systems that hold the data (SAP/ERP, clinical, core banking), how they connect and what condition the data is in. Note the access and security requirements a build would have to meet.",
      },
      {
        num: "03",
        title: "Compare the candidates",
        body: "Assess each candidate use case on business value, data readiness and build effort. Recommend which to do first and why.",
      },
      {
        num: "04",
        title: "Agree the plan",
        body: "Set out the recommended first use case, what it needs and how it would be delivered. If another platform suits the problem better, we say so.",
      },
    ],
  },

  contact: {
    title: "Let’s move from ambition to execution.",
    triggerLabel: "Request Advisory Assessment",
  },

  footerLinks: [
    { label: "Architecture", href: "#architecture" },
    { label: "Pharma", href: "#pharma" },
    { label: "BFSI", href: "#bfsi" },
    { label: "Offerings", href: "#offerings" },
    { label: "Advisory", href: "#advisory" },
    { label: "Contact", href: "#contact" },
  ],

  legal:
    "Centillion Labs is an independent consultancy. Palantir, Foundry, and AIP are trademarks of Palantir Technologies Inc. SAP and SAP S/4HANA are trademarks of SAP SE.",
} as const;

export const labels = {
  skip: "Skip to content",
  menu: "Menu",
  tabs: ["Pharma & Life Sciences", "BFSI"],
  other: "Other",
  choose: "Select industry",
  fields: [
    "Name",
    "Work email",
    "Company",
    "Industry",
    "What decision are you trying to improve?",
  ],
  errors: [
    "Enter your name.",
    "Enter a valid work email.",
    "Enter your company.",
    "Select an industry.",
    "Describe the decision in at least 10 characters.",
  ],
  send: "Submit Assessment Request",
  busy: "Validating…",
  success:
    "Assessment request validated. Demo mode is active—no external email was dispatched.",
  error: "Request failed. Check your entries and try again.",
  demo: "Requests are validated locally · No Palantir licence is needed.",
} as const;
