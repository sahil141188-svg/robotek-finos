"use server";

import { createClient } from "@/lib/supabase/server";

export type DesignerScore = {
  name: string;
  tasksAssigned: number;
  finalApproved: number;
  corrections: number;    // total needs_correction rounds (shown as negative)
  rejected: number;       // total rejected (shown as negative)
  pending: number;
  score: number;          // net score
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getDb() { return (await createClient()) as any; }

export async function getDesignerScores(): Promise<DesignerScore[]> {
  const db = await getDb();

  const { data: tasks } = await db
    .from("design_tasks")
    .select("id, assigned_to");

  const { data: submissions } = await db
    .from("design_submissions")
    .select("task_id, submitted_by, status, round");

  const tasks_list = (tasks ?? []) as { id: string; assigned_to: string }[];
  const subs_list  = (submissions ?? []) as { task_id: string; submitted_by: string; status: string; round: number }[];

  const designers = ["vishal", "nitin"];

  return designers.map((name) => {
    // Tasks assigned to this designer (including "both")
    const myTasks = tasks_list.filter((t) =>
      t.assigned_to === name || t.assigned_to === "both"
    );
    const myTaskIds = new Set(myTasks.map((t) => t.id));

    // All submissions by this designer
    const mySubs = subs_list.filter(
      (s) => s.submitted_by === name && myTaskIds.has(s.task_id)
    );

    const finalApproved = mySubs.filter((s) => s.status === "final_approved").length;
    const corrections   = mySubs.filter((s) => s.status === "needs_correction").length;
    const rejected      = mySubs.filter((s) => s.status === "rejected").length;
    const pending       = mySubs.filter((s) => s.status === "pending_review").length;

    // Scoring: +10 per approval, -3 per correction, -5 per rejection
    const score = finalApproved * 10 - corrections * 3 - rejected * 5;

    return {
      name: name.charAt(0).toUpperCase() + name.slice(1),
      tasksAssigned: myTasks.length,
      finalApproved,
      corrections,
      rejected,
      pending,
      score,
    };
  });
}
