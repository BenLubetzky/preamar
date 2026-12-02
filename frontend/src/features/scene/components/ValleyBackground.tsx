// Full-screen animated night valley that sits behind the login page
// It owns only the <canvas>; the drawing comes from ../valley.ts

"use client";

import { useEffect, useRef } from "react";
import { startValley } from "../valley";

/** Fills the screen with the animated valley, behind everything else. */
export function ValleyBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        return startValley(canvasRef.current);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            width={400}
            height={240}
            aria-hidden="true"
            className="fixed inset-0 -z-10 h-full w-full bg-black object-cover [image-rendering:pixelated]"
        />
    );
}
