"use client";
import styles from "./page.module.css";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";

import { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, RefreshCw, Sparkles } from "lucide-react";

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

const statusStyles: Record<Task["status"], string> = {
  needs_cleaning: "bg-amber-50 text-amber-800 border-amber-200",
  in_progress: "bg-sky-50 text-sky-800 border-sky-200",
  inspected: "bg-emerald-50 text-emerald-800 border-emerald-200",
  maintenance: "bg-rose-50 text-rose-800 border-rose-200",
};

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
      const [taskResponse, roomResponse] = await Promise.all([
        fetch("/api/admin/housekeeping", { cache: "no-store" }),
        fetch("/api/admin/rooms?limit=50", { cache: "no-store" }),
      ]);
      if (!taskResponse.ok || !roomResponse.ok) throw new Error("Unable to load housekeeping data.");
      const [taskData, roomData] = await Promise.all([taskResponse.json(), roomResponse.json()]);
      setTasks(Array.isArray(taskData) ? taskData : []);
      setRooms(Array.isArray(roomData) ? roomData : []);
      if (!roomId && Array.isArray(roomData) && roomData[0]?._id) setRoomId(roomData[0]._id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load housekeeping data.");
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => { const task = window.setTimeout(() => void refresh(), 0); return () => window.clearTimeout(task); }, [refresh]);

  useEffect(() => {
    const task = window.setTimeout(() => setClockNow(Date.now()), 0);
    const interval = window.setInterval(() => setClockNow(Date.now()), 60_000);
    return () => { window.clearTimeout(task); window.clearInterval(interval); };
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
        body: JSON.stringify({ roomId, notes, dueAt: dueAt || undefined, assignedToName, assignedToEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create task.");
      setTasks((current) => [data, ...current]);
      setNotes("");
      setDueAt("");
      setAssignedToName("");
      setAssignedToEmail("");
      setSuccess(data.notificationSent ? "Task created and assignment email sent." : "Task created. Configure SMTP to enable assignment emails.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create task.");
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
    setTasks((current) => current.map((task) => task._id === id ? data : task));
    setSuccess("Task status updated.");
  }

  const openTasks = tasks.filter((task) => task.status !== "inspected").length;

  if (loading) return <AdminPageSkeleton />;
  return (
    <div className={`${styles.page} admin-route sola-page-housekeeping mx-auto w-full !max-w-[1560px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-housekeeping">
      <header className="admin-header flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--st-clay-coral)]">Property operations</p>
          <h1 className="mt-2 text-3xl font-normal text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Housekeeping</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--st-muted-ink)]">Track room turnover, cleaning progress, inspections and maintenance hand-offs.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-3 shadow-sm">
          <ClipboardCheck className="text-[var(--st-clay-coral)]" size={20} />
          <div><p className="text-2xl font-semibold text-[var(--st-forest-ink)]">{openTasks}</p><p className="text-xs text-[var(--st-muted-ink)]">Open tasks</p></div>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}

      <form onSubmit={createTask} className="grid gap-4 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm md:grid-cols-[1fr_1.2fr_1fr_1fr_1fr_auto] md:items-end">
        <label className="block text-sm font-medium text-[var(--st-forest-ink)]">Room
          <select required value={roomId} onChange={(event) => setRoomId(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-3 text-sm outline-none focus:border-[var(--st-forest-ink)]">
            {rooms.map((room) => <option key={room._id} value={room._id}>{room.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-[var(--st-forest-ink)]">Task notes
          <input value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} placeholder="e.g. Turnover clean, replenish towels..." className="mt-2 w-full rounded-xl border border-[var(--st-line)] px-3 py-3 text-sm outline-none focus:border-[var(--st-forest-ink)]" />
        </label>
        <label className="block text-sm font-medium text-[var(--st-forest-ink)]">Assigned to<input value={assignedToName} onChange={(event) => setAssignedToName(event.target.value)} maxLength={100} placeholder="Staff member name" className="mt-2 w-full rounded-xl border border-[var(--st-line)] px-3 py-3 text-sm outline-none focus:border-[var(--st-forest-ink)]" /></label>
        <label className="block text-sm font-medium text-[var(--st-forest-ink)]">Staff email<input type="email" value={assignedToEmail} onChange={(event) => setAssignedToEmail(event.target.value)} maxLength={254} placeholder="staff@example.com" className="mt-2 w-full rounded-xl border border-[var(--st-line)] px-3 py-3 text-sm outline-none focus:border-[var(--st-forest-ink)]" /></label>
        <label className="block text-sm font-medium text-[var(--st-forest-ink)]">Due by
          <input type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--st-line)] px-3 py-3 text-sm outline-none focus:border-[var(--st-forest-ink)]" />
        </label>
        <button disabled={saving || !roomId} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--st-forest-ink)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--st-deep-forest)] disabled:opacity-50">
          <Sparkles size={16} /> {saving ? "Saving..." : "Add task"}
        </button>
      </form>

      <section className="task-list sola-panel overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--st-line)] px-5 py-4">
          <div><h2 className="font-semibold text-[var(--st-forest-ink)]">Room task board</h2><p className="mt-1 text-xs text-[var(--st-muted-ink)]">{tasks.length} recent tasks · showing up to 100</p></div>
          <button type="button" onClick={() => void refresh()} disabled={loading} aria-label="Refresh tasks" className="rounded-lg border border-[var(--st-line)] p-2 text-[var(--st-muted-ink)] hover:bg-[var(--st-warm-paper)] disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></button>
        </div>
        {loading ? <p className="px-5 py-10 text-center text-sm text-[var(--st-muted-ink)]">Loading tasks...</p> : tasks.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[var(--st-muted-ink)]">No housekeeping tasks yet. Add the first room task above.</p> : (
          <div className="housekeeping-board grid gap-4 xl:grid-cols-4">
            {(["needs_cleaning", "in_progress", "inspected", "maintenance"] as Task["status"][]).map((status) => {
              const group = tasks.filter((task) => task.status === status);
              return <section key={status} className="housekeeping-column min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-warm-paper)]/60 p-3">
                <header className="mb-3 flex items-center justify-between gap-2"><h3 className="text-xs font-semibold uppercase tracking-wider">{statusLabels[status]}</h3><span className="rounded-full bg-[var(--st-soft-surface)] px-2.5 py-1 text-xs font-semibold tabular-nums">{group.length}</span></header>
                <div className="space-y-3">
                  {group.length ? group.map((task) => <article key={task._id} className="housekeeping-task rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3">
                    <div className="flex items-start justify-between gap-2"><h4 className="min-w-0 font-semibold text-[var(--st-forest-ink)]">{task.roomName}</h4><span className={"shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold " + statusStyles[task.status]}>{statusLabels[task.status]}</span></div>
                    <p className="mt-2 text-sm text-[var(--st-forest-ink)]">{task.notes || "No additional notes"}</p>
                    {task.assignedToName && <p className="mt-2 text-xs text-[var(--st-muted-ink)]">Assigned to {task.assignedToName}{task.assignedToEmail ? " · " + task.assignedToEmail : ""}</p>}
                    {task.dueAt && <p className={"mt-2 text-xs " + (task.status !== "inspected" && clockNow !== null && new Date(task.dueAt).getTime() < clockNow ? "font-semibold text-rose-700" : "text-[var(--st-muted-ink)]")}>{task.status !== "inspected" && clockNow !== null && new Date(task.dueAt).getTime() < clockNow ? "Overdue · " : "Due "}{new Date(task.dueAt).toLocaleString()}</p>}
                    <label className="mt-3 block text-[10px] uppercase tracking-wider">Update task status<select aria-label={"Update status for " + task.roomName} value={task.status} onChange={(event) => void updateStatus(task._id, event.target.value as Task["status"])} className="mt-1 w-full rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-2 text-xs text-[var(--st-forest-ink)]"><option value="needs_cleaning">Needs cleaning</option><option value="in_progress">In progress</option><option value="inspected">Inspected</option><option value="maintenance">Maintenance</option></select></label>
                    <p className="mt-2 text-[10px] text-[var(--st-moss-mineral)]">Updated {new Date(task.updatedAt).toLocaleString()}</p>
                  </article>) : <p className="rounded-lg border border-dashed border-[var(--st-line)] px-3 py-5 text-center text-xs text-[var(--st-muted-ink)]">No tasks in this stage.</p>}
                </div>
              </section>;
            })}
          </div>
        )}
      </section>
      <p className="text-xs leading-relaxed text-[var(--st-muted-ink)]">Maintenance tasks automatically take the room out of booking availability until the task is marked inspected. Assignment emails are sent when SMTP is configured; staff status updates remain an admin-managed workflow.</p>
    </div>
  );
}
