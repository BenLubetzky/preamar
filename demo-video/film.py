# Films the page one frame at a time: the page's clock is frozen, and each frame moves it forward exactly
# 1/60 s and saves a screenshot. Every frame is evenly spaced, however slow the computer is, so the video is smooth.
# Also drives the mouse and keyboard like a person (curved, eased moves; uneven typing) and the overlay.py effects.

import base64
import math
import random
import shutil


class Film:
    """Steps the page's clock frame by frame, saving each frame, while moving the mouse, camera and captions."""

    def __init__(self, page, folder, fps=60, seed=7):
        """Freezes the page clock and prepares an empty frames folder."""
        shutil.rmtree(folder, ignore_errors=True)
        folder.mkdir(parents=True)
        self.page, self.folder, self.fps = page, folder, fps
        self.cdp = page.context.new_cdp_session(page)
        self.rng = random.Random(seed)
        self.count = 0
        self.leftover_ms = 0.0
        page.clock.pause_at(page.evaluate("Date.now()") + 20)
        size = page.viewport_size
        self.x, self.y = size["width"] * 0.6, size["height"] * 0.62
        page.mouse.move(self.x, self.y)

    # ---- Time ----

    def frame(self):
        """Moves the page clock forward one frame (1/fps s) and saves the screenshot."""
        self.leftover_ms += 1000 / self.fps
        step = int(self.leftover_ms)
        self.leftover_ms -= step
        self.page.clock.run_for(step)
        shot = self.cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 95, "optimizeForSpeed": True})
        (self.folder / f"{self.count:05d}.jpg").write_bytes(base64.b64decode(shot["data"]))
        self.count += 1

    def wait(self, seconds):
        """Films the page as it is for the given number of seconds."""
        for _ in range(round(seconds * self.fps)):
            self.frame()

    def wait_for(self, locator, limit=90):
        """Keeps filming until the element shows up (stops with an error after `limit` seconds of video)."""
        for _ in range(limit * self.fps):
            if locator.count() and locator.first.is_visible():
                return
            self.frame()
        raise TimeoutError(f"Never appeared: {locator}")

    # ---- Mouse and keyboard ----

    def move_to(self, x, y):
        """Glides to (x, y) on a slight curve: quick start, slow landing, a few pixels of overshoot, then settles."""
        dx, dy = x - self.x, y - self.y
        dist = math.hypot(dx, dy)
        if dist < 2:
            return
        seconds = min(0.62, 0.2 + dist / 3200)
        bend = self.rng.uniform(-0.12, 0.12) * dist
        cx, cy = self.x + dx / 2 - dy / dist * bend, self.y + dy / 2 + dx / dist * bend
        over = min(7.0, dist * 0.02)
        ex, ey = x + dx / dist * over, y + dy / dist * over
        sx, sy = self.x, self.y
        steps = max(6, round(seconds * self.fps))
        for i in range(1, steps + 1):
            t = i / steps
            e = 0.5 - 0.5 * math.cos(math.pi * t ** 0.8)  # eases in and out, with a longer, softer landing
            self.page.mouse.move((1 - e) ** 2 * sx + 2 * (1 - e) * e * cx + e ** 2 * ex,
                                 (1 - e) ** 2 * sy + 2 * (1 - e) * e * cy + e ** 2 * ey)
            self.frame()
        for i in range(1, 5):
            self.page.mouse.move(ex + (x - ex) * i / 4, ey + (y - ey) * i / 4)
            self.frame()
        self.x, self.y = x, y

    def point_in(self, locator):
        """A spot near the middle of an element (not dead center, like a real hand)."""
        self.wait_for(locator)
        box = locator.first.bounding_box()
        return (box["x"] + box["width"] * self.rng.uniform(0.42, 0.58),
                box["y"] + box["height"] * self.rng.uniform(0.4, 0.6))

    def click(self, locator, pause=0.2):
        """Moves onto an element, clicks it, then films a short beat."""
        self.move_to(*self.point_in(locator))
        self.wait(0.06)
        self.page.mouse.down()
        self.wait(0.05)
        self.page.mouse.up()
        self.wait(pause)

    def type(self, text, fast=False):
        """Types key by key at an uneven speed (fast for a long chat message)."""
        low, high = (0.012, 0.035) if fast else (0.045, 0.1)
        for ch in text:
            self.page.keyboard.type(ch)
            self.wait(self.rng.uniform(low, high) + (0.04 if ch == " " and not fast else 0))

    # ---- Camera, captions, end card (overlay.py) ----

    def focus(self, locator, scale, ms=800):
        """Zooms so the element sits just above the middle of the screen, and films the move."""
        self.wait_for(locator)
        box = locator.first.bounding_box()
        x, y = self.page.evaluate("([x, y]) => window.__unzoom(x, y)",
                                  [box["x"] + box["width"] / 2, box["y"] + box["height"] / 2])
        self.page.evaluate("([x, y, s, ms]) => window.__cam(x, y, s, ms)", [x, y, scale, ms])
        self.wait(ms / 1000)

    def wide(self, ms=750):
        """Zooms back out to the whole screen, and films the move."""
        self.page.evaluate("(ms) => window.__camWide(ms)", ms)
        self.wait(ms / 1000)

    def caption(self, text):
        """Swaps the caption at the bottom (None hides it); the fade plays over the next frames."""
        self.page.evaluate("(t) => window.__caption(t)", text)

    def end_card(self, icon_url):
        """Fades in the end card."""
        self.page.evaluate("(u) => window.__endCard(u)", icon_url)
