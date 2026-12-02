"use client";

// The plan half of the assistant window: the suggested changes, in a Tasks and a Templates section,
// coloured by action. The plan comes from AssistantWindows; task titles for edits/removes come from the task cache.

import { useTasks, useTemplates } from "@/features/tasks/hooks";
import type { PlanItem } from "../types";

type Props = {
    plan: PlanItem[];
};

/** Short weekday names, by repeat_days number (0 = Sunday). */
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Per action: the label shown and its colour classes (from the --color-add/edit/remove tokens in globals.css). */
const ACTION_STYLE = {
    add: { label: "+ add", text: "text-add", border: "border-add" },
    edit: { label: "~ edit", text: "text-edit", border: "border-edit" },
    remove: { label: "- remove", text: "text-remove", border: "border-remove" },
};

/** Lists the plan's suggestions, split into Tasks and Templates. */
export function AssistantPlan({ plan }: Props) {
    const { data: tasks = [] } = useTasks();
    const { data: templates = [] } = useTemplates();
    // id -> current title, so an edit or remove can show which task it's about even when GPT left title null
    const titles = new Map([...tasks, ...templates].map((task) => [task.id, task.title]));

    /** The title to show: the new one if the item sets it, else the target task's current one. */
    function titleOf(item: PlanItem) {
        return item.title ?? (item.target_id ? titles.get(item.target_id) : undefined) ?? "(unknown task)";
    }

    const sections = [
        { name: "Tasks", items: plan.filter((item) => item.kind === "task") },
        { name: "Templates", items: plan.filter((item) => item.kind === "template") },
    ];

    return (
        <div>
            <h3 className="text-xl text-soft">Plan</h3>
            {plan.length === 0 && <p className="text-dim">No suggestions yet.</p>}

            <div className="flex max-h-80 flex-col gap-3 overflow-y-auto pr-1">
                {sections.map((section) =>
                    section.items.length === 0 ? null : (
                        <div key={section.name}>
                            <p className="text-muted">{section.name}</p>
                            <ul className="mt-1 flex flex-col gap-2">
                                {section.items.map((item, i) => {
                                    const style = ACTION_STYLE[item.action];
                                    return (
                                        // border-l-2: a coloured strip down the left side shows the action
                                        <li key={i} className={`border-l-2 pl-2 ${style.border}`}>
                                            <p className={`text-base ${style.text}`}>{style.label}</p>
                                            <p className="text-ink">{titleOf(item)}</p>
                                            {item.duration_minutes != null && (
                                                <p className="text-muted">{item.duration_minutes} min</p>
                                            )}
                                            {item.description && <p className="text-soft">{item.description}</p>}
                                            {item.subtasks && item.subtasks.length > 0 && (
                                                <ul className="text-soft">
                                                    {item.subtasks.map((subtask, j) => (
                                                        <li key={j}>· {subtask}</li>
                                                    ))}
                                                </ul>
                                            )}
                                            {item.repeat_days && item.repeat_days.length > 0 && (
                                                <p className="text-muted">
                                                    every {item.repeat_days.map((day) => DAY_NAMES[day]).join(", ")}
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ),
                )}
            </div>
        </div>
    );
}
