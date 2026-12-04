# Preamar

**Got 10 free minutes? Preamar tells you exactly what to do with them.**

Preamar is a task planner built around the time you actually have. Tell it how many minutes are free, and it picks the set of tasks that fills them best, then walks you through them one by one with a timer. One-off tasks, routines that repeat on chosen days and tasks scheduled for later all live in one place, alongside an optional AI assistant that can plan them with you. All of it set in a pixel-art forest.

https://github.com/user-attachments/assets/e987348b-2ce6-4942-955f-cd58ff768546

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/preamar-main_page.png" alt="Preamar's main page: the recommendation panel, task list, scheduled tasks, templates and the New task window over a pixel-art forest">
      <br><sub><b>Main page</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/preamar-main_page_chatbot.png" alt="The AI assistant window: a chat on the left and a plan of suggested task changes on the right">
      <br><sub><b>AI assistant</b></sub>
    </td>
  </tr>
</table>

## Features

### Login and sign up

<p align="center">
  <img src="docs/screenshots/preamar-login_page.png" width="49%" alt="The login page over an animated pixel-art night valley with a waterfall and a lake">
  <img src="docs/screenshots/preamar-signup_page.png" width="49%" alt="The sign-up page with username, email and password fields over the same night valley">
</p>

- **Animated background:** a pixel-art night valley with a waterfall, a lake and fog, drawn live in the browser.
- **Simple form:** log in with email and password, or sign up with a username. Each user sees only their own tasks.
- **Stays logged in:** the session survives a page refresh.

### Main page

![Preamar's main page: the recommendation panel, task list, scheduled tasks, templates and the New task window over a pixel-art forest](docs/screenshots/preamar-main_page.png)

- **Recommendation panel:** type in your free minutes and it picks the combination of tasks that uses the most of that time without going over. If two combinations tie, the one with the older task wins.
- **Countdown and focus mode:** start the countdown and the panel shows one task at a time, with its own timer next to it. Timers keep counting below zero (in red), so running a little over is fine. Skip a task to leave it out of this round.
- **Tasks:** add, edit and delete tasks, each with a title, a description, its minutes and optional subtasks. Done tasks are deleted automatically after 24 hours.
- **Templates and repeat days:** save a task as a template to reuse it, or pick weekdays for it to repeat on. A repeating template adds a fresh copy to the task list on each of its days. Drag a template onto Tasks to add it.
- **Scheduled tasks:** give a task a start date and it stays hidden until that day.
- **Voice input:** speak a task's description. Speech to text runs fully in your browser, so your voice never leaves your computer.
- **Movable windows:** drag the windows anywhere on the screen. The ones you leave open stay open next time, and one button puts everything back in place.

### AI assistant

![The AI assistant window: the user asks for a bills task on Saturday and a longer run today, and the plan suggests both changes](docs/screenshots/preamar-main_page_chatbot.png)

- **Chat and plan in one window:** describe what you need in plain words, and the assistant answers and builds a plan next to the chat.
- **Sees your tasks:** it knows your current tasks, templates and scheduled tasks, so it doesn't plan the same thing twice.
- **Add, change, remove or postpone:** each suggestion is color-coded, and changed fields are marked so you can see exactly what's different.
- **You stay in control:** accept, edit or dismiss each suggestion, or accept them all at once. Nothing changes until you do.
- **Speak to it:** the same in-browser mic works for chat messages.

## Built with

| Part | Choice |
|---|---|
| Frontend | Next.js, TypeScript, TanStack Query |
| Backend | Python, FastAPI, SQLAlchemy, Alembic |
| Database and login | Supabase (Postgres, Auth, pg_cron, row-level security) |
| AI assistant | OpenAI API |
| Speech to text | Moonshine via transformers.js, in the browser |

## Running it locally

You need Node.js, Python 3.12+, a free [Supabase](https://supabase.com) project and an [OpenAI API key](https://platform.openai.com).

### 1. Supabase

In your Supabase project, turn on the **pg_cron** extension (Database > Extensions). The hourly jobs that create repeating tasks and clean up done tasks need it.

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # on macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt  # if blocked: python -m pip install -r requirements.txt
cp .env.example .env
```

**Fill in `backend/.env` before going on.** The next command needs it. Each line in the file says where its value comes from:

| Variable | Where to find it |
|---|---|
| `DATABASE_URL` | Supabase: the **Connect** button at the top > Connection string > **Session pooler**. Change the start from `postgresql://` to `postgresql+psycopg://`, and put your database password in place of `[YOUR-PASSWORD]`. |
| `SUPABASE_URL` | Supabase: Project Settings > Data API, e.g. `https://abcdefgh.supabase.co` |
| `OPENAI_API_KEY` | [platform.openai.com](https://platform.openai.com) > API keys |
| `MODEL` | The OpenAI model the assistant uses (any model name from OpenAI's model list) |

Then build the database and start the API:

```bash
alembic upgrade head          # creates the tables, rules and jobs in your database
                              # if blocked: python -m alembic upgrade head
python -m uvicorn app.main:app --reload
```

The API runs on `http://localhost:8000`.

If a firewall or antivirus blocks a command like `alembic` or `pip`, run it through Python instead with `python -m` in front (as the comments show). It runs the same tool, but through `python.exe`, which is usually allowed.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local    # then fill in your values (below)
npm run dev                   # if blocked: node node_modules/next/dist/bin/next dev
```

`frontend/.env.local` needs:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The same as the backend's `SUPABASE_URL` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase: Project Settings > API Keys, the key starting with `sb_publishable_` |
| `NEXT_PUBLIC_API_URL` | Already filled in: `http://localhost:8000` |

Open `http://localhost:3000`. The backend only accepts requests from this address; to use another one, change `allow_origins` in `backend/app/main.py`.

### 4. Desktop shortcut (optional)

Preamar can be installed from the browser, which gives you a desktop shortcut with its own icon. It opens Preamar in its own window, without tabs or an address bar.

With Preamar open at `http://localhost:3000`:

- **Edge:** `...` menu > Apps > Install this site as an app
- **Chrome:** `⋮` menu > Cast, save and share > Install page as app

The shortcut only opens the page, it doesn't start Preamar: the backend and frontend still need to be running.

## Project structure

```
backend/app/
  core/          shared code: database connection, login check
  features/      one folder per feature (tasks, subtasks, assistant, users)
frontend/src/
  app/           routes only: /, /login, /signup
  core/          the one API client, Supabase connection, auth context, TanStack Query setup
  features/      one folder per feature (tasks, subtasks, assistant, auth, voice, windows, scene)
demo-video/      the script that films the demo video
```

Each feature keeps everything it owns in its own folder. On the frontend, components never call the backend directly: component → hook → `api.ts` → API client.

## Demo video

The video at the top is filmed by a script, not recorded by hand. [Playwright](https://playwright.dev/python/) drives the real app in Microsoft Edge with a human-like mouse, while the page's clock is frozen and moved forward one frame at a time, so every one of the 60 frames per second is evenly spaced. The camera moves, captions and end card are drawn inside the page.

To film it yourself, with the backend and frontend running:

```bash
pip install playwright imageio-ffmpeg
python demo-video/login.py     # once: sign up with a username starting with "demo", then close the window
python demo-video/record.py    # about 3 minutes; writes demo-video/out/preamar-demo.mp4
```

Each take first resets the demo account to the same tasks, so it only runs on accounts whose username or email starts with "demo". The first take asks the AI assistant for one real answer and saves it; later takes replay it.

## What I learned

Preamar took me about a month to build, and finishing it was a big milestone for me.

- **Managing my time.** Building an app about using time well taught me to manage my own.
- **Comfort comes first.** Much of my focus went into making the interface comfortable for the person using it.
- **Small steps.** I split Preamar into small pieces and built and tested each one before moving on. I tested everything by hand and made sure I understood the functions underneath, not just that things worked.
- **Working with AI, not letting it work for me.** I built Preamar with Claude Code, and I reviewed every line of code it wrote. I consulted it, made a lot of suggestions and steered it until things were the way I wanted, so I always understood what was being built.
- **Building something I believe in.** I was passionate about this project, and I built the tool I needed myself. That's why I'm confident it can help other people too.

## License

MIT. See [LICENSE](LICENSE).

## Contact

Questions, ideas or feedback? Email me at [benlubetzky@gmail.com](mailto:benlubetzky@gmail.com).
