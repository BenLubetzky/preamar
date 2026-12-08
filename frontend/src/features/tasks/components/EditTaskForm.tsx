"use client";

// The form for editing one task, opened from the task list, Templates or Scheduled tasks with the task's current values.
// Saves the task and its subtasks together through useUpdateTask() in hooks.ts, which shows the changes right away,
// then refreshes the lists. The form closes as soon as you save.

import { useState, type FormEvent } from "react";
import { useUpdateTask } from "../hooks";
import { lisbonTomorrow } from "../schedule";
import type { Importance, ScheduledTask, Task } from "../types";
import { EditSubtasksField } from "@/features/subtasks/components/EditSubtasksField";
import type { SubtaskDraft } from "@/features/subtasks/types";
import { RepeatDaysField } from "./RepeatDaysField";
import { ImportanceField } from "./ImportanceField";

/** Lets the user change a task's title, description, subtasks, duration and importance, plus repeat days for a template
 * and the start date for a scheduled task. */
export function EditTaskForm({ task, onClose }: { task: Task | ScheduledTask, onClose: () => void}) {
    const updateTask = useUpdateTask();
    // Only a scheduled task has start_date ("in" checks the object has that field), so only it gets the date field
    const scheduled = "start_date" in task;
    // "" = cleared: the task shows up in the task list right away
    const [startDate, setStartDate] = useState(scheduled ? task.start_date : "");
    const [repeatDays, setRepeatDays] = useState(task.repeat_days);
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description ?? "");
    const [duration, setDuration] = useState(String(task.duration_minutes));
    // Only the id and title go in the form; the backend keeps each subtask's done state by its id
    const [subtasks, setSubtasks] = useState<SubtaskDraft[]>(
        task.subtasks.map((s) => ({ id: s.id, title: s.title })),
    );
    const [importance, setImportance] = useState<Importance>(task.importance);

    /** Sends the changes and closes the form right away; the list already shows them (useUpdateTask) */
    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        updateTask.mutate(
            {
                id: task.id,
                changes: {
                    title,
                    description: description || null,
                    duration_minutes: Number(duration),
                    // The full list: left-out subtasks get deleted. Blank rows are dropped (the backend rejects empty titles)
                    subtasks: subtasks
                        .map((s) => ({ ...s, title: s.title.trim() }))
                        .filter((s) => s.title !== ""),
                    // Only templates can repeat, so a normal task never sends it
                    ...(task.is_template && { repeat_days: repeatDays }),
                    // Only a scheduled task sends its date; null (cleared) = show up right away
                    ...(scheduled && { start_date: startDate || null }),
                    importance,
                },
            },
        );
        onClose();
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <input
                className="field h-7 px-1.5"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
            />
            <input
                className="field h-7 px-1.5"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
            <EditSubtasksField subtasks={subtasks} onChange={setSubtasks} />
            <input
                className="field h-7 px-1.5"
                type="number"
                min={1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
            />
            {task.is_template && <RepeatDaysField days={repeatDays} onChange={setRepeatDays} />}
            {/* Same date field as New task: tomorrow at the earliest, dark calendar, Clear to make it show up now */}
            {scheduled && (
                <div className="flex items-center gap-1.5">
                    <span className="text-lg text-muted">Start on</span>
                    <input
                        type="date"
                        aria-label="Start on"
                        className="field h-7 px-1.5 [color-scheme:dark]"
                        min={lisbonTomorrow()}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    {startDate !== "" && (
                        <button type="button" className="btn-ghost h-7 px-2.5" onClick={() => setStartDate("")}>
                            Clear
                        </button>
                    )}
                </div>
            )}
            <ImportanceField value={importance} onChange={setImportance} />
            <div className="flex gap-3">
                <button type="submit" className="btn h-7 px-3">
                    Save
                </button>
                <button type="button" onClick={onClose} className="btn-ghost h-7 px-3">
                    Cancel
                </button>
            </div>
        </form>
    )
}