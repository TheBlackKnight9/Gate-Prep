"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { YEARS } from "@/data/gateData";
import {
  FIVE_THINGS_TO_KNOW,
  TWENTY_FIVE_YEAR_STATS,
} from "@/data/gateExtendedData";
import {
  ComputedSubject,
  ComputedTopic,
  formatNum,
} from "@/lib/gateCalculations";
import {
  TopicProgress,
  UserProgressState,
  generate60DayPlan,
  getDateAwarePlanStatus,
  getOverallReadiness,
  getSubjectCompletion,
  getTopicProgress,
} from "@/lib/studyPlanner";
import {
  CategoryBadge,
  DifficultyDots,
  TierBadge,
  TrendBadge,
} from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface OverviewViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
  progress: UserProgressState;
  onUpdateTopicProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  onToggleDayComplete: (day: number) => void;
  onToggleDayGa: (day: number) => void;
  onToggleDayDrill: (day: number) => void;
  onNavigateTab: (
    tab: "subject" | "syllabus" | "plan60" | "formulas"
  ) => void;
  onOpenSubjectHub: (subjectId: string) => void;
}

const TOPIC_COLORS = [
  "#6366f1",
  "#10b981",
  "#06b6d4",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#3b82f6",
];

export function OverviewView({
  subjects,
  topics,
  selectedSubjectId,
  onSelectSubject,
  progress,
  onUpdateTopicProgress,
  onToggleDayComplete,
  onToggleDayGa,
  onToggleDayDrill,
  onNavigateTab,
  onOpenSubjectHub,
}: OverviewViewProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [now, setNow] = React.useState<Date>(() => new Date());

  // Refresh current date automatically on focus or minute tick
  React.useEffect(() => {
    const syncNow = () => setNow(new Date());
    const interval = setInterval(syncNow, 60_000);
    window.addEventListener("focus", syncNow);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", syncNow);
    };
  }, []);

  const selected =
    subjects.find((s) => s.id === selectedSubjectId) ??
    subjects.find((s) => s.id === "COA") ??
    subjects[0];

  const subjectTopics = topics
    .filter((t) => t.subjectName === selected.name)
    .sort((a, b) => b.estMarksPerYear - a.estMarksPerYear);

  const plan = React.useMemo(
    () => generate60DayPlan(progress.planConfig),
    [progress.planConfig]
  );

  const dateStatus = React.useMemo(
    () => getDateAwarePlanStatus(plan, progress, now),
    [plan, progress, now]
  );

  const todayPlan = dateStatus.presentDayTask;
  const missedDays = dateStatus.missedDays;
  const readiness = React.useMemo(
    () => getOverallReadiness(subjects, topics, progress),
    [subjects, topics, progress]
  );

  const topicMap = React.useMemo(
    () => new Map(topics.map((t) => [t.id, t])),
    [topics]
  );

  const todayTopics = React.useMemo(() => {
    const uniqueIds = Array.from(new Set(todayPlan.topicIds));
    return uniqueIds
      .map((id) => topicMap.get(id))
      .filter((t): t is ComputedTopic => Boolean(t));
  }, [topicMap, todayPlan.topicIds]);

  // Deduplicated missed-day topics (excluding ones already listed in Today)
  const missedDayGroups = React.useMemo(() => {
    const seenTopicIds = new Set(todayTopics.map((t) => t.id));
    return missedDays.map((md) => {
      const uniqueDayTopics: ComputedTopic[] = [];
      for (const tid of md.topicIds) {
        if (seenTopicIds.has(tid)) continue;
        const topic = topicMap.get(tid);
        if (topic) {
          seenTopicIds.add(tid);
          uniqueDayTopics.push(topic);
        }
      }
      return { dayTask: md, topics: uniqueDayTopics };
    });
  }, [missedDays, todayTopics, topicMap]);

  const hasTodayGa = todayPlan.subjectId !== "GA" && Boolean(todayPlan.dailyGaTask);
  const isTodayGaDone = (progress.completedGaDays ?? []).includes(todayPlan.day);
  const isTodayDrillDone = (progress.completedDrillDays ?? []).includes(todayPlan.day);
  const isTodayDone = progress.completedDays.includes(todayPlan.day);

  // Compute live checklist completion count across Today + carried-over missed targets
  const checklistStats = React.useMemo(() => {
    let total = todayTopics.length + (hasTodayGa ? 1 : 0) + 1; // +1 for drill/mock
    let done = 0;
    for (const t of todayTopics) {
      const st = getTopicProgress(progress, t.id).status;
      if (st === "completed" || st === "revised") done += 1;
    }
    if (hasTodayGa && isTodayGaDone) done += 1;
    if (isTodayDrillDone) done += 1;

    for (const grp of missedDayGroups) {
      total += 1 + grp.topics.length;
      if (progress.completedDays.includes(grp.dayTask.day)) done += 1;
      for (const t of grp.topics) {
        const st = getTopicProgress(progress, t.id).status;
        if (st === "completed" || st === "revised") done += 1;
      }
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [
    todayTopics,
    hasTodayGa,
    isTodayGaDone,
    isTodayDrillDone,
    missedDayGroups,
    progress,
  ]);

  const selectedSummary = getSubjectCompletion(selected, topics, progress);

  // Dashboard Top KPIs (computed dynamically)
  const coreSubjects = subjects.filter((s) => s.isCoreCS);
  const biggestCore = [...coreSubjects].sort(
    (a, b) => b.avgMarks - a.avgMarks
  )[0];
  const bestRoiCore = [...coreSubjects].sort((a, b) => b.roi - a.roi)[0];
  const top5Marks = [...subjects]
    .sort((a, b) => b.avgMarks - a.avgMarks)
    .slice(0, 5)
    .reduce((acc, s) => acc + s.avgMarks, 0);

  const quickWins = subjects.filter((s) => s.category === "Quick Win");
  const quickWinMarks = quickWins.reduce((acc, s) => acc + s.avgMarks, 0);
  const quickWinHours = quickWins.reduce((acc, s) => acc + s.prepHours, 0);
  const tierACount = topics.filter((t) => t.tier === "A").length;

  const yearSeries = YEARS.map((y) => ({
    year: String(y),
    marks: selected.marks[y],
  }));

  const comparisonData = [...subjects]
    .sort((a, b) => b.avgMarks - a.avgMarks)
    .map((s) => ({
      id: s.id,
      name: s.shortName,
      avgMarks: Number(s.avgMarks.toFixed(2)),
      isSelected: s.id === selected.id,
    }));

  const topicChartData = subjectTopics.map((t, i) => ({
    name: t.topic.split(":")[0],
    fullName: t.topic,
    marks: Number(t.estMarksPerYear.toFixed(2)),
    sharePct: Number((t.shareOfSubject * 100).toFixed(0)),
    color: TOPIC_COLORS[i % TOPIC_COLORS.length],
  }));

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* TOP ROW: 40% Left Today's Target (shadcn Checkbox List) + 60% Right 25-Year Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-5 items-stretch">
        {/* LEFT (40%): TODAY'S TARGET — shadcn Checkbox Checklist */}
        <Card className="flex flex-col justify-between py-0">
          <CardHeader className="px-3.5 pt-3.5 pb-3 sm:px-5 sm:pt-4 border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 w-full col-span-2">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">
                  Today&apos;s Target
                </CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {missedDays.length > 0 && (
                  <Badge
                    variant="destructive"
                    className="font-mono text-[10px] h-5"
                    title="Unticked previous days automatically added to today on Dashboard"
                  >
                    +{missedDays.length} missed
                  </Badge>
                )}
                <Badge variant="secondary" className="font-mono text-[11px] h-5">
                  {dateStatus.isBeforeStart
                    ? `Starts in ${dateStatus.daysUntilStart}d`
                    : `Day ${dateStatus.presentDayNumber}/60 · ${dateStatus.todayDisplayDate}`}
                </Badge>
              </div>
            </div>

            <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1.5">
              <button
                onClick={() => onOpenSubjectHub(todayPlan.subjectId)}
                className="inline-flex items-center gap-1.5 text-base font-semibold text-foreground hover:text-muted-foreground transition-colors"
              >
                <span>{todayPlan.subjectShort}</span>
                <ArrowRight className="size-3.5 text-muted-foreground" />
              </button>
              <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground tabular-nums">
                <span>
                  Pace: {readiness.marksUnlocked.toFixed(1)}/{dateStatus.expectedMarksByToday}m
                </span>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {todayPlan.targetHours}h
                </Badge>
              </div>
            </div>

            <div className="col-span-2 flex items-center gap-2.5 pt-1">
              <Progress value={checklistStats.pct} className="h-1.5 flex-1" />
              <span className="text-[11px] font-mono text-muted-foreground tabular-nums shrink-0">
                {checklistStats.done}/{checklistStats.total} ticked
              </span>
            </div>
          </CardHeader>

          <CardContent className="px-3 py-2.5 sm:px-4 sm:py-3 flex-1">
            <ScrollArea className={cn(missedDayGroups.length > 0 ? "max-h-[320px] sm:h-[280px] pr-1.5 sm:pr-2" : "")}>
              <div className="flex flex-col gap-3">
                {/* Today's Checklist Group */}
                <div className="rounded-lg border border-border bg-background/60 divide-y divide-border">
                  {todayTopics.map((t) => {
                    const tp = getTopicProgress(progress, t.id);
                    const done = tp.status === "completed" || tp.status === "revised";
                    const checkId = `today-topic-${t.id}`;
                    return (
                      <label
                        key={t.id}
                        htmlFor={checkId}
                        className={cn(
                          "flex items-center justify-between gap-3 px-3 py-3 sm:py-2.5 min-h-[44px] sm:min-h-0 cursor-pointer transition-colors hover:bg-muted/50",
                          done && "bg-muted/30"
                        )}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Checkbox
                            id={checkId}
                            checked={done}
                            onCheckedChange={() =>
                              onUpdateTopicProgress(t.id, {
                                status: done ? "not_started" : "completed",
                              })
                            }
                            className="mt-0.5"
                          />
                          <Label
                            htmlFor={checkId}
                            className={cn(
                              "text-xs font-medium leading-snug cursor-pointer",
                              done
                                ? "line-through text-muted-foreground"
                                : "text-foreground"
                            )}
                          >
                            {t.topic}
                          </Label>
                        </div>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] shrink-0 text-muted-foreground"
                        >
                          Tier {t.tier}
                        </Badge>
                      </label>
                    );
                  })}

                  {/* Daily GA Checkbox */}
                  {hasTodayGa && (
                    <div
                      className={cn(
                        "flex items-center justify-between gap-2 px-3 py-3 sm:py-2.5 min-h-[44px] sm:min-h-0 transition-colors hover:bg-muted/50",
                        isTodayGaDone && "bg-muted/30"
                      )}
                    >
                      <label
                        htmlFor={`today-ga-${todayPlan.day}`}
                        className="flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer"
                      >
                        <Checkbox
                          id={`today-ga-${todayPlan.day}`}
                          checked={isTodayGaDone}
                          onCheckedChange={() => onToggleDayGa(todayPlan.day)}
                          className="mt-0.5"
                        />
                        <span
                          className={cn(
                            "text-xs font-medium leading-snug",
                            isTodayGaDone
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          )}
                        >
                          {todayPlan.dailyGaTask.replace(/^\d+m\s*GA:\s*/i, "")}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => onOpenSubjectHub("GA")}
                        title="Open General Aptitude in Subject Hub"
                        className="inline-flex items-center gap-1 shrink-0"
                      >
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300"
                        >
                          + GA
                        </Badge>
                      </button>
                    </div>
                  )}

                  {/* Daily Drill / Mock Checkbox */}
                  <label
                    htmlFor={`today-drill-${todayPlan.day}`}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3 py-3 sm:py-2.5 min-h-[44px] sm:min-h-0 cursor-pointer transition-colors hover:bg-muted/50",
                      isTodayDrillDone && "bg-muted/30"
                    )}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Checkbox
                        id={`today-drill-${todayPlan.day}`}
                        checked={isTodayDrillDone}
                        onCheckedChange={() => onToggleDayDrill(todayPlan.day)}
                        className="mt-0.5"
                      />
                      <span
                        className={cn(
                          "text-xs font-medium leading-snug",
                          isTodayDrillDone
                            ? "line-through text-muted-foreground"
                            : "text-foreground"
                        )}
                      >
                        {todayPlan.drillOrMockTask}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="font-mono text-[10px] shrink-0 text-muted-foreground"
                    >
                      {todayPlan.isMockDay ? "Mock" : "Drill"}
                    </Badge>
                  </label>
                </div>

                {/* Carried-Over Missed Day Targets (Added to Today on Dashboard ONLY) */}
                {missedDayGroups.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Missed Targets Carried to Today
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        Dashboard catch-up
                      </span>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/25 divide-y divide-border">
                      {missedDayGroups.map(({ dayTask, topics: missedTopics }) => {
                        const dayChecked = progress.completedDays.includes(dayTask.day);
                        const dayCheckId = `missed-day-${dayTask.day}`;
                        return (
                          <div key={dayTask.day} className="flex flex-col">
                            {/* Missed Day Master Checkbox */}
                            <label
                              htmlFor={dayCheckId}
                              className="flex items-center justify-between gap-2 px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <Checkbox
                                  id={dayCheckId}
                                  checked={dayChecked}
                                  onCheckedChange={() =>
                                    onToggleDayComplete(dayTask.day)
                                  }
                                  className="mt-0.5"
                                />
                                <div className="min-w-0">
                                  <div
                                    className={cn(
                                      "text-xs font-semibold leading-snug",
                                      dayChecked
                                        ? "line-through text-muted-foreground"
                                        : "text-foreground"
                                    )}
                                  >
                                    {dayTask.subjectShort}: {dayTask.title}
                                  </div>
                                  <div className="text-[10px] font-mono text-muted-foreground mt-0.5">
                                    Missed from Day {dayTask.day} ({dayTask.displayDate})
                                  </div>
                                </div>
                              </div>
                              <Badge
                                variant="secondary"
                                className="font-mono text-[10px] shrink-0"
                              >
                                Day {dayTask.day}
                              </Badge>
                            </label>

                            {/* Missed Topics under that Day */}
                            {missedTopics.length > 0 && (
                              <div className="border-t border-border/60 bg-background/40 divide-y divide-border/50">
                                {missedTopics.map((t) => {
                                  const tp = getTopicProgress(progress, t.id);
                                  const tDone =
                                    tp.status === "completed" || tp.status === "revised";
                                  const tCheckId = `missed-topic-${dayTask.day}-${t.id}`;
                                  return (
                                    <label
                                      key={t.id}
                                      htmlFor={tCheckId}
                                      className="flex items-center justify-between gap-2 pl-6 sm:pl-8 pr-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 cursor-pointer hover:bg-muted/40 transition-colors"
                                    >
                                      <div className="flex items-start gap-2.5 min-w-0">
                                        <Checkbox
                                          id={tCheckId}
                                          checked={tDone}
                                          onCheckedChange={() =>
                                            onUpdateTopicProgress(t.id, {
                                              status: tDone ? "not_started" : "completed",
                                            })
                                          }
                                          className="mt-0.5"
                                        />
                                        <span
                                          className={cn(
                                            "text-xs leading-snug",
                                            tDone
                                              ? "line-through text-muted-foreground"
                                              : "text-foreground/90"
                                          )}
                                        >
                                          {t.topic}
                                        </span>
                                      </div>
                                      <Badge
                                        variant="outline"
                                        className="font-mono text-[10px] shrink-0 text-muted-foreground"
                                      >
                                        Tier {t.tier}
                                      </Badge>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="px-3.5 sm:px-5 justify-between gap-2 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab("plan60")}
              className="text-xs text-muted-foreground hover:text-foreground px-2"
            >
              60-Day Plan
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              size="sm"
              variant={isTodayDone ? "secondary" : "default"}
              onClick={() => onToggleDayComplete(todayPlan.day)}
              className="flex-1 sm:flex-initial"
            >
              <CheckCircle2 data-icon="inline-start" />
              {isTodayDone
                ? `Day ${todayPlan.day} Done`
                : `Mark Day ${todayPlan.day} Done`}
            </Button>
          </CardFooter>
        </Card>

        {/* RIGHT (60%): 25-YEAR DECODED STATS + 5 THINGS TO KNOW */}
        <Card className="flex flex-col justify-between py-4">
          <CardHeader className="pb-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 col-span-2">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="size-4 text-emerald-500" />
                  25 Years of GATE CS Decoded ({TWENTY_FIVE_YEAR_STATS.yearsSpan})
                </CardTitle>
                <CardDescription className="mt-0.5">
                  {TWENTY_FIVE_YEAR_STATS.totalQuestionsAnalyzed} questions analyzed ·{" "}
                  {TWENTY_FIVE_YEAR_STATS.questionsPerPaper} Qs /{" "}
                  {TWENTY_FIVE_YEAR_STATS.totalMarks} marks ·{" "}
                  {TWENTY_FIVE_YEAR_STATS.tierAConcepts}/
                  {TWENTY_FIVE_YEAR_STATS.groupedConcepts} Tier A ·{" "}
                  {TWENTY_FIVE_YEAR_STATS.repeatFamilies} families ·{" "}
                  {TWENTY_FIVE_YEAR_STATS.formulasCount} cold formulas
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateTab("formulas")}
                className="text-xs text-muted-foreground hover:text-foreground shrink-0 self-start sm:self-center"
              >
                Formula Wall
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {FIVE_THINGS_TO_KNOW.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-muted/40 border border-border p-3"
                >
                  <div className="text-xs font-semibold text-foreground">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {item.metric}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5 Executive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
        <Card size="sm" className="p-3 sm:p-4 gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>Biggest Core-CS</span>
            <Flame className="size-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            {biggestCore.shortName}
          </div>
          <div className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
            <span className="text-foreground font-semibold">
              {formatNum(biggestCore.avgMarks, 1)}
            </span>{" "}
            marks / year on average
          </div>
        </Card>

        <Card size="sm" className="p-3 sm:p-4 gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>Top-5 Subjects</span>
            <Award className="size-4 text-cyan-500 dark:text-cyan-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
            {formatNum(top5Marks, 1)}
            <span className="text-xs sm:text-sm font-normal text-muted-foreground ml-1">/ 100</span>
          </div>
          <div className="text-[11px] sm:text-xs text-muted-foreground">
            marks from just 5 subjects
          </div>
        </Card>

        <Card size="sm" className="p-3 sm:p-4 gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>Quick-Win Marks</span>
            <Zap className="size-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
            {formatNum(quickWinMarks, 1)}
          </div>
          <div className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
            in only{" "}
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {quickWinHours}
            </span>{" "}
            study hours
          </div>
        </Card>

        <Card size="sm" className="p-3 sm:p-4 gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>Evergreen Topics</span>
            <Layers className="size-4 text-teal-500 dark:text-teal-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
            {tierACount}
            <span className="text-xs sm:text-sm font-normal text-muted-foreground ml-1">
              / {topics.length}
            </span>
          </div>
          <div className="text-[11px] sm:text-xs text-muted-foreground">
            Tier A concepts appear almost every year
          </div>
        </Card>

        <Card size="sm" className="col-span-2 lg:col-span-1 p-3 sm:p-4 gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>Best Core ROI</span>
            <TrendingUp className="size-4 text-amber-500 dark:text-amber-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground">
            {bestRoiCore.shortName}
          </div>
          <div className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              {bestRoiCore.roi.toFixed(2)}
            </span>{" "}
            marks per 10 prep-hours
          </div>
        </Card>
      </div>

      {/* Subject Selector Bar */}
      <Card className="p-4 sm:p-5 gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="size-3.5 text-indigo-500 dark:text-indigo-400" />
              Interactive Subject Selector · {selectedSummary.completionPct}% Tracked
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-semibold tracking-tight text-foreground">
              {selected.name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Button size="sm" className="w-full sm:w-auto" onClick={() => onOpenSubjectHub(selected.id)}>
              Open &amp; Track {selected.shortName}
              <ArrowRight data-icon="inline-end" />
            </Button>

            <label
              htmlFor="subject-select"
              className="text-xs text-muted-foreground whitespace-nowrap"
            >
              Jump to:
            </label>
            <select
              id="subject-select"
              value={selected.id}
              onChange={(e) => onSelectSubject(e.target.value)}
              className="h-9 sm:h-8 flex-1 sm:flex-initial rounded-lg bg-background border border-input px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id} className="bg-popover text-popover-foreground">
                  #{s.rank} · {s.name} ({formatNum(s.avgMarks, 1)}m)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Pills */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 gap-2">
          {subjects.map((s) => {
            const active = s.id === selected.id;
            const sum = getSubjectCompletion(s, topics, progress);
            return (
              <button
                key={s.id}
                onClick={() => onSelectSubject(s.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border shrink-0 whitespace-nowrap",
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-muted/50 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                )}
              >
                {s.shortName}
                <span className="ml-1.5 text-[11px] opacity-75 font-mono tabular-nums">
                  {formatNum(s.avgMarks, 1)}m
                </span>
                {sum.completionPct > 0 && (
                  <span
                    className={cn(
                      "ml-1.5 text-[10px] font-mono",
                      active
                        ? "text-emerald-300 dark:text-emerald-700"
                        : "text-emerald-600 dark:text-emerald-400"
                    )}
                  >
                    ({sum.completionPct}%)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Snapshot + Trend Chart + Topic Share */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Subject Snapshot */}
        <Card className="xl:col-span-4 p-5 justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Subject Snapshot
              </h3>
              <CategoryBadge category={selected.category} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/40 border border-border p-3">
                <div className="text-xs text-muted-foreground">Avg Marks / Yr</div>
                <div className="mt-1 text-xl font-bold text-foreground font-mono tabular-nums">
                  {formatNum(selected.avgMarks, 1)}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  {(selected.paperShare * 100).toFixed(1)}% of paper
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-3">
                <div className="text-xs text-muted-foreground">Rank (of 12)</div>
                <div className="mt-1 text-xl font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                  #{selected.rank}
                </div>
                <div className="mt-0.5">
                  <TrendBadge trend={selected.trend25Yr} />
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-3">
                <div className="text-xs text-muted-foreground">Ease Index (0–10)</div>
                <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  {selected.easeIndex.toFixed(2)}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Diff {selected.difficulty}/10 · Pred {selected.predictability}/10
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-3">
                <div className="text-xs text-muted-foreground">ROI / 10 Hours</div>
                <div className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                  {selected.roi.toFixed(2)}
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" /> {selected.prepHours}h est. prep
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg bg-muted/50 border border-border p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Target className="size-3.5 text-indigo-500 dark:text-indigo-400" /> Preparation Strategy
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {selected.approach}
            </p>
          </div>
        </Card>

        {/* 2021-2025 Marks Trend Area Chart */}
        <Card className="xl:col-span-4 p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                2021–2025 Marks Trend
              </h3>
              <p className="text-xs text-muted-foreground">
                Min {selected.minMarks} · Max {selected.maxMarks} · Swing{" "}
                {selected.swing} marks
              </p>
            </div>
            <Badge variant="secondary" className="font-mono">
              Avg {formatNum(selected.avgMarks, 1)}
            </Badge>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={yearSeries}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="marksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="year"
                  stroke="var(--chart-axis)"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--chart-axis)"
                  fontSize={12}
                  tickLine={false}
                  domain={[0, (dataMax: number) => Math.max(16, dataMax + 2)]}
                />
                <Tooltip content={<DarkChartTooltip suffix=" marks" />} />
                <ReferenceLine
                  y={selected.avgMarks}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: "5-Yr Avg",
                    position: "insideTopRight",
                    fill: "#10b981",
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="marks"
                  name={selected.shortName}
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#marksGrad)"
                  dot={{ r: 4, fill: "#6366f1", stroke: "var(--chart-surface)", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#06b6d4" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Selected Subject Topic Share Donut */}
        <Card className="xl:col-span-4 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Topic Marks Breakdown
              </h3>
              <p className="text-xs text-muted-foreground">
                {subjectTopics.length} grouped concepts summing to{" "}
                {formatNum(selected.avgMarks, 1)} marks
              </p>
            </div>
          </div>

          <div className="h-60 w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topicChartData}
                  dataKey="marks"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="var(--chart-surface)"
                  strokeWidth={2}
                >
                  {topicChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<DarkChartTooltip suffix=" m/yr" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {topicChartData.slice(0, 4).map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 truncate max-w-[48%]">
                <span
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: t.color }}
                />
                <span className="truncate text-foreground">{t.name}</span>
                <span className="font-mono">({t.sharePct}%)</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* All Subjects vs Selected Subject Comparison Bar Chart */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              All 12 Subjects vs {selected.shortName} (5-Year Avg Marks)
            </h3>
            <p className="text-xs text-muted-foreground">
              Click any bar to switch the active subject dashboard
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Highlighted:{" "}
            <strong className="text-cyan-600 dark:text-cyan-400">{selected.shortName}</strong>
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--chart-grid)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="var(--chart-axis)"
                fontSize={11}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={48}
              />
              <YAxis stroke="var(--chart-axis)" fontSize={12} tickLine={false} />
              <Tooltip content={<DarkChartTooltip suffix=" avg marks" />} />
              <Bar
                dataKey="avgMarks"
                name="5-Yr Avg Marks"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(data) => {
                  if (data?.id) onSelectSubject(data.id);
                }}
              >
                {comparisonData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={entry.isSelected ? "#06b6d4" : "var(--chart-bar-muted)"}
                    stroke={entry.isSelected ? "#22d3ee" : "transparent"}
                    strokeWidth={1.5}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Topic Map for Selected Subject (shadcn Table) */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-muted-foreground" />
            <h3 className="text-sm sm:text-base font-semibold text-foreground">
              Topic Map for {selected.shortName} (25-Year Concept Groupings)
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Tier A = almost every year · Tier B = most years · Tier C = occasional
          </p>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden flex flex-col gap-2.5">
          {subjectTopics.map((t) => {
            const tp = getTopicProgress(progress, t.id);
            const done = tp.status === "completed" || tp.status === "revised";
            return (
              <div
                key={t.id}
                className="rounded-lg border border-border bg-muted/30 p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TierBadge tier={t.tier} />
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatNum(t.estMarksPerYear, 2)} m/yr
                    </span>
                  </div>
                  <Button
                    size="xs"
                    variant={done ? "secondary" : "outline"}
                    onClick={() =>
                      onUpdateTopicProgress(t.id, {
                        status: done ? "not_started" : "completed",
                      })
                    }
                  >
                    {done ? "✓ Done" : "Mark Done"}
                  </Button>
                </div>
                <div className="text-xs font-semibold text-foreground">
                  {t.topic}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {t.concept}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md bg-muted/60 border border-border px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                  <span className="break-all">{t.formulaTrick}</span>
                  <button
                    onClick={() => handleCopy(t.id, t.formulaTrick)}
                    className="text-muted-foreground hover:text-foreground shrink-0"
                  >
                    {copiedId === t.id ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop shadcn Table (>= md) */}
        <div className="hidden md:block">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10">#</TableHead>
                <TableHead>Topic (Grouped Concept)</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead className="text-right">Est. Marks/Yr</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Concept</TableHead>
                <TableHead>Formula / Trick</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjectTopics.map((t, idx) => {
                const tp = getTopicProgress(progress, t.id);
                const done = tp.status === "completed" || tp.status === "revised";
                return (
                  <TableRow key={t.id} className="align-top">
                    <TableCell className="font-mono text-muted-foreground">
                      {idx + 1}
                    </TableCell>
                    <TableCell className="font-medium text-foreground max-w-[210px]">
                      <div>{t.topic}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                        {t.id} · {(t.shareOfSubject * 100).toFixed(0)}% share
                      </div>
                    </TableCell>
                    <TableCell>
                      <TierBadge tier={t.tier} />
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {formatNum(t.estMarksPerYear, 2)}
                    </TableCell>
                    <TableCell>
                      <DifficultyDots level={t.difficulty} />
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[180px]">
                      {t.concept}
                    </TableCell>
                    <TableCell className="max-w-[240px]">
                      <div className="flex items-start justify-between gap-2 rounded-md bg-muted/60 border border-border px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                        <span>{t.formulaTrick}</span>
                        <button
                          onClick={() => handleCopy(t.id, t.formulaTrick)}
                          title="Copy formula"
                          className="text-muted-foreground hover:text-foreground shrink-0 mt-0.5"
                        >
                          {copiedId === t.id ? (
                            <Check className="size-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="xs"
                        variant={done ? "secondary" : "outline"}
                        onClick={() =>
                          onUpdateTopicProgress(t.id, {
                            status: done ? "not_started" : "completed",
                          })
                        }
                        className={cn(
                          done &&
                            "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20"
                        )}
                      >
                        {done
                          ? "✓ Done"
                          : tp.status === "in_progress"
                          ? "Studying"
                          : "Mark Done"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
