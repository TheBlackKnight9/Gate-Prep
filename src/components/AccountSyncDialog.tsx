"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  RefreshCw,
  Upload,
  User,
} from "lucide-react";
import { MilestoneTargets, RoiAssumptions, SubjectData } from "@/data/gateData";
import { UserProgressState } from "@/lib/studyPlanner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export interface AuthUser {
  id: number;
  username: string;
}

export interface AppSettingsPayload {
  assumptions: RoiAssumptions;
  milestones: MilestoneTargets;
  subjectsInput: SubjectData[];
  selectedSubjectId: string;
}

export interface CloudState {
  progress: Partial<UserProgressState> | null;
  settings: Partial<AppSettingsPayload> | null;
  updatedAt: string | null;
}

interface AccountSyncDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dbConfigured: boolean;
  user: AuthUser | null;
  syncStatus: "idle" | "saving" | "synced" | "error";
  lastSyncedAt: string | null;
  syncError: string | null;
  currentState: {
    progress: UserProgressState;
    settings: AppSettingsPayload;
  };
  onAuthSuccess: (user: AuthUser, state: CloudState | null) => void;
  onSignedOut: () => void;
  onManualPush: () => Promise<void>;
  onManualPull: () => Promise<void>;
}

export function AccountSyncDialog({
  open,
  onOpenChange,
  dbConfigured,
  user,
  syncStatus,
  lastSyncedAt,
  syncError,
  currentState,
  onAuthSuccess,
  onSignedOut,
  onManualPush,
  onManualPull,
}: AccountSyncDialogProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState<"push" | "pull" | "logout" | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { username, password, initialState: currentState }
          : { username, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || "Authentication failed.");
        return;
      }

      setPassword("");
      onAuthSuccess(data.user, data.state ?? null);
      onOpenChange(false);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setActionBusy("logout");
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      onSignedOut();
      onOpenChange(false);
    } finally {
      setActionBusy(null);
    }
  };

  const handlePush = async () => {
    setActionBusy("push");
    try {
      await onManualPush();
    } finally {
      setActionBusy(null);
    }
  };

  const handlePull = async () => {
    setActionBusy("pull");
    try {
      await onManualPull();
    } finally {
      setActionBusy(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="size-4 text-emerald-500" />
            {user ? "Cloud Sync Account" : "Sign In to Sync Across Devices"}
          </DialogTitle>
          <DialogDescription>
            {user
              ? "Your study progress, 60-day plan ticks, and ROI settings sync automatically across PC and mobile."
              : "Use a username and password to save your GATE CS progress to PostgreSQL and access it from any device."}
          </DialogDescription>
        </DialogHeader>

        {!dbConfigured && (
          <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex flex-col gap-1">
            <div className="font-semibold flex items-center gap-1.5">
              <CloudOff className="size-3.5 shrink-0" />
              Database not connected yet
            </div>
            <p className="leading-relaxed opacity-90">
              Add <code className="font-mono font-semibold">DATABASE_URL</code>{" "}
              (Neon / PostgreSQL) and{" "}
              <code className="font-mono font-semibold">AUTH_SECRET</code> to{" "}
              <code className="font-mono">.env.local</code> or your Vercel
              Project Environment Variables. Tables are created automatically on
              first login.
            </p>
          </div>
        )}

        {user ? (
          <div className="flex flex-col gap-4 pt-1">
            <div className="rounded-lg border border-border bg-muted/40 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="size-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                  <User className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">
                    @{user.username}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono">
                    {lastSyncedAt
                      ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : "Connected"}
                  </div>
                </div>
              </div>

              <Badge
                variant={syncStatus === "error" ? "destructive" : "secondary"}
                className="font-mono text-[11px] shrink-0"
              >
                {syncStatus === "saving" && (
                  <>
                    <RefreshCw className="size-3 animate-spin" /> Saving
                  </>
                )}
                {syncStatus === "synced" && (
                  <>
                    <CheckCircle2 className="size-3 text-emerald-500" /> Synced
                  </>
                )}
                {syncStatus === "error" && "Sync error"}
                {syncStatus === "idle" && "Ready"}
              </Badge>
            </div>

            {syncError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {syncError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePush}
                disabled={actionBusy !== null || !dbConfigured}
              >
                {actionBusy === "push" ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <Upload data-icon="inline-start" />
                )}
                Save to Cloud
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePull}
                disabled={actionBusy !== null || !dbConfigured}
              >
                {actionBusy === "pull" ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <Download data-icon="inline-start" />
                )}
                Load from Cloud
              </Button>
            </div>

            <Separator />

            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleSignOut}
              disabled={actionBusy !== null}
              className="w-full"
            >
              <LogOut data-icon="inline-start" />
              Sign Out
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-1">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/60 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setFormError(null);
                }}
                className={cn(
                  "rounded-md py-1.5 text-xs font-medium transition-colors",
                  mode === "login"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setFormError(null);
                }}
                className={cn(
                  "rounded-md py-1.5 text-xs font-medium transition-colors",
                  mode === "register"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Create Account
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="auth-username" className="text-xs">
                Username
              </Label>
              <Input
                id="auth-username"
                type="text"
                autoComplete="username"
                placeholder="e.g. aarav_gate27"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                maxLength={32}
              />
              <span className="text-[11px] text-muted-foreground">
                3–32 characters (letters, numbers, ., _, -)
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="auth-password" className="text-xs">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Any progress already ticked on this device will be saved to your
                new account automatically.
              </p>
            )}

            {formError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {formError}
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting || !dbConfigured}
              className="w-full mt-1"
            >
              {submitting && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              {mode === "login"
                ? "Sign In & Load Progress"
                : "Create Account & Sync"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
