// TanStack Query hook for the AI assistant: components use this, never api.ts directly.
// The assistant changes no data, so nothing in the cache needs refreshing.

import { useMutation } from "@tanstack/react-query";
import { sendAssistantMessage } from "./api";

/** Sends a chat message to the AI assistant; the reply and ai_plan arrive in onSuccess / data. */
export function useSendAssistantMessage() {
    // A mutation, not a query: it's a one-off action the user triggers, not data we keep in the cache
    return useMutation({ mutationFn: sendAssistantMessage });
}
