// The shapes of task data coming from and going to the backend
// Mirrors backend/app/features/tasks/schemas.py: change one, change the other

import type { Subtask, SubtaskDraft } from "@/features/subtasks/types";

/** How important a task is: 0 = low, 1 = medium, 2 = high (Importance in schemas.py). */
export type Importance = 0 | 1 | 2;

/** One task as the backend sends it (TaskRead). */
export type Task = {
    id: string;
    title: string;
    description: string | null;
    duration_minutes: number;
    done_at: string | null;
    is_template: boolean;
    /** Templates only: weekdays a copy is added, 0 = Sunday ... 6 = Saturday. Empty = doesn't repeat. */
    repeat_days: number[];
    /** Set on a copy the repeat job made from a template; such a copy can't be edited. */
    template_id: string | null;
    importance: Importance;
    created_at: string;
    subtasks: Subtask[];
};

/** One scheduled task as the backend sends it (TaskScheduledRead): a Task plus the day it shows up. */
// & joins two types: everything in Task, plus start_date
export type ScheduledTask = Task & {
    /** "YYYY-MM-DD", always after today (Lisbon time). */
    start_date: string;
};

/** What we send to create a task (TaskCreate) */
export type TaskCreate = {
    title: string;
    description?: string | null;
    duration_minutes: number;
    subtasks?: string[];
    is_template?: boolean;
    /** Not empty = the backend saves the task as a template. */
    repeat_days?: number[];
    /** The day the task first shows up, "YYYY-MM-DD". Empty = right away. Not allowed on a template. */
    start_date?: string | null;
    /** Required: the forms always send one (they start on low). */
    importance: Importance;
}

/** What we send to edit a task: only the fields that changed (TaskUpdate). */
// Omit removes a field from a type; Partial makes every remaining field optional.
// & joins two types: the edited subtask list replaces the plain titles TaskCreate has.
// is_template is left out too: it can only be set when the task is created.
export type TaskUpdate = Partial<Omit<TaskCreate, "subtasks" | "is_template">> & {
    subtasks?: SubtaskDraft[];
};