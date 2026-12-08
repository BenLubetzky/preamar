"use client";

// The form for adding a task: title, optional description, duration in minutes, repeat days, and whether it's a template.
// A task with repeat days is always saved as a template (the backend enforces it too).
// Saves through useCreateTask() in hooks.ts, which then refreshes the task list.

import { useState, type FormEvent } from "react";
import { useCreateTask } from "../hooks";
import { NewSubtasksField } from "@/features/subtasks/components/NewSubtasksField";
import { MicButton } from "@/features/voice/components/MicButton";
import { joinWords } from "@/features/voice/joinWords";
import { RepeatDaysField } from "./RepeatDaysField";
import { ImportanceField } from "./ImportanceField";
import { lisbonTomorrow } from "../schedule";
import type { Importance } from "../types";

type Props = {
    /** Closes the New task box. */
    onClose: () => void;
    /** Opens or closes the Templates box (HomeLayout's state); used to open it when a template is saved. */
    setShowTemplates: (shown: boolean) => void;
    /** Opens or closes the Scheduled box (HomeLayout's state); used to open it when a scheduled task is saved. */
    setShowScheduled: (shown: boolean) => void;
}

/** Lets the user add a new task. */
export function AddTaskForm({ onClose, setShowTemplates, setShowScheduled }: Props) {
    const createTask = useCreateTask();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [duration, setDuration] = useState("");
    const [subtasks, setSubtasks] = useState<string[]>([]);
    const [asTemplate, setAsTemplate] = useState(false);
    const [repeatDays, setRepeatDays] = useState<number[]>([]);
    const repeats = repeatDays.length > 0;
    // The day the task first shows up, "YYYY-MM-DD"; "" = right away
    const [startDate, setStartDate] = useState("");
    const scheduled = startDate !== "";
    // 0 = low, the starting level for every new task
    const [importance, setImportance] = useState<Importance>(0);
    // The draft of what's being said right now; shown in the description but not saved.
    const [liveText, setLiveText] = useState("");

    /** Sends the new task to the backend and empties the form on success; a template also opens the Templates box,
     * a scheduled task the Scheduled tasks box. */
    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        // Opened right away, not on success: the new template already shows there (useCreateTask's onMutate)
        if (asTemplate || repeats) setShowTemplates(true);
        // A scheduled task has no instant update, so it shows up in the box once the refetch is back
        if (scheduled) setShowScheduled(true);
        createTask.mutate(
            {
                title,
                description: description || null,
                duration_minutes: Number(duration),
                // Blank rows are dropped; the backend rejects empty titles
                subtasks: subtasks.map((t) => t.trim()).filter((t) => t !== ""),
                is_template: asTemplate || repeats,
                repeat_days: repeatDays,
                start_date: startDate || null,
                importance,
            },
            {
                onSuccess: () => {
                    setTitle("");
                    setDescription("");
                    setDuration("");
                    setSubtasks([]);
                    setRepeatDays([]);
                    setStartDate("");
                    setImportance(0);
                },
            },
        );
    }

    /** Moves the minutes up or down by 5, never below 1 (for the − and + buttons). */
    function stepMinutes(change: number) {
        setDuration(String(Math.max(1, Number(duration) + change)));
    }

    /** Adds spoken words to the end of the description, with a space between. */
    function addSpokenText(text: string) {
        setDescription((prev) => joinWords(prev, text));
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="new-task-name" className="mt-2.5 mb-1 block text-base tracking-wide text-muted">
                Name
            </label>
            <input
                id="new-task-name"
                className="field h-7 w-full px-1.5"
                placeholder="Water the plants"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
            />

            <div className="mt-2.5 mb-1 flex items-center justify-between">
                <label htmlFor="new-task-description" className="block text-base tracking-wide text-muted">
                    Description
                </label>
                <MicButton onText={addSpokenText} onLiveText={setLiveText} />
            </div>
            {/* Shows the saved description plus the draft at its end. Locked while a draft shows,
                so typing can't mix the draft into the saved text. */}
            <textarea
                id="new-task-description"
                className="field w-full resize-none px-1.5 py-1 leading-[18px]"
                rows={3}
                placeholder="The ones by the window"
                value={joinWords(description, liveText)}
                onChange={(e) => setDescription(e.target.value)}
                readOnly={liveText !== ""}
            />

            <NewSubtasksField titles={subtasks} onChange={setSubtasks} />

            <label htmlFor="new-task-minutes" className="mt-2.5 mb-1 block text-base tracking-wide text-muted">
                Minutes
            </label>
            <div className="flex items-center gap-1.5">
                <button type="button" aria-label="5 minutes less" className="btn-ghost size-6" onClick={() => stepMinutes(-5)}>
                    −
                </button>
                <input
                    id="new-task-minutes"
                    className="field h-6 w-9 text-center"
                    type="number"
                    min={1}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    required
                />
                <button type="button" aria-label="5 minutes more" className="btn-ghost size-6" onClick={() => stepMinutes(5)}>
                    +
                </button>
                <span className="text-muted">min</span>
            </div>

            <label htmlFor="new-task-start" className="mt-2.5 mb-1 block text-base tracking-wide text-muted">
                Start on (optional)
            </label>
            {/* A template can't have a date, so the picker is locked while the task is a template.
                min = tomorrow: earlier days are greyed out in the calendar. [color-scheme:dark] makes the
                browser draw the calendar icon and popup dark, to match the field */}
            <div className="flex items-center gap-1.5">
                <input
                    id="new-task-start"
                    type="date"
                    className="field h-7 px-1.5 [color-scheme:dark] disabled:opacity-50"
                    min={lisbonTomorrow()}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={asTemplate || repeats}
                />
                {scheduled && (
                    <button type="button" className="btn-ghost h-7 px-2.5" onClick={() => setStartDate("")}>
                        Clear
                    </button>
                )}
            </div>

            {/* A scheduled task can't repeat, so the days are locked while a date is picked */}
            <RepeatDaysField days={repeatDays} onChange={setRepeatDays} disabled={scheduled} />

            {/* With repeat days picked, the box is ticked and locked: a repeating task is always a template.
                With a date picked, it's locked unticked: a scheduled task can't be a template */}
            <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-base tracking-wide text-muted">
                <input
                    type="checkbox"
                    checked={asTemplate || repeats}
                    disabled={repeats || scheduled}
                    onChange={(e) => setAsTemplate(e.target.checked)}
                />
                Save as template
            </label>

            <ImportanceField value={importance} onChange={setImportance} />

            <div className="mt-3.5 mb-2.5 h-px bg-btn" />
            <div className="flex gap-2">
                <button type="submit" disabled={createTask.isPending} className="btn h-7 flex-1">
                    {createTask.isPending ? "Saving..." : "Save task"}
                </button>
                <button type="button" className="btn-ghost h-7 px-2.5" onClick={onClose}>
                    Cancel
                </button>
            </div>
            {createTask.isError && <p className="mt-2 text-red-400">Couldn&apos;t add the task.</p>}
        </form>
    );
}