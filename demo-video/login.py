# One-time step: opens the demo browser on the sign-up page so you can create (or log in to) the demo account.
# The session is saved in .profile/, so record.py starts already logged in. Close the window when you're done.
#
# Run: python demo-video/login.py

from playwright.sync_api import sync_playwright

from browser import APP_URL, open_browser


def main():
    """Opens the sign-up page and waits until you close the browser window."""
    with sync_playwright() as p:
        context = open_browser(p, for_login=True)
        page = context.pages[0] if context.pages else context.new_page()
        page.goto(f"{APP_URL}/signup")
        print("Sign up (or log in) with a username starting with 'demo', then close the window.")
        page.wait_for_event("close", timeout=0)
        context.close()


if __name__ == "__main__":
    main()
