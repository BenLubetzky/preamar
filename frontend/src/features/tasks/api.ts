// The calls to the backend's /tasks endpoints, one function per endpoint.
// Everything goes through apiFetch (src/core/api-client.ts), which adds the token.

import { apiFetch } from "@/core/api-client";
import type { ScheduledTask, Task, TaskCreate, TaskUpdate } from "./types";

/** Gets the user's normal tasks (no templates), oldest first. */
export function getTasks(){
    // Telling TypeScript that this call returns a list of tasks and can autocomplete fields
    return apiFetch<Task[]>("/tasks");
}


/** Gets the user's templates, oldest first. */
export function getTemplates() {
    return apiFetch<Task[]>("/tasks?templates=true");
}


/** Gets the user's scheduled tasks (their start date hasn't come yet), soonest first. */
export function getScheduledTasks() {
    return apiFetch<ScheduledTask[]>("/tasks/scheduled");
}


/** Creates a new normal task copied from the given one (a template) and returns it. */
export function copyTask(id: string) {
    return apiFetch<Task>(`/tasks/${id}/copy`, { method: "POST" });
}


/** Creates a task and returns it. */
export function createTask(task: TaskCreate) {
    return apiFetch<Task>("/tasks", { method: "POST", body: JSON.stringify(task) });
}


/** Changes the sent fields of a task and returns it. */
export function updateTask(id: string, changes: TaskUpdate) {
    return apiFetch<Task>(`/tasks/${id}`, { method:"PATCH", body:JSON.stringify(changes)});
}


/** Deletes a task.  */
export function deleteTask(id: string) {
    return apiFetch<void>(`/tasks/${id}`, { method: "DELETE" });
}


/** Marks a task as done and returns it. */
export function markTaskDone(id: string) {
    return apiFetch<Task>(`/tasks/${id}/done`, { method: "POST" })
}


/** Marks a task as not done and returns it. */
export function markTaskUndone(id: string) {
    return apiFetch<Task>(`/tasks/${id}/undone`, { method: "POST" });
}


/** Gets the tasks recommended for the given free minutes, skipping tasks marked as skip */
export function getRecommendation(minutes: number, skip: string[]){
    const params = new URLSearchParams({ minutes: String(minutes) });
    skip.forEach((id) => params.append("skip", id));
    return apiFetch<Task[]>(`/tasks/recommend?${params}`);
}