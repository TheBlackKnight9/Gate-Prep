"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookCheck,
  CalendarDays,
  Cloud,
  Compass,
  Cpu,
  FileText,
  Gauge,
  Layers,
  LayoutDashboard,
  ListChecks,
  Moon,
  RefreshCw,
  Sun,
  Trophy,
  User,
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
  generate60DayPlan,
  getDateAwarePlanStatus,
  getOverallReadiness,
  getSubjectCompletion,
} from "@/lib/studyPlanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AccountSyncDialog,
  AppSettingsPayload,
  AuthUser,
  CloudState,
} from "@/components/AccountSyncDialog";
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
  const [syllabusSubjectFilter, setSyllabusSubjectFilter] =
    useState<string>("ALL");
  const [subjectsInput, setSubjectsInput] = useState<SubjectData[]>(SUBJECTS);
  const [assumptions, setAssumptions] =
    useState<RoiAssumptions>(DEFAULT_ASSUMPTIONS);
  const [milestones, setMilestones] =
    useState<MilestoneTargets>(DEFAULT_MILESTONES);
  const [progress, setProgress] = useState<UserProgressState>(
    DEFAULT_USER_PROGRESS
  );
  const [hydrated, setHydrated] = useState(false);

  // Cloud auth & multi-device sync state
  const [dbConfigured, setDbConfigured] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "saving" | "synced" | "error"
  >("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const skipNextCloudSaveRef = useRef(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile Instagram-like swipe navigation state
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [slideAnim, setSlideAnim] = useState<{
    key: number;
    dir: "left" | "right";
  } | null>(null);
  const [swipeHint, setSwipeHint] = useState<{
    label: string;
    side: "left" | "right";
  } | null>(null);
  const touchSwipeRef = useRef<{
    x: number;
    y: number;
    time: number;
    locked: "x" | "y" | null;
  } | null>(null);

  const applyCloudState = useCallback((cloud: CloudState | null) => {
    if (!cloud) return;
    const hasProgress =
      cloud.progress && Object.keys(cloud.progress).length > 0;
    const hasSettings =
      cloud.settings && Object.keys(cloud.settings).length > 0;

    if (!hasProgress && !hasSettings) return;

    skipNextCloudSaveRef.current = true;

    if (hasProgress && cloud.progress) {
      const mergedConfig = {
        ...DEFAULT_USER_PROGRESS.planConfig,
        ...(cloud.progress.planConfig ?? {}),
      };
      setProgress({
        ...DEFAULT_USER_PROGRESS,
        ...cloud.progress,
        scopeAppliedV2: true,
        planConfig: mergedConfig,
      });
    }

    if (hasSettings && cloud.settings) {
      if (cloud.settings.assumptions) setAssumptions(cloud.settings.assumptions);
      if (cloud.settings.milestones) setMilestones(cloud.settings.milestones);
      if (
        Array.isArray(cloud.settings.subjectsInput) &&
        cloud.settings.subjectsInput.length === 12
      ) {
        setSubjectsInput(cloud.settings.subjectsInput);
      }
      if (cloud.settings.selectedSubjectId) {
        setSelectedSubjectId(cloud.settings.selectedSubjectId);
      }
    }

    if (cloud.updatedAt) {
      setLastSyncedAt(cloud.updatedAt);
    }
    setSyncStatus("synced");
  }, []);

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

  // Check active cloud session on mount
  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setDbConfigured(Boolean(data.dbConfigured));
        if (data.user) {
          setUser(data.user);
          applyCloudState(data.state ?? null);
        }
      } catch {
        // Offline or network error — localStorage remains active
      }
    })();
    return () => {
      active = false;
    };
  }, [hydrated, applyCloudState]);

  const pushToCloud = useCallback(
    async (
      prog: UserProgressState,
      settingsPayload: AppSettingsPayload
    ): Promise<void> => {
      setSyncStatus("saving");
      setSyncError(null);
      try {
        const res = await fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ progress: prog, settings: settingsPayload }),
          keepalive: true,
        });
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) {
            setUser(null);
            setSyncStatus("idle");
            return;
          }
          setSyncStatus("error");
          setSyncError(data?.error || "Failed to save progress.");
          return;
        }
        setSyncStatus("synced");
        setLastSyncedAt(data.updatedAt ?? new Date().toISOString());
      } catch {
        setSyncStatus("error");
        setSyncError("Network error while syncing.");
      }
    },
    []
  );

  const pullFromCloud = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch("/api/progress", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.state) {
        applyCloudState(data.state);
      }
    } catch {
      // Ignore transient network errors on pull
    }
  }, [applyCloudState]);

  // Auto-sync progress & settings to Postgres whenever modified while signed in
  useEffect(() => {
    if (!hydrated || !user) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }

    const settingsPayload: AppSettingsPayload = {
      assumptions,
      milestones,
      subjectsInput,
      selectedSubjectId,
    };

    setSyncStatus("saving");
    syncTimerRef.current = setTimeout(() => {
      void pushToCloud(progress, settingsPayload);
    }, 600);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [
    hydrated,
    user,
    progress,
    assumptions,
    milestones,
    subjectsInput,
    selectedSubjectId,
    pushToCloud,
  ]);

  // Refresh from cloud when switching back to this device/tab
  useEffect(() => {
    if (!user) return;
    const handleFocus = () => {
      if (syncStatus === "saving") return;
      void pullFromCloud();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [user, syncStatus, pullFromCloud]);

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

  const studyPlan = useMemo(
    () => generate60DayPlan(progress.planConfig),
    [progress.planConfig]
  );

  const dateStatus = useMemo(
    () => getDateAwarePlanStatus(studyPlan, progress),
    [studyPlan, progress]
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

  const handleToggleDayGa = (day: number) => {
    setProgress((prev) => {
      const current = prev.completedGaDays ?? [];
      const exists = current.includes(day);
      return {
        ...prev,
        completedGaDays: exists
          ? current.filter((d) => d !== day)
          : [...current, day].sort((a, b) => a - b),
      };
    });
  };

  const handleToggleDayDrill = (day: number) => {
    setProgress((prev) => {
      const current = prev.completedDrillDays ?? [];
      const exists = current.includes(day);
      return {
        ...prev,
        completedDrillDays: exists
          ? current.filter((d) => d !== day)
          : [...current, day].sort((a, b) => a - b),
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

  const mobileDockTabs: Array<{
    id: TabId;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "overview",
      label: "Home",
      icon: <LayoutDashboard className="size-4" />,
    },
    {
      id: "subject",
      label: selectedSubjectId,
      icon: <Layers className="size-4" />,
    },
    {
      id: "syllabus",
      label: "Syllabus",
      icon: <BookCheck className="size-4" />,
    },
    {
      id: "plan60",
      label: "60-Day",
      icon: <CalendarDays className="size-4" />,
    },
    {
      id: "formulas",
      label: "Formulas",
      icon: <Zap className="size-4" />,
    },
  ];

  const swipeSequence = useMemo(() => {
    const inDock = mobileDockTabs.some((t) => t.id === activeTab);
    return inDock
      ? mobileDockTabs.map((t) => ({ id: t.id, label: t.label }))
      : tabs.map((t) => ({ id: t.id, label: t.label }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedSubjectId, readiness.completedTopics, progress.completedDays.length, readiness.masteredFormulasCount]);

  const switchMobileTab = useCallback(
    (nextId: TabId, dir: "left" | "right") => {
      setActiveTab(nextId);
      setSlideAnim((prev) => ({ key: (prev?.key ?? 0) + 1, dir }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const shouldIgnoreSwipeStart = (
    target: EventTarget | null,
    container: HTMLElement
  ): boolean => {
    let el = target as HTMLElement | null;
    while (el && el !== container) {
      const tag = el.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "OPTION"
      ) {
        return true;
      }
      if (
        el.getAttribute("data-no-swipe") === "true" ||
        el.classList.contains("recharts-wrapper")
      ) {
        return true;
      }
      const style = window.getComputedStyle(el);
      if (
        (style.overflowX === "auto" || style.overflowX === "scroll") &&
        el.scrollWidth > el.clientWidth + 2
      ) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const handleMainTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (window.innerWidth >= 768 || e.touches.length !== 1) return;
    if (shouldIgnoreSwipeStart(e.target, e.currentTarget)) {
      touchSwipeRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchSwipeRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
      locked: null,
    };
  };

  const handleMainTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const st = touchSwipeRef.current;
    if (!st || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - st.x;
    const dy = touch.clientY - st.y;

    if (st.locked === null) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.25) {
        st.locked = "x";
        setIsSwiping(true);
      } else {
        st.locked = "y";
        return;
      }
    }

    if (st.locked !== "x") return;

    const currentIdx = swipeSequence.findIndex((t) => t.id === activeTab);
    const targetIdx = dx < 0 ? currentIdx + 1 : currentIdx - 1;
    const targetTab =
      targetIdx >= 0 && targetIdx < swipeSequence.length
        ? swipeSequence[targetIdx]
        : null;

    const damped = targetTab
      ? Math.max(-140, Math.min(140, dx * 0.65))
      : Math.max(-44, Math.min(44, dx * 0.22));
    setDragOffsetX(damped);

    if (targetTab && Math.abs(dx) > 28) {
      setSwipeHint({
        label: targetTab.label,
        side: dx < 0 ? "right" : "left",
      });
    } else {
      setSwipeHint(null);
    }
  };

  const handleMainTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const st = touchSwipeRef.current;
    touchSwipeRef.current = null;
    if (!st || st.locked !== "x") {
      setIsSwiping(false);
      setDragOffsetX(0);
      setSwipeHint(null);
      return;
    }

    const touch = e.changedTouches[0];
    const dx = touch.clientX - st.x;
    const elapsed = Math.max(1, Date.now() - st.time);
    const velocity = Math.abs(dx) / elapsed;

    const currentIdx = swipeSequence.findIndex((t) => t.id === activeTab);
    const targetIdx = dx < 0 ? currentIdx + 1 : currentIdx - 1;
    const targetTab =
      targetIdx >= 0 && targetIdx < swipeSequence.length
        ? swipeSequence[targetIdx]
        : null;

    setIsSwiping(false);
    setDragOffsetX(0);
    setSwipeHint(null);

    if (
      targetTab &&
      (Math.abs(dx) > 64 || (velocity > 0.45 && Math.abs(dx) > 28))
    ) {
      switchMobileTab(targetTab.id, dx < 0 ? "right" : "left");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
      {/* Clean Sticky Header (sticky on desktop/tablet; non-sticky on mobile so content isn't squeezed) */}
      <header className="md:sticky md:top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6">
          {/* Top Brand + Utility Row */}
          <div className="flex items-center justify-between h-12 md:h-14 gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <Cpu className="size-3.5 sm:size-4" />
              </div>
              <div className="flex items-baseline gap-2.5 min-w-0">
                <h1 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
                  GATE CS Analytics
                </h1>
                <span className="hidden lg:inline text-xs text-muted-foreground truncate">
                  25-Year PYQ Intelligence · 2000–2025
                </span>
              </div>
            </div>

            {/* Right Controls: Live Readiness Pills + Theme Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Button
                variant="outline"
                size="xs"
                onClick={() => setActiveTab("plan60")}
                className="inline-flex sm:hidden items-center gap-1 font-mono"
                title="Open 60-Day Study Plan"
              >
                <span>D{dateStatus.presentDayNumber}</span>
                {dateStatus.missedDays.length > 0 && (
                  <span className="text-rose-500 font-bold">
                    +{dateStatus.missedDays.length}
                  </span>
                )}
              </Button>

              <Button
                variant="outline"
                size="xs"
                onClick={() => setActiveTab("syllabus")}
                className="inline-flex md:hidden font-mono"
                title="View Syllabus Progress"
              >
                <strong>{readiness.marksUnlocked.toFixed(0)}m</strong>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("syllabus")}
                className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono"
                title="View Syllabus Progress"
              >
                <span className="text-muted-foreground">Ready:</span>
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {readiness.marksUnlocked.toFixed(1)}/100m
                </strong>
                <span className="text-muted-foreground">· Tier A</span>
                <strong>
                  {readiness.tierACompleted}/{readiness.tierATotal}
                </strong>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("plan60")}
                className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono"
                title="Open 60-Day Study Plan"
              >
                <span>Day {dateStatus.presentDayNumber}/60</span>
                <span className="text-muted-foreground">·</span>
                <span>{dateStatus.todayDisplayDate}</span>
                {dateStatus.missedDays.length > 0 && (
                  <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                    +{dateStatus.missedDays.length} missed
                  </Badge>
                )}
              </Button>

              <Button
                variant={user ? "secondary" : "outline"}
                size="xs"
                onClick={() => setAccountDialogOpen(true)}
                className="sm:h-7 sm:px-2.5 inline-flex items-center gap-1.5 text-[11px]"
                title={
                  user
                    ? `Signed in as @${user.username} (${syncStatus})`
                    : "Sign in or create account to sync across devices"
                }
              >
                {user ? (
                  <>
                    {syncStatus === "saving" ? (
                      <RefreshCw className="size-3 animate-spin" />
                    ) : (
                      <Cloud
                        className={cn(
                          "size-3",
                          syncStatus === "error"
                            ? "text-destructive"
                            : "text-emerald-500"
                        )}
                      />
                    )}
                    <span className="max-w-[72px] sm:max-w-[110px] truncate font-medium">
                      @{user.username}
                    </span>
                  </>
                ) : (
                  <>
                    <User className="size-3" />
                    <span className="hidden sm:inline">Sign In</span>
                  </>
                )}
              </Button>

              <div
                role="group"
                aria-label="Theme switcher"
                className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-label="Switch to light theme"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all bg-background text-foreground shadow-sm dark:bg-transparent dark:text-muted-foreground dark:shadow-none dark:hover:text-foreground"
                >
                  <Sun className="size-3.5 text-amber-500 dark:text-muted-foreground" />
                  <span className="hidden sm:inline">Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-label="Switch to dark theme"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all text-muted-foreground hover:text-foreground dark:bg-background dark:text-foreground dark:shadow-sm"
                >
                  <Moon className="size-3.5 text-muted-foreground dark:text-foreground" />
                  <span className="hidden sm:inline">Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Underline Navigation Strip */}
          <nav
            aria-label="Dashboard sections"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-border/70 -mx-1 px-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors border-b-2",
                    active
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={cn(
                        "text-[10px] font-mono px-1.5 py-0.2 rounded-full",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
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
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-border/60 py-1.5 -mx-1 px-1"
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground pr-1 shrink-0">
              Subjects:
            </span>
            {rankedSubjects.map((s) => {
              const sum = getSubjectCompletion(s, computedTopics, progress);
              const isSubjectActive =
                activeTab === "syllabus"
                  ? syllabusSubjectFilter === s.shortName
                  : activeTab === "subject" && selectedSubjectId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    if (activeTab === "syllabus") {
                      setSyllabusSubjectFilter((prev) =>
                        prev === s.shortName ? "ALL" : s.shortName
                      );
                    } else {
                      handleInspectSubject(s.id);
                    }
                  }}
                  title={
                    activeTab === "syllabus"
                      ? `Filter syllabus to ${s.name}`
                      : `${s.name} — ${formatNum(s.avgMarks, 1)} avg marks · ${sum.completionPct}% tracked`
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all border shrink-0",
                    isSubjectActive
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-muted/50 text-foreground border-border hover:bg-muted"
                  )}
                >
                  <span>{s.shortName}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      isSubjectActive
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}
                  >
                    {formatNum(s.avgMarks, 0)}m
                  </span>
                  {sum.completionPct > 0 && (
                    <span
                      className={cn(
                        "font-mono text-[10px] px-1 rounded",
                        isSubjectActive
                          ? "bg-background/20 text-primary-foreground"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      )}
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

      {/* Main Content Area (with Instagram-like horizontal swipe on mobile only) */}
      <main
        onTouchStart={handleMainTouchStart}
        onTouchMove={handleMainTouchMove}
        onTouchEnd={handleMainTouchEnd}
        onTouchCancel={handleMainTouchEnd}
        className="relative flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-3 sm:py-6 pb-24 md:pb-6 touch-pan-y md:touch-auto overflow-x-clip"
      >
        {/* Subtle edge preview pill while swiping on mobile */}
        {swipeHint && (
          <div
            className={cn(
              "md:hidden fixed top-1/2 -translate-y-1/2 z-40 pointer-events-none px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-lg border border-border/50",
              swipeHint.side === "right" ? "right-3" : "left-3"
            )}
          >
            {swipeHint.side === "left" ? `← ${swipeHint.label}` : `${swipeHint.label} →`}
          </div>
        )}

        <div
          key={slideAnim ? `${activeTab}-${slideAnim.key}` : activeTab}
          style={
            dragOffsetX !== 0
              ? {
                  transform: `translate3d(${dragOffsetX}px, 0, 0)`,
                  opacity: Math.max(0.72, 1 - Math.abs(dragOffsetX) / 420),
                }
              : undefined
          }
          className={cn(
            !isSwiping && "transition-[transform,opacity] duration-200 ease-out",
            slideAnim?.dir === "right" && "animate-mobile-slide-right",
            slideAnim?.dir === "left" && "animate-mobile-slide-left"
          )}
        >
        {activeTab === "overview" && (
          <OverviewView
            subjects={computedSubjects}
            topics={computedTopics}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            progress={progress}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onToggleDayComplete={handleToggleDayComplete}
            onToggleDayGa={handleToggleDayGa}
            onToggleDayDrill={handleToggleDayDrill}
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
            subjectFilter={syllabusSubjectFilter}
            onSubjectFilterChange={setSyllabusSubjectFilter}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onToggleSubtopic={handleToggleSubtopic}
          />
        )}

        {activeTab === "plan60" && (
          <SixtyDayPlanView
            topics={computedTopics}
            progress={progress}
            onUpdatePlanConfig={handleUpdatePlanConfig}
            onToggleDayComplete={handleToggleDayComplete}
            onToggleSubtopic={handleToggleSubtopic}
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
        </div>
      </main>

      <AccountSyncDialog
        open={accountDialogOpen}
        onOpenChange={setAccountDialogOpen}
        dbConfigured={dbConfigured}
        user={user}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        syncError={syncError}
        currentState={{
          progress,
          settings: {
            assumptions,
            milestones,
            subjectsInput,
            selectedSubjectId,
          },
        }}
        onAuthSuccess={(authedUser, cloudState) => {
          setUser(authedUser);
          applyCloudState(cloudState);
        }}
        onSignedOut={() => {
          setUser(null);
          setSyncStatus("idle");
          setLastSyncedAt(null);
          setSyncError(null);
        }}
        onManualPush={() =>
          pushToCloud(progress, {
            assumptions,
            milestones,
            subjectsInput,
            selectedSubjectId,
          })
        }
        onManualPull={pullFromCloud}
      />

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md shadow-lg px-1 py-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-0.5">
          {mobileDockTabs.map((item, idx) => {
            const active = activeTab === item.id;
            const currentIdx = mobileDockTabs.findIndex(
              (m) => m.id === activeTab
            );
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === activeTab) {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    return;
                  }
                  const dir =
                    currentIdx !== -1 && idx < currentIdx ? "left" : "right";
                  switchMobileTab(item.id, dir);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-xl text-[9.5px] sm:text-[10px] font-semibold transition-colors min-w-0",
                  active
                    ? "text-foreground bg-muted"
                    : "text-muted-foreground"
                )}
              >
                {item.icon}
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
