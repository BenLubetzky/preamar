// TanStack Query hooks for the AI assistant: components use these, never api.ts directly.
// Sending a message changes no data. Accepting a plan item goes through the normal task hooks (features/tasks/hooks.ts),
// so the lists update right away, exactly like a change made by hand.

import { useMutation } from "@tanstack/react-query";
import { useCreateTask, useDeleteTask, useUpdateTask } from "@/features/tasks/hooks";
import type { ScheduledTask, Task } from "@/features/tasks/types";
import { sendAssistantMessage } from "./api";
import type { PlanItem } from "./types";

/** Sends a chat message to the AI assistant; the reply and ai_plan arrive in onSuccess / data. */
export function useSendAssistantMessage() {
    // A mutation, not a query: it's a one-off action the user triggers, not data we keep in the cache
    return useMutation({ mutationFn: sendAssistantMessage });
}


/** Returns a function that carries out one plan item: creates, edits or deletes the task it describes. */
export function useAcceptPlanItem() {
    const createTask = useCreateTask();
    const updateTask = useUpdateTask();
    const deleteTask = useDeleteTask();

    /** Carries out the item; `task` is the existing task an edit or remove is about. */
    return function accept(item: PlanItem, task?: Task | ScheduledTask) {
        if (item.action === "remove") {
            if (task) deleteTask.mutate(task.id);
            return;
        }

        const isTemplate = item.kind === "template";
        // The task as the plan leaves it: GPT's (or the user's) value, or the existing task's where it's null
        const fields = {
            title: item.title ?? task?.title ?? "",
            description: item.description ?? task?.description ?? null,
            duration_minutes: item.duration_minutes ?? task?.duration_minutes ?? 0,
            // null from GPT = keep the task's level, or low (0) for a new task
            importance: item.importance ?? task?.importance ?? 0,
        };
        const subtaskTitles = item.subtasks ?? task?.subtasks.map((s) => s.title) ?? [];
        // Only templates can repeat
        const repeatDays = isTemplate ? (item.repeat_days ?? task?.repeat_days ?? []) : [];
        // Only normal tasks can have a date. null = right away on an add, leave the date alone on an edit
        const startDate = isTemplate ? null : item.start_date;

        if (item.action === "add") {
            createTask.mutate({
                ...fields, subtasks: subtaskTitles, is_template: isTemplate, repeat_days: repeatDays, start_date: startDate,
            });
            return;
        }

        if (task) {
            updateTask.mutate({
                id: task.id,
                changes: {
                    ...fields,
                    // A title that matches an existing subtask keeps that subtask's id, so its done state survives;
                    // any other title becomes a new subtask
                    subtasks: subtaskTitles.map((title) => ({ id: task.subtasks.find((s) => s.title === title)?.id, title })),
                    ...(isTemplate && { repeat_days: repeatDays }),
                    // Sent only when there's a date, so a null never wipes a scheduled task's date
                    ...(startDate !== null && { start_date: startDate }),
                },
            });
        }
    };
}
