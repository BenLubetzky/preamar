"use client";

// The chat half of the assistant window: the message list and the box to type in.
// Keeps only the typed text; the messages come from AssistantWindows and a sent message goes up through onSend.

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { ChatMessage } from "../types";
import { DownArrow } from "@/features/subtasks/components/SubtaskRows";
import { ScrollArea } from "./ScrollArea";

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
    // Points at the message box, so we can set its height
    const inputRef = useRef<HTMLTextAreaElement>(null);
    // True while part of the typed text is hidden below the message box's bottom edge
    const [inputMoreBelow, setInputMoreBelow] = useState(false);

    /** Shows the message box's down arrow when there's more text below its bottom edge (same check as ScrollArea). */
    function checkInputMore() {
        const box = inputRef.current;
        if (!box) return;
        // -1: rounding can leave half a pixel, which shouldn't count as "more"
        setInputMoreBelow(box.scrollTop + box.clientHeight < box.scrollHeight - 1);
    }

    // Each time the text changes, fit the box's height to it (CSS max-h stops it at 4 lines, then it scrolls)
    useEffect(() => {
        const box = inputRef.current;
        if (!box) return;
        box.style.height = "auto"; // shrink first, so deleting lines makes it smaller again
        box.style.height = `${box.scrollHeight + 2}px`; // then fit all the text; +2 for the 1px border top and bottom
        checkInputMore();
    }, [input]);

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

    /** Sends the message on Enter; Shift+Enter makes a new line instead. */
    function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault(); // stop the new line
            e.currentTarget.form?.requestSubmit(); // runs handleSubmit, like pressing Send
        }
    }

    return (
        <div className="flex flex-col">
            <ScrollArea className="flex flex-col gap-2">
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
            </ScrollArea>

            {/* A grid: row 1 is the box and Send, row 2 is the arrow, centered under the box alone */}
            <form onSubmit={handleSubmit} className="mt-2 grid grid-cols-[1fr_auto] gap-x-2">
                {/* The last two classes hide the scrollbar, like the other lists: scrollbar-width for most browsers,
                    ::-webkit-scrollbar for older Safari */}
                <textarea
                    ref={inputRef}
                    className="field max-h-[86px] resize-none px-2 py-[6px] leading-[18px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onScroll={checkInputMore}
                    placeholder="Message the assistant"
                />
                {/* self-end keeps Send level with the box's bottom as it grows */}
                <button type="submit" className="btn h-8 self-end px-3" disabled={isPending}>
                    Send
                </button>
                {/* invisible (not removed) when there's nothing below, so the window doesn't jump in height */}
                <div className={`mt-1 flex justify-center ${inputMoreBelow ? "" : "invisible"}`} title="Scroll for more">
                    <DownArrow />
                </div>
            </form>
        </div>
    );
}
