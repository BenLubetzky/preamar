"use client";

// One suggestion in the plan: a box tinted in its action's colour (add/edit/remove), the whole task as the
// plan would leave it (an edit's changed fields in a different font), and edit / dismiss buttons.
// Keeps only whether its editor is open; changes go up to AssistantWindows.

import { useState } from "react";
import type { Task } from "@/features/tasks/types";
import type { PlanItem } from "../types";
import { PlanItemEditor } from "./PlanItemEditor";

type Props = {
    item: PlanItem;
    /** The task an edit or remove is about, from the task cache; undefined for an add. */
    currentTask?: Task;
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
export function PlanItemCard({ item, currentTask, onChange, onDismiss }: Props) {
    const [editing, setEditing] = useState(false);
    const style = ACTION_STYLE[item.action];

    // The whole task as the plan would leave it: GPT's value, or the existing task's where GPT left it null (??)
    const title = item.title ?? currentTask?.title ?? "";
    const description = item.description ?? currentTask?.description ?? null;
    const minutes = item.duration_minutes ?? currentTask?.duration_minutes ?? null;
    const subtasks = item.subtasks ?? currentTask?.subtasks.map((s) => s.title) ?? [];
    const repeatDays = item.repeat_days ?? currentTask?.repeat_days ?? [];

    /** A changed field's classes (a different font, so it stands out from the pixel font), else its normal ones. */
    function fieldStyle(value: unknown, existing: unknown, normal: string) {
        // Only an edit's changed fields are highlighted.
        const changed = currentTask && item.action === "edit" && JSON.stringify(value) !== JSON.stringify(existing);
        // font-mono = Geist Mono, already loaded in layout.tsx. text-base: it runs larger than the pixel font
        return changed ? "font-mono text-base text-ink" : normal;
    }

    return (
        // Each suggestion is its own box: a frame and a light background tint in its action's colour
        <li className={`border px-2 py-1.5 ${style.box}`}>
            <div className="flex items-center justify-between">
                <p className={`text-base ${style.text}`}>{style.label}</p>
                {!editing && (
                    <div className="flex gap-2 text-base">
                        {/* A remove has nothing to change, so it only gets dismiss */}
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
                    <p className={fieldStyle(title, currentTask?.title, "text-ink")}>{title || "(unknown task)"}</p>
                    {minutes != null && (
                        <p className={fieldStyle(minutes, currentTask?.duration_minutes, "text-muted")}>{minutes} min</p>
                    )}
                    {description && (
                        <p className={fieldStyle(description, currentTask?.description, "text-soft")}>{description}</p>
                    )}
                    {subtasks.length > 0 && (
                        <ul className={fieldStyle(subtasks, currentTask?.subtasks.map((s) => s.title), "text-soft")}>
                            {subtasks.map((subtask, i) => (
                                <li key={i}>· {subtask}</li>
                            ))}
                        </ul>
                    )}
                    {repeatDays.length > 0 && (
                        <p className={fieldStyle(repeatDays, currentTask?.repeat_days, "text-muted")}>
                            every {repeatDays.map((day) => DAY_NAMES[day]).join(", ")}
                        </p>
                    )}
                </>
            )}
        </li>
    );
}
