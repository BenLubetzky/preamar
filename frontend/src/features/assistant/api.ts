// The call to the backend's /assistant endpoint.
// Goes through apiFetch (src/core/api-client.ts), which adds the token.

import { apiFetch } from "@/core/api-client";
import type { AssistantRequest, AssistantResponse } from "./types";

/** Sends one chat message with the user_plan and returns the AI's reply and ai_plan. */
export function sendAssistantMessage(request: AssistantRequest) {
    return apiFetch<AssistantResponse>("/assistant", { method: "POST", body: JSON.stringify(request) });
}
