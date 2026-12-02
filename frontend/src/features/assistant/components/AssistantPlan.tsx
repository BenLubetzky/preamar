"use client";

// The plan half of the assistant window: the suggestions, split into a Tasks and a Templates section.
// The plan comes from AssistantWindows; the tasks that edits/removes are about come from the task cache.

import { useTasks, useTemplates } from "@/features/tasks/hooks";
import type { PlanItem } from "../types";
import { PlanItemCard } from "./PlanItemCard";
import { ScrollArea } from "./ScrollArea";

type Props = {
    plan: PlanItem[];
    /** Replaces the item at this position in user_plan. */
    onChange: (index: number, item: PlanItem) => void;
    /** Removes the item at this position from user_plan. */
    onDismiss: (index: number) => void;
};

/** Lists the plan's suggestions, split into Tasks and Templates. */
export function AssistantPlan({ plan, onChange, onDismiss }: Props) {
    const { data: tasks = [] } = useTasks();
    const { data: templates = [] } = useTemplates();
    // id -> task, so an edit or remove can show the whole task it's about
    const tasksById = new Map([...tasks, ...templates].map((task) => [task.id, task]));

    // Keep each item's position in the whole plan: the sections are filtered, but changes go by that position
    const numbered = plan.map((item, index) => ({ item, index }));
    const sections = [
        { name: "Tasks", entries: numbered.filter(({ item }) => item.kind === "task") },
        { name: "Templates", entries: numbered.filter(({ item }) => item.kind === "template") },
    ];

    return (
        <div>
            <h3 className="text-xl text-soft">Plan</h3>
            {plan.length === 0 && <p className="text-dim">No suggestions yet.</p>}

            <ScrollArea className="flex flex-col">
                {sections
                    .filter((section) => section.entries.length > 0)
                    .map((section, i) => (
                        // Every section after the first gets a thick line above it, so Tasks and Templates are clearly apart
                        <div key={section.name} className={i > 0 ? "mt-4 border-t-2 border-line pt-3" : ""}>
                            {/* A big heading with a thin line under it, and how many suggestions are in the section */}
                            <h4 className="border-b border-line pb-1 text-2xl text-accent">
                                {section.name} <span className="text-muted">({section.entries.length})</span>
                            </h4>
                            <ul className="mt-2 flex flex-col gap-2">
                                {section.entries.map(({ item, index }) => (
                                    <PlanItemCard
                                        // A new ai_plan replaces the whole list, so the position is a fine key
                                        key={index}
                                        item={item}
                                        currentTask={item.target_id ? tasksById.get(item.target_id) : undefined}
                                        onChange={(changed) => onChange(index, changed)}
                                        onDismiss={() => onDismiss(index)}
                                    />
                                ))}
                            </ul>
                        </div>
                    ))}
            </ScrollArea>
        </div>
    );
}
