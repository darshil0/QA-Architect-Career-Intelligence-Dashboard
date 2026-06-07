import { QAExperienceLevel, JobLead, ScraperConfig } from "../types";

export const SAMPLE_QA_RESUME = `### DARSHIL SHAH
Senior SDET & QA Automation Architect | Boston, MA
Email: darshils99@gmail.com | Phone: (617) 555-0198
LinkedIn: linkedin.com/in/darshil-shah-sdet

#### TECHNICAL SUMMARY
- 8+ years of experience leading QA engineering strategies, constructing test automation frameworks from scratch, and orchestrating quality gates for large-scale distributed cloud applications.
- Core Specialization: Designing scalable test architectures using Playwright, Selenium, WebDriverIO, and Appium. 
- Extensive CI/CD, Containerization, and Cloud infrastructure experience integrating automated test pipelines in Jenkins, GitLab CI, GitHub Actions, Docker, and AWS (S3, EC2, ECS).
- Expert in Mocking/Stubbing APIs, contract testing with Pact, performance testing with k6/JMeter, and building custom telemetry logs for execution reporting.

#### CORE COMPETENCIES
- **Languages:** TypeScript, JavaScript, Python, Java, SQL, Bash.
- **Frameworks & Tools:** Playwright, Cypress, Selenium Grid, Cucumber BDD, JUnit, TestNG, Mocha.
- **API & Performance Testing:** Postman, SuperTest, Pact, k6, JMeter, SoapUI.
- **Infrastructures & DevOps:** Docker, AWS, Jenkins Pipelines, GitHub Actions, GitLab CI/CD, Datadog.
- **Methodologies:** Agile/Scrum, Chaos Engineering, Shift-Left Testing, BDD/TDD.

#### PROFESSIONAL EXPERIENCE
**Principal SDET / Automation Lead** | CloudScale Systems | 2022 - Present
- Architected a brand new containerized automated testing framework using Playwright (TypeScript) from scratch, replacing a legacy Selenium framework, reducing test suite execution times by 58% (from 4 hours to 45 mins).
- Configured parallel test runners using Playwright Web-First assertions inside multi-stage Docker containers, completely eliminating flaky automation results.
- Designed automated REST API test beds validating JSON schemas and performance criteria using Postman and k6, guaranteeing contract safety for 40+ microservices.
- Led a team of 4 QA automation engineers, introduced test metrics dashboards (DataDog + Slack Alert Hooks), and decreased production escapes by 35%.

**Senior SDET / QA Engineer** | FinTech Horizon | 2019 - 2022
- Maintained and modernized a Cypress testing module for a high-throughput transaction platform.
- Created custom mock API endpoints (Node.js/Express) to isolate front-end workflows, reducing test network dependencies and mock logic flakiness by 40%.
- Implemented load testing frameworks using Apache JMeter and k6 to identify memory leak bottlenecks on payment gateways before peak holidays.
- Integrated automated end-to-end regression runs into GitLab CI/CD pipelines triggerable on merge requests.

#### CERTIFICATIONS
- AWS Certified Developer - Associate (2023)
- ISTQB Advanced Level Test Analyst (2020)
`;

export const SAMPLE_JOB_DESCRIPTION = `### About the Role: Principal SDET & Test Infrastructure Architect
We are seeking a senior Test Architect and SDET Lead to join our Core Platforms team. In this role, you will define the technology roadmap for enterprise-wide automated verification, build resilient testing tools, and influence our microservices architecture for testability.

### Primary Responsibilities:
- Design, build, and maintain our scalable end-to-end test framework using **Playwright** (TypeScript/JavaScript).
- Drive the shift-left methodology across 10+ development teams, holding high standards for unit and integration mock coverages.
- Build and operate CI/CD integration pipelines using **GitHub Actions** and Kubernetes-hosted test agents.
- Lead API testing and mock/stub management strategies, advocating for microservice contract isolation.
- Conduct regular performance, load, and scalability testing of core microservice endpoints using **k6** or JMeter.
- **Desired experience but NOT mandatory:** Kubernetes container orchestration configurations and Terraform Infrastructure as Code.

### Qualifications Needed:
- 7+ years of dedicated experience in QA automation, Test Infrastructure, or software development.
- Expert-level knowledge of TypeScript or Python.
- Proven track record of replacing Selenium grids with modern web framework execution pipelines (Playwright/Cypress).
- Experience testing heavily integrated Kafka event drivers and PostgreSQL backends.
`;

export const INITIAL_JOB_LEADS: JobLead[] = [
  {
    id: "lead-1",
    title: "Senior SDET - DevSecOps Quality",
    company: "DevSecGroup",
    salaryRange: "155k - 185k",
    source: "LinkedIn",
    status: "Discovered",
    highValueReasons: [
      "Explicitly looking for Playwright TypeScript masters",
      "Excellent 401k match and fully remote policy",
      "Direct exposure to VP of Engineering"
    ],
    contactPerson: "Sarah Jenkins (Recruiter Lead)",
    notes: "They use GitLab CI and AWS ECS. Ready to tailor resume to emphasize parallel Playwright testing.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  },
  {
    id: "lead-2",
    title: "Principal Test Infrastructure Engineer",
    company: "SaaSFlow",
    salaryRange: "170k - 200k",
    source: "Dice",
    status: "Applied",
    highValueReasons: [
      "Highly prestigious engineering hub",
      "Budget for modern testing tools and developer sandbox access",
      "10% annual bonus structure"
    ],
    contactPerson: "Alex Rivera (Engineering Manager)",
    notes: "Applied on May 29. Sent direct resume with emphasizing Docker test agents. Need to monitor closely.",
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), // 9 days ago (STALE!)
    appliedDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "lead-3",
    title: "SDET Manager",
    company: "WealthArch Systems",
    salaryRange: "165k - 190k",
    source: "Manual",
    status: "Interviewing",
    highValueReasons: [
      "Transition opportunity into pure management and test strategy planning",
      "High equity package"
    ],
    contactPerson: "David Stone (VP of Quality)",
    notes: "Passed tech screen! Code challenge was rated exceptionally high. Designing system panels next week.",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    appliedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export const SCRAPER_PRESETS: ScraperConfig[] = [
  {
    id: "preset-linkedin",
    name: "LinkedIn QA Architect Probe",
    sourceUrl: "https://www.linkedin.com/jobs/search",
    keywords: "QA Architect Playwright",
    location: "Remote United States",
    limit: 5,
    strictCompliance: true,
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SDETCareerIntel/2.0",
    delayMs: 2500,
  },
  {
    id: "preset-dice",
    name: "Dice SDET Lead Pipeline",
    sourceUrl: "https://www.dice.com/jobs",
    keywords: "SDET Lead",
    location: "Boston, MA",
    limit: 3,
    strictCompliance: true,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) SDETCareerIntel/2.0",
    delayMs: 1500,
  },
];
