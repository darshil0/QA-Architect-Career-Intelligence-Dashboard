/**
 * Express custom server with Vite middleware integration.
 * Proxies Gemini AI requests safely so keys are never exposed on client-side.
 */
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { ScraperRunResult } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini client successfully initialized.");
  } else {
    console.warn("WARNING: GEMINI_API_KEY is not defined in the environment.");
  }
} catch (err) {
  console.error("Error initializing Gemini:", err);
}

// Safe JSON parser helper that handles any markdown block leaking from LLM
function safeParseJSON(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/i, "").replace(/\n?```\s*$/, "");
  }
  return JSON.parse(cleaned.trim());
}

// ----------------------------------------------------
// Core QA Career Intelligence API Routes
// ----------------------------------------------------

// 1. PDF Parser Resume Cleanup (Gemini-powered formatting clean up without inventing experience)
app.post("/api/resume/cleanup", async (req, res) => {
  const { rawText } = req.body;
  if (!rawText || !rawText.trim()) {
    return res.status(400).json({ error: "Resume text is required." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "Gemini service is unconfigured. Please configure GEMINI_API_KEY.",
    });
  }

  try {
    const prompt = `You are a high-fidelity parsers cleaning manager. Clean up the following messy, parsed PDF text of a Senior QA / SDET / Test Architect resume.
Correct typical OCR/copy-paste errors (hyphenated word breaks, random layout remnants, broken lists, or missing bullet spaces).
Format the resulting resume neatly as crisp, logical, hierarchical Markdown.

CRITICAL INSTRUCTION:
Do NOT invent, infer, format, or hallucinate any skills, certifications, job roles, or dates not explicitly present in the original text.
Strictly adhere to facts in the input. If the input is empty or incomprehensible, say so.

Resume Input:
"""
${rawText}
"""
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an honest, elite technical career advisor and accurate resume clean-up tool for senior test professionals.",
      },
    });

    res.json({ cleanedText: response.text || "Failed to process resume text." });
  } catch (err: any) {
    console.error("Error in /api/resume/cleanup:", err);
    res.status(500).json({ error: err.message || "Internal server error during resume cleaning." });
  }
});

// 2. Strict Resume vs. Job Description Matching (Gaps / Matches / Action Items / Anti-Hallucination warning)
app.post("/api/resume/compare", async (req, res) => {
  const { masterResume, jobDescription } = req.body;
  if (!masterResume || !jobDescription) {
    return res.status(400).json({ error: "Both master resume and job description are required." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "Gemini service is unconfigured. Please configure GEMINI_API_KEY.",
    });
  }

  try {
    const prompt = `Perform a high-level Career Intelligence comparison between a candidate's resume and a job description. 
The analysis is tailored for a senior test professional (Senior QA, SDET, Test Architect, QA Manager).

Input Candidate Resume:
"""
${masterResume}
"""

Input Target Job Description:
"""
${jobDescription}
"""

You must output a structured JSON response matching this schema:
{
  "matchScore": number (0 to 100 representing skill/profile compatibility based on original criteria),
  "experienceMatch": boolean (true if candidate meets the core seniority/architectural requirements),
  "matchedStrengths": string[] (list of skills/technologies/methodologies directly matched and present in candidate's original resume),
  "missingKeywords": string[] (crucial keywords, technologies, or test methodologies requested in Job Description but missing from this resume),
  "inventedExperienceWarning": string (A strict check for possible temptations to invent data. Highlight what information can NOT be claimed because it's absent from their profile, e.g., 'Do not claim Kubernetes orchestration experience since it is not in your master resume, even though this job requests it.' If none, return an empty string),
  "resumeActionItems": string[] (3 to 5 realistic resume tweaking actions strictly rearranging, rewording, or re-prioritizing existing experience, never inventing new work),
  "tailoringRecommendations": string (A detailed markdown paragraph of tailoring advice, ensuring compliance and honesty)
}

Ensure you return valid JSON. Do not return markdown wrappers or backticks around JSON unless required, but safely parseable JSON is required.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER },
            experienceMatch: { type: Type.BOOLEAN },
            matchedStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            inventedExperienceWarning: { type: Type.STRING },
            resumeActionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            tailoringRecommendations: { type: Type.STRING },
          },
          required: [
            "matchScore",
            "experienceMatch",
            "matchedStrengths",
            "missingKeywords",
            "inventedExperienceWarning",
            "resumeActionItems",
            "tailoringRecommendations",
          ],
        },
      },
    });

    const resultText = response.text || "{}";
    const data = safeParseJSON(resultText);
    res.json(data);
  } catch (err: any) {
    console.error("Error in /api/resume/compare:", err);
    res.status(500).json({ error: err.message || "Internal server error during analysis." });
  }
});

// 3. Automated Follow-up Outreach Generator (Tailored to combat response delays)
app.post("/api/outreach/draft", async (req, res) => {
  const { jobTitle, company, matchedSkills, outreachType, resumeSnippet } = req.body;
  if (!jobTitle || !company || !outreachType) {
    return res.status(400).json({ error: "Job title, company, and outreach type are required." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "Gemini service is unconfigured. Please configure GEMINI_API_KEY.",
    });
  }

  try {
    const prompt = `Draft a modern, professional, and impact-driven outreach letter for a senior test candidate.
Target Job: ${jobTitle} at ${company}
Type of Outreach: ${outreachType}
Key candidate skills to highlight (must be verified from candidate profile): ${matchedSkills ? matchedSkills.join(", ") : "automation, infrastructure testing"}
Candidate Profile Snippet context:
"""
${resumeSnippet || ""}
"""

Instructions:
- Keep the communication polite, direct, and professional—ideal for Senior QA/SDET/Architect outreach.
- Avoid flowery, overly excited, or sales-pitchy language. 
- Ensure a strong focus on high-quality delivery, test infrastructure scale, stability, and fast release metrics.
- Keep the length proportional and easy to scan.
- Return a JSON object with this schema:
{
  "subject": "Clear, subject header (or LinkedIn connection note header)",
  "body": "Full body text of message with placeholders like [My Name] for personal customization"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
          },
          required: ["subject", "body"],
        },
      },
    });

    const resultText = response.text || "{}";
    const data = safeParseJSON(resultText);
    res.json(data);
  } catch (err: any) {
    console.error("Error in /api/outreach/draft:", err);
    res.status(500).json({ error: err.message || "Internal server error during outreach generation." });
  }
});

// 4. Safe Compliance Decoupled Scraper Lab Simulator
app.post("/api/scraper/simulate", (req, res) => {
  const { source, keywords, location, limit, strictCompliance, userAgent, delayMs } = req.body;

  if (!source || !keywords) {
    return res.status(400).json({ error: "Source and keywords are required parameters." });
  }

  // Set default values for simulator
  const targetLimit = limit || 5;
  const targetDelay = delayMs || 1000;
  const targetAgent = userAgent || "Mozilla/5.0 (SDET Scraper Sandbox/1.0.0)";

  // Initialize logs array to represent full trace auditing
  const developerLogs: any[] = [];
  const timestamp = new Date().toISOString();

  developerLogs.push({
    id: "l1",
    timestamp: new Date(Date.now() - 950).toISOString(),
    level: "info",
    message: `Initializing Scraper Sandbox Engine for target: [${source}]`,
  });

  developerLogs.push({
    id: "l2",
    timestamp: new Date(Date.now() - 850).toISOString(),
    level: "info",
    message: `Configuring client headers. User-Agent string applied: "${targetAgent}"`,
  });

  if (strictCompliance) {
    developerLogs.push({
      id: "l3",
      timestamp: new Date(Date.now() - 750).toISOString(),
      level: "compliance",
      message: `[COMPLIANCE] Scanning target robots.txt guidelines for ${source}. Check passed: Respecting Disallow directives.`,
    });
    developerLogs.push({
      id: "l4",
      timestamp: new Date(Date.now() - 650).toISOString(),
      level: "compliance",
      message: `[COMPLIANCE] Self-governed request throttling activated: applying delay ${targetDelay}ms between requests to avoid overloading origin servers.`,
    });
    developerLogs.push({
      id: "l5",
      timestamp: new Date(Date.now() - 550).toISOString(),
      level: "compliance",
      message: `[COMPLIANCE] PII (Personally Identifiable Information) scrub filters verified. Scraper is configured to discard user telemetry or emails from pages.`,
    });
  } else {
    developerLogs.push({
      id: "l3",
      timestamp: new Date(Date.now() - 750).toISOString(),
      level: "warn",
      message: `[WARN] Strict compliance and rate throttling is disabled. High risk of IP banning on public endpoints.`,
    });
  }

  developerLogs.push({
    id: "l6",
    timestamp: new Date(Date.now() - 400).toISOString(),
    level: "info",
    message: `Establishing connection proxy to search endpoint...`,
  });

  developerLogs.push({
    id: "l7",
    timestamp: new Date(Date.now() - 300).toISOString(),
    level: "info",
    message: `Executing HTML parsing with rules for: (Keywords: "${keywords}", Location: "${location || "Anywhere"}")`,
  });

  // Mock output data based on target QA careers
  const sdetTitles = [
    `Lead SDET - Test Infrastructure & Automation`,
    `Principal Test Architect (Playwright, AWS, CI/CD)`,
    `Senior QA Engineer - Distributed Systems`,
    `Senior SDET Manager - Performance and Chaos Engineering`,
    `Staff QA Architect - AI Quality Engineering`,
    `Senior SDET - Core API Test Platform`,
    `Mobile QA Automation Lead - espresso, xcuitest`
  ];

  const companies = [
    "TechStack Solutions",
    "Apex Analytics Systems",
    "NexaGlobal Cloud",
    "Quantum Software Group",
    "HedgeRisk Logistics",
    "OmniCorp Enterprise",
    "Streamline Platform Corp"
  ];

  const rolesFound: any[] = [];
  const foundCount = Math.min(targetLimit, sdetTitles.length);

  for (let i = 0; i < foundCount; i++) {
    rolesFound.push({
      id: `sim-job-${i}-${Date.now()}`,
      title: sdetTitles[i],
      company: companies[i],
      salaryRange: `${130 + i * 15}k - ${170 + i * 20}k`,
      source: source,
      highValueReasons: [
        "Uses modern engineering stack",
        i % 2 === 0 ? "Excellent remote work policy" : "Strong SDET growth track",
        "Includes architecture planning sessions"
      ]
    });
  }

  developerLogs.push({
    id: "l8",
    timestamp: new Date().toISOString(),
    level: "info",
    message: `Scraper simulation successfully extracted ${foundCount} roles. Cleaning telemetry cache. Log registered in the auditable system path.`,
  });

  const rawOutputSample = JSON.stringify({
    parsedHtmlBytes: 245100,
    domNodesQueried: 432,
    httpReturnCode: 200,
    rateLimitingHeader: "No limit flags triggered",
    timeMs: `${250 + Math.floor(Math.random() * 400)}ms`,
    discoveredRecords: rolesFound
  }, null, 2);

  const complianceScansPassed = strictCompliance ? true : false;
  const status = foundCount > 0 ? (complianceScansPassed ? "success" : "warning") : "failed";

  const scraperResult: ScraperRunResult = {
    id: `run-${Date.now()}`,
    configName: `${source} search [${keywords}]`,
    source,
    timestamp,
    status,
    jobsFound: foundCount,
    complianceScansPassed,
    developerLogs,
    rawOutputSample,
  };

  res.json({
    scraperResult,
    discoveredRoles: rolesFound
  });
});

// ----------------------------------------------------
// Mounting Vite config for Development vs Production
// ----------------------------------------------------
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`QA Career Intelligence Server running on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
