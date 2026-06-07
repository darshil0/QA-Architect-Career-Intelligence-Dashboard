import React, { useState } from "react";
import { Plus, Clock, Briefcase, Mail, Send, Check, Trash2, Calendar, FileText, AlertCircle, TrendingUp, Sparkles, User, DollarSign, Copy, Search } from "lucide-react";
import { JobLead, QAExperienceLevel, OutreachRecommendation } from "../types";

interface JobDiscoveryProps {
  jobs: JobLead[];
  onAddJob: (job: Omit<JobLead, "id" | "createdAt">) => void;
  onDeleteJob: (id: string) => void;
  onUpdateJobStatus: (id: string, status: JobLead["status"]) => void;
  cleanedResumeText: string;
  candidateSkills?: string[];
}

export default function JobDiscovery({
  jobs,
  onAddJob,
  onDeleteJob,
  onUpdateJobStatus,
  cleanedResumeText,
  candidateSkills = ["Playwright", "TypeScript", "k6", "Docker", "AWS", "CI/CD"]
}: JobDiscoveryProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "stale" | "active">("all");

  // Search and status filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Form states
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [source, setSource] = useState<JobLead["source"]>("LinkedIn");
  const [contactPerson, setContactPerson] = useState("");
  const [highValueReasonsString, setHighValueReasonsString] = useState("");
  const [notes, setNotes] = useState("");

  // Outreach draft output state
  const [selectedLeadForDraft, setSelectedLeadForDraft] = useState<JobLead | null>(null);
  const [draftType, setDraftType] = useState<"Hiring Manager DM" | "Follow-up WEEK after applied" | "Recruiter Email">("Follow-up WEEK after applied");
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<OutreachRecommendation | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [draftError, setDraftError] = useState("");

  const calculateDaysAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  };

  // Stale check logic: status is "Applied" and appliedDate is older than 7 days
  const isStale = (job: JobLead) => {
    if (job.status !== "Applied" || !job.appliedDate) return false;
    const days = calculateDaysAgo(job.appliedDate);
    return days >= 7;
  };

  const filteredJobs = jobs.filter(job => {
    // 1. Quick Tabs (All, Active, Stale)
    if (activeTab === "stale") {
      if (!isStale(job)) return false;
    } else if (activeTab === "active") {
      if (job.status === "Rejected" || job.status === "Offered") return false;
    }

    // 2. Status dropdown filter
    if (statusFilter !== "all" && job.status !== statusFilter) {
      return false;
    }

    // 3. Search query (company name or title)
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      const matchesCompany = job.company.toLowerCase().includes(term);
      const matchesTitle = job.title.toLowerCase().includes(term);
      if (!matchesCompany && !matchesTitle) {
        return false;
      }
    }

    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company) return;

    const reasons = highValueReasonsString
      .split(",")
      .map(r => r.trim())
      .filter(r => r.length > 0);

    onAddJob({
      title,
      company,
      salaryRange: salaryRange || undefined,
      source,
      status: "Discovered",
      highValueReasons: reasons.length > 0 ? reasons : ["Sleek tech stack integration"],
      contactPerson: contactPerson || undefined,
      notes: notes || undefined,
      appliedDate: undefined,
      lastFollowUpDate: undefined,
    });

    // Reset Form
    setTitle("");
    setCompany("");
    setSalaryRange("");
    setSource("Manual");
    setContactPerson("");
    setHighValueReasonsString("");
    setNotes("");
    setShowAddForm(false);
  };

  const handleStatusChange = (id: string, newStatus: JobLead["status"]) => {
    onUpdateJobStatus(id, newStatus);
  };

  const handleGenerateDraft = async (job: JobLead) => {
    setSelectedLeadForDraft(job);
    setIsGeneratingDraft(true);
    setDraftError("");
    setGeneratedDraft(null);

    try {
      const res = await fetch("/api/outreach/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: job.title,
          company: job.company,
          matchedSkills: candidateSkills,
          outreachType: draftType,
          resumeSnippet: cleanedResumeText ? cleanedResumeText.substring(0, 1500) : ""
        }),
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setGeneratedDraft(data);
    } catch (err: any) {
      setDraftError(err.message || "Failed to generate outreach template.");
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  const handleCopyDraft = () => {
    if (!generatedDraft) return;
    navigator.clipboard.writeText(`Subject: ${generatedDraft.subject}\n\n${generatedDraft.body}`);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  return (
    <div className="space-y-6" id="job-discovery-root">
      {/* Top Banner section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-400" />
              High-Value SDET & QA Discovery Board
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Track strategic role pipelines. Identify stale leads (&gt;7 days post-application) to deploy direct, high-stability outreach letters.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-mono text-xs rounded-xl transition flex items-center gap-2 shrink-0 border border-emerald-500/20"
            id="add-lead-toggle-btn"
          >
            <Plus className="w-4 h-4" />
            {showAddForm ? "Close Form" : "Add Job Lead"}
          </button>
        </div>
      </div>

      {/* Manual Insert Lead form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-6 shadow-xl space-y-4 animate-fade-in" id="add-lead-form">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">
              Add New Promising Quality Tech Lead
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Job Title *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                placeholder="e.g. Principal SDET Architect"
                value={title}
                onChange={e => setTitle(e.target.value)}
                id="form-title"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Company *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                placeholder="e.g. Stripe"
                value={company}
                onChange={e => setCompany(e.target.value)}
                id="form-company"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Salary Range Estimate</label>
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  placeholder="e.g. 185k - 210k"
                  value={salaryRange}
                  onChange={e => setSalaryRange(e.target.value)}
                  id="form-salary"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Source Pipeline</label>
              <select
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                value={source}
                onChange={e => setSource(e.target.value as JobLead["source"])}
                id="form-source"
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="Dice">Dice</option>
                <option value="Indeed">Indeed</option>
                <option value="Glassdoor">Glassdoor</option>
                <option value="Manual">Manual Network</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Contact Person (HR / Manager)</label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  placeholder="e.g. Rachel (Lead Recruiter)"
                  value={contactPerson}
                  onChange={e => setContactPerson(e.target.value)}
                  id="form-contact"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Value Propositions (Comma separated)</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                placeholder="e.g. Uses Playwright, 100% Remote, Staff level"
                value={highValueReasonsString}
                onChange={e => setHighValueReasonsString(e.target.value)}
                id="form-reasons"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Technical Stack Context / Notes</label>
            <textarea
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none h-16"
              placeholder="e.g. Strong emphasis on automation scalability. Legacy migrations on the roadmap."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              id="form-notes"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-mono transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-mono text-xs rounded-lg transition"
              id="form-submit-btn"
            >
              Register Lead
            </button>
          </div>
        </form>
      )}

      {/* Grid: Pipelines & Outreach Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Management list (8cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4" id="discovery-leads-panel">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-800/60">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-sky-400" />
              Lead Monitoring Station
            </h3>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-2.5 py-1 text-xs rounded transition font-mono ${activeTab === "all" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"}`}
              >
                All ({jobs.length})
              </button>
              <button
                onClick={() => setActiveTab("active")}
                className={`px-2.5 py-1 text-xs rounded transition font-mono ${activeTab === "active" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"}`}
              >
                Active
              </button>
              <button
                onClick={() => setActiveTab("stale")}
                className={`px-2.5 py-1 text-xs rounded transition font-mono ${activeTab === "stale" ? "bg-rose-500/10 text-rose-400" : "text-slate-500 hover:text-rose-400/80"}`}
              >
                Stale ⚠️ ({jobs.filter(isStale).length})
              </button>
            </div>
          </div>

          {/* Search/Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-slate-950/60 border border-slate-850 rounded-xl" id="search-filter-bar">
            {/* Search Input Filter */}
            <div className="sm:col-span-7 relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                className="w-full pl-9 pr-8 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-none placeholder:text-slate-550 font-mono"
                placeholder="Search company or title..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                id="filter-search-input"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1.5 text-slate-400 hover:text-slate-200 text-xs p-1 font-mono hover:bg-slate-800 rounded transition"
                  title="Clear text"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Status Filter Dropdown */}
            <div className="sm:col-span-5 flex gap-2">
              <select
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 font-mono"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                id="filter-status-select"
              >
                <option value="all">All Statuses</option>
                <option value="Discovered">Discovered</option>
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offered">Offered</option>
                <option value="Rejected">Rejected</option>
              </select>

              {(searchTerm || statusFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-slate-100 text-xs rounded-lg transition font-mono shrink-0 border border-slate-700/50"
                  id="clear-filters-btn"
                  title="Clear all filters & search"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {filteredJobs.length === 0 ? (
              <div className="p-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl" id="no-leads">
                <Briefcase className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                <p className="text-xs font-mono">No matching job leads detected.</p>
                {activeTab === "stale" && (
                  <p className="text-[10px] text-slate-600 mt-1">Excellent! No applied roles are currently stale (&gt;7 days response delay).</p>
                )}
              </div>
            ) : (
              filteredJobs.map(job => {
                const ageDays = calculateDaysAgo(job.createdAt);
                const staleStatus = isStale(job);
                const daysApplied = job.appliedDate ? calculateDaysAgo(job.appliedDate) : null;

                return (
                  <div
                    key={job.id}
                    className={`p-4 bg-slate-950 rounded-xl border transition ${staleStatus ? "border-rose-500/20 hover:border-rose-500/40 bg-rose-500/[0.01]" : "border-slate-850 hover:border-slate-750"}`}
                    id={`lead-card-${job.id}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-slate-200 text-sm">
                            {job.title}
                          </h4>
                          {staleStatus && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[9px] font-bold uppercase tracking-tight flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" /> Stale ({daysApplied}d No Response)
                            </span>
                          )}
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">
                            {job.source}
                          </span>
                        </div>
                        <p className="text-xs text-sky-400 font-mono mt-0.5">
                          {job.company} {job.salaryRange && `· $${job.salaryRange}`}
                        </p>
                      </div>

                      {/* Controls */}
                      <button
                        onClick={() => onDeleteJob(job.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition"
                        title="Delete this job lead"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.highValueReasons.map((reason, rIdx) => (
                        <span key={rIdx} className="text-[10px] bg-sky-500/5 text-sky-400 border border-sky-500/10 rounded px-1.5 py-0.5">
                          {reason}
                        </span>
                      ))}
                    </div>

                    {job.notes && (
                      <p className="text-[11px] text-slate-400 mt-2 bg-slate-900/60 p-2 rounded border border-slate-850 italic">
                        Notes: {job.notes}
                      </p>
                    )}

                    {job.contactPerson && (
                      <div className="text-[10px] text-slate-400 mt-2 flex items-center gap-1 font-mono">
                        <span className="text-slate-500">Contact Person:</span>
                        <span className="text-emerald-400 font-medium">{job.contactPerson}</span>
                      </div>
                    )}

                    {/* Timeline & Quick state toggles */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-900 text-[10px] font-mono text-slate-500">
                      <div>
                        Discovered {ageDays} days ago
                        {job.appliedDate && ` · Applied ${daysApplied} days ago`}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-slate-450 text-[10px]">Status:</span>
                        <select
                          className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500 text-[10px]"
                          value={job.status}
                          onChange={e => handleStatusChange(job.id, e.target.value as JobLead["status"])}
                        >
                          <option value="Discovered">Discovered</option>
                          <option value="Applied">Applied</option>
                          <option value="Interviewing">Interviewing</option>
                          <option value="Offered">Offered</option>
                          <option value="Rejected">Rejected</option>
                        </select>

                        <button
                          onClick={() => handleGenerateDraft(job)}
                          className={`px-2 py-1 rounded transition text-[10px] font-bold ${staleStatus ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20" : "bg-sky-500/10 text-sky-400 hover:bg-sky-500/20"}`}
                          title="Generate a direct tailored outreach message with Gemini"
                        >
                          Draft Follow-up
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Outreach Generation Sandbox (5cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="outreach-generator-panel">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-800/60">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-emerald-400" />
                Gemini Follow-up Draft Lab
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Generate highly polished, compliance-safe, metric-focused check-in messages. Select a lead in the tracker or configure options below.
              </p>
            </div>

            {/* Custom Draft Configuration */}
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Persona</label>
                <select
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={draftType}
                  onChange={e => {
                    setDraftType(e.target.value as any);
                    if (selectedLeadForDraft) {
                      // re-trigger
                      const activeLead = selectedLeadForDraft;
                      setTimeout(() => handleGenerateDraft(activeLead), 100);
                    }
                  }}
                  id="draft-type-select"
                >
                  <option value="Follow-up WEEK after applied">Polite Week After App Check-in (Recommended for Stale status)</option>
                  <option value="LinkedIn Connection">Brief LinkedIn Invite Call to Architect (140-char limit focus)</option>
                  <option value="Recruiter Email">Structured Pitch to recruiter showcasing aligned stack experience</option>
                </select>
              </div>

              {selectedLeadForDraft ? (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Drafting template for:</p>
                    <p className="text-xs font-bold text-slate-200 mt-0.5">{selectedLeadForDraft.title}</p>
                    <p className="text-[10px] text-sky-400">{selectedLeadForDraft.company}</p>
                  </div>
                  <button
                    onClick={() => handleGenerateDraft(selectedLeadForDraft)}
                    className="p-1 px-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 text-[10px] font-mono rounded"
                  >
                    Regenerate
                  </button>
                </div>
              ) : (
                <div className="p-4 text-center bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-500 italic">
                  Select "Draft Follow-up" on any node card to pre-populate this workspace with specific candidate stats & company keywords.
                </div>
              )}
            </div>

            {/* Response Section */}
            {isGeneratingDraft && (
              <div className="p-12 text-center space-y-2">
                <span className="inline-block w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-500 font-mono">Contacting proxy routing... Aligning SDET framework references...</p>
              </div>
            )}

            {draftError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                {draftError}
              </div>
            )}

            {generatedDraft && !isGeneratingDraft && (
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 space-y-3 animate-fade-in" id="draft-result-node">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500 block">Draft Subject / Header</span>
                  <div className="text-xs font-semibold text-slate-200 bg-slate-900 px-2 py-1 rounded mt-1 border border-slate-850 block select-text">
                    {generatedDraft.subject}
                  </div>
                </div>

                <div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500 block">Message Body</span>
                  <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg mt-1 border border-slate-850 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed max-h-60 overflow-y-auto select-text">
                    {generatedDraft.body}
                  </pre>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[10px] text-emerald-400 italic">✓ Formatted under strict anti-hallucination constraint.</span>
                  <button
                    onClick={handleCopyDraft}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-mono text-xs rounded transition flex items-center gap-1.5"
                    id="copy-draft-btn"
                  >
                    {copiedDraft ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Draft
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-850 text-[10px] text-slate-500 leading-relaxed">
            * Direct outreach templates focus strictly on structural alignment. Placeholders like <span className="text-emerald-400">[My Name]</span> should be manually customized using real credentials.
          </div>
        </div>
      </div>
    </div>
  );
}
