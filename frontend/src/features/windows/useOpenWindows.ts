"use client";

// Which of the main screen's windows are open (New task, Templates, Scheduled tasks, AI assistant), remembered in
// the browser's localStorage so they come back the same after a refresh or logging out and in.
// Saved per user: the key holds the user's id, which comes from the session (useAuth()).

import { useEffect, useState } from "react";
import { useAuth } from "@/core/auth-context";

/** The windows that are remembered. The recommendation panel isn't: it opens from the free minutes typed in. */
export type WindowName = "add" | "templates" | "scheduled" | "assistant";

/** Every window closed: the start for a user with nothing saved yet. */
const ALL_CLOSED: Record<WindowName, boolean> = { add: false, templates: false, scheduled: false, assistant: false };

/** Reads the saved open/closed flags under the key, or all closed if there's nothing (or nothing readable) there. */
function readSaved(key: string) {
    try {
        // localStorage only holds text, so the flags are saved as JSON. getItem gives null if the key isn't there
        const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
        // Starts from all closed, so a window added later (missing from an older save) is simply closed
        return { ...ALL_CLOSED, ...saved };
    } catch {
        // Broken text (e.g. edited by hand): start closed instead of crashing the page
        return ALL_CLOSED;
    }
}

/** Gives which windows are open, plus functions to open, close or flip one; every change is saved for this user. */
export function useOpenWindows() {
    const { session } = useAuth();
    // One entry per user. The main screen only shows when someone is logged in (RequireAuth), so session is set
    const key = `preamar-windows:${session?.user.id}`;
    // The function form of useState runs readSaved only once, on the first render
    const [open, setOpen] = useState<Record<WindowName, boolean>>(() => readSaved(key));

    // Each time a window opens or closes, save all the flags
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(open));
    }, [key, open]);

    /** Opens (true) or closes (false) one window. */
    function setWindow(name: WindowName, shown: boolean) {
        // [name]: uses the variable's value ("add", "templates", ...) as the field name
        setOpen((prev) => ({ ...prev, [name]: shown }));
    }

    /** Opens the window if it's closed, closes it if it's open. */
    function toggleWindow(name: WindowName) {
        setOpen((prev) => ({ ...prev, [name]: !prev[name] }));
    }

    return { open, setWindow, toggleWindow };
}
