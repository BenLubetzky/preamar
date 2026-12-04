# Opens the Edge browser that records the demo, with its own saved profile (.profile/) so the demo
# account stays logged in between runs. The app's and backend's addresses live here too.

from pathlib import Path

HERE = Path(__file__).parent
PROFILE = HERE / ".profile"
OUT = HERE / "out"

APP_URL = "http://localhost:3000"
API_URL = "http://localhost:8000"

# The page size, which is also the video size (1080p, one page pixel = one video pixel)
VIEWPORT = {"width": 1920, "height": 1080}


def open_browser(playwright, for_login=False):
    """Starts Edge with the demo profile: a normal window for logging in, else the fixed demo size."""
    options = {
        "user_data_dir": str(PROFILE),
        "channel": "msedge",
        "headless": False,
        "args": ["--hide-scrollbars"],
    }
    if for_login:
        options["no_viewport"] = True
    else:
        options["viewport"] = VIEWPORT
    return playwright.chromium.launch_persistent_context(**options)
