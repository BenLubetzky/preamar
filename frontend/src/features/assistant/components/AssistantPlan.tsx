"use client";

// The plan half of the assistant window: the suggestions, split into Tasks, Scheduled tasks and Templates sections,
// with Accept all. The plan comes from AssistantWindows; the tasks that edits/removes are about come from the task cache.

import { useScheduledTasks, useTasks, useTemplates } from "@/features/tasks/hooks";
import { startDateOf } from "@/features/tasks/schedule";
import type { ScheduledTask, Task } from "@/features/tasks/types";
import { useAcceptPlanItem } from "../hooks";
import type { PlanItem } from "../types";
import { PlanItemCard } from "./PlanItemCard";
import { ScrollArea } from "./ScrollArea";

type Props = {
    plan: PlanItem[];
    /** Replaces the item at this position in user_plan. */
    onChange: (index: number, item: PlanItem) => void;
    /** Removes the items at these positions from user_plan (after dismissing or accepting them). */
    onRemove: (indexes: number[]) => void;
};

/** Whether an item can be carried out: an add needs a title and minutes, an edit or remove needs its task,
 *  and a repeating template's daily copy can't be edited (the backend refuses it). */
function canAccept(item: PlanItem, task?: Task | ScheduledTask) {
    if (item.action === "add") return Boolean(item.title) && item.duration_minutes != null;
    if (!task) return false;
    return item.action === "remove" || task.template_id === null;
}

/** Lists the plan's suggestions, split into Tasks, Scheduled tasks and Templates. */
export function AssistantPlan({ plan, onChange, onRemove }: Props) {
    const { data: tasks = [] } = useTasks();
    const { data: templates = [] } = useTemplates();
    const { data: scheduled = [] } = useScheduledTasks();
    const accept = useAcceptPlanItem();
    // id -> task, so an edit or remove can show (and change) the whole task it's about.
    // The <...> says what the Map holds, since scheduled tasks carry a start_date and the others don't
    const tasksById = new Map<string, Task | ScheduledTask>(
        [...tasks, ...templates, ...scheduled].map((task) => [task.id, task]),
    );

    /** The existing task an item is about, if any. */
    function taskOf(item: PlanItem) {
        return item.target_id ? tasksById.get(item.target_id) : undefined;
    }

    // Keep each item's position in the whole plan: the sections are filtered, but changes go by that position
    const numbered = plan.map((item, index) => ({ item, index }));
    const acceptable = numbered.filter(({ item }) => canAccept(item, taskOf(item)));
    /** Whether the task, as the plan leaves it, has a start date: the item's own, or its existing task's. */
    function isScheduled(item: PlanItem) {
        return item.kind === "task" && (item.start_date ?? startDateOf(taskOf(item))) !== null;
    }

    const sections = [
        { name: "Tasks", entries: numbered.filter(({ item }) => item.kind === "task" && !isScheduled(item)) },
        { name: "Scheduled tasks", entries: numbered.filter(({ item }) => isScheduled(item)) },
        { name: "Templates", entries: numbered.filter(({ item }) => item.kind === "template") },
    ];

    /** Carries out one item and takes it off the plan. */
    function acceptOne(index: number) {
        accept(plan[index], taskOf(plan[index]));
        onRemove([index]);
    }

    /** Carries out every item that can be, and takes those off the plan; the rest stay for the user to look at. */
    function acceptAll() {
        acceptable.forEach(({ item }) => accept(item, taskOf(item)));
        onRemove(acceptable.map(({ index }) => index));
    }

    return (
        <div>
            <div className="flex items-center justify-between">
                <h3 className="text-xl text-soft">Plan</h3>
                {acceptable.length > 0 && (
                    <button type="button" className="btn h-7 px-2 text-base" onClick={acceptAll}>
                        Accept all
                    </button>
                )}
            </div>
            {plan.length === 0 && <p className="text-dim">No suggestions yet.</p>}

            <ScrollArea className="flex flex-col">
                {sections
                    .filter((section) => section.entries.length > 0)
                    .map((section, i) => (
                        // Every section after the first gets a thick line above it, so the sections are clearly apart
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
                                        currentTask={taskOf(item)}
                                        canAccept={canAccept(item, taskOf(item))}
                                        onAccept={() => acceptOne(index)}
                                        onChange={(changed) => onChange(index, changed)}
                                        onDismiss={() => onRemove([index])}
                                    />
                                ))}
                            </ul>
                        </div>
                    ))}
            </ScrollArea>
        </div>
    );
}
