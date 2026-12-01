"use client";

// The chat half of the assistant window: the message list and the box to type in.
// Keeps only the typed text; the messages come from AssistantWindows and a sent message goes up through onSend.

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage } from "../types";

type Props = {
    messages: ChatMessage[];
    /** Called with the typed text when the user sends a message. */
    onSend: (text: string) => void;
    /** True while waiting for the AI's reply. */
    isPending: boolean;
    /** True if the last message failed to send. */
    isError: boolean;
};

/** Shows the conversation and lets the user send a new message. */
export function AssistantChat({ messages, onSend, isPending, isError }: Props) {
    const [input, setInput] = useState("");
    // Points at an empty div after the last message, so we can scroll down to it
    const endRef = useRef<HTMLDivElement>(null);

    // Each time a message is added (or the "thinking" line shows), scroll the list to the bottom
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, [messages.length, isPending]);

    /** Sends the typed text up and clears the box. */
    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const text = input.trim();
        if (!text || isPending) return;
        onSend(text);
        setInput("");
    }

    return (
        <div className="flex flex-col">
            {/* max-h + overflow-y-auto: the list stops growing at 20rem and scrolls instead */}
            <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
                {messages.length === 0 && (
                    <p className="text-dim">Ask me to plan your day, add tasks, or tidy up your templates.</p>
                )}
                {messages.map((message, i) => (
                    // The list only ever grows at the end, so the index is a safe key here
                    <p
                        key={i}
                        // whitespace-pre-wrap keeps the AI's line breaks; the user's messages sit on the right
                        className={`whitespace-pre-wrap ${message.from === "user" ? "self-end text-right text-ink" : "text-soft"}`}
                    >
                        {message.text}
                    </p>
                ))}
                {isPending && <p className="text-dim">thinking...</p>}
                {isError && <p className="text-red-400">Couldn&apos;t reach the assistant. Try again.</p>}
                <div ref={endRef} />
            </div>

            <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
                <input
                    className="field h-8 flex-1 px-2"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Message the assistant"
                />
                <button type="submit" className="btn h-8 px-3" disabled={isPending}>
                    Send
                </button>
            </form>
        </div>
    );
}
