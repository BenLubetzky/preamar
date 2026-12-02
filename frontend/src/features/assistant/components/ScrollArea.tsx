"use client";

// A box that stops growing at 20rem and scrolls, with the scrollbar hidden and a small down arrow under it
// while there's more below - the same look as the subtask and template lists. Used by the chat and the plan.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DownArrow } from "@/features/subtasks/components/SubtaskRows";

type Props = {
    /** Layout classes for the content inside (e.g. flex, gaps). */
    className?: string;
    children: ReactNode;
};

/** A scrolling box with a hidden scrollbar and a "more below" arrow. */
export function ScrollArea({ className = "", children }: Props) {
    // The box that scrolls, and the content inside it (which grows and shrinks)
    const boxRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [moreBelow, setMoreBelow] = useState(false);

    /** Shows the arrow when part of the content is hidden below the bottom edge. */
    function check() {
        const box = boxRef.current;
        if (!box) return;
        // scrollTop = how far it's scrolled, clientHeight = the visible part, scrollHeight = everything.
        // -1: rounding can leave half a pixel, which shouldn't count as "more"
        setMoreBelow(box.scrollTop + box.clientHeight < box.scrollHeight - 1);
    }

    // ResizeObserver calls check whenever the content's size changes: a new message, an editor opening, ...
    useEffect(() => {
        const content = contentRef.current;
        if (!content) return;
        const observer = new ResizeObserver(check);
        observer.observe(content);
        // Stop watching when the box goes away
        return () => observer.disconnect();
    }, []);

    return (
        <div>
            {/* The last two classes hide the scrollbar: scrollbar-width for most browsers, ::-webkit-scrollbar for
                older Safari. py-px keeps borders off the cut edge */}
            <div
                ref={boxRef}
                onScroll={check}
                className="max-h-80 overflow-y-auto py-px [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                <div ref={contentRef} className={className}>
                    {children}
                </div>
            </div>
            {/* invisible (not removed) when there's nothing below, so the box doesn't jump in height */}
            <div className={`mt-1 flex justify-center ${moreBelow ? "" : "invisible"}`} title="Scroll for more">
                <DownArrow />
            </div>
        </div>
    );
}
