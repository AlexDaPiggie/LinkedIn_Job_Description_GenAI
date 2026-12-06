"""Run with Playwright and front_end served on port 8765 (or RAIL_TEST_URL)."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as playwright:
    base_url = os.getenv("RAIL_TEST_URL", "http://127.0.0.1:8765")
    browser = playwright.chromium.launch(channel=os.getenv("RAIL_BROWSER_CHANNEL") or None)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.route("**/*", lambda route: route.continue_()
               if urlsplit(route.request.url).netloc == urlsplit(base_url).netloc else route.abort())
    page.add_init_script("""
        const key = 'linkedinJobGeneratorRailPinned';
        if (localStorage.getItem(key) === null) localStorage.setItem(key, 'true');
    """)
    page.goto(base_url + "/write/")
    toggle = page.locator("#railToggle")
    hint = page.locator(".rail-hint")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    rail = page.locator(".question-rail")
    for width, height in [(1440, 900), (1440, 701), (1440, 600), (800, 480), (1440, 360)]:
        page.set_viewport_size({"width": width, "height": height})
        page.locator(".builder").evaluate("builder => window.scrollBy(0, builder.getBoundingClientRect().top - 100)")
        expect(rail).to_be_visible()
        assert rail.evaluate("""rail =>
            rail.scrollWidth <= rail.clientWidth &&
            rail.scrollHeight <= rail.clientHeight &&
            rail.getBoundingClientRect().top >= 0 &&
            rail.getBoundingClientRect().bottom <= innerHeight
        """), f"Question rail overflows at {width}x{height}"
        expect(page.locator(".rail-button").last).to_be_in_viewport(ratio=1)
        assert rail.bounding_box()["width"] <= page.locator(".app-shell").evaluate(
            "shell => shell.getBoundingClientRect().left + parseFloat(getComputedStyle(shell).paddingLeft)"
        )
    page.set_viewport_size({"width": 1440, "height": 900})
    page.evaluate("window.scrollTo(0, 0)")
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
    page.set_viewport_size({"width": 1440, "height": 480})
    page.get_by_role("button", name="Go to question 10: Benefits").click()
    expect(page.locator('[data-field="benefits"] textarea')).to_be_focused()
    print("Question rail fits without scrolling and supports hover, pinning, and question jumps")
