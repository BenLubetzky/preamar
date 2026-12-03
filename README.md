# Preamar

You tell the app how much free time you have, and it tells you which of your tasks to do with it.

![Preamar's main screen: 45 free minutes, and the recommendation panel picks "Read a chapter" and "Answer emails" from the task list](docs/screenshots/recommendation.jpg)

## Screenshots

**Pick the tasks that fit.** Type in your free minutes and the recommendation panel picks the combination of tasks that uses the most of that time without going over (screenshot above).

**Work through them one at a time.** Start the countdown and the panel shows one task at a time, with its own timer next to it.

![The recommendation panel showing task 1 of 2, "Read a chapter", with its own timer and the main countdown running](docs/screenshots/focus-timer.jpg)

**Add tasks, subtasks and repeating templates.** A task can have subtasks, be saved as a template, or repeat on chosen weekdays. A repeating template adds a fresh copy to the task list on each of its days.

![The New task window with "Morning stretch", 10 minutes, set to repeat on Monday, Wednesday and Friday](docs/screenshots/new-task-repeat.jpg)

## Built with

Next.js + TanStack Query on the frontend, Python + FastAPI + SQLAlchemy on the backend, and Supabase (Postgres, Auth, pg_cron) for the database and login. Speech to text runs in the browser with Moonshine (transformers.js). The AI assistant uses OpenAI's GPT from the backend.

## MVP

- **Task list:** add, edit and delete tasks. Each task has a title, a short description and how long it takes.
- **Free time:** type in how many minutes you have.
- **Recommendation:** the app suggests which tasks fit into that time.
- **Login:** each user sees only their own tasks.

## After the MVP

- **Countdown timer:** a timer for the free time, with Start and Pause. It keeps counting below zero (turns red) instead of stopping, so running a little over is fine.
- **Per-task timer:** in the one-task view, each task gets its own small timer for its minutes, next to the task. Amber while there's time left, red below zero. It pauses with the main timer and starts again for each task.
- **Skip a task:** leave a task out of the current recommendation without marking it done. Skips last until the Refresh button or a page reload.
- **Auto-delete done tasks:** a pg_cron job in the database runs every hour and deletes tasks marked done more than 24 hours ago.

## Open decisions

Discussed one at a time, in this order:

1. **Database:** decided. `users` (id, username, created_at) and `tasks` (id, user_id, title, description, duration_minutes, done_at, created_at). RLS on both. A database trigger adds the `users` row when someone signs up (the username comes from the signup).
2. **Recommendation rule:** decided. From the unfinished tasks, pick the combination that uses the most of the free time without going over. If several combinations tie, pick the one that holds the oldest task (and among tasks with the same duration, the older one goes first).
3. **Structure and names:** decided.
   - **Backend:** each feature is a folder in `app/features/` with `models.py` (the table), `schemas.py` (the data shapes) and `router.py` (the endpoints). Shared code lives in `app/core/`.
   - **Frontend (TypeScript):** `src/app/` holds only routes: `/` (task list + free time), `/login`, `/signup`. Each feature is a folder in `src/features/` with `api.ts` (calls to the backend), `hooks.ts` (TanStack Query hooks), `types.ts` (the data shapes) and `components/`. The recommendation lives inside `tasks/`. Shared code lives in `src/core/`: the one API client, the Supabase connection, the auth context (`useAuth()`) and the TanStack Query setup. Components never call `fetch` directly: component → hook → `api.ts` → API client.

## Later

In order:

1. **Mic for descriptions** (done): speak to add to a task's description. The Moonshine model runs in the user's browser via transformers.js (free, private, works in every modern browser). Chrome's Web Speech API was tried first and was too inaccurate.
2. **Movable boxes** (done): drag the main screen's boxes around.
   - **Layout:** recommendation panel on the left, Tasks in the center, New task on the right with Templates under it (Templates moves to the top when New task is closed).
   - **Front window:** clicking or grabbing a window brings it in front of the others.
   - **Top-right bar:** always on top. A two-windows icon puts every window back in its default place (only the position changes), plus log out.
   - **Scrolling lists:** subtasks (in New task and Edit task) scroll after 3 rows, templates after 4. The scrollbar is hidden; a small down arrow shows there's more, and a newly added subtask scrolls into view.
3. **Instant updates** (done): change the screen right away (e.g. marking a task done) while the backend saves, instead of waiting for the refetch.
4. **Repeat days** (done): pick weekdays (S M T W T F S) for a task to repeat on.
   - **Always a template:** a task with repeat days is saved as a template and edited only in Templates. The database enforces it (a check rule). Saving a template opens the Templates box.
   - **Daily copies:** an hourly pg_cron job runs the database function `create_repeat_tasks()`. On a template's day (Lisbon time) it adds a normal copy of it, with its subtasks, to the task list. It skips the template if a copy is still unfinished or was already made today. The backend also runs it right after a repeating template is saved, so today's copy shows up at once.
   - **Copies:** a copy points at its template (`template_id`) and can't be edited. Once done, it's deleted after 24 hours like any task.
5. **AI assistant** (done): the "AI assistant" button, to the right of "Got free time?", opens one movable window under Tasks: the chat on the left, the plan on the right.
   - **GPT:** the backend calls OpenAI's Responses API (model from `MODEL` in `backend/.env`). Each message sends the user's message, their unfinished tasks and templates (read from the database by the backend) and `user_plan`, the plan as it is on screen. `previous_response_id` lets OpenAI keep the conversation, so the chat isn't resent.
   - **Plan:** GPT returns a reply plus `ai_plan`, which becomes the new `user_plan`. Suggestions sit in Tasks and Templates sections, each in a box tinted green (add), amber (edit) or red (remove). An edit shows the whole task; fields it changes get a red "(CHANGED)" tag and orange italic.
   - **Buttons:** accept, edit (pre-filled, title and minutes required) and dismiss on each suggestion, plus Accept all. Accepting goes through the normal task hooks; the assistant itself never changes data.
   - **Memory:** the chat and plan are forgotten on a page reload.
6. **Assistant touch-ups** (done):
   - **Mic** (done): speak a chat message, like the mic for descriptions. The mic sits next to Send; the spoken draft shows in the box until the phrase is finished.
   - **Centered** (done): the assistant window sits in its own row, centered under Tasks and wider (56rem).
   - **Growing message box** (done): the chat input wraps to a new line instead of scrolling sideways and grows up to 4 lines, then scrolls (scrollbar hidden, small down arrow) like the other lists. Enter sends, Shift+Enter adds a new line.
7. **Login redesign** (done): an animated pixel night valley behind the page (`features/scene/valley.ts`, the same style as the task list's forest), the logo top-left like the main screen, and a simple boxless form: white text, white inputs, a text-only "log in" button, and the sign-up link above the inputs.
8. **Sign up** (done): `/signup` uses the same background and design as login.
9. **Shorter task list** (done): Tasks shows 5 rows and scrolls the rest (scrollbar hidden, small down arrow), like templates after 4.
10. **Template descriptions** (done): a › arrow on each template opens its whole description under it, like the recommendation panel. Arrows in both lists have a bigger click box.
11. **Future tasks** (done): a task can get a start date, and it stays hidden until that date (Lisbon time).
   - **No job:** nothing copies or adds the task later. The endpoints that list tasks (the task list, the recommendation panel, the assistant's task list) skip tasks whose start date is after today, so the task appears on its own once the date arrives.
   - **New task form:** an optional date picker (date only, no time). It starts from tomorrow; past dates can't be picked. A task with a date can't be a template: "save as template" and the repeat days are disabled while a date is picked, and the database refuses a template with a date (a check rule). Saving a task with a date opens the Scheduled tasks box, like saving a template opens Templates.
   - **Not shown anywhere else:** once a task appears, nothing on it shows that it had a date.
   - **Scheduled tasks window:** a "scheduled" button next to "templates" opens a window (left column, under the recommendation panel) listing the tasks that haven't appeared yet, each with its date and its whole description. Each one can be viewed, edited (including the date) and deleted.
   - **The assistant:** sees every unfinished task, scheduled ones included (each with its `start_date`), plus `today`, so it doesn't plan something twice. It can suggest a task for a later date; its prompt has rules for this.
   - **Assistant plan:** gets a third section, Scheduled tasks, next to Tasks and Templates. The assistant may give a task in the list a date (postpone it): nothing is copied or deleted, only `start_date` changes, so the task leaves the task list and shows up under Scheduled tasks.
12. **Login and logout loading** (done): the login and sign-up pages stay black until the valley's first frame is drawn, then the logo and form show together with it (before, they showed over a black screen first). Logging out lands on `/login`, so it gets the same.
13. **Remember open windows** (done): the main screen's windows that were open (New task, Templates, Scheduled tasks, AI assistant) stay open after a refresh or logging out and in, and closed ones stay closed. Stored in the browser's localStorage per user (the key holds the user's id), not in the database. The recommendation panel isn't remembered; the AI assistant comes back empty.