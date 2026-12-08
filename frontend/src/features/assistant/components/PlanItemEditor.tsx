"use client";

// The form for editing one plan item before accepting it, opened from PlanItemCard.
// Opens with GPT's values, falling back to the existing task's; Save hands the item up with exactly what's in the
// boxes, which updates user_plan in AssistantWindows.

import { useState, type FormEvent } from "react";
import { EditSubtasksField } from "@/features/subtasks/components/EditSubtasksField";
import type { SubtaskDraft } from "@/features/subtasks/types";
import { RepeatDaysField } from "@/features/tasks/components/RepeatDaysField";
import { ImportanceField } from "@/features/tasks/components/ImportanceField";
import { lisbonTomorrow, startDateOf } from "@/features/tasks/schedule";
import type { Importance, ScheduledTask, Task } from "@/features/tasks/types";
import type { PlanItem } from "../types";

type Props = {
    item: PlanItem;
    /** The task an edit is about, from the task cache; undefined for an add. */
    currentTask?: Task | ScheduledTask;
    /** Called with the changed item when the user saves. */
    onSave: (item: PlanItem) => void;
    onCancel: () => void;
};

/** Lets the user change a suggestion's title, description, minutes, subtasks, importance, and repeat days (templates)
 * or start date (normal tasks). */
export function PlanItemEditor({ item, currentTask, onSave, onCancel }: Props) {
    // Each box starts with GPT's value, or the existing task's where GPT left it null (??)
    const [title, setTitle] = useState(item.title ?? currentTask?.title ?? "");
    const [description, setDescription] = useState(item.description ?? currentTask?.description ?? "");
    const [duration, setDuration] = useState(String(item.duration_minutes ?? currentTask?.duration_minutes ?? ""));
    // EditSubtasksField works with rows; plan subtasks are plain titles, so the rows have no id
    const [subtasks, setSubtasks] = useState<SubtaskDraft[]>(
        (item.subtasks ?? currentTask?.subtasks.map((s) => s.title) ?? []).map((title) => ({ title })),
    );
    const [repeatDays, setRepeatDays] = useState(item.repeat_days ?? currentTask?.repeat_days ?? []);
    // "" = no date
    const [startDate, setStartDate] = useState(item.start_date ?? startDateOf(currentTask) ?? "");
    // Low (0) when neither GPT nor an existing task gives one
    const [importance, setImportance] = useState<Importance>(item.importance ?? currentTask?.importance ?? 0);

    /** Hands the item up with what's in the boxes. */
    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSave({
            ...item,
            title: title.trim(),
            description: description.trim() || null,
            duration_minutes: Number(duration),
            // Blank rows are dropped, like in the edit-task form
            subtasks: subtasks.map((s) => s.title.trim()).filter((t) => t !== ""),
            // Only templates can repeat. Sorted, so the same days in another order don't look changed
            repeat_days: item.kind === "template" ? [...repeatDays].sort((a, b) => a - b) : null,
            // Only normal tasks can have a date
            start_date: item.kind === "task" ? startDate || null : null,
            importance,
        });
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <input
                className="field h-7 px-1.5"
                placeholder="Title"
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
                placeholder="min"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
            />
            {item.kind === "template" && <RepeatDaysField days={repeatDays} onChange={setRepeatDays} />}
            {/* Same date field as New task: tomorrow at the earliest, dark calendar, Clear for no date */}
            {item.kind === "task" && (
                <div className="flex items-center gap-1.5">
                    <span className="text-base text-muted">Start on</span>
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
                <button type="button" onClick={onCancel} className="btn-ghost h-7 px-3">
                    Cancel
                </button>
            </div>
        </form>
    );
}
