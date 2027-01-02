"""Run from a private /tmp/browser folder with a fresh ordinary test-user session.
Requires the project's .env and lovable auth-session --json --create-test-user.
Prints the newly created employer id for editor cleanup; never use a real account.
"""
import asyncio
import json
import re
from pathlib import Path
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

APP = "http://localhost:8080"
ROOT = Path("/dev-server")
expect.set_options(timeout=15_000)

async def main():
    session = json.loads(Path("/root/.cache/lovable-auth/session.json").read_text())
    assert session["email"].startswith("agent-test+"), "Use a fresh temporary test account"
    env = (ROOT / ".env").read_text()
    def env_value(name):
        return re.search(rf'{name}=["\']?([^"\'\n]+)', env).group(1)
    base = env_value("VITE_SUPABASE_URL")
    key = env_value("VITE_SUPABASE_PUBLISHABLE_KEY")
    headers = {"apikey": key, "Authorization": "Bearer " + session["access_token"]}
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={"width": 1280, "height": 1800})
        page = await context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and print("CONSOLE ERROR:", m.text.split("\n", 1)[0]))
        api = await p.request.new_context(extra_http_headers=headers)
        try:
            existing = await api.get(base + "/rest/v1/job_employer_users?select=employer_id")
            assert existing.ok and await existing.json() == [], "Use a fresh account with no employers"
            bad = await api.post(base + "/rest/v1/rpc/job_create_employer", data={"_name": " "})
            assert bad.status == 400
            print("check 1 ok: blank company name rejected")
            await page.goto(APP + "/jobs/employer?lang=en", wait_until="domcontentloaded")
            await expect(page.get_by_role("button", name="Save my preferences", exact=True)).to_be_visible()
            await page.get_by_role("button", name="Save my preferences", exact=True).click()
            await expect(page.get_by_role("heading", name="Your first Cyprus job listing is free", exact=True)).to_be_visible()
            await page.get_by_label("Company name", exact=True).fill("Free listing registration check")
            async with page.expect_response(lambda r: "/rest/v1/rpc/job_create_employer" in r.url) as response:
                await page.get_by_role("button", name="Register company", exact=True).click()
            result = await response.value
            assert result.ok
            employer_id = await result.json()
            print("Created employer for cleanup:", employer_id)
            await expect(page.get_by_test_id("credits-cy")).to_contain_text("Listings available: 1")
            await expect(page.get_by_test_id("credits-gr")).to_contain_text("Listings available: 0")
            print("check 2 ok: registration grants exactly one Cyprus listing, no Greece listing")
            async def repeat():
                r = await api.post(base + "/rest/v1/rpc/job_create_employer", data={"_name": "Another company"})
                assert r.ok and await r.json() == employer_id
            await asyncio.gather(repeat(), repeat())
            credits = await api.get(base + f"/rest/v1/job_credits?employer_id=eq.{employer_id}&select=edition,quantity,source")
            assert await credits.json() == [{"edition": "cy", "quantity": 1, "source": "pilot"}]
            print("check 3 ok: concurrent repeats keep one company and one free credit")
            await page.reload(wait_until="domcontentloaded")
            await expect(page.get_by_test_id("credits-cy")).to_contain_text("Listings available: 1")
            await page.set_viewport_size({"width": 390, "height": 844})
            await expect(page.get_by_test_id("credits-cy")).to_be_visible()
            print("check 4 ok: saved credit survives reload and appears on phone")
            await page.goto(APP + "/jobs?lang=en", wait_until="domcontentloaded")
            await expect(page.get_by_text("Oops! Page not found", exact=True)).to_be_visible()
            print("check 5 ok: self-registration does not unlock the unlaunched board")
            anon = await p.request.new_context(extra_http_headers={"apikey": key})
            denied = await anon.post(base + "/rest/v1/rpc/job_create_employer", data={"_name": "Anonymous company"})
            assert denied.status in (401, 403)
            await anon.dispose()
            print("check 6 ok: signed-out callers cannot register or claim free credits")
            assert not errors, errors
        except Exception:
            print("FAILED at", page.url)
            print(await page.locator("body").aria_snapshot())
            await page.screenshot(path=str(Path(__file__).parent / "failure.png"))
            raise
        finally:
            await api.dispose()
            await browser.close()

asyncio.run(main())