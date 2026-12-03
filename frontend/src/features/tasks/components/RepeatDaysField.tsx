"use client";

// The "Repeat" option for a template: a button that opens a row of S M T W T F S toggles.
// Holds no days itself; they live in the form that uses it (AddTaskForm, EditTaskForm) and are sent on Save.

import { useState } from "react";

/** The day letters in order, Sunday first. A letter's position is its day number (0 = Sunday), same as the backend. */
const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

/** Full day names, for screen readers and the hover tooltip (two days share each of the letters S and T). */
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Props = {
    /** The chosen days, 0 = Sunday ... 6 = Saturday. */
    days: number[];
    /** Called with the new list whenever a day is turned on or off. */
    onChange: (days: number[]) => void;
    /** True locks every button (e.g. while a start date is picked: a scheduled task can't repeat). */
    disabled?: boolean;
};

/** Lets the user pick which weekdays a task repeats on. */
export function RepeatDaysField({ days, onChange, disabled = false }: Props) {
    // Starts open if days are already picked (editing a repeating template), closed otherwise
    const [open, setOpen] = useState(days.length > 0);

    /** Turns one day on or off; keeps the list sorted so it matches what the backend saves. */
    function toggleDay(day: number) {
        // (a, b) => a - b sorts by number; plain .sort() would compare them as text
        onChange(days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b));
    }

    if (!open) {
        return (
            // btn-ghost has no disabled look of its own, so the last two classes give it one (like btn's)
            <button
                type="button"
                className="btn-ghost mt-2.5 h-7 px-2.5 disabled:cursor-default disabled:opacity-50"
                onClick={() => setOpen(true)}
                disabled={disabled}
            >
                Repeat...
            </button>
        );
    }

    return (
        <div>
            <p className="mt-2.5 mb-1 text-base tracking-wide text-muted">Repeat on</p>
            <div className="flex gap-1">
                {DAY_LETTERS.map((letter, day) => {
                    const on = days.includes(day);
                    return (
                        // aria-pressed tells screen readers this is an on/off button and which state it's in
                        <button
                            key={day}
                            type="button"
                            aria-label={DAY_NAMES[day]}
                            aria-pressed={on}
                            title={DAY_NAMES[day]}
                            className={`size-7 disabled:cursor-default disabled:opacity-50 ${on ? "btn" : "btn-ghost"}`}
                            onClick={() => toggleDay(day)}
                            disabled={disabled}
                        >
                            {letter}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
