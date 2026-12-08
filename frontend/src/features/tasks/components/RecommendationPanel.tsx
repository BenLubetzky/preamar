"use client";

// The left box: which tasks fit the user's free minutes, with skip and refresh.
// The minutes come from HomeLayout.tsx; the answer comes from useRecommendation in hooks.ts

import { useState } from "react";
import { useRecommendation, useTasks } from "../hooks";
import { Countdown } from "./Countdown";
import type { Task } from "../types";
import { FocusTask } from "./FocusTask";
import { IMPORTANCE_BG } from "../importance";

type Props = {
    /** The free minutes the user submitted, or null before the first request. */
    minutes: number | null;
}

/** Shows the recomended tasks for the given amount of minutes. */
export function RecommendationPanel({ minutes }: Props) {
    const [skipped, setSkipped] = useState<string[]>([]);
    const [openIds, setOpenIds] = useState<string[]>([]);
    const [focusTasks, setFocusTasks] = useState<Task[] | null>(null);
    const [current, setCurrent] = useState(0);
    // Lives here (not in Countdown) so the main timer and the task timer pause together
    const [running, setRunning] = useState(false);
    const { data: tasks, isPending, isError } = useRecommendation(minutes, skipped);
    // The live task list, so the one-task view shows fresh subtask ticks instead of the frozen copy
    const { data: allTasks } = useTasks();

    /** Adds a task for the skipped list so the next recommendation leaves it out. */
    function skipTask(id: string) {
        setSkipped([...skipped, id]);
    }

    /** Opens or closes the description under one task */
    function toggleDescription(id: string) {
        setOpenIds(openIds.includes(id) ? openIds.filter((x) => x!== id) : [...openIds, id]);
    }

    /** On the first Start, freezes the current list of tasks. */
    function startFocus() {
        if (focusTasks === null && tasks) setFocusTasks(tasks);
    }

    /** Play/pause for both timers; pressing play also enters the one-task view. */
    function toggleRunning() {
        if (!running) startFocus();
        setRunning(!running);
    }

    if (minutes == null) return null;

    // One-task mode. Its shape matches the list's return below (a <div>, then the Countdown second),
    // so React keeps the same Countdown and the timer doesn't reset.
    if (focusTasks) {
        // The frozen list fixes the order and count; the data shown comes from the live list
        // (falls back to the frozen copy if the task is gone from it, e.g. deleted meanwhile)
        const frozen = focusTasks[current];
        const task = frozen && (allTasks?.find((t) => t.id === frozen.id) ?? frozen);
        return (
            <div>
                {task ? (
                    <FocusTask 
                        key={task.id}
                        task={task}
                        position={current + 1}
                        count = {focusTasks.length}
                        onDone={() => setCurrent(current + 1)}
                        running={running}
                    />
                ) : (
                    <p className="mt-1.5 text-xl text-soft">All done! Nice work.</p>
                )}
                <Countdown key={minutes} minutes={minutes} running={running} onToggle={toggleRunning}/>
            </div>
        )
    }

    if (isPending) return <p className="text-muted">Finding tasks...</p>;
    if (isError) return <p className="text-red-400">Couldn&apos;t get a recommendation.</p>;
    if (tasks.length === 0) return <p className="text-soft">Nothing fits inside {minutes} minutes.</p>;

    const total = tasks.reduce((sum, task) => sum + task.duration_minutes, 0);
    return (
        <div>
            <div>
                <p className="mt-1.5 mb-2.5 leading-[18px] text-soft">
                    {fitMessage(tasks.length, minutes)}
                </p>
                <ul className="space-y-0.5">
                    {tasks.map((task) => {
                        const open = openIds.includes(task.id);
                        return (
                            <li key={task.id} className={`border border-focus px-1.5 py-0.5 leading-5 ${IMPORTANCE_BG[task.importance]}`}>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label={open ? "Hide description" : "Show description"}
                                        aria-expanded={open}
                                        // A 24px square so it's easy to hit; only the › inside rotates
                                        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-accent hover:bg-btn"
                                        onClick={() => toggleDescription(task.id)}
                                    >
                                        <span className={`transition-transform ${open ? "rotate-90" : ""}`}>›</span>
                                    </button>
                                    <span className="min-w-0 flex-1 truncate">{task.title}</span>
                                    <span className="text-muted">{task.duration_minutes}</span>
                                    <button
                                        type="button"
                                        className="cursor-pointer text-base text-dim hover:text-muted"
                                        onClick={() => skipTask(task.id)}
                                    >
                                        skip
                                    </button>
                                </div>
                                {open && (
                                    <p className="mt-1 text-base leading-[18px] text-soft">
                                        {task.description ?? "No description."}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
                {skipped.length > 0 && (
                    <button
                        type="button"
                        className="btn-ghost mt-2 h-6 px-2 text-base"
                        onClick={() => setSkipped([])}
                    >
                        Refresh
                    </button>
                )}
                <div className="my-2.5 h-px bg-btn" />
                <div className="flex justify-between text-base text-muted">
                    <span>used</span>
                    <span>{total} / {minutes} min</span>
                </div>
                {/* The striped bar: its width is the share of the free minutes the tasks use. */}
                <div className="mt-1 h-2 border border-line p-px">
                    <div
                        className="h-full bg-[repeating-linear-gradient(90deg,#B08A3A_0_4px,#8A6A30_4px_6px)]"
                        style={{ width: `${Math.min(100, Math.round((total / minutes) * 100))}%` }}
                    />
                </div>
            </div>
            <Countdown key={minutes} minutes={minutes} running={running} onToggle={toggleRunning}/>
        </div>
    );
}

const COUNT_WORDS = ["", "This one", "These two", "These three", "These four", "These five"];

/** Builds the sentence above the list, e.g. "These three fit inside your 45 minutes." */
function fitMessage(count: number, minutes: number) {
    const who = COUNT_WORDS[count] ?? `These ${count}`;
    return `${who} ${count === 1 ? "fits" : "fit"} inside your ${minutes} minutes.`;
}
