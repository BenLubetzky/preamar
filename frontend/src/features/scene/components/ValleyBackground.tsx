// Full-screen animated night valley that sits behind the login and sign-up pages, with the page's content on top.
// It owns the <canvas> (the drawing comes from ../valley.ts) and keeps the content hidden until the first frame
// is painted, so the logo and form never show up before the valley does.

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { startValley } from "../valley";

/** Fills the screen with the animated valley, behind everything else, and shows children once it's drawn. */
export function ValleyBackground({ children }: { children: ReactNode }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // False until the valley's first frame is on the canvas
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!canvasRef.current) return;
        return startValley(canvasRef.current, () => setReady(true));
    }, []);

    return (
        <>
            <canvas
                ref={canvasRef}
                width={400}
                height={240}
                aria-hidden="true"
                className="fixed inset-0 -z-10 h-full w-full bg-black object-cover [image-rendering:pixelated]"
            />
            {/* invisible (not removed) until ready: the content is laid out but hidden and can't be clicked
                or tabbed into, so nothing jumps when it appears */}
            <div className={ready ? "" : "invisible"}>{children}</div>
        </>
    );
}
