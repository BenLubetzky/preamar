"use client";

// The Low / Medium / High picker, used by AddTaskForm, EditTaskForm and the assistant's PlanItemEditor.
// Holds no value itself: the form that uses it owns the importance and gets each change through onChange.

import { useId } from "react";
import type { Importance } from "../types";

type Props = {
    /** The level picked right now. */
    value: Importance;
    /** Called with the new level when the user picks one. */
    onChange: (value: Importance) => void;
};

/** The three choices, in order: the number saved and the word next to its radio button. */
const LEVELS: { value: Importance; label: string }[] = [
    { value: 0, label: "Low" },
    { value: 1, label: "Medium" },
    { value: 2, label: "High" },
];

/** Lets the user pick how important a task is. */
export function ImportanceField({ value, onChange }: Props) {
    // Radios with the same name form one group (picking one unpicks the others). useId gives every copy of this
    // field its own name, so two forms open at once never share a group.
    const name = useId();

    return (
        // fieldset + legend: the browser's way of saying "these inputs belong together, and this is their title"
        <fieldset className="mt-2.5">
            <legend className="mb-1 text-base tracking-wide text-muted">Importance</legend>
            <div className="flex gap-4">
                {LEVELS.map((level) => (
                    // The input sits inside its label, so clicking the word picks it; no id / htmlFor needed
                    <label key={level.value} className="flex cursor-pointer items-center gap-1.5 text-base text-muted">
                        <input
                            type="radio"
                            name={name}
                            checked={value === level.value}
                            onChange={() => onChange(level.value)}
                        />
                        {level.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
