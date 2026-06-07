import React, { useState, useEffect } from "react";
import {
  FileText,
  Briefcase,
  Shield,
  Activity,
  Calendar,
  Layers,
  Clock,
  Sparkles,
  Info,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { QAProfile, QAExperienceLevel, JobLead } from "./types";
import { SAMPLE_QA_RESUME, SAMPLE_JOB_DESCRIPTION, INITIAL_JOB_LEADS } from "./utils/seeds";
import CommandCenter from "./components/CommandCenter";
import JobDiscovery from "./components/JobDiscovery";
import ScraperLab from "./components/ScraperLab";

export default function App() {
  const [activeTab, setActiveTab] = useState<"compare" | "discovery" | "scraper">("compare");

  // Profile status state
  const [profile, setProfile] = useState<QAProfile>({
    name: "Darshil Shah",
    targetRole: QAExperienceLevel.SDET,
    skills: ["Playwright", "TypeScript", "k6", "Docker", "AWS", "CI/CD"],
    masterResume: SAMPLE_QA_RESUME,
    cleanedResume: SAMPLE_QA_RESUME,
    lastUpdated: new Date().toISOString(),
  });

  const [jobLeads, setJobLeads] = useState<JobLead[]>(() => {
    const cached = localStorage.getItem("qa_architect_job_leads_v1");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Failed to parse cached job leads:", e);
      }
    }
    return INITIAL_JOB_LEADS;
  });

  // Sync state to local storage for local durability
  useEffect(() => {
    localStorage.setItem("qa_architect_job_leads_v1", JSON.stringify(jobLeads));
  }, [jobLeads]);

  const handleProfileUpdated = (cleanedText: string) => {
    setProfile((prev) => ({
      ...prev,
      cleanedResume: cleanedText,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleAddJobLead = (newJob: Omit<JobLead, "id" | "createdAt">) => {
    const lead: JobLead = {
      ...newJob,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setJobLeads((prev) => [lead, ...prev]);
  };

  const handleDeleteJobLead = (id: string) => {
    setJobLeads((prev) => prev.filter((lead) => lead.id !== id));
  };

  const handleUpdateJobLeadStatus = (id: string, status: JobLead["status"]) => {
    setJobLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== id) return lead;

        const updates: Partial<JobLead> = { status };
        if (status === "Applied" && !lead.appliedDate) {
          updates.appliedDate = new Date().toISOString();
        }
        return {
          ...lead,
          ...updates,
        };
      })
    );
  };

  // Helper stats for headers
  const totalLeadsCount = jobLeads.length;
  const staleLeadsCount = jobLeads.filter((j) => {
    if (j.status !== "Applied" || !j.appliedDate) return false;
    const diff = Date.now() - new Date(j.appliedDate).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24)) >= 7;
  }).length;

  return (
    <div className="flex h-screen w-full bg-[#0A0A0C] text-slate-200 font-sans overflow-hidden" id="app-viewport">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-800 bg-[#0F0F12] flex flex-col justify-between shrink-0">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-sky-500 rounded flex items-center justify-center font-bold text-slate-900 italic font-mono">
                Q
              </div>
              <div>
                <h1 className="font-semibold text-sm tracking-tight text-slate-100">
                  QA Architect Node
                </h1>
                <p className="text-[10px] text-slate-500 font-mono">Control Intel v2.4</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3 px-2">
              Intelligence Domain
            </div>

            <button
              onClick={() => setActiveTab("compare")}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left text-xs font-medium transition duration-150 ${
                activeTab === "compare"
                  ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                  : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 border border-transparent"
              }`}
              id="sidebar-compare-tab"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Compare & Tailor</span>
            </button>

            <button
              onClick={() => setActiveTab("discovery")}
              className={`w-full flex items-center justify-between p-3 rounded-xl text-left text-xs font-medium transition duration-150 ${
                activeTab === "discovery"
                  ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                  : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 border border-transparent"
              }`}
              id="sidebar-discovery-tab"
            >
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>Discovery Board</span>
              </div>
              {staleLeadsCount > 0 && (
                <span className="bg-rose-500 text-slate-950 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {staleLeadsCount} Stale
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("scraper")}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left text-xs font-medium transition duration-150 ${
                activeTab === "scraper"
                  ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                  : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 border border-transparent"
              }`}
              id="sidebar-scraper-tab"
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>Scraper Sandbox</span>
            </button>

            <div className="pt-6 text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3 px-2">
              Compliance Status
            </div>

            <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-2 text-[10px] font-mono text-slate-400">
              <div className="flex items-center justify-between">
                <span>Tailor Anti-Hallucination</span>
                <span className="text-emerald-400 font-bold">STRICT</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Auditable Spiders</span>
                <span className="text-emerald-400 font-bold">VERIFIED</span>
              </div>
            </div>
          </nav>
        </div>

        {/* Lead profile tag matching Sleek design theme */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-2 bg-slate-900 rounded-xl border border-slate-850">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 shrink-0 flex items-center justify-center font-bold text-slate-900 text-xs text-shadow-sm select-none">
              DS
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">Darshil Shah</p>
              <p className="text-[10px] text-slate-500 truncate">Lead SDET Architect</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Console Viewport */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0A0A0C]">
        {/* Sleek Theme Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-[#0F0F12]/50 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-mono tracking-wider bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase font-semibold">
              Proxy Status: Operational
            </span>
            <span className="text-xs text-slate-500 hidden sm:inline-block">
              Model Alias: <strong className="text-slate-400">Gemini 3.5 Flash</strong>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                Stale Pipeline Warning
              </p>
              <p className="text-xs text-sky-400">
                {staleLeadsCount > 0
                  ? `${staleLeadsCount} applications waiting follow-up`
                  : "All pipelines fresh & active"}
              </p>
            </div>

            <button
              onClick={() => {
                setActiveTab("compare");
                // Focus on specific element
                setTimeout(() => {
                  document.getElementById("job-desc-textarea")?.focus();
                }, 100);
              }}
              className="bg-sky-500 hover:bg-sky-450 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs shadow-lg shadow-sky-500/10 transition font-mono"
            >
              Tailor New JD
            </button>
          </div>
        </header>

        {/* Dynamic Sandbox Main Content wrapper */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === "compare" && (
              <CommandCenter
                initialResumeText={profile.cleanedResume || profile.masterResume}
                initialJobDescription={SAMPLE_JOB_DESCRIPTION}
                onProfileUpdated={handleProfileUpdated}
              />
            )}

            {activeTab === "discovery" && (
              <JobDiscovery
                jobs={jobLeads}
                onAddJob={handleAddJobLead}
                onDeleteJob={handleDeleteJobLead}
                onUpdateJobStatus={handleUpdateJobLeadStatus}
                cleanedResumeText={profile.cleanedResume || profile.masterResume}
                candidateSkills={profile.skills}
              />
            )}

            {activeTab === "scraper" && (
              <ScraperLab onImportJob={handleAddJobLead} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
