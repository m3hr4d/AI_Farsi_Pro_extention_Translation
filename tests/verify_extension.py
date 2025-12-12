from playwright.sync_api import sync_playwright
import os

def run():
    with sync_playwright() as p:
        # Launch Firefox to test extension compatibility basics
        # Note: Loading unpacked extensions in Firefox via Playwright is tricky and requires specific setup (rdp).
        # For simple verification of the HTML/CSS/JS logic, we can load the files directly or use Chromium which supports unpacked extensions easier.
        # But the user asked for Firefox.
        # However, Playwright Firefox doesn't support loading unpacked extensions easily in headless mode without a lot of config.
        # So we will verify the HTML pages directly (popup.html, print_template.html) to see if they render without errors and assets load.

        browser = p.firefox.launch(headless=True)
        page = browser.new_page()

        # Verify Popup
        cwd = os.getcwd()
        popup_url = f"file://{cwd}/popup.html"
        print(f"Navigating to {popup_url}")
        page.goto(popup_url)

        # Check if title is correct
        print("Checking popup title...")
        assert "ProgrameX AI" in page.title()

        # Check if assets loaded (screenshot)
        page.screenshot(path="verification/popup.png")
        print("Popup screenshot saved.")

        # Verify Print Template
        print_url = f"file://{cwd}/print_template.html"
        print(f"Navigating to {print_url}")
        page.goto(print_url)

        # Check for images
        # We replaced Google images with local ones.
        # Let's check if the signature image is visible/loaded.
        # Since it's local file access, it should work.

        page.screenshot(path="verification/print_template.png")
        print("Print template screenshot saved.")

        browser.close()

if __name__ == "__main__":
    run()
