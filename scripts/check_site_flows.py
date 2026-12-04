"""Browser regressions for checkout returns and shared navigation.

Uses global Playwright and a running local server. Auth and checkout responses
are local fixtures; no account or payment is created.
"""
import argparse
from playwright.sync_api import sync_playwright


def checkout(browser, base):
    context = browser.new_context()
    context.add_init_script("localStorage.setItem('linkedinJobGeneratorAccessToken','browser-check-token')")
    page = context.new_page()
    session_requests = []
    pending = []
    confirmations = []

    def session(route):
        session_requests.append(route.request.url)
        if len(session_requests) == 1:
            route.fulfill(json={'user':{'id':'check','username':'check','email':'check@example.test'},'credits':15})
        else:
            pending.append(route)

    def confirm(route):
        confirmations.append(route.request.url)
        route.fulfill(json={'credits':35})

    page.route('**/auth/me', session)
    page.route('**/confirm-checkout?*', confirm)
    page.goto(base + '/?session_id=cs_browser_check', wait_until='domcontentloaded')
    page.wait_for_function("document.body.textContent.includes('Payment received.')")
    # Let a second, stale session reply arrive after the purchase was confirmed.
    for route in pending:
        route.fulfill(json={'user':{'id':'check','username':'check','email':'check@example.test'},'credits':15})
    page.wait_for_timeout(200)
    assert len(confirmations) == 1 and 'session_id=cs_browser_check' in confirmations[0], confirmations
    displayed = page.locator('#workspaceCredits').inner_text()
    assert displayed == '35 refine credits', f'Stale session overwrote checkout balance: {displayed}'
    assert len(session_requests) == 1, f'Loaded the same session {len(session_requests)} times'
    context.close()
    print('Checkout return: id intact, confirmed once, new balance retained.')


def navigation(browser, base):
    # Includes the intermediate width where neither a desktop Sign in link nor
    # a phone menu used to be available.
    for width, scripts in [(1024,True),(375,False),(375,True),(768,True),(901,True),(960,True),(1280,True)]:
        context = browser.new_context(viewport={'width':width,'height':900},java_script_enabled=scripts)
        page = context.new_page()
        page.goto(base + '/', wait_until='networkidle')
        menu = page.locator('header.top .menu')
        if scripts and menu.is_visible():
            menu.click()
        assert page.locator('header.top .signin').is_visible(), f'Sign in unreachable at {width}px, scripts={scripts}'
        nav = page.get_by_role('navigation',name='Main',exact=True)
        assert nav.get_by_role('link',name='Authors').is_visible(), f'Authors unreachable at {width}px'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Overflow at {width}px'
        context.close()
    print('Sign in and Authors reachable at phone, tablet, intermediate and desktop widths, including no scripts.')


def templates(browser, base):
    page = browser.new_page(viewport={'width':375,'height':900})
    page.goto(base + '/templates/')
    for query, role in [('SQL','Data Analyst'),('TypeScript','Software Engineer'),('Kubernetes','DevOps Engineer')]:
        page.locator('#templateSearch').fill(query)
        found = page.locator('.tpl2:visible').inner_text() if page.locator('.tpl2:visible').count()==1 else '\n'.join(page.locator('.tpl2:visible').all_inner_texts())
        assert role in found, f'{query} failed to find {role}'
    page.close()
    print('Templates search finds SQL, TypeScript and Kubernetes skills.')


def chart(browser, base):
    page = browser.new_page(viewport={'width':375,'height':900},reduced_motion='reduce')
    page.goto(base + '/#eval')
    page.locator('#chartHost svg text').first.wait_for()
    sizes = page.locator('#chartHost svg text').evaluate_all('(nodes)=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().a)')
    assert min(sizes) >= 11.99, f'Chart labels render at {min(sizes):.2f}px'
    page.close()
    print('Benchmark chart labels render at least 12px on a phone.')


def preview(browser, base):
    page = browser.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
    page.goto(base + '/resume-builder/')
    page.evaluate('scrollTo(0,600)')
    page.wait_for_timeout(100)
    toolbar = page.locator('.cv-toolbar').bounding_box()
    header = page.locator('header.top').bounding_box()
    assert toolbar['y'] >= header['y'] + header['height'], f'Resume toolbar hidden under header at {toolbar["y"]}px'
    page.close()
    print('Resume preview toolbar stays below the sticky header.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', default='http://127.0.0.1:8000')
    parser.add_argument('--case', choices=['checkout','navigation','templates','chart','preview','all'], default='all')
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            if args.case in ['checkout','all']:
                checkout(browser,args.base.rstrip('/'))
            if args.case in ['navigation','all']:
                navigation(browser,args.base.rstrip('/'))
            for name, check in [('templates',templates),('chart',chart),('preview',preview)]:
                if args.case in [name,'all']:
                    check(browser,args.base.rstrip('/'))
        finally:
            browser.close()
