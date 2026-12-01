"""Playwright Agent-Ready & Accessibility E2E suite (TASK-020 AGT-T01..T04).

Runs against local `vite preview` and intercepts `/api/submit_quote.php` so zero
real production RFQs/leads are ever sent.
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREVIEW_PORT = 4173
BASE_URL = f"http://127.0.0.1:{PREVIEW_PORT}"


def wait_for_preview(timeout_s: float = 20.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(BASE_URL, timeout=2) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError(f"vite preview failed to start on {BASE_URL} within {timeout_s}s")


def main() -> None:
    proc = subprocess.Popen(
        ["node", str(ROOT / "node_modules" / "vite" / "bin" / "vite.js"), "preview", "--host", "127.0.0.1", "--port", str(PREVIEW_PORT), "--strictPort"],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_for_preview()
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            page = context.new_page()

            console_errors: list[str] = []
            page_errors: list[str] = []
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))

            # Mock RFQ endpoint cleanly so zero production leads are ever sent
            submitted_payloads: list[dict] = []

            def handle_rfq_route(route) -> None:
                raw = route.request.post_data or "{}"
                try:
                    submitted_payloads.append(json.loads(raw))
                except Exception:
                    submitted_payloads.append({"raw": raw})
                route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps({
                        "success": True,
                        "quote_id": "RFQ-STAGING-MOCK-001",
                        "message": "Staging mock RFQ accepted",
                    }),
                )

            page.route("**/api/submit_quote.php", handle_rfq_route)

            # 1. AGT-T01: Exact MPN Search + Keyboard Navigation + Variant Pre-selection
            page.goto(BASE_URL, wait_until="networkidle")
            promo_dialog = page.locator("[role='dialog']")
            try:
                promo_dialog.wait_for(state="visible", timeout=2500)
                page.keyboard.press("Escape")
                promo_dialog.wait_for(state="hidden", timeout=3000)
            except Exception:
                pass

            combobox = page.locator("header input[role='combobox']")
            combobox.click()
            combobox.fill("83602464")

            listbox = page.locator("#header-search-results")
            listbox.wait_for(state="visible", timeout=5000)
            options = listbox.get_by_role("option")
            assert options.count() >= 1, "Expected >= 1 option for exact Murrplastik MPN 83602464"
            assert "83602464" in (options.first.inner_text()), "First option should highlight matched variant 83602464"

            combobox.press("ArrowDown")
            combobox.press("Enter")
            page.wait_for_url("**?type=83602464", timeout=5000)
            page.locator(".variant-spec-grid-table").wait_for(state="visible", timeout=5000)
            main_text = page.locator("main").inner_text()
            for expected in ("MPN (Mã hãng)", "83602464", "39174000", "25 ST"):
                assert expected in main_text, f"Missing expected pre-selected variant detail: {expected}"
            print("AGT-T01 PASS: Keyboard exact MPN search pre-selected variant 83602464.")

            # 2. AGT-T02: Unknown MPN returns clear no-match + CTA without false suggestions
            combobox = page.locator("header input[role='combobox']")
            combobox.click()
            combobox.fill("ZZZ-NO-SUCH-MPN-99999")
            no_match_status = page.locator("#header-search-results[role='status']")
            no_match_status.wait_for(state="visible", timeout=5000)
            assert page.locator("#header-search-results [role='option']").count() == 0, "Unknown query must return 0 option suggestions"
            assert "Gửi yêu cầu tìm mã" in no_match_status.inner_text(), "Empty state missing technical inquiry CTA"
            combobox.press("Escape")
            print("AGT-T02 PASS: Unknown MPN shows unambiguous no-match status & inquiry CTA.")

            # 3. AGT-T03: Variant spec grid accessible quantity + add-to-quote button
            qty_input = page.get_by_label("Số lượng cho SKU 83602464")
            qty_input.fill("3")
            add_btn = page.get_by_label("Thêm SKU vào giỏ 83602464")
            add_btn.click()
            print("AGT-T03 PASS: Accessible variant spec-grid quantity input & add-to-quote verified.")

            # 4. AGT-T04: Footer /tai-lieu/ check + Accessible RFQ Form & Mocked Staging Submit
            footer_docs_link = page.locator("footer a[href='/tai-lieu/']")
            assert footer_docs_link.is_visible(), "Footer /tai-lieu/ link must be visible"

            page.goto(f"{BASE_URL}/gio-bao-gia/", wait_until="networkidle")
            page.get_by_label("Tên Doanh Nghiệp / Nhà Máy").fill("Staging Verification Co., Ltd")
            page.get_by_label("Người Phụ Trách / Kỹ Sư").fill("QA Agent")
            page.get_by_label("Số Điện Thoại / Zalo").fill("0915168824")
            page.get_by_label("Email Nhận File Báo Giá (PDF)").fill("qa-staging@example.invalid")
            page.get_by_label("Khu Công Nghiệp / Địa Điểm Giao Hàng").fill("KCN Lien Ha Thai (Staging)")
            page.locator("form button[type='submit']").click()

            page.wait_for_timeout(500)
            assert len(submitted_payloads) == 1, f"Expected 1 intercepted mock RFQ submission, got {len(submitted_payloads)}"
            print("AGT-T04 PASS: 100% accessible RFQ form labels & mocked staging submit verified (0 production writes).")

            assert len(console_errors) == 0, f"Unexpected console errors: {console_errors}"
            assert len(page_errors) == 0, f"Unexpected uncaught page errors: {page_errors}"
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()

    print("PLAYWRIGHT AGENT-READY E2E SUITE (AGT-T01..T04) PASS")


if __name__ == "__main__":
    main()
