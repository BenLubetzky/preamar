# Resets the demo account to the same tasks and templates before every take, through the real backend API.
# Runs inside the logged-in page, so it uses that page's Supabase session. Refuses any account whose
# username or email doesn't start with "demo", so it can never wipe a real account.

from browser import API_URL

# Created in this order, so "oldest first" (the recommendation's tie-break) is always the same.
TASKS = [
    {"title": "Answer emails", "description": "Inbox down to zero before lunch.", "duration_minutes": 15,
     "subtasks": ["Work inbox", "Uni inbox"]},
    {"title": "Read a chapter", "description": "The new sci-fi book on the shelf.", "duration_minutes": 20},
    {"title": "Water the plants", "description": "The ones by the window.", "duration_minutes": 5},
    {"title": "Go for a run", "description": "Along the river.", "duration_minutes": 25},
    {"title": "Study Spanish", "description": "Study session with Anna on Wednesday.", "duration_minutes": 15,
     "subtasks": ["Chapter 1", "Chapter 2"]},
    {"title": "Call grandma", "description": "Ask about the trip.", "duration_minutes": 10},
]

TEMPLATES = [
    {"title": "Weekly review", "description": "Plan next week's tasks.", "duration_minutes": 30,
     "is_template": True, "repeat_days": [0]},
    {"title": "Tidy the desk", "duration_minutes": 10, "is_template": True},
]

RESET_JS = """
async ({ api, tasks, templates }) => {
    const key = Object.keys(localStorage).find((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
    if (!key) throw new Error("Not logged in: run login.py first");
    const session = JSON.parse(localStorage.getItem(key));
    const user = session.user;
    const name = (user.user_metadata?.username ?? "").toLowerCase();
    if (!name.startsWith("demo") && !user.email.toLowerCase().startsWith("demo")) {
        throw new Error(`Refusing to reset "${name || user.email}": not a demo account`);
    }
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` };
    const get = (path) => fetch(api + path, { headers }).then((r) => r.json());
    const all = [...await get("/tasks"), ...await get("/tasks?templates=true"), ...await get("/tasks/scheduled")];
    for (const task of all) await fetch(`${api}/tasks/${task.id}`, { method: "DELETE", headers });
    for (const task of [...templates, ...tasks]) {
        await fetch(`${api}/tasks`, { method: "POST", headers, body: JSON.stringify(task) });
    }
    localStorage.setItem(`preamar-windows:${user.id}`, "{}");
}
"""


def reset_demo_data(page):
    """Deletes every task of the demo account, adds the demo tasks and templates, and closes all windows."""
    page.evaluate(RESET_JS, {"api": API_URL, "tasks": TASKS, "templates": TEMPLATES})
