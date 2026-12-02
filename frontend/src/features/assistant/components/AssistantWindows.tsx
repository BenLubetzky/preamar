"use client";

// The AI assistant's window under Tasks in HomeLayout's grid: the chat on the left, the plan on the right.
// Holds the chat, user_plan and last response id in React state (a page reload forgets them) and sends messages.

import { useEffect, useRef, useState } from "react";
import { DraggableWindow } from "@/features/windows/DraggableWindow";
import { useSendAssistantMessage } from "../hooks";
import type { ChatMessage, PlanItem } from "../types";
import { AssistantChat } from "./AssistantChat";
import { AssistantPlan } from "./AssistantPlan";

type Props = {
    /** Closes the assistant. */
    onClose: () => void;
    /** Passed on to the window so "put windows back" resets it too. */
    resetSignal: number;
};

/** The assistant window (chat + plan), scrolled into view when it opens. */
export function AssistantWindows({ onClose, resetSignal }: Props) {
    // Points at the chat's spot on the page, so we can scroll down to it
    const chatRef = useRef<HTMLDivElement>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    // The plan on screen. It's sent as user_plan, and each ai_plan that comes back replaces it.
    const [userPlan, setUserPlan] = useState<PlanItem[]>([]);
    // The last reply's id, sent back so OpenAI continues the same conversation
    const [responseId, setResponseId] = useState<string | null>(null);
    const sendMessage = useSendAssistantMessage();

    // [] = run once, right after the windows first appear on screen
    useEffect(() => {
        chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    /** Shows the user's message, sends it with the plan, then shows the reply and takes the new plan. */
    function handleSend(text: string) {
        // The updater form (prev => ...) always builds on the latest list
        setMessages((prev) => [...prev, { from: "user", text }]);
        sendMessage.mutate(
            { message: text, user_plan: userPlan, previous_response_id: responseId },
            {
                onSuccess: (response) => {
                    setMessages((prev) => [...prev, { from: "ai", text: response.reply }]);
                    setUserPlan(response.ai_plan);
                    setResponseId(response.response_id);
                },
            },
        );
    }

    /** Swaps in the user's edited version of one plan item. */
    function changePlanItem(index: number, item: PlanItem) {
        setUserPlan((prev) => prev.map((old, i) => (i === index ? item : old)));
    }

    /** Drops the plan items at these positions (dismissed or accepted). */
    function removePlanItems(indexes: number[]) {
        setUserPlan((prev) => prev.filter((_, i) => !indexes.includes(i)));
    }

    return (
        // col-span-3: a row of its own across all three columns. justify-self-center + w-[56rem]: a fixed width,
        // centered in that row; the side columns are equally wide, so that's centered under Tasks.
        // scroll-mt-6: a small gap above the window when it's scrolled to
        <div ref={chatRef} className="col-span-3 w-[56rem] justify-self-center scroll-mt-6">
            {/* One window, so the chat and the plan always move together */}
            <DraggableWindow title="AI assistant" onClose={onClose} resetSignal={resetSignal}>
                <div className="mt-2 flex gap-6">
                    {/* flex-1: the chat takes the space the plan doesn't */}
                    <div className="flex-1">
                        <AssistantChat
                            messages={messages}
                            onSend={handleSend}
                            isPending={sendMessage.isPending}
                            isError={sendMessage.isError}
                        />
                    </div>
                    {/* A thin line between the chat and the plan, like the one in the Tasks box */}
                    <div className="w-px bg-btn" />
                    <div className="w-72">
                        <AssistantPlan plan={userPlan} onChange={changePlanItem} onRemove={removePlanItems} />
                    </div>
                </div>
            </DraggableWindow>
        </div>
    );
}
