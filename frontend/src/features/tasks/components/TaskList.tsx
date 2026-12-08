// Shows the user's task list; one task at a time can be switched into an edit form.
// The tasks come from useTasks() (hooks.ts).
// Shows up to 5 rows; past that the list scrolls (scrollbar hidden) with a small down arrow under it.
"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { isUnsaved, useTasks } from "../hooks";
import { DeleteTaskButton } from "./DeleteTaskButton";
import { TaskDoneCheckbox } from "./TaskDoneCheckbox";
import { EditTaskForm } from "./EditTaskForm";
import { IMPORTANCE_BG } from "../importance";
import { ImportanceLegend } from "./ImportanceLegend";
import { SubtaskList } from "@/features/subtasks/components/SubtaskList";
import { DownArrow } from "@/features/subtasks/components/SubtaskRows";

/** How many tasks show before the list starts to scroll. */
const VISIBLE_ROWS = 5;

/** Shows each task's title, description and duration, or the edit form for the one being edited. */
export function TaskList() {
  const { data: tasks, isPending, isError } = useTasks();
  const [editingId, setEditingId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // The list's height limit in px, or undefined for "no limit" (5 tasks or fewer)
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);
  const scrolls = (tasks?.length ?? 0) > VISIBLE_ROWS;
  // On: the list shows High tasks first, then Medium, then Low
  const [sortByImportance, setSortByImportance] = useState(false);

  // Rows differ in height (descriptions, subtasks, the edit form), so measure where the 5th row ends,
  // before the browser paints. Same approach as TemplateList. Must sit above the early returns below.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !scrolls) {
      setMaxHeight(undefined);
      return;
    }
    const lastVisible = list.children[VISIBLE_ROWS - 1] as HTMLElement;
    // + scrollTop: add back how far the list is scrolled. + 2: room for the py-px padding.
    const top = list.getBoundingClientRect().top;
    setMaxHeight(lastVisible.getBoundingClientRect().bottom - top + list.scrollTop + 2);
  }, [tasks, editingId, scrolls, sortByImportance]);

  if (isPending) return <p className="text-muted">Loading tasks...</p>;
  if (isError) return <p className="text-muted">Couldn&apos;t load your tasks.</p>;
  if (tasks.length === 0) return <p className="text-muted">No tasks yet.</p>;

  // [...tasks] copies the array first, because sort() changes the array it's called on (and tasks is the query cache's).
  // b - a puts the higher importance first; tasks with the same importance keep their order.
  const shown = sortByImportance ? [...tasks].sort((a, b) => b.importance - a.importance) : tasks;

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
        {shown.map((task) =>
          editingId === task.id ? (
            <li key={task.id} className="border border-line p-2">
              <EditTaskForm task={task} onClose={() => setEditingId(null)} />
            </li>
          ) : (
            // A task still waiting for its real id ignores clicks and is dimmed, so nothing is sent with the stand-in id
            <li
              key={task.id}
              className={`px-1 py-1 text-[22px] leading-6 ${IMPORTANCE_BG[task.importance]} ${isUnsaved(task) ? "pointer-events-none opacity-60" : ""}`}
            >
              <div className="flex items-center gap-2.5">
                <TaskDoneCheckbox task={task} />
                <span className={`min-w-0 flex-1 truncate ${task.done_at ? "text-dim line-through" : ""}`}>
                  {task.title}
                </span>
                <span className="text-muted">{task.duration_minutes} min</span>
                {/* A repeating task's copy is edited through its template, so it gets no edit button */}
                {task.template_id === null && (
                  <button
                    type="button"
                    onClick={() => setEditingId(task.id)}
                    className="flex h-8 cursor-pointer items-center px-2 text-lg text-dim hover:bg-btn hover:text-muted"
                  >
                    edit
                  </button>
                )}
                <DeleteTaskButton taskId={task.id} />
              </div>
              {task.description && <p className="truncate pl-6 text-lg text-dim">{task.description}</p>}
              {task.subtasks.length > 0 && (
                <div className="mt-0.5 pl-6">
                  <SubtaskList subtasks={task.subtasks} />
                </div>
              )}
            </li>
          ),
        )}
      </ul>
      {scrolls && (
        <div className="mt-1 flex justify-end px-1" title="Scroll for more">
          <DownArrow />
        </div>
      )}

      {/* A thin divider, then the sort toggle on the left and the colour key on the right */}
      <div className="mt-2 flex items-center justify-between border-t border-btn pt-2">
        <label className="flex cursor-pointer items-center gap-2 text-lg text-muted hover:text-soft">
          <input
            type="checkbox"
            checked={sortByImportance}
            onChange={(e) => setSortByImportance(e.target.checked)}
            className="size-4 shrink-0 cursor-pointer appearance-none border border-muted checked:border-accent checked:bg-accent"
          />
          Sort by importance
        </label>
        <ImportanceLegend />
      </div>
    </>
  );
}
