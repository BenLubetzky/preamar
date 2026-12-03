"use client";

// One suggestion in the plan: a box tinted in its action's colour (add/edit/remove), the whole task as the
// plan would leave it (an edit's changed fields get a CHANGED tag and orange italic), and accept / edit / dismiss buttons.
// Keeps only whether its editor is open; changes go up to AssistantWindows.

import { useState, type ReactNode } from "react";
import { formatStartDate, startDateOf } from "@/features/tasks/schedule";
import type { ScheduledTask, Task } from "@/features/tasks/types";
import type { PlanItem } from "../types";
import { PlanItemEditor } from "./PlanItemEditor";

type Props = {
    item: PlanItem;
    /** The task an edit or remove is about, from the task cache; undefined for an add. */
    currentTask?: Task | ScheduledTask;
    /** False when the item can't be carried out (e.g. its task no longer exists), which disables accept. */
    canAccept: boolean;
    /** Carries out the item and takes it off the plan. */
    onAccept: () => void;
    /** Called with the edited item; replaces it in user_plan. */
    onChange: (item: PlanItem) => void;
    /** Removes the item from user_plan. */
    onDismiss: () => void;
};

/** Short weekday names, by repeat_days number (0 = Sunday). */
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Per action: the label shown and its colour classes (from the --color-add/edit/remove tokens in globals.css).
 *  /10 and /40 = the colour at 10% and 40% strength: a light tint for the background, a softer frame. */
const ACTION_STYLE = {
    add: { label: "+ add", text: "text-add", box: "bg-add/10 border-add/40" },
    edit: { label: "~ edit", text: "text-edit", box: "bg-edit/10 border-edit/40" },
    remove: { label: "- remove", text: "text-remove", box: "bg-remove/10 border-remove/40" },
};

/** Shows one suggestion, or its editor while it's being edited. */
export function PlanItemCard({ item, currentTask, canAccept, onAccept, onChange, onDismiss }: Props) {
    const [editing, setEditing] = useState(false);
    const style = ACTION_STYLE[item.action];

    // The whole task as the plan would leave it: GPT's value, or the existing task's where GPT left it null (??)
    const title = item.title ?? currentTask?.title ?? "";
    const description = item.description ?? currentTask?.description ?? null;
    const minutes = item.duration_minutes ?? currentTask?.duration_minutes ?? null;
    const subtasks = item.subtasks ?? currentTask?.subtasks.map((s) => s.title) ?? [];
    const repeatDays = item.repeat_days ?? currentTask?.repeat_days ?? [];
    const startDate = item.start_date ?? startDateOf(currentTask);

    /** Whether this is an edit and the value differs from the existing task's (JSON.stringify compares lists by contents). */
    function isChanged(value: unknown, existing: unknown) {
        return currentTask !== undefined && item.action === "edit" && JSON.stringify(value) !== JSON.stringify(existing);
    }

    return (
        // Each suggestion is its own box: a frame and a light background tint in its action's colour
        <li className={`border px-2 py-1.5 ${style.box}`}>
            <div className="flex items-center justify-between">
                <p className={`text-base ${style.text}`}>{style.label}</p>
                {!editing && (
                    <div className="flex gap-2 text-base">
                        {/* disabled: greyed out and unclickable when the item can't be carried out */}
                        <button
                            type="button"
                            className="cursor-pointer text-add hover:text-ink disabled:cursor-not-allowed disabled:text-dim"
                            onClick={onAccept}
                            disabled={!canAccept}
                            title={canAccept ? undefined : "This suggestion can't be applied"}
                        >
                            accept
                        </button>
                        {/* A remove has nothing to change, so it only gets accept and dismiss */}
                        {item.action !== "remove" && (
                            <button type="button" className="cursor-pointer text-dim hover:text-muted" onClick={() => setEditing(true)}>
                                edit
                            </button>
                        )}
                        <button type="button" className="cursor-pointer text-dim hover:text-muted" onClick={onDismiss}>
                            dismiss
                        </button>
                    </div>
                )}
            </div>

            {editing ? (
                <PlanItemEditor
                    item={item}
                    currentTask={currentTask}
                    onSave={(changed) => {
                        onChange(changed);
                        setEditing(false);
                    }}
                    onCancel={() => setEditing(false)}
                />
            ) : (
                <>
                    {/* An empty title only happens if GPT pointed at a task that doesn't exist */}
                    <Field changed={isChanged(title, currentTask?.title)} normal="text-ink">
                        {title || "(unknown task)"}
                    </Field>
                    {minutes != null && (
                        <Field changed={isChanged(minutes, currentTask?.duration_minutes)} normal="text-muted">
                            {minutes} min
                        </Field>
                    )}
                    {description && (
                        <Field changed={isChanged(description, currentTask?.description)} normal="text-soft">
                            {description}
                        </Field>
                    )}
                    {subtasks.length > 0 && (
                        <Field changed={isChanged(subtasks, currentTask?.subtasks.map((s) => s.title))} normal="text-soft">
                            <ul>
                                {subtasks.map((subtask, i) => (
                                    <li key={i}>· {subtask}</li>
                                ))}
                            </ul>
                        </Field>
                    )}
                    {repeatDays.length > 0 && (
                        <Field changed={isChanged(repeatDays, currentTask?.repeat_days)} normal="text-muted">
                            every {repeatDays.map((day) => DAY_NAMES[day]).join(", ")}
                        </Field>
                    )}
                    {startDate && (
                        <Field changed={isChanged(startDate, startDateOf(currentTask))} normal="text-accent">
                            starts {formatStartDate(startDate)}
                        </Field>
                    )}
                </>
            )}
        </li>
    );
}

/** One field of the card: its normal colour, or a CHANGED tag plus orange italic when an edit changes it. */
function Field({ changed, normal, children }: { changed: boolean; normal: string; children: ReactNode }) {
    // div, not p: the subtasks field holds a <ul>, which isn't allowed inside a <p>
    return (
        <div className={changed ? "italic text-changed" : normal}>
            {changed && <ChangedTag />}
            {children}
        </div>
    );
}

/** A red "(CHANGED)" label in front of a changed field. */
function ChangedTag() {
    // not-italic keeps the label upright; text-red-400 is the red the app already uses for overtime and errors
    return <span className="mr-1.5 not-italic text-red-400">(CHANGED)</span>;
}
