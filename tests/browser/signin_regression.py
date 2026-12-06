"""Run with Playwright installed and the local app running on port 8000."""
import os
import re

from playwright.sync_api import expect, sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.getenv("SIGNIN_BROWSER_CHANNEL") or None)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.route("https://unpkg.com/**", lambda route: route.abort())
    for path in ["/", "/tools/"]:
        page.goto("http://localhost:8000" + path)
        original = page.url
        link = page.get_by_role("link", name="Sign in", exact=True).first
        link.click()
        assert page.url == original, f"Sign in replaced {original} with {page.url}"
        expect(page.get_by_role("dialog", name="Sign in")).to_be_visible()
        auth = page.frame_locator("iframe[title='Account form']")
        expect(auth.get_by_role("heading", name="Sign In")).to_be_visible()
        auth.get_by_role("button", name="Create account").click()
        expect(auth.get_by_role("heading", name="Create Account")).to_be_visible()
        auth.get_by_role("button", name="Already have an account? Sign In").click()
        expect(auth.get_by_placeholder("Email")).to_be_in_viewport()
        expect(auth.get_by_role("button", name="Create account")).to_be_in_viewport()
        if path == "/" and os.getenv("SIGNIN_SCREENSHOTS"):
            page.screenshot(path="output/signin-regression/after.png")
        auth.get_by_placeholder("Email").press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
        expect(link).to_be_focused()
    page.goto("http://localhost:8000/write/?signin=1")
    expect(page.locator("#authModal")).to_be_visible()
    expect(page).to_have_url(re.compile(r"/write/$"))
    print("Home, tools and writer sign-in checks passed")

    phone = browser.new_page(viewport={"width": 390, "height": 640}, is_mobile=True, has_touch=True)
    phone.route("https://unpkg.com/**", lambda route: route.abort())
    session = {"user": {"username": "Example User"}, "credits": 5}
    phone.route("**/auth/login", lambda route: route.fulfill(json={**session, "access_token": "test-session"}))
    phone.route("**/auth/me", lambda route: route.fulfill(json=session))
    phone.goto("http://localhost:8000/")
    phone.get_by_role("button", name="Menu").click()
    phone.get_by_role("link", name="Sign in", exact=True).click()
    auth = phone.frame_locator("iframe[title='Account form']")
    expect(auth.get_by_placeholder("Email")).to_be_in_viewport()
    expect(auth.get_by_role("button", name="Create account")).to_be_in_viewport()
    if os.getenv("SIGNIN_SCREENSHOTS"):
        phone.screenshot(path="output/signin-regression/after-mobile.png")
    auth.get_by_placeholder("Email").fill("example@example.com")
    auth.get_by_placeholder("Password", exact=True).fill("example-password")
    auth.get_by_role("button", name="Sign In", exact=True).click()
    expect(phone).to_have_url("http://localhost:8000/")
    expect(phone.get_by_role("dialog")).to_have_count(0)
    header = phone.get_by_role("banner")
    expect(header.get_by_text("Example User", exact=True)).to_be_visible()
    expect(phone).to_have_url("http://localhost:8000/")
    expect(phone.get_by_role("button", name="Sign Out")).to_be_visible()
    phone.goto("http://localhost:8000/write/")
    expect(phone.get_by_role("button", name="Sign Out")).to_be_visible()
    phone.goto("http://localhost:8000/")
    phone.get_by_role("button", name="Menu").click()
    expect(header.get_by_text("Example User", exact=True)).to_be_visible()
    phone.get_by_role("button", name="Sign Out").click()
    expect(phone.get_by_role("link", name="Sign in", exact=True)).to_be_visible()
    phone.goto("http://localhost:8000/write/")
    expect(phone.get_by_role("button", name="Sign In", exact=True)).to_be_visible()
    print("Mobile dialog and mocked sign-in passed")
