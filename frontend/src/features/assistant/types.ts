// The shapes of AI assistant data going to and coming from the backend
// Mirrors backend/app/features/assistant/schemas.py: change one, change the other

import type { Importance } from "@/features/tasks/types";

/** One suggested change in a plan: add, edit or remove a task or template (PlanItem). */
export type PlanItem = {
    action: "add" | "edit" | "remove";
    kind: "task" | "template";
    /** The task being edited or removed; null when adding. */
    target_id: string | null;
    /** null = not part of this change. */
    title: string | null;
    description: string | null;
    duration_minutes: number | null;
    /** The full subtask list after the change, as titles; null = leave them alone. */
    subtasks: string[] | null;
    /** 0 = Sunday ... 6 = Saturday. */
    repeat_days: number[] | null;
    /** Normal tasks only: the day it first shows up, "YYYY-MM-DD"; null = right away (add) or unchanged (edit). */
    start_date: string | null;
    /** null = low (add) or unchanged (edit). */
    importance: Importance | null;
};

/** What we send with each chat message (AssistantRequest). */
export type AssistantRequest = {
    message: string;
    /** The plan as it is on screen, including the user's edits. */
    user_plan: PlanItem[];
    /** The last reply's id so OpenAI can chain the conversation; null on the first message. */
    previous_response_id: string | null;
};

/** One message in the chat. Frontend only: the backend never sees the list, OpenAI keeps the history. */
export type ChatMessage = {
    from: "user" | "ai";
    text: string;
};

/** What the backend sends back (AssistantResponse). */
export type AssistantResponse = {
    reply: string;
    ai_plan: PlanItem[];
    /** Sent back as previous_response_id with the next message. */
    response_id: string;
};
