"use client";

// The Scheduled tasks window's list: tasks whose start date hasn't come yet, soonest first, each with its date.
// The › arrow opens the whole description; edit opens EditTaskForm (with the date); delete removes the task.
// The tasks come from useScheduledTasks() (hooks.ts).
// Shows up to 4 rows; past that the list scrolls (scrollbar hidden) with a small down arrow under it, like Templates.

import { useLayoutEffect, useRef, useState } from "react";
import { isUnsaved, useScheduledTasks } from "../hooks";
import { formatStartDate } from "../schedule";
import { DeleteTaskButton } from "./DeleteTaskButton";
import { EditTaskForm } from "./EditTaskForm";
import { IMPORTANCE_BG } from "../importance";
import { DownArrow } from "@/features/subtasks/components/SubtaskRows";

/** How many scheduled tasks show before the list starts to scroll. */
const VISIBLE_ROWS = 4;

/** Shows each scheduled task's date, title and duration, with its description under the › arrow. */
export function ScheduledList() {
    const { data, isPending, isError } = useScheduledTasks();
    // A task whose date was just cleared keeps sitting in this list (with no date) until the refetch;
    // it already belongs to the task list, so it's left out here
    const tasks = data?.filter((task) => task.start_date);
    const [editingId, setEditingId] = useState<string | null>(null);
    // The tasks whose description is open right now
    const [openIds, setOpenIds] = useState<string[]>([]);
    const listRef = useRef<HTMLUListElement>(null);
    // The list's height limit in px, or undefined for "no limit" (4 tasks or fewer)
    const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);
    const scrolls = (tasks?.length ?? 0) > VISIBLE_ROWS;

    // Same measuring as TemplateList: rows grow when a description opens, so the limit is where the 4th row ends.
    // Must sit above the early returns below: React needs the same hooks, in the same order, every render.
    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list || !scrolls) {
            setMaxHeight(undefined);
            return;
        }
        const lastVisible = list.children[VISIBLE_ROWS - 1] as HTMLElement;
        // + scrollTop: rows scrolled out of view moved up by that much. + 2: room for the py-px padding
        const top = list.getBoundingClientRect().top;
        setMaxHeight(lastVisible.getBoundingClientRect().bottom - top + list.scrollTop + 2);
    }, [tasks, editingId, scrolls, openIds]);

    if (isPending) return <p className="text-muted">Loading scheduled tasks...</p>;
    if (isError || !tasks) return <p className="text-muted">Couldn&apos;t load your scheduled tasks.</p>;
    if (tasks.length === 0) {
        return <p className="text-muted">Nothing scheduled. Pick a &quot;Start on&quot; date when adding a task.</p>;
    }

    /** Opens or closes the description under one task. */
    function toggleDescription(id: string) {
        setOpenIds(openIds.includes(id) ? openIds.filter((x) => x !== id) : [...openIds, id]);
    }

    return (
        <>
            {/* The last two scroll classes hide the scrollbar: scrollbar-width for most browsers,
                ::-webkit-scrollbar for older Safari */}
            <ul
                ref={listRef}
                className={`space-y-1 ${
                    scrolls ? "overflow-y-auto py-px [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""
                }`}
                style={{ maxHeight }}
            >
                {tasks.map((task) => {
                    const open = openIds.includes(task.id);
                    return editingId === task.id ? (
                        <li key={task.id} className="border border-line p-2">
                            <EditTaskForm task={task} onClose={() => setEditingId(null)} />
                        </li>
                    ) : (
                        <li
                            key={task.id}
                            // A task still waiting for its real id can't be clicked, and is dimmed
                            className={`px-1 py-1 text-[22px] leading-6 ${IMPORTANCE_BG[task.importance]} ${isUnsaved(task) ? "pointer-events-none opacity-60" : ""}`}
                        >
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    aria-label={open ? "Hide description" : "Show description"}
                                    aria-expanded={open}
                                    // A 32px square so it's easy to hit; only the › inside rotates
                                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-accent hover:bg-btn"
                                    onClick={() => toggleDescription(task.id)}
                                >
                                    <span className={`transition-transform ${open ? "rotate-90" : ""}`}>›</span>
                                </button>
                                <span className="min-w-0 flex-1 truncate">{task.title}</span>
                                <span className="text-muted">{task.duration_minutes} min</span>
                                <button
                                    type="button"
                                    onClick={() => setEditingId(task.id)}
                                    className="flex h-8 cursor-pointer items-center px-2 text-lg text-dim hover:bg-btn hover:text-muted"
                                >
                                    edit
                                </button>
                                <DeleteTaskButton taskId={task.id} />
                            </div>
                            {/* Under the row: the day it shows up, then the whole description */}
                            <p className="mt-1 text-lg text-accent">{formatStartDate(task.start_date)}</p>
                            {open && <p className="text-lg text-dim">{task.description ?? "No description."}</p>}
                        </li>
                    );
                })}
            </ul>
            {scrolls && (
                <div className="mt-1 flex justify-end px-1" title="Scroll for more">
                    <DownArrow />
                </div>
            )}
        </>
    );
}
