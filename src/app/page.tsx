"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookCheck,
  CalendarDays,
  Compass,
  Cpu,
  FileText,
  Gauge,
  Layers,
  LayoutDashboard,
  ListChecks,
  Moon,
  Sun,
  Trophy,
  Zap,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import {
  DEFAULT_ASSUMPTIONS,
  DEFAULT_MILESTONES,
  MilestoneTargets,
  RoiAssumptions,
  SUBJECTS,
  SubjectData,
} from "@/data/gateData";
import {
  computeRoadmap,
  computeSubjects,
  computeTopics,
  formatNum,
} from "@/lib/gateCalculations";
import {
  DEFAULT_USER_PROGRESS,
  PlanConfig,
  SubjectTracking,
  TopicProgress,
  UserProgressState,
  getOverallReadiness,
  getSubjectCompletion,
} from "@/lib/studyPlanner";
import { OverviewView } from "@/components/views/OverviewView";
import { SubjectDetailView } from "@/components/views/SubjectDetailView";
import { SyllabusView } from "@/components/views/SyllabusView";
import { SixtyDayPlanView } from "@/components/views/SixtyDayPlanView";
import { WeightageMatrixView } from "@/components/views/WeightageMatrixView";
import { TopRankingsView } from "@/components/views/TopRankingsView";
import { QuestionFamiliesView } from "@/components/views/QuestionFamiliesView";
import { FormulaWallView } from "@/components/views/FormulaWallView";
import { RoiAnalysisView } from "@/components/views/RoiAnalysisView";
import { RoadmapView } from "@/components/views/RoadmapView";
import { NotesView } from "@/components/views/NotesView";

type TabId =
  | "overview"
  | "subject"
  | "syllabus"
  | "plan60"
  | "matrix"
  | "rankings"
  | "families"
  | "formulas"
  | "roi"
  | "roadmap"
  | "notes";

const STORAGE_KEY = "gate_cs_pyq_state_v1";
const PROGRESS_STORAGE_KEY = "gate_cs_progress_v1";

export default function HomePage() {
  const { setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("COA");
  const [subjectsInput, setSubjectsInput] = useState<SubjectData[]>(SUBJECTS);
  const [assumptions, setAssumptions] =
    useState<RoiAssumptions>(DEFAULT_ASSUMPTIONS);
  const [milestones, setMilestones] =
    useState<MilestoneTargets>(DEFAULT_MILESTONES);
  const [progress, setProgress] = useState<UserProgressState>(
    DEFAULT_USER_PROGRESS
  );
  const [hydrated, setHydrated] = useState(false);

  // Restore saved model inputs and personal study progress from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.assumptions) setAssumptions(parsed.assumptions);
        if (parsed.milestones) setMilestones(parsed.milestones);
        if (
          Array.isArray(parsed.subjectsInput) &&
          parsed.subjectsInput.length === 12
        ) {
          setSubjectsInput(parsed.subjectsInput);
        }
        if (parsed.selectedSubjectId) {
          setSelectedSubjectId(parsed.selectedSubjectId);
        }
      }

      const rawProg = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (rawProg) {
        const parsedProg = JSON.parse(rawProg);
        const mergedConfig = {
          ...DEFAULT_USER_PROGRESS.planConfig,
          ...(parsedProg.planConfig ?? {}),
        };
        if (!parsedProg.scopeAppliedV2) {
          mergedConfig.mode = "custom_cd_parsing_opt_toc";
        }
        setProgress({
          ...DEFAULT_USER_PROGRESS,
          ...parsedProg,
          scopeAppliedV2: true,
          planConfig: mergedConfig,
        });
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          assumptions,
          milestones,
          subjectsInput,
          selectedSubjectId,
        })
      );
    } catch {
      // Ignore quota issues
    }
  }, [assumptions, milestones, subjectsInput, selectedSubjectId, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota issues
    }
  }, [progress, hydrated]);

  const computedSubjects = useMemo(
    () => computeSubjects(subjectsInput, assumptions),
    [subjectsInput, assumptions]
  );

  const computedTopics = useMemo(
    () => computeTopics(computedSubjects),
    [computedSubjects]
  );

  const computedRoadmap = useMemo(
    () => computeRoadmap(computedSubjects, milestones),
    [computedSubjects, milestones]
  );

  const readiness = useMemo(
    () => getOverallReadiness(computedSubjects, computedTopics, progress),
    [computedSubjects, computedTopics, progress]
  );

  const rankedSubjects = useMemo(
    () => [...computedSubjects].sort((a, b) => a.rank - b.rank),
    [computedSubjects]
  );

  const handleUpdateSubjectParam = (
    id: string,
    field: keyof Pick<
      SubjectData,
      "prepHours" | "difficulty" | "predictability"
    >,
    value: number
  ) => {
    setSubjectsInput((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleResetAll = () => {
    setSubjectsInput(SUBJECTS);
    setAssumptions(DEFAULT_ASSUMPTIONS);
    setMilestones(DEFAULT_MILESTONES);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleInspectSubject = (id: string) => {
    setSelectedSubjectId(id);
    setActiveTab("subject");
  };

  const handleUpdateTopicProgress = (
    topicId: string,
    patch: Partial<TopicProgress>
  ) => {
    setProgress((prev) => {
      const current = prev.topicProgress[topicId] ?? {
        status: "not_started",
        pyqSolved: false,
        confidence: 1 as const,
      };
      return {
        ...prev,
        topicProgress: {
          ...prev.topicProgress,
          [topicId]: { ...current, ...patch },
        },
      };
    });
  };

  const handleToggleSubtopic = (key: string) => {
    setProgress((prev) => {
      const exists = prev.completedSubtopics.includes(key);
      return {
        ...prev,
        completedSubtopics: exists
          ? prev.completedSubtopics.filter((k) => k !== key)
          : [...prev.completedSubtopics, key],
      };
    });
  };

  const handleUpdateSubjectTracking = (
    subjectId: string,
    patch: Partial<SubjectTracking>
  ) => {
    setProgress((prev) => {
      const current = prev.subjectTracking[subjectId] ?? {
        hoursLogged: 0,
        pyqPassCount: 0,
        notes: "",
      };
      return {
        ...prev,
        subjectTracking: {
          ...prev.subjectTracking,
          [subjectId]: { ...current, ...patch },
        },
      };
    });
  };

  const handleToggleFamilyPracticed = (familyId: number) => {
    setProgress((prev) => {
      const exists = prev.practicedFamilies.includes(familyId);
      return {
        ...prev,
        practicedFamilies: exists
          ? prev.practicedFamilies.filter((id) => id !== familyId)
          : [...prev.practicedFamilies, familyId],
      };
    });
  };

  const handleToggleFormulaMastered = (formulaId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredFormulas.includes(formulaId);
      return {
        ...prev,
        masteredFormulas: exists
          ? prev.masteredFormulas.filter((id) => id !== formulaId)
          : [...prev.masteredFormulas, formulaId],
      };
    });
  };

  const handleMarkSubjectTierADone = (subjectName: string) => {
    const tierAIds = computedTopics
      .filter((t) => t.subjectName === subjectName && t.tier === "A")
      .map((t) => t.id);
    setProgress((prev) => {
      const next = { ...prev.topicProgress };
      for (const id of tierAIds) {
        const cur = next[id] ?? {
          status: "not_started",
          pyqSolved: false,
          confidence: 1 as const,
        };
        if (cur.status !== "revised") {
          next[id] = { ...cur, status: "completed" };
        }
      }
      return { ...prev, topicProgress: next };
    });
  };

  const handleUpdatePlanConfig = (patch: Partial<PlanConfig>) => {
    setProgress((prev) => ({
      ...prev,
      planConfig: { ...prev.planConfig, ...patch },
    }));
  };

  const handleToggleDayComplete = (day: number) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(day);
      return {
        ...prev,
        completedDays: exists
          ? prev.completedDays.filter((d) => d !== day)
          : [...prev.completedDays, day].sort((a, b) => a - b),
      };
    });
  };

  const tabs: Array<{
    id: TabId;
    label: string;
    badge?: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "overview",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-3.5 h-3.5" />,
    },
    {
      id: "subject",
      label: "Subject Hub",
      badge: selectedSubjectId,
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: "syllabus",
      label: "Syllabus",
      badge: `${readiness.completedTopics}/74`,
      icon: <BookCheck className="w-3.5 h-3.5" />,
    },
    {
      id: "plan60",
      label: "60-Day Plan",
      badge: `${progress.completedDays.length}/60d`,
      icon: <CalendarDays className="w-3.5 h-3.5" />,
    },
    {
      id: "matrix",
      label: "Weightage & 25-Yr",
      icon: <BarChart3 className="w-3.5 h-3.5" />,
    },
    {
      id: "rankings",
      label: "Top Topics",
      icon: <Trophy className="w-3.5 h-3.5" />,
    },
    {
      id: "families",
      label: "Families",
      badge: "36",
      icon: <ListChecks className="w-3.5 h-3.5" />,
    },
    {
      id: "formulas",
      label: "Formula Wall",
      badge: `${readiness.masteredFormulasCount}/36`,
      icon: <Zap className="w-3.5 h-3.5" />,
    },
    {
      id: "roi",
      label: "ROI & Ease",
      icon: <Gauge className="w-3.5 h-3.5" />,
    },
    {
      id: "roadmap",
      label: "Roadmap",
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      id: "notes",
      label: "Notes",
      icon: <FileText className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100 transition-colors duration-200">
      {/* Clean Sticky Header (sticky on desktop/tablet; non-sticky on mobile so content isn't squeezed) */}
      <header className="md:sticky md:top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#070B14]/90 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6">
          {/* Top Brand + Utility Row */}
          <div className="flex items-center justify-between h-12 md:h-14 gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/20">
                <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="flex items-baseline gap-2.5 min-w-0">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  GATE CS Analytics
                </h1>
                <span className="hidden lg:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                  25-Year PYQ Intelligence · 2000–2025
                </span>
              </div>
            </div>

            {/* Right Controls: Live Readiness Pills + Theme Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setActiveTab("syllabus")}
                className="inline-flex md:hidden items-center gap-1 text-[10px] font-mono px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                title="View Syllabus Progress"
              >
                <strong>{readiness.marksUnlocked.toFixed(0)}m</strong>
              </button>

              <button
                onClick={() => setActiveTab("syllabus")}
                className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/15"
                title="View Syllabus Progress"
              >
                Ready: <strong>{readiness.marksUnlocked.toFixed(1)}/100m</strong> · Tier A{" "}
                <strong>
                  {readiness.tierACompleted}/{readiness.tierATotal}
                </strong>
              </button>

              <button
                onClick={() => setActiveTab("plan60")}
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 hover:bg-indigo-500/15"
                title="Open 60-Day Study Plan"
              >
                60d: <strong>{progress.completedDays.length}/60</strong>
              </button>

              <div
                role="group"
                aria-label="Theme switcher"
                className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/90 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-label="Switch to light theme"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all bg-white text-slate-900 shadow-sm dark:bg-transparent dark:text-slate-400 dark:shadow-none dark:hover:text-slate-200"
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500 dark:text-slate-400" />
                  <span className="hidden sm:inline">Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-label="Switch to dark theme"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all text-slate-500 hover:text-slate-900 dark:bg-slate-800 dark:text-white dark:shadow-sm"
                >
                  <Moon className="w-3.5 h-3.5 text-slate-500 dark:text-indigo-300" />
                  <span className="hidden sm:inline">Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Underline Navigation Strip */}
          <nav
            aria-label="Dashboard sections"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-200/60 dark:border-slate-800/60 -mx-1 px-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors border-b-2 ${
                    active
                      ? "border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-white"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        active
                          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200"
                          : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Direct 12-Subject Navbar Strip (1-Click Subject Access + Live % Tracking) */}
          <div
            aria-label="Subject-wise quick navigation"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-slate-200/50 dark:border-slate-800/50 py-1.5 -mx-1 px-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 pr-1 shrink-0">
              Subjects:
            </span>
            {rankedSubjects.map((s) => {
              const sum = getSubjectCompletion(s, computedTopics, progress);
              const isSubjectActive =
                activeTab === "subject" && selectedSubjectId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => handleInspectSubject(s.id)}
                  title={`${s.name} — ${formatNum(s.avgMarks, 1)} avg marks · ${sum.completionPct}% tracked`}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all border shrink-0 ${
                    isSubjectActive
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-slate-100/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-800 hover:border-indigo-400/60"
                  }`}
                >
                  <span>{s.shortName}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSubjectActive
                        ? "text-indigo-100"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {formatNum(s.avgMarks, 0)}m
                  </span>
                  {sum.completionPct > 0 && (
                    <span
                      className={`font-mono text-[10px] px-1 rounded ${
                        isSubjectActive
                          ? "bg-white/20 text-white"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {sum.completionPct}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-20 md:pb-6">
        {activeTab === "overview" && (
          <OverviewView
            subjects={computedSubjects}
            topics={computedTopics}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            progress={progress}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onToggleDayComplete={handleToggleDayComplete}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenSubjectHub={handleInspectSubject}
          />
        )}

        {activeTab === "subject" && (
          <SubjectDetailView
            subjects={computedSubjects}
            topics={computedTopics}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            progress={progress}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onToggleSubtopic={handleToggleSubtopic}
            onUpdateSubjectTracking={handleUpdateSubjectTracking}
            onToggleFamilyPracticed={handleToggleFamilyPracticed}
            onToggleFormulaMastered={handleToggleFormulaMastered}
            onMarkSubjectTierADone={handleMarkSubjectTierADone}
          />
        )}

        {activeTab === "syllabus" && (
          <SyllabusView
            subjects={computedSubjects}
            topics={computedTopics}
            progress={progress}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onToggleSubtopic={handleToggleSubtopic}
            onInspectSubject={handleInspectSubject}
          />
        )}

        {activeTab === "plan60" && (
          <SixtyDayPlanView
            topics={computedTopics}
            progress={progress}
            onUpdatePlanConfig={handleUpdatePlanConfig}
            onToggleDayComplete={handleToggleDayComplete}
            onInspectSubject={handleInspectSubject}
          />
        )}

        {activeTab === "matrix" && (
          <WeightageMatrixView
            subjects={computedSubjects}
            onInspectSubject={handleInspectSubject}
          />
        )}

        {activeTab === "rankings" && (
          <TopRankingsView
            subjects={computedSubjects}
            topics={computedTopics}
            onInspectSubject={handleInspectSubject}
          />
        )}

        {activeTab === "families" && <QuestionFamiliesView />}

        {activeTab === "formulas" && (
          <FormulaWallView
            subjects={computedSubjects}
            masteredFormulas={progress.masteredFormulas}
            onToggleFormulaMastered={handleToggleFormulaMastered}
            onInspectSubject={handleInspectSubject}
          />
        )}

        {activeTab === "roi" && (
          <RoiAnalysisView
            subjects={computedSubjects}
            assumptions={assumptions}
            onUpdateAssumptions={setAssumptions}
            onUpdateSubjectParam={handleUpdateSubjectParam}
            onResetAll={handleResetAll}
          />
        )}

        {activeTab === "roadmap" && (
          <RoadmapView
            roadmap={computedRoadmap}
            milestones={milestones}
            onUpdateMilestones={setMilestones}
          />
        )}

        {activeTab === "notes" && <NotesView />}
      </main>

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-xl px-1 py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          {(
            [
              {
                id: "overview",
                label: "Home",
                icon: <LayoutDashboard className="w-4 h-4" />,
              },
              {
                id: "subject",
                label: selectedSubjectId,
                icon: <Layers className="w-4 h-4" />,
              },
              {
                id: "syllabus",
                label: "Syllabus",
                icon: <BookCheck className="w-4 h-4" />,
              },
              {
                id: "plan60",
                label: "60-Day",
                icon: <CalendarDays className="w-4 h-4" />,
              },
              {
                id: "formulas",
                label: "Formulas",
                icon: <Zap className="w-4 h-4" />,
              },
            ] as Array<{ id: TabId; label: string; icon: React.ReactNode }>
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-semibold transition-colors ${
                  active
                    ? "text-indigo-600 dark:text-indigo-300 bg-indigo-500/10"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
