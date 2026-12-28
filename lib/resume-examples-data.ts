export type ExampleIndustryCategory =
  | "Data & Tech"
  | "Engineering & Energy"
  | "Business & Operations"
  | "Finance & Accounting"
  | "Marketing & Communications"
  | "Health & NGO"
  | "Students & Graduates";

export type ExampleExperienceLevel = "Entry" | "Mid" | "Senior";

export type ExamplePreviewLayout =
  | "minimal"
  | "sidebar-left"
  | "banner"
  | "classic"
  | "two-col"
  | "stripe";

export interface ResumeExampleStructured {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
  experience: string;
  projects: string;
  education: string;
  skills: string;
  certifications: string;
  achievements: string;
  languages: string;
}

export interface ResumeExampleItem {
  id: string;
  title: string;
  category: ExampleIndustryCategory;
  level: ExampleExperienceLevel;
  templateId: string;
  templateName: string;
  accentColor: string;
  layoutStyle: ExamplePreviewLayout;
  keySkills: string[];
  recruiterTip: string;
  structured: ResumeExampleStructured;
}

export const EXAMPLE_CATEGORIES: readonly ("All" | ExampleIndustryCategory)[] = [
  "All",
  "Data & Tech",
  "Engineering & Energy",
  "Business & Operations",
  "Finance & Accounting",
  "Marketing & Communications",
  "Health & NGO",
  "Students & Graduates",
] as const;

export const RESUME_EXAMPLES_LIBRARY: ResumeExampleItem[] = [
  {
    id: "data-analyst",
    title: "Data Analyst",
    category: "Data & Tech",
    level: "Mid",
    templateId: "minimal-ats",
    templateName: "Pure Minimal ATS",
    accentColor: "#1a91f0",
    layoutStyle: "minimal",
    keySkills: ["SQL", "Power BI", "Google Sheets"],
    recruiterTip:
      "Lead with KPI dashboards, data cleaning volume, and measurable time saved on recurring reports.",
    structured: {
      name: "Samuel Mugisha",
      role: "Data Analyst",
      email: "samuel.mugisha@example.com",
      phone: "+250 788 000 123",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/samuelmugisha",
      website: "samueldata.dev",
      summary:
        "Analytical Data Analyst with 3+ years of experience transforming multi-departmental operational data into clear KPI dashboards, automated Google Sheets trackers, and SQL-backed reporting pipelines.",
      experience:
        "CleanGrid Africa | Data Analyst | 2024 – Present\n• Built weekly executive KPI dashboards in Power BI and Google Sheets covering 12 regional clean-energy programs.\n• Validated and cleaned 18,000+ partner and member records using SQL queries, cutting reporting errors by 35%.\n• Automated recurring spreadsheet reconciliations, saving operations staff 6 hours per week.\n\nKigali Analytics Studio | Junior Data Associate | 2022 – 2024\n• Compiled quarterly market intelligence trackers and delivered concise trend summaries for leadership.\n• Standardized data-entry templates across 4 project teams to improve audit readiness.",
      projects:
        "• Automated Solar Market Monitor: Built a Google Sheets & Make.com tracking pipeline with structured JSON extraction.\n• Regional Energy Dataset: Verified 450+ East African solar projects with capacity and source metadata.",
      education:
        "University of Rwanda | B.Sc. in Applied Statistics | 2018 – 2022",
      skills:
        "SQL, Power BI, Excel, Google Sheets, KPI Reporting, Data Cleaning, Data Visualization, Python, Looker Studio",
      certifications:
        "Microsoft Azure Fundamentals (AZ-900), Google Data Analytics Certificate",
      achievements:
        "• Reduced monthly executive reporting turnaround from 4 days to 1 day through automated dashboards.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Conversational)",
    },
  },
  {
    id: "software-developer",
    title: "Full-Stack Software Developer",
    category: "Data & Tech",
    level: "Mid",
    templateId: "two-col-grid",
    templateName: "Two-Column Grid",
    accentColor: "#0369a1",
    layoutStyle: "two-col",
    keySkills: ["TypeScript", "Next.js", "PostgreSQL"],
    recruiterTip:
      "Highlight production deployments, API reliability, and concrete latency or user-experience improvements.",
    structured: {
      name: "Eric Ndayisaba",
      role: "Full-Stack Software Developer",
      email: "eric.ndayisaba@example.com",
      phone: "+250 788 412 908",
      location: "Kigali, Rwanda · Open to Remote",
      linkedin: "linkedin.com/in/ericndayisaba",
      website: "github.com/ericndayisaba",
      summary:
        "Full-Stack Software Developer specializing in TypeScript, React, Next.js, and PostgreSQL. Experienced in shipping responsive web applications, payment integrations, and clean REST APIs for distributed teams.",
      experience:
        "Norrsken FinTech Labs | Full-Stack Developer | 2023 – Present\n• Architected customer onboarding and invoice portals in Next.js and TypeScript serving 14,000+ monthly active users.\n• Integrated MTN Mobile Money and card webhook verification endpoints with 99.8% settlement accuracy.\n• Reduced core dashboard API response times by 42% through PostgreSQL query indexing and caching.\n\nKigali Digital Works | Frontend Engineer | 2021 – 2023\n• Delivered 8 responsive client web apps using React, Tailwind CSS, and Node.js with WCAG-accessible forms.\n• Introduced automated CI/CD checks on GitHub Actions, lowering post-release UI bugs by 30%.",
      projects:
        "• Open-Source MoMo Webhook Tester: CLI utility for validating sandbox payment signatures.\n• Transit Route Finder: Progressive web app mapping Kigali commuter routes with offline caching.",
      education:
        "African Leadership University | B.Sc. in Computer Science | 2018 – 2021",
      skills:
        "TypeScript, JavaScript, React, Next.js, Node.js, PostgreSQL, REST API, Tailwind CSS, Git, Docker, CI/CD",
      certifications: "AWS Certified Cloud Practitioner",
      achievements:
        "• Led migration of legacy SPA to Next.js App Router, improving mobile Lighthouse performance from 61 to 95.",
      languages: "English (Fluent), Kinyarwanda (Native)",
    },
  },
  {
    id: "it-support-specialist",
    title: "IT Support & Systems Administrator",
    category: "Data & Tech",
    level: "Entry",
    templateId: "bold-stripe",
    templateName: "Bold Accent Stripe",
    accentColor: "#0f766e",
    layoutStyle: "stripe",
    keySkills: ["Linux", "Networking", "Microsoft Azure"],
    recruiterTip:
      "Quantify ticket resolution speed, uptime, and the number of endpoints or users you supported.",
    structured: {
      name: "Patrick Habimana",
      role: "IT Support & Systems Administrator",
      email: "patrick.habimana@example.com",
      phone: "+250 783 551 204",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/patrickhabimana",
      website: "",
      summary:
        "Dependable IT Support & Systems Administrator with hands-on expertise in Windows/Linux troubleshooting, office LAN/Wi-Fi configuration, cloud identity administration, and responsive end-user technical support.",
      experience:
        "Rwanda Business Center | IT Support Technician | 2023 – Present\n• Resolved 35+ weekly hardware, network, and Google Workspace/Microsoft 365 tickets with a 94% same-day closure rate.\n• Configured VLAN segmentation, endpoint backups, and role-based access controls across 90+ office workstations.\n• Authored clear troubleshooting runbooks that reduced repeat printer and VPN support tickets by 28%.\n\nTechBridge Academy | IT Lab Assistant | 2022 – 2023\n• Maintained 45 training laptops, software imaging, and classroom projector/audio systems.",
      projects:
        "• Automated Backup Health Check: Bash script verifying daily NAS snapshots and emailing status summaries.",
      education:
        "IPRC Kigali | Advanced Diploma in Information Technology | 2019 – 2022",
      skills:
        "Windows Administration, Linux, TCP/IP Networking, Microsoft 365, Google Workspace, Active Directory, Cybersecurity Basics, Helpdesk",
      certifications: "Cisco IT Essentials, CompTIA A+ (In Progress)",
      achievements:
        "• Maintained 99.6% office network uptime during peak regional conference operations.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Basic)",
    },
  },
  {
    id: "solar-electrical-engineer",
    title: "Solar & Electrical Engineer",
    category: "Engineering & Energy",
    level: "Mid",
    templateId: "left-sidebar",
    templateName: "Executive Left Sidebar",
    accentColor: "#0f172a",
    layoutStyle: "sidebar-left",
    keySkills: ["Solar PV Sizing", "Circuit Diagnostics", "Electrical Safety"],
    recruiterTip:
      "Include kW system capacities, safety standards followed, and preventive maintenance results.",
    structured: {
      name: "Daniel Okafor",
      role: "Solar & Electrical Engineer",
      email: "daniel.okafor@example.com",
      phone: "+250 789 310 442",
      location: "Kigali, Rwanda · East Africa",
      linkedin: "linkedin.com/in/danielokafor",
      website: "",
      summary:
        "Practical Solar & Electrical Engineer with 4 years of field and design experience in commercial PV sizing, battery storage integration, fault diagnostics, and IEC electrical safety compliance.",
      experience:
        "SunGrid East Africa | Electrical & Solar Engineer | 2023 – Present\n• Designed and commissioned 18 commercial and cold-chain solar PV installations ranging from 10 kW to 120 kW.\n• Conducted thermal and load diagnostics across hybrid inverter sites, cutting unplanned downtime by 31%.\n• Supervised installation technicians on earthing, surge protection, and IEC safety verification checklists.\n\nNorthgate Technical Services | Junior Electrical Technician | 2021 – 2023\n• Executed preventive maintenance and switchgear testing across 12 commercial facilities.\n• Maintained accurate wiring schematics, load logs, and spare-parts inventory schedules.",
      projects:
        "• Off-Grid Cold Storage Sizing Model: Standardized battery autonomy and daily load calculation sheets for rural hubs.",
      education:
        "University of Rwanda — CST | B.Sc. in Electrical Power Engineering | 2017 – 2021",
      skills:
        "Solar PV Sizing, Circuit Diagnostics, Electrical Safety, Hybrid Inverters, AutoCAD, PVsyst, Preventive Maintenance, Load Calculations",
      certifications:
        "Sustainable Solar Refrigeration Training, Electrical Safety & First Aid",
      achievements:
        "• Delivered 100% incident-free site commissioning across 18 rural and urban solar deployments.",
      languages: "English (Fluent), Swahili (Intermediate)",
    },
  },
  {
    id: "iot-embedded-technician",
    title: "IoT & Embedded Systems Technician",
    category: "Engineering & Energy",
    level: "Entry",
    templateId: "bold-stripe",
    templateName: "Bold Accent Stripe",
    accentColor: "#065f46",
    layoutStyle: "stripe",
    keySkills: ["ESP32", "Arduino", "C++"],
    recruiterTip:
      "Showcase real working prototypes with exact sensors, microcontrollers, and telemetry protocols used.",
    structured: {
      name: "Jean-Claude Uwimana",
      role: "IoT & Embedded Systems Technician",
      email: "jc.uwimana@example.com",
      phone: "+250 784 620 119",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/jcuwimana",
      website: "github.com/jcuwimana",
      summary:
        "Hands-on IoT & Embedded Systems Technician skilled in ESP32/Arduino firmware, sensor calibration, PCB soldering, and GSM/Wi-Fi telemetry for agriculture and clean-energy monitoring.",
      experience:
        "AgriSense Robotics | Embedded Systems Intern & Technician | 2024 – Present\n• Assembled and calibrated 60+ soil-moisture and temperature sensor nodes powered by solar Li-Ion modules.\n• Wrote C/C++ firmware on ESP32 microcontrollers transmitting MQTT telemetry with 98% uptime.\n• Documented enclosure waterproofing tests and field replacement procedures for rural technicians.\n\nULK Innovation Lab | Hardware Prototype Assistant | 2023 – 2024\n• Supported student teams with breadboard testing, multimeter diagnostics, and 16x2 I2C display integration.",
      projects:
        "• Dual-LDR Solar Tracking Prototype: Built an Arduino tracker with servo actuation and real-time voltage readout.\n• Cold-Chain Alert Node: ESP32 device sending SMS warnings when storage temperature crosses threshold limits.",
      education:
        "Kigali Independent University (ULK) | Advanced Diploma in Electrical Technology | 2021 – 2024",
      skills:
        "ESP32, Arduino, C++, Embedded Systems, Sensor Calibration, Circuit Diagnostics, MQTT, Soldering & PCB Testing, Git",
      certifications: "Cisco Introduction to IoT",
      achievements:
        "• Reduced per-unit sensor node assembly time by 25% using standardized wiring harnesses.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Basic)",
    },
  },
  {
    id: "project-coordinator",
    title: "Project Coordinator",
    category: "Business & Operations",
    level: "Mid",
    templateId: "split-banner",
    templateName: "Top Split Banner",
    accentColor: "#1e40af",
    layoutStyle: "banner",
    keySkills: ["Project Management", "Stakeholder Management", "Risk Tracking"],
    recruiterTip:
      "Show project budgets, team sizes coordinated, and on-time milestone delivery rates.",
    structured: {
      name: "Aline Mukamana",
      role: "Project Coordinator",
      email: "aline.mukamana@example.com",
      phone: "+250 788 214 780",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/alinemukamana",
      website: "",
      summary:
        "Detail-oriented Project Coordinator with 4+ years of experience managing cross-functional timelines, vendor deliverables, and stakeholder communications for regional infrastructure and digital programs.",
      experience:
        "Horizon East Africa Advisory | Project Coordinator | 2023 – Present\n• Coordinated 6 concurrent client delivery workstreams totaling $420K in combined budgets with 96% on-time milestone completion.\n• Facilitated weekly standups, risk registers, and action trackers across engineering, finance, and partner teams.\n• Streamlined vendor onboarding checklists, cutting document turnaround time by 30%.\n\nCivic Growth Partners | Program Assistant | 2021 – 2023\n• Organized 15+ multi-stakeholder workshops and regional conferences for 80 to 250 delegates.\n• Prepared monthly progress briefs and post-event evaluation summaries for executive sponsors.",
      projects:
        "• Centralized Delivery Tracker: Built a shared milestone dashboard consolidating 40+ active deliverables.",
      education:
        "Mount Kenya University Rwanda | B.A. in Project Management | 2017 – 2021",
      skills:
        "Project Management, Stakeholder Management, Risk Management, Budget Tracking, Agile Scrum, Google Workspace, Excel, Reporting",
      certifications: "CAPM (Certified Associate in Project Management)",
      achievements:
        "• Delivered flagship 2024 regional forum 12% under budget with a 94% participant satisfaction score.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Fluent)",
    },
  },
  {
    id: "operations-manager",
    title: "Operations Manager",
    category: "Business & Operations",
    level: "Senior",
    templateId: "corporate-classic",
    templateName: "Classic Corporate",
    accentColor: "#1e3a8a",
    layoutStyle: "classic",
    keySkills: ["Operations Management", "Supply Chain", "Process Improvement"],
    recruiterTip:
      "Emphasize cost reductions, SLA gains, inventory accuracy, and team leadership scale.",
    structured: {
      name: "David Karemera",
      role: "Operations Manager",
      email: "david.karemera@example.com",
      phone: "+250 788 730 115",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/davidkaremera",
      website: "",
      summary:
        "Results-focused Operations Manager with 7+ years leading logistics, vendor management, SOP standardization, and cross-regional fulfillment across East African distribution networks.",
      experience:
        "Kigali Logistics & Distribution Ltd | Operations Manager | 2022 – Present\n• Directed a 28-person warehouse and fleet team handling 4,500+ monthly B2B orders across Rwanda and Uganda.\n• Redesigned dispatch routing and stock-count SOPs, improving on-time delivery from 84% to 97%.\n• Renegotiated key supplier SLAs, generating $65K in annual freight and packaging savings.\n\nGreat Lakes Supply Co. | Operations Supervisor | 2019 – 2022\n• Maintained 99.2% inventory accuracy across 1,400 SKUs using cycle-counting and ERP reconciliation.\n• Trained 15 floor coordinators on workplace safety compliance and daily KPI handovers.",
      projects:
        "• ERP Inventory Rollout: Led staff training and data migration to real-time barcode stock tracking.",
      education:
        "University of Rwanda | MBA in Operations & Supply Chain | 2020 – 2022",
      skills:
        "Operations Management, Supply Chain, Process Improvement, Vendor Management, Budget Management, Inventory Management, KPI Reporting, Team Leadership",
      certifications: "Lean Six Sigma Green Belt",
      achievements:
        "• Cut order-picking turnaround by 34% while expanding regional fulfillment capacity by 50%.",
      languages: "English (Fluent), Kinyarwanda (Native), Swahili (Fluent)",
    },
  },
  {
    id: "hr-officer",
    title: "Human Resources (HR) Officer",
    category: "Business & Operations",
    level: "Mid",
    templateId: "right-sidebar",
    templateName: "Modern Right Sidebar",
    accentColor: "#0f766e",
    layoutStyle: "minimal",
    keySkills: ["Talent Acquisition", "HRIS", "Performance Management"],
    recruiterTip:
      "Highlight hiring volume, time-to-fill reductions, retention programs, and labor-law compliance.",
    structured: {
      name: "Nadine Uwera",
      role: "Human Resources Officer",
      email: "nadine.uwera@example.com",
      phone: "+250 785 409 321",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/nadineuwera",
      website: "",
      summary:
        "Empathetic, structured Human Resources Officer with 4 years of experience driving full-cycle recruitment, onboarding, Rwanda labor-law compliance, and employee performance reviews.",
      experience:
        "Kigali Innovation Ventures | Human Resources Officer | 2023 – Present\n• Managed end-to-end hiring for 32 technical and operations roles, reducing average time-to-fill from 48 to 29 days.\n• Revamped 30-60-90 day onboarding checklists, lifting 6-month new-hire retention to 94%.\n• Administered monthly payroll inputs, leave tracking, and RSSB/RRA compliance records for 85 employees.\n\nRwanda Service Partners | HR Assistant | 2021 – 2023\n• Screened 600+ applications, coordinated interview panels, and maintained confidential personnel files.",
      projects:
        "• Structured Interview Scorecard Rollout: Created role-specific competency rubrics across 5 departments.",
      education:
        "Adventist University of Central Africa (AUCA) | BBA in Human Resource Management | 2017 – 2021",
      skills:
        "Talent Acquisition, Human Resources, Performance Management, Employee Onboarding, Payroll Compliance, HRIS, Policy Drafting, Stakeholder Communication",
      certifications: "SHRM Essentials of Human Resources",
      achievements:
        "• Achieved 100% clean audit results during annual statutory labor and payroll compliance review.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Fluent)",
    },
  },
  {
    id: "accountant-tax-officer",
    title: "Accountant & Tax Officer",
    category: "Finance & Accounting",
    level: "Mid",
    templateId: "corporate-classic",
    templateName: "Classic Corporate",
    accentColor: "#0f172a",
    layoutStyle: "classic",
    keySkills: ["IFRS", "QuickBooks", "Financial Reporting"],
    recruiterTip:
      "Specify accounting standards (IFRS/GAAP), software used, audit readiness, and monthly close timelines.",
    structured: {
      name: "Grace Uwase",
      role: "Accountant & Tax Officer",
      email: "grace.uwase@example.com",
      phone: "+250 788 519 642",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/graceuwase",
      website: "",
      summary:
        "Detail-driven Accountant & Tax Officer with 4+ years managing general ledger reconciliations, IFRS financial statements, VAT/PAYE tax filings, and clean external audit preparation.",
      experience:
        "East Africa Agro-Trade Ltd | Accountant | 2022 – Present\n• Prepared monthly IFRS income statements, balance sheets, and cash-flow reconciliations within 5 business days of month-end.\n• Filed timely RRA VAT, PAYE, withholding tax, and RSSB declarations with zero penalties across 24 consecutive months.\n• Reconciled 180+ supplier accounts payable and customer receivables in QuickBooks, recovering $28K in overdue balances.\n\nSummit Audit & Advisory | Junior Audit Associate | 2020 – 2022\n• Assisted external audit engagements for 9 SME and NGO clients, testing payroll and procurement controls.",
      projects:
        "• Automated Month-End Close Checklist: Built Excel reconciliation templates cutting manual journal adjustments by 40%.",
      education:
        "University of Rwanda — CBE | B.Sc. in Accounting | 2016 – 2020",
      skills:
        "Financial Reporting, IFRS, QuickBooks, Tax Compliance, Accounts Payable, Accounts Receivable, Internal Audit, Excel, Cash Flow",
      certifications: "CPA Rwanda (Part II Completed)",
      achievements:
        "• Passed two consecutive external statutory audits with zero material control findings.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Intermediate)",
    },
  },
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    category: "Finance & Accounting",
    level: "Senior",
    templateId: "left-sidebar",
    templateName: "Executive Left Sidebar",
    accentColor: "#282b8f",
    layoutStyle: "sidebar-left",
    keySkills: ["Financial Modeling", "Budget Management", "Power BI"],
    recruiterTip:
      "Demonstrate forecast accuracy, capital/budget size analyzed, and executive decision support.",
    structured: {
      name: "Kevin Mugabo",
      role: "Senior Financial Analyst",
      email: "kevin.mugabo@example.com",
      phone: "+250 788 904 112",
      location: "Kigali, Rwanda · Open to Remote",
      linkedin: "linkedin.com/in/kevinmugabo",
      website: "",
      summary:
        "Senior Financial Analyst with 6 years of experience building 3-statement financial models, multi-year budgets, and board-level variance dashboards across telecom and fintech organizations.",
      experience:
        "Kivu Digital Payments | Senior Financial Analyst | 2022 – Present\n• Owned annual budgeting and rolling 12-month cash-flow forecasts across a $6.5M operating portfolio.\n• Built automated Power BI and Excel margin dashboards tracking unit economics across 4 payment corridors.\n• Identified $140K in recurring SaaS and processing fee optimizations through quarterly variance reviews.\n\nRegional Microfinance Bank | Financial Analyst | 2020 – 2022\n• Evaluated commercial loan portfolios and prepared monthly credit-risk sensitivity reports for senior leadership.",
      projects:
        "• Scenario Planning Toolkit: Dynamic 3-year revenue and FX sensitivity workbook used for investor fundraising.",
      education:
        "University of Rwanda | B.Sc. in Finance (First Class Honors) | 2016 – 2020",
      skills:
        "Financial Modeling, Financial Analysis, Budget Management, Forecasting, Power BI, Excel, SQL, Variance Analysis, Executive Reporting",
      certifications: "CFA Level II Candidate",
      achievements:
        "• Improved quarterly revenue forecast accuracy within ±3.2% of actuals across 6 straight quarters.",
      languages: "English (Fluent), Kinyarwanda (Native)",
    },
  },
  {
    id: "digital-marketer",
    title: "Digital Marketer",
    category: "Marketing & Communications",
    level: "Mid",
    templateId: "editorial-serif",
    templateName: "Editorial Serif",
    accentColor: "#7c2d12",
    layoutStyle: "banner",
    keySkills: ["Digital Marketing", "SEO", "Google Analytics"],
    recruiterTip:
      "Back up campaigns with conversion rates, organic traffic growth, CTR, or cost-per-lead reductions.",
    structured: {
      name: "Sandrine Iradukunda",
      role: "Digital Marketing Specialist",
      email: "sandrine.iradukunda@example.com",
      phone: "+250 787 332 815",
      location: "Kigali, Rwanda · Remote",
      linkedin: "linkedin.com/in/sandrineiradukunda",
      website: "sandrinegrowth.example.com",
      summary:
        "Growth-minded Digital Marketing Specialist with 4 years of experience scaling organic SEO, email lifecycle campaigns, and paid social funnels for African startups and global SaaS brands.",
      experience:
        "AfriCraft Commerce | Digital Marketing Lead | 2023 – Present\n• Grew organic search traffic by 115% in 10 months through technical SEO audits and 45 targeted buying guides.\n• Managed Meta and Google Ads campaigns with a 3.6x return on ad spend while lowering cost-per-lead by 24%.\n• Automated Mailchimp welcome and retention sequences averaging a 34% open rate and 5.2% CTR.\n\nPulse Media Kigali | Content & Social Media Coordinator | 2021 – 2023\n• Produced monthly editorial calendars and analytics reports across LinkedIn, Instagram, and YouTube for 6 B2B clients.",
      projects:
        "• Product Launch Funnel: Coordinated landing page copy, email drip, and webinar promotion generating 1,200+ signups.",
      education:
        "University of Kigali | B.A. in Marketing & Communications | 2017 – 2021",
      skills:
        "Digital Marketing, SEO, Google Analytics, Content Strategy, Email Marketing, Social Media, A/B Testing, Mailchimp, Copywriting",
      certifications: "Google Analytics 4 (GA4) Certification, HubSpot Inbound Marketing",
      achievements:
        "• Doubled qualified inbound demo bookings within two quarters through landing page A/B testing.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Fluent)",
    },
  },
  {
    id: "customer-support-specialist",
    title: "Customer Support Specialist",
    category: "Marketing & Communications",
    level: "Entry",
    templateId: "minimal-ats",
    templateName: "Pure Minimal ATS",
    accentColor: "#1a91f0",
    layoutStyle: "minimal",
    keySkills: ["Customer Success", "CRM", "Client Relations"],
    recruiterTip:
      "Cite CSAT scores, average first-response time, ticket volume, and help-center documentation written.",
    structured: {
      name: "Claire Niyonkuru",
      role: "Customer Support & Success Specialist",
      email: "claire.niyonkuru@example.com",
      phone: "+1 (555) 234-8910",
      location: "Remote · Kigali / Toronto",
      linkedin: "linkedin.com/in/claireniyonkuru",
      website: "",
      summary:
        "Empathetic Customer Support & Success Specialist with 3 years resolving SaaS and e-commerce inquiries across email, live chat, and CRM channels while maintaining 96%+ customer satisfaction.",
      experience:
        "CloudDesk Global | Remote Customer Support Specialist | 2023 – Present\n• Handled 45+ daily customer tickets via Zendesk and Intercom with a 97% CSAT score and <12-minute first response time.\n• Authored 28 step-by-step help center articles, reducing repetitive billing and onboarding inquiries by 22%.\n• Partnered with product teams to log reproducible bug reports and prioritize top customer requests.\n\nCivic Growth Partners | Client Relations Coordinator | 2021 – 2023\n• Managed partner directories, event onboarding emails, and post-program satisfaction surveys.",
      projects:
        "• Onboarding Email Playbook: Created friendly day-1 and day-7 check-in templates improving customer activation.",
      education:
        "University of Waterloo | B.A. in Business & Communications | 2017 – 2021",
      skills:
        "Customer Success, Client Relations, CRM, Zendesk, Technical Troubleshooting, Onboarding, Copywriting, Stakeholder Communication",
      certifications: "HubSpot Service Hub Software Certification",
      achievements:
        "• Recognized as Top Q3 Support Specialist for maintaining 98.4% positive ticket ratings across 1,100+ conversations.",
      languages: "English (Fluent), French (Fluent), Kinyarwanda (Conversational)",
    },
  },
  {
    id: "ngo-me-officer",
    title: "NGO Monitoring & Evaluation (M&E) Officer",
    category: "Health & NGO",
    level: "Mid",
    templateId: "split-banner",
    templateName: "Top Split Banner",
    accentColor: "#0f766e",
    layoutStyle: "banner",
    keySkills: ["Monitoring & Evaluation", "Impact Assessment", "KoboToolbox"],
    recruiterTip:
      "Highlight donor frameworks (USAID, UN, EU), survey sample sizes, and data-quality audits.",
    structured: {
      name: "Diane Nyirahabimana",
      role: "Monitoring & Evaluation (M&E) Officer",
      email: "diane.nyirahabimana@example.com",
      phone: "+250 788 640 293",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/dianenyirahabimana",
      website: "",
      summary:
        "Experienced Monitoring & Evaluation (M&E) Officer with 5 years designing logical frameworks, mobile KoboToolbox surveys, and donor-compliant impact reports for education and livelihoods NGOs in Rwanda.",
      experience:
        "Bright Futures East Africa NGO | M&E Officer | 2022 – Present\n• Led baseline, midline, and endline evaluations across 6 Rwandan districts covering 3,400+ beneficiary households.\n• Built mobile KoboToolbox/ODK data-collection forms with automated skip logic, cutting field data errors by 45%.\n• Prepared quarterly indicator tracking tables (IPTT) and impact briefs for USAID and European donors.\n\nCommunity Impact Rwanda | Field M&E Assistant | 2020 – 2022\n• Trained 24 enumerators on ethical survey protocols, sampling methods, and data verification audits.",
      projects:
        "• District Indicator Dashboard: Visualized quarterly program reach and gender-disaggregated outcomes in Power BI.",
      education:
        "University of Rwanda | B.Sc. in Development Studies & Statistics | 2016 – 2020",
      skills:
        "Monitoring & Evaluation, Impact Assessment, KoboToolbox, Power BI, Excel, Statistical Analysis, Donor Reporting, Grant Writing, Data Quality",
      certifications: "Philanthropy University — Planning for Monitoring & Evaluation",
      achievements:
        "• Achieved 100% on-time donor report acceptance across 12 consecutive quarterly submissions.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Fluent)",
    },
  },
  {
    id: "public-health-coordinator",
    title: "Public Health Program Coordinator",
    category: "Health & NGO",
    level: "Senior",
    templateId: "corporate-classic",
    templateName: "Classic Corporate",
    accentColor: "#065f46",
    layoutStyle: "classic",
    keySkills: ["Public Health", "Clinical Research", "Grant Writing"],
    recruiterTip:
      "Mention health facilities supported, Ministry of Health/WHO collaboration, and grant funding secured.",
    structured: {
      name: "Emmanuel Nshimiyimana",
      role: "Public Health Program Coordinator",
      email: "emmanuel.n@example.com",
      phone: "+250 788 109 874",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/emmanuelnshimiyimana",
      website: "",
      summary:
        "Public Health Program Coordinator (MPH) with 6+ years strengthening maternal health, community immunization, and disease surveillance programs in partnership with district hospitals and international NGOs.",
      experience:
        "HealthBridge International Rwanda | Senior Public Health Coordinator | 2021 – Present\n• Managed community health strengthening initiatives across 14 district health centers serving 180,000+ residents.\n• Co-authored 3 successful multi-year health grants totaling $1.1M in bilateral and foundation funding.\n• Coordinated DHIS2 monthly indicator reviews with district health directors to close immunization coverage gaps.\n\nKigali Health Research Initiative | Clinical Study Coordinator | 2019 – 2021\n• Supervised field ethics compliance, informed consent tracking, and quarterly study progress reporting.",
      projects:
        "• Community Health Worker Refresher Curriculum: Co-developed mobile reference guides adopted by 220 CHWs.",
      education:
        "University of Rwanda — CMHS | Master of Public Health (MPH) | 2017 – 2019",
      skills:
        "Public Health, Clinical Research, Grant Writing, DHIS2, Stakeholder Management, Program Management, Impact Assessment, Policy Briefs",
      certifications: "Good Clinical Practice (GCP), WHO Health Emergencies Readiness",
      achievements:
        "• Supported partner health centers in lifting antenatal follow-up completion by 19% over 18 months.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Fluent)",
    },
  },
  {
    id: "university-graduate-intern",
    title: "University Graduate / Junior Intern",
    category: "Students & Graduates",
    level: "Entry",
    templateId: "minimal-ats",
    templateName: "Pure Minimal ATS",
    accentColor: "#1a91f0",
    layoutStyle: "minimal",
    keySkills: ["Microsoft Excel", "Technical Writing", "Research"],
    recruiterTip:
      "Lead with academic projects, capstone results, internships, and measurable student leadership.",
    structured: {
      name: "Chantal Ingabire",
      role: "Business & Analytics Graduate",
      email: "chantal.ingabire@example.com",
      phone: "+250 782 945 310",
      location: "Kigali, Rwanda",
      linkedin: "linkedin.com/in/chantalingabire",
      website: "",
      summary:
        "Motivated Business & Economics graduate with hands-on internship experience in spreadsheet analysis, market research, and clear executive documentation. Ready to contribute quickly in analyst or operations roles.",
      experience:
        "Kigali SME Accelerator | Research & Operations Intern | May 2025 – Oct 2025\n• Analyzed financial readiness surveys from 95 youth-led startups using Excel pivot tables and charts.\n• Drafted concise weekly cohort attendance and mentor-feedback summaries for program managers.\n• Supported pitch-day logistics and investor registration for 140+ guests.\n\nUniversity Business Society | Student Treasurer | 2023 – 2025\n• Managed club budgets, event receipts, and sponsorship outreach across 6 campus career workshops.",
      projects:
        "• Final-Year Capstone: Assessed mobile-money adoption drivers among 120 Kigali retail merchants using statistical survey analysis.",
      education:
        "University of Rwanda | B.Sc. in Business Administration (Second Class Upper) | 2021 – 2025",
      skills:
        "Microsoft Excel, Google Sheets, Market Research, Technical Writing, Presentation Design, Data Cleaning, Problem Solving, Teamwork",
      certifications:
        "Kaggle Learn — Intro to SQL, ALX Professional Foundations",
      achievements:
        "• Graduated in the top 15% of cohort and won Best Capstone Presentation in Applied Business.",
      languages: "English (Fluent), Kinyarwanda (Native), French (Intermediate)",
    },
  },
  {
    id: "software-engineering-intern",
    title: "Software Engineering Intern",
    category: "Students & Graduates",
    level: "Entry",
    templateId: "two-col-grid",
    templateName: "Two-Column Grid",
    accentColor: "#282b8f",
    layoutStyle: "two-col",
    keySkills: ["JavaScript", "React", "Git"],
    recruiterTip:
      "Include live GitHub project links, tech stack used per project, and hackathon or open-source work.",
    structured: {
      name: "Olivier Kwizera",
      role: "Junior Software Engineering Intern",
      email: "olivier.kwizera@example.com",
      phone: "+250 786 203 771",
      location: "Kigali, Rwanda · Open to Remote",
      linkedin: "linkedin.com/in/olivierkwizera",
      website: "github.com/olivierkwizera",
      summary:
        "Final-year Computer Science student focused on modern web development with JavaScript, TypeScript, React, and Python. Experienced building responsive full-stack projects and collaborating with Git.",
      experience:
        "Kigali Code Hub | Web Development Intern | Jun 2025 – Sep 2025\n• Built reusable React form components and mobile-friendly landing pages for 2 client websites.\n• Fixed 18 UI responsiveness and API error-handling issues tracked in GitHub Issues.\n• Participated in weekly code reviews and learned automated unit testing with Jest.",
      projects:
        "• Campus Study Planner: Full-stack Next.js and Supabase web app used by 80+ classmates to track deadlines.\n• Rwanda Weather & Agri Alerts API: Python FastAPI service aggregating open weather forecasts.",
      education:
        "University of Rwanda — CST | B.Sc. in Computer Science (Expected 2026) | 2022 – 2026",
      skills:
        "JavaScript, TypeScript, React, Next.js, Python, HTML5, CSS3, Tailwind CSS, Git, SQL, REST API",
      certifications: "freeCodeCamp Responsive Web Design & JavaScript Algorithms",
      achievements:
        "• Placed 2nd out of 24 teams at Kigali Student Hackathon 2025 for building an accessible clinic queue app.",
      languages: "English (Fluent), Kinyarwanda (Native)",
    },
  },
];
