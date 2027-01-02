"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardCheck,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Clock,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type RoomOption = { _id: string; name: string };

type Task = {
  _id: string;
  roomId: string;
  roomName: string;
  status: "needs_cleaning" | "in_progress" | "inspected" | "maintenance";
  notes: string;
  dueAt?: string;
  assignedToName?: string;
  assignedToEmail?: string;
  updatedAt: string;
};

const statusLabels: Record<Task["status"], string> = {
  needs_cleaning: "Needs cleaning",
  in_progress: "In progress",
  inspected: "Inspected",
  maintenance: "Maintenance",
};

const statusTones: Record<
  Task["status"],
  { bg: string; fg: string }
> = {
  needs_cleaning: {
    bg: "color-mix(in srgb, var(--st-volt-citron) 45%, transparent)",
    fg: "var(--st-forest-ink)",
  },
  in_progress: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-forest-ink)",
  },
  inspected: {
    bg: "color-mix(in srgb, var(--st-moss-mineral) 30%, transparent)",
    fg: "var(--st-forest-ink)",
  },
  maintenance: {
    bg: "color-mix(in srgb, var(--st-clay-coral) 20%, transparent)",
    fg: "var(--st-clay-coral)",
  },
};

const COLUMN_ORDER: Task["status"][] = [
  "needs_cleaning",
  "in_progress",
  "inspected",
  "maintenance",
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function HousekeepingPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [roomId, setRoomId] = useState("");
  const [notes, setNotes] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [assignedToName, setAssignedToName] = useState("");
  const [assignedToEmail, setAssignedToEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [clockNow, setClockNow] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const roomsPromise = fetch("/api/admin/rooms?limit=100", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) throw new Error("Unable to load room inventory.");
        const data = await response.json();
        const availableRooms = Array.isArray(data) ? data : [];
        setRooms(availableRooms);
        setRoomId((current) => current || availableRooms[0]?._id || "");
      });
      const tasksPromise = fetch("/api/admin/housekeeping", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) throw new Error("Unable to load housekeeping tasks.");
        const data = await response.json();
        setTasks(Array.isArray(data) ? data : []);
      });
      await Promise.all([roomsPromise, tasksPromise]);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load housekeeping data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(task);
  }, [refresh]);

  useEffect(() => {
    const task = window.setTimeout(() => setClockNow(Date.now()), 0);
    const interval = window.setInterval(
      () => setClockNow(Date.now()),
      60_000
    );
    return () => {
      window.clearTimeout(task);
      window.clearInterval(interval);
    };
  }, []);

  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/housekeeping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          notes,
          dueAt: dueAt || undefined,
          assignedToName,
          assignedToEmail,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not create task.");
      }
      setTasks((current) => [data, ...current]);
      setNotes("");
      setDueAt("");
      setAssignedToName("");
      setAssignedToEmail("");
      setSuccess(
        data.notificationSent
          ? "Task created and assignment email sent."
          : "Task created. Configure SMTP to enable assignment emails."
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not create task."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: Task["status"]) {
    setError("");
    setSuccess("");
    const response = await fetch("/api/admin/housekeeping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not update task.");
      return;
    }
    setTasks((current) =>
      current.map((task) => (task._id === id ? data : task))
    );
    setSuccess("Task status updated.");
  }

  const openTasks = tasks.filter(
    (task) => task.status !== "inspected"
  ).length;

  if (loading && rooms.length === 0) return <AdminPageSkeleton />;

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Housekeeping page
   ========================================================================== */

.page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] button,
.page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] input,
.page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-housekeeping"].page[data-sola-screen="admin-housekeeping"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-housekeeping mx-auto w-full max-w-[1560px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-housekeeping"
      >
        {/* Header */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-4 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Property operations
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Housekeeping
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Track room turnover, cleaning progress, inspections and
              maintenance hand-offs.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-3">
            <span
              className="grid h-10 w-10 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
              aria-hidden="true"
            >
              <ClipboardCheck size={18} />
            </span>
            <div>
              <p className="font-serif text-2xl leading-none text-[var(--st-forest-ink)]">
                {openTasks}
              </p>
              <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
                Open tasks
              </p>
            </div>
          </div>
        </header>

        {/* Feedback */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--st-volt-citron)]/50 bg-[var(--st-volt-citron)]/25 px-4 py-3 text-sm text-[#17211B]"
          >
            {success}
          </p>
        )}

<AdminAtAGlance
          title="Turnover board"
          description="A quick read of every housekeeping task currently loaded from the operational queue."
          metrics={[
            { label: "Open tasks", value: openTasks, detail: "All work not yet inspected", tone: openTasks ? "attention" : "positive" },
            { label: "Needs cleaning", value: tasks.filter((task) => task.status === "needs_cleaning").length, detail: "Awaiting staff pickup" },
            { label: "In progress", value: tasks.filter((task) => task.status === "in_progress").length, detail: "Being worked on" },
            { label: "Inspected", value: tasks.filter((task) => task.status === "inspected").length, detail: "Turnover complete", tone: "positive" },
          ]}
          breakdownTitle="Task status"
          breakdown={COLUMN_ORDER.map((status) => ({
            label: statusLabels[status],
            value: tasks.filter((task) => task.status === status).length,
          }))}
        />

                {/* Create task form */}
        <form
          onSubmit={createTask}
          className="grid gap-4 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 md:grid-cols-2 lg:grid-cols-6 lg:items-end"
        >
          <label htmlFor="housekeeping-room" className="block lg:col-span-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
              Room
            </span>
            <select
              id="housekeeping-room"
              aria-label="Room"
              data-testid="housekeeping-room-select"
              required
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            >
              {rooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block lg:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
              Task notes
            </span>
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={500}
              placeholder="e.g. Turnover clean, replenish towels…"
              className="mt-1 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
          </label>

          <label className="block lg:col-span-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
              Assigned to
            </span>
            <input
              value={assignedToName}
              onChange={(event) => setAssignedToName(event.target.value)}
              maxLength={100}
              placeholder="Staff name"
              className="mt-1 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
          </label>

          <label className="block lg:col-span-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
              Staff email
            </span>
            <input
              type="email"
              value={assignedToEmail}
              onChange={(event) => setAssignedToEmail(event.target.value)}
              maxLength={254}
              placeholder="staff@example.com"
              className="mt-1 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
          </label>

          <label className="block lg:col-span-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
              Due by
            </span>
            <input
              type="datetime-local"
              value={dueAt}
              onChange={(event) => setDueAt(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
          </label>

          <button
            type="submit"
            disabled={saving || !roomId}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50 lg:col-span-1"
          >
            <Sparkles size={16} aria-hidden="true" />
            {saving ? "Saving…" : "Add task"}
          </button>
        </form>

        {/* Task board */}
        <section
          className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm"
          aria-labelledby="task-board-heading"
        >
          <header className="flex items-center justify-between border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-5 py-4">
            <div>
              <h2
                id="task-board-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Room task board
              </h2>
              <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
                {tasks.length} recent{" "}
                {tasks.length === 1 ? "task" : "tasks"} · showing up to 100
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              aria-label="Refresh tasks"
              className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>
          </header>

          {tasks.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
              role="status"
            >
              <ClipboardCheck
                size={36}
                className="text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <p className="font-serif text-lg text-[var(--st-forest-ink)]">
                No housekeeping tasks yet
              </p>
              <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
                Add the first room task above to get started.
              </p>
            </div>
          ) : (
            <div
              className="grid gap-4 overflow-x-auto p-4 lg:grid-cols-4"
              style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}
            >
              {COLUMN_ORDER.map((status) => {
                const group = tasks.filter((task) => task.status === status);
                const tone = statusTones[status];

                return (
                  <section
                    key={status}
                    aria-labelledby={`column-${status}`}
                    className="min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 p-3"
                  >
                    <header className="mb-3 flex items-center justify-between gap-2">
                      <h3
                        id={`column-${status}`}
                        className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--st-forest-ink)]"
                      >
                        {statusLabels[status]}
                      </h3>
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
                        style={{
                          backgroundColor: tone.bg,
                          color: tone.fg,
                        }}
                      >
                        {group.length}
                      </span>
                    </header>

                    <div className="space-y-3">
                      {group.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-[var(--st-line)] px-3 py-5 text-center text-xs text-[var(--st-muted-ink)]">
                          No tasks in this stage.
                        </p>
                      ) : (
                        group.map((task) => {
                          const isOverdue =
                            task.status !== "inspected" &&
                            clockNow !== null &&
                            task.dueAt !== undefined &&
                            new Date(task.dueAt).getTime() < clockNow;

                          return (
                            <article
                              key={task._id}
                              className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="min-w-0 flex-1 font-semibold text-[var(--st-forest-ink)]">
                                  {task.roomName}
                                </h4>
                              </div>

                              <p className="mt-2 text-sm text-[var(--st-forest-ink)]">
                                {task.notes || "No additional notes"}
                              </p>

                              {task.assignedToName && (
                                <p className="mt-2 text-xs text-[var(--st-muted-ink)]">
                                  Assigned to{" "}
                                  <span className="font-medium text-[var(--st-forest-ink)]">
                                    {task.assignedToName}
                                  </span>
                                  {task.assignedToEmail
                                    ? ` · ${task.assignedToEmail}`
                                    : ""}
                                </p>
                              )}

                              {task.dueAt && (
                                <p
                                  className={[
                                    "mt-2 inline-flex items-center gap-1.5 text-xs",
                                    isOverdue
                                      ? "font-semibold text-[var(--st-coral-ink)]"
                                      : "text-[var(--st-muted-ink)]",
                                  ].join(" ")}
                                >
                                  {isOverdue ? (
                                    <AlertCircle
                                      size={13}
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Clock size={13} aria-hidden="true" />
                                  )}
                                  {isOverdue ? "Overdue · " : "Due "}
                                  {new Date(task.dueAt).toLocaleString()}
                                </p>
                              )}

                              <label className="mt-3 block">
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                                  Update task status
                                </span>
                                <select
                                  aria-label={`Update status for ${task.roomName}`}
                                  value={task.status}
                                  onChange={(event) =>
                                    void updateStatus(
                                      task._id,
                                      event.target.value as Task["status"]
                                    )
                                  }
                                  className="mt-1 w-full rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-2 text-xs text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                                >
                                  {COLUMN_ORDER.map((s) => (
                                    <option key={s} value={s}>
                                      {statusLabels[s]}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <p className="mt-2 text-[10px] text-[var(--st-muted-ink)]">
                                Updated{" "}
                                {new Date(task.updatedAt).toLocaleString()}
                              </p>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer note */}
        <p className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-4 py-3 text-xs leading-relaxed text-[var(--st-muted-ink)]">
          Maintenance tasks automatically take the room out of booking
          availability until the task is marked inspected. Assignment emails
          are sent when SMTP is configured; staff status updates remain an
          admin-managed workflow.
        </p>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}