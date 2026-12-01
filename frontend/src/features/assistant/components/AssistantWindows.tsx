"use client";

// The AI assistant's window under Tasks in HomeLayout's grid: the chat on the left, the plan on the right.
// Will hold the chat, user_plan and last response id in React state, so a page reload forgets them.

import { useEffect, useRef } from "react";
import { DraggableWindow } from "@/features/windows/DraggableWindow";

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

    // [] = run once, right after the windows first appear on screen
    useEffect(() => {
        chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    return (
        // col-start-2 col-span-2: starts under Tasks and stretches over the right column too.
        // scroll-mt-6: a small gap above the window when it's scrolled to
        <div ref={chatRef} className="col-start-2 col-span-2 scroll-mt-6">
            {/* One window, so the chat and the plan always move together */}
            <DraggableWindow title="AI assistant" onClose={onClose} resetSignal={resetSignal}>
                <div className="mt-2 flex gap-6">
                    {/* flex-1: the chat takes the space the plan doesn't */}
                    <div className="flex-1">
                        <p className="text-dim">Chat goes here</p>
                    </div>
                    {/* A thin line between the chat and the plan, like the one in the Tasks box */}
                    <div className="w-px bg-btn" />
                    <div className="w-72">
                        <h3 className="text-xl text-soft">Plan</h3>
                        <p className="text-dim">Plan goes here</p>
                    </div>
                </div>
            </DraggableWindow>
        </div>
    );
}
