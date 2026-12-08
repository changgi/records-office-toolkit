#!/usr/bin/env python3
"""화면 실조작 검증 (Playwright) — 22개 항목.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 샘플 불러오기·추출·필터·검색·
옵션 변경·다운로드·명단 대조까지 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--headed] [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")

from playwright.sync_api import sync_playwright  # noqa: E402


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    httpd.allow_reuse_address = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--disable-gpu", "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url, wait_until="load")
        page.wait_for_timeout(400)

        # 1 랜딩
        check("랜딩 — h1 1개", page.locator("h1").count() == 1)
        check("랜딩 — 결과 비어 있음", page.locator("#rows .empty").count() == 1)

        # 2 샘플 표
        page.click("#load-sample")
        page.wait_for_function("document.querySelector('#docno-input').value.length > 100", timeout=8000)
        check("샘플 — 표 로드", "철관리번호" in page.eval_on_selector("#docno-input", "e => e.value"))
        page.wait_for_selector("#rows tr", timeout=8000)
        check("샘플 — 펼친 번호 10행", page.locator("#rows tr").count() == 10, f"{page.locator('#rows tr').count()}행")
        check("샘플 — 읽은 행 5", page.inner_text("#kpi-rows") == "5")
        check("샘플 — 번호 있는 행 4", page.inner_text("#kpi-found") == "4")
        check("샘플 — 펼친 번호 10", page.inner_text("#kpi-expanded") == "10")
        check("샘플 — 경고 0", page.inner_text("#kpi-warn") == "0")
        check("샘플 — 식별번호 자동 선택", page.eval_on_selector("#id-col", "e => e.value") == "철관리번호")

        # 3 펼치기 끄기
        page.uncheck("#opt-explode")
        page.wait_for_timeout(250)
        check("옵션 — 펼치지 않으면 4행", page.locator("#rows tr").count() == 4, f"{page.locator('#rows tr').count()}행")
        page.check("#opt-explode")
        page.wait_for_timeout(250)

        # 4 필터·검색
        page.click('.chip[data-filter="range"]')
        page.wait_for_timeout(150)
        check("필터 — 범위 8행", page.locator("#rows tr").count() == 8, f"{page.locator('#rows tr').count()}행")
        page.click('.chip[data-filter="all"]')
        page.fill("#rows-search", "351-93")
        page.wait_for_timeout(200)
        check("검색 — 351-93 1행", page.locator("#rows tr").count() == 1, f"{page.locator('#rows tr').count()}행")
        page.fill("#rows-search", "")

        # 5 다운로드
        with page.expect_download(timeout=8000) as dl:
            page.click("#exp-csv")
        download = dl.value
        check("내보내기 — CSV 파일명", download.suggested_filename.endswith(".csv"), download.suggested_filename)

        # 6 줄 단위 샘플
        page.click("#load-lines")
        page.wait_for_function("document.querySelector('#docno-input').value.includes('산63-2')", timeout=8000)
        page.wait_for_timeout(400)
        check("줄 샘플 — 번호 있는 행 5", page.inner_text("#kpi-found") == "5", page.inner_text("#kpi-found"))
        check("줄 샘플 — 펼친 번호 13", page.inner_text("#kpi-expanded") == "13", page.inner_text("#kpi-expanded"))

        # 7 명단 대조
        page.click("#load-people")
        page.wait_for_timeout(300)
        check("명단 — A 7명", page.inner_text("#m-a") == "7")
        check("명단 — B 7명", page.inner_text("#m-b") == "7")
        check("명단 — 겹침 5명", page.inner_text("#m-both") == "5", page.inner_text("#m-both"))
        check("명단 — 한쪽에만 4명", page.inner_text("#m-only") == "4", page.inner_text("#m-only"))
        check("명단 — 표에 오타 후보", "오타 후보" in page.inner_text("#match-rows"))

        # 8 괄호 주석 옵션
        page.fill("#list-a", "홍길동(기획과)")
        page.fill("#list-b", "홍길동")
        page.click("#run-match")
        page.wait_for_timeout(200)
        check("옵션 — 괄호 주석 기본 꺼짐(불일치)", page.inner_text("#m-both") == "0")
        page.check("#opt-paren")
        page.wait_for_timeout(250)
        check("옵션 — 괄호 주석 켜면 겹침", page.inner_text("#m-both") == "1")

        # 9 콘솔·모바일
        check("콘솔·페이지 오류 0", not errors, "; ".join(errors[:2]))
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(300)
        check("모바일 390 — 가로 넘침 0", page.evaluate("document.documentElement.scrollWidth") <= 390,
              f"{page.evaluate('document.documentElement.scrollWidth')}px")
        if shots:
            page.set_viewport_size({"width": 1440, "height": 900})
            page.reload(wait_until="load")
            page.click("#load-sample")
            page.wait_for_timeout(700)
            page.screenshot(path=str(shots / "e2e-result-1440.png"))
            page.screenshot(path=str(shots / "e2e-result-mobile.png"), full_page=True)

        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    print(f"\n  {passed}/{total} 통과")
    if passed != total:
        for name, ok, detail in results:
            if not ok:
                print(f"    ✗ {name} {detail}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
