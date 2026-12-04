# Films the ~30 second demo: resets the demo account, then plays five shots with a human-like mouse,
# camera moves and captions, and ends on the end card. film.py films it frame by frame; export.py encodes it.
#
# Needs: the backend (8000) and frontend (3000) running, and login.py done once.
# Run: python demo-video/record.py

from playwright.sync_api import sync_playwright

from browser import APP_URL, HERE, OUT, open_browser
from export import export
from film import Film
from overlay import OVERLAY_JS
from seed import reset_demo_data

# One real assistant answer, saved on the first run and replayed after, so every take shows the same plan
# without waiting for GPT. Delete the file to record a fresh answer.
REPLY_FILE = HERE / "assistant-reply.json"
CHAT_MESSAGE = "Pay the electricity bill on Saturday, and add a 20 min workout every Tuesday and Thursday"

# Assistant requests held until the shot answers them
pending = []


def handle_assistant(route):
    """Holds a request to be answered with the saved reply, or fetches a real answer and saves it."""
    if route.request.method != "POST":
        route.continue_()
    elif REPLY_FILE.exists():
        pending.append(route)
    else:
        response = route.fetch(timeout=90_000)
        REPLY_FILE.write_text(response.text(), encoding="utf-8")
        route.fulfill(response=response)


def answer_assistant(film):
    """Films ~1.3s of "thinking...", then answers the held request with the saved reply."""
    if not REPLY_FILE.exists():
        return
    film.wait(1.3)
    while not pending:
        film.frame()
    pending.pop().fulfill(
        status=200,
        headers={"content-type": "application/json", "access-control-allow-origin": APP_URL},
        body=REPLY_FILE.read_text(encoding="utf-8"),
    )


def shot_free_time(page, film):
    """Shot 1: type 30 free minutes and ask what fits."""
    film.wait(0.4)
    film.caption("Got 30 free minutes?")
    minutes = page.get_by_text("Got free time?").locator("xpath=..").locator("input")
    film.focus(minutes, scale=1.5, ms=900)
    film.click(minutes, pause=0.1)
    film.type("30")
    film.wait(0.12)
    film.click(page.get_by_role("button", name="What fits"), pause=0.1)


def shot_recommendation(page, film):
    """Shot 2: the recommendation panel picks the tasks, then focus mode runs them one by one."""
    fits = page.get_by_text("inside your 30 minutes")
    film.wait_for(fits)
    film.caption("Preamar picks the tasks that fit")
    film.focus(page.locator("section.panel").filter(has=fits), scale=1.7, ms=800)
    film.wait(1.1)
    film.caption("Then times you through each one")
    film.click(page.get_by_role("button", name="Start"), pause=1.1)
    film.click(page.get_by_role("button", name="Done", exact=True), pause=1.0)


def shot_repeat(page, film):
    """Shot 3: a new task that repeats every Monday, Wednesday and Friday."""
    film.caption(None)
    film.wide(ms=700)
    film.click(page.get_by_role("button", name="+ Add new task"), pause=0.2)
    film.caption("Routines that repeat themselves")
    new_task = page.locator("section.panel").filter(has=page.locator("#new-task-name"))
    film.focus(new_task, scale=1.35, ms=800)
    film.click(page.locator("#new-task-name"), pause=0.1)
    film.type("Morning stretch")
    plus = page.get_by_role("button", name="5 minutes more")
    film.click(plus, pause=0.1)
    film.click(plus, pause=0.15)
    film.click(page.get_by_role("button", name="Repeat..."), pause=0.2)
    for day in ("Monday", "Wednesday", "Friday"):
        film.click(page.get_by_role("button", name=day), pause=0.08)
    film.click(page.get_by_role("button", name="Save task"), pause=0.2)
    film.wait_for(page.get_by_text("Drag one onto Tasks"))
    film.wait(0.5)


def shot_assistant(page, film):
    """Shot 4: ask the AI assistant, then accept its whole plan."""
    film.caption(None)
    film.wide(ms=700)
    film.click(page.get_by_role("button", name="AI assistant"), pause=0.2)
    box = page.get_by_placeholder("Message the assistant")
    window = page.locator("section.panel").filter(has=box)
    film.caption("Or let AI plan it for you")
    film.focus(window, scale=1.3, ms=850)
    film.click(box, pause=0.1)
    film.type(CHAT_MESSAGE, fast=True)
    film.wait(0.2)
    page.keyboard.press("Enter")
    answer_assistant(film)
    accept = page.get_by_role("button", name="Accept all")
    film.wait_for(accept)
    film.focus(window, scale=1.3, ms=600)
    film.wait(1.0)
    film.click(accept, pause=0.8)


def shot_end(page, film):
    """Shot 5: pull back to the whole screen, then the end card."""
    film.caption(None)
    film.wide(ms=900)
    film.wait(0.5)
    film.end_card(f"{APP_URL}/icon.svg")
    film.wait(2.8)


def main():
    """Films the demo into out/frames, then encodes it with export.py."""
    with sync_playwright() as p:
        context = open_browser(p)
        context.add_init_script(OVERLAY_JS)
        context.route("**/assistant", handle_assistant)
        page = context.pages[0] if context.pages else context.new_page()
        page.clock.install()

        page.goto(APP_URL)
        page.get_by_text("Got free time?").wait_for(timeout=30_000)
        reset_demo_data(page)
        page.reload()
        page.get_by_text("Call grandma").wait_for()
        page.wait_for_timeout(800)

        film = Film(page, OUT / "frames")
        for shot in (shot_free_time, shot_recommendation, shot_repeat, shot_assistant, shot_end):
            shot(page, film)
        fps, count = film.fps, film.count
        context.close()

    export(fps, count)


if __name__ == "__main__":
    main()
