"""Run with Playwright and front_end served on port 8765."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel=os.getenv("RAIL_BROWSER_CHANNEL") or None)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.route("**/*", lambda route: route.continue_()
               if urlsplit(route.request.url).netloc == "127.0.0.1:8765" else route.abort())
    page.add_init_script("""
        const key = 'linkedinJobGeneratorRailPinned';
        if (localStorage.getItem(key) === null) localStorage.setItem(key, 'true');
    """)
    page.goto("http://127.0.0.1:8765/write/")
    toggle = page.locator("#railToggle")
    hint = page.locator(".rail-hint")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    page.mouse.move(250, 450)
    expect(hint).to_have_css("opacity", "1", timeout=1500)
    expect(hint).to_have_text("Questions")
    expect(page.locator(".rail-list")).to_be_hidden()
    if screenshot := os.getenv("RAIL_SCREENSHOT"):
        page.locator(".question-rail").screenshot(path=screenshot)

    page.locator(".question-rail").hover()
    expect(page.locator(".rail-list")).to_be_visible()
    page.mouse.move(250, 450)
    expect(hint).to_have_css("opacity", "1")

    page.reload()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(hint).to_have_css("opacity", "1")

    for _ in range(30):
        page.keyboard.press("Tab")
        if toggle.evaluate("(button) => button === document.activeElement"):
            break
    expect(toggle).to_be_focused()
    expect(page.locator(".rail-list")).to_be_visible()
    page.keyboard.press("Space")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    page.keyboard.press("Space")
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(toggle).to_be_focused()
    page.keyboard.press("Tab")
    expect(page.locator(".rail-button").first).to_be_focused()
    print("Question rail auto-hide, hover, saved pin state, and keyboard navigation passed")
