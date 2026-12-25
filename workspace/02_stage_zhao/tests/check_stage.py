#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ZHAO 自研舞台与课堂播放器离线自检脚本（Playwright 无头 Chromium）。

用法：
    python tests/check_stage.py

检查项：
  1. 舞台 file:// 离线打开：控制台报错 / 页面异常 / 失败请求 / 外网请求均为 0
  2. window.MAGIC_STAGE 七接口与默认时间轴装载
  3. DOM 确定性（严格）：同时间点两次渲染 innerHTML 完全一致 + 回跳一致 + 隐藏态属性归零
  4. 像素确定性：Pillow 可用时统计差异像素与最大色差（容差 <=80px 且 <=12/255）；否则退化为截图哈希
  5. handoff_hd 按 fade_ms 确定性淡出
  6. 三明治分层 composite / bg / fg 与 export-mode
  7. 倍速切换与聚光标签真实测宽
  8. 课堂断点播放器：末帧暂停横幅、Space 续播、← 返回、R 重播、Next 切段

截图与 report.json 输出到 build_out/check/（已被 .gitignore 忽略）。
退出码：0 全部通过；1 存在失败项；2 缺少依赖。
"""
from __future__ import annotations

import hashlib
import io
import json
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("[ERROR] 未安装 playwright，请先执行：")
    print("  python -m pip install playwright && python -m playwright install chromium")
    sys.exit(2)

try:
    from PIL import Image, ImageChops
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

STAGE_DIR = Path(__file__).resolve().parents[1]
OUT_DIR = STAGE_DIR / "build_out" / "check"
STAGE_URL = (STAGE_DIR / "stage_template.html").resolve().as_uri()
PLAYER_URL = (STAGE_DIR / "classroom_player.html").resolve().as_uri()

PIXEL_MAX_CHANGED = 80
PIXEL_MAX_DELTA = 12

results: list[dict] = []


def check(name: str, passed: bool, detail: str = "") -> bool:
    results.append({"name": name, "passed": bool(passed), "detail": detail})
    mark = "PASS" if passed else "FAIL"
    print(f"[{mark}] {name}" + (f" :: {detail}" if detail else ""))
    return bool(passed)


def attach(page, bucket: dict) -> None:
    bucket["console_errors"] = []
    bucket["page_errors"] = []
    bucket["failed_requests"] = []
    bucket["external_requests"] = []
    page.on("console", lambda m: bucket["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: bucket["page_errors"].append(str(e)))
    page.on("requestfailed", lambda r: bucket["failed_requests"].append({"url": r.url, "err": r.failure}))
    page.on(
        "request",
        lambda r: bucket["external_requests"].append(r.url)
        if not r.url.startswith(("file://", "data:", "blob:", "about:")) else None,
    )


def pixel_diff(a_bytes: bytes, b_bytes: bytes) -> tuple[int, int]:
    """返回 (changed_px, max_delta)；Pillow 不可用时退化为字节哈希比较。"""
    if not HAS_PIL:
        if hashlib.md5(a_bytes).hexdigest() == hashlib.md5(b_bytes).hexdigest():
            return 0, 0
        return -1, -1
    ia = Image.open(io.BytesIO(a_bytes)).convert("RGB")
    ib = Image.open(io.BytesIO(b_bytes)).convert("RGB")
    diff = ImageChops.difference(ia, ib)
    if diff.getbbox() is None:
        return 0, 0
    hist = diff.convert("L").histogram()
    changed = sum(hist[1:])
    max_delta = max(i for i, v in enumerate(hist) if v)
    return changed, max_delta


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report: dict = {"stage": {}, "player": {}, "pixel_backend": "pillow" if HAS_PIL else "hash-only"}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080})

        # ================= Stage =================
        page = ctx.new_page()
        bucket: dict = {}
        attach(page, bucket)
        page.goto(STAGE_URL, wait_until="load")
        page.wait_for_timeout(1200)

        check("舞台：控制台报错为 0", len(bucket["console_errors"]) == 0, str(bucket["console_errors"][:3]))
        check("舞台：页面异常为 0", len(bucket["page_errors"]) == 0, str(bucket["page_errors"][:3]))
        check("舞台：失败请求为 0", len(bucket["failed_requests"]) == 0, str(bucket["failed_requests"][:3]))
        check("舞台：外网请求为 0", len(bucket["external_requests"]) == 0, str(bucket["external_requests"][:3]))

        api = page.evaluate(
            """() => {
                const s = window.MAGIC_STAGE || {};
                return {
                    exists: !!window.MAGIC_STAGE,
                    keys: Object.keys(s).sort(),
                    defaultTimelineLoaded: !!(window.MAGIC_DEFAULT_TIMELINE && window.MAGIC_DEFAULT_TIMELINE.segments),
                    statusVisible: document.getElementById('stage-status').classList.contains('is-visible'),
                    segmentOptions: document.querySelectorAll('#segment-select option').length
                };
            }"""
        )
        report["stage"]["api"] = api
        required_api = ["loadTimeline", "setProfile", "setSegment", "setLayerMode", "setExportMode", "renderAt", "getSegmentMeta"]
        check("舞台：MAGIC_STAGE 七接口齐全", all(k in api["keys"] for k in required_api), ",".join(api["keys"]))
        check("舞台：默认时间轴自动装载且无错误提示", api["defaultTimelineLoaded"] and not api["statusVisible"] and api["segmentOptions"] == 3)

        stage = page.locator("#stage-container")

        def render(seg: int, t: int) -> None:
            page.evaluate("({s,t}) => { const M = window.MAGIC_STAGE; M.setSegment(s); M.renderAt(t); }", {"s": seg, "t": t})
            page.wait_for_timeout(220)

        def html_at(seg: int, t: int) -> str:
            render(seg, t)
            return page.evaluate("() => document.getElementById('stage-container').innerHTML")

        # 预热，避免首次字体栅格化影响像素对比
        render(0, 0)

        # ---- DOM determinism (strict, no screenshots in between) ----
        times = [0, 1500, 5000, 9500]
        first = {t: html_at(0, t) for t in times}
        second = {t: html_at(0, t) for t in times}
        dom_ok = all(first[t] == second[t] for t in times)
        check("确定性：同时间点两次 renderAt DOM 完全一致", dom_ok, str({t: first[t] == second[t] for t in times}))

        # 先跳到 9500ms 再回跳 1500ms，与直接渲染 1500ms 的基准对比
        render(0, 9500)
        render(0, 1500)
        back_html = page.evaluate("() => document.getElementById('stage-container').innerHTML")
        jump_ok = (back_html == first[1500])
        check("确定性：9500ms 回跳 1500ms 与直接渲染一致", jump_ok)

        render(0, 9500)
        render(0, 0)
        hidden = page.evaluate(
            """() => {
                const c = document.getElementById('fg-spotlight-circle');
                const l = document.getElementById('fg-hd-callout-line');
                return {
                    cx: c.getAttribute('cx'), cy: c.getAttribute('cy'), r: c.getAttribute('r'),
                    label: document.getElementById('fg-spotlight-label-text').textContent,
                    callout_opacity: l.getAttribute('opacity'), callout_x1: l.getAttribute('x1')
                };
            }"""
        )
        report["stage"]["hidden_canonical"] = hidden
        hidden_ok = (
            hidden["cx"] == "0.0" and hidden["cy"] == "0.0" and hidden["r"] == "0.0"
            and hidden["label"] == "" and hidden["callout_opacity"] == "0" and hidden["callout_x1"] == "0.0"
        )
        check("确定性：隐藏态聚光圈/标签/指引线属性归零", hidden_ok, json.dumps(hidden, ensure_ascii=False))

        # ---- Pixel determinism ----
        pixel_report = {}
        pixel_ok = True
        for t in times:
            render(0, t)
            shot_a = stage.screenshot(path=str(OUT_DIR / f"stage_t{t}_a.png"))
            render(0, t)
            shot_b = stage.screenshot(path=str(OUT_DIR / f"stage_t{t}_b.png"))
            changed, max_delta = pixel_diff(shot_a, shot_b)
            ok = (changed == 0) or (changed > 0 and changed <= PIXEL_MAX_CHANGED and max_delta <= PIXEL_MAX_DELTA)
            pixel_report[str(t)] = {"changed_px": changed, "max_delta": max_delta, "passed": ok}
            pixel_ok = pixel_ok and ok
        report["stage"]["pixel_determinism"] = pixel_report
        check(
            "确定性：像素对比在容差内",
            pixel_ok,
            f"tolerance={PIXEL_MAX_CHANGED}px/{PIXEL_MAX_DELTA}delta, backend={report['pixel_backend']}, data={json.dumps(pixel_report, ensure_ascii=False)}",
        )

        # ---- handoff_hd fade ----
        fade = {}
        for t in [0, 200, 400, 1000]:
            render(1, t)
            fade[str(t)] = page.evaluate(
                """() => {
                    const layer = document.getElementById('cartoon-avatar-layer');
                    return {
                        opacity: layer ? layer.getAttribute('opacity') : null,
                        guide: document.getElementById('hd-avatar-guide').classList.contains('is-active')
                    };
                }"""
            )
        report["stage"]["handoff_fade"] = fade
        fade_ok = (
            fade["0"]["opacity"] == "1.000" and not fade["0"]["guide"]
            and fade["200"]["opacity"] == "0.500" and not fade["200"]["guide"]
            and fade["400"]["opacity"] == "0" and fade["400"]["guide"]
            and fade["1000"]["opacity"] == "0" and fade["1000"]["guide"]
        )
        check("handoff_hd：fade_ms=400 确定性淡出并交接高清占位槽", fade_ok, json.dumps(fade, ensure_ascii=False))

        # ---- regression: 高潮段第 2 个 Cue 不得让已淡出的卡通人半路闪回 ----
        render(1, 2850)
        late_cue = page.evaluate(
            """() => {
                const layer = document.getElementById('cartoon-avatar-layer');
                return {
                    opacity: layer ? layer.getAttribute('opacity') : null,
                    guide: document.getElementById('hd-avatar-guide').classList.contains('is-active')
                };
            }"""
        )
        report["stage"]["handoff_second_cue_t2850"] = late_cue
        check(
            "回归：seg=1 t=2850（第 2 个 Cue）卡通人不闪回且高清占位槽保持激活",
            late_cue["opacity"] == "0" and late_cue["guide"],
            json.dumps(late_cue, ensure_ascii=False),
        )

        # ---- layer modes ----
        render(0, 5000)
        layers = {}
        for mode in ["composite", "bg", "fg"]:
            page.evaluate("(m) => window.MAGIC_STAGE.setLayerMode(m)", mode)
            page.wait_for_timeout(140)
            layers[mode] = page.evaluate(
                """() => {
                    const cs = (id) => getComputedStyle(document.getElementById(id));
                    return {
                        body_class: document.body.className,
                        body_bg: getComputedStyle(document.body).backgroundColor,
                        html_bg: getComputedStyle(document.documentElement).backgroundColor,
                        backdrop_visibility: cs('backdrop-layer').visibility,
                        foreground_display: cs('foreground-layer').display,
                        hud_display: cs('hud-layer').display,
                        subtitle_display: cs('subtitle-bar').display
                    };
                }"""
            )
            page.screenshot(path=str(OUT_DIR / f"stage_layer_{mode}.png"))
        report["stage"]["layer_modes"] = layers
        layers_ok = (
            layers["composite"]["hud_display"] == "block"
            and layers["bg"]["foreground_display"] == "none"
            and layers["bg"]["hud_display"] == "none"
            and layers["bg"]["subtitle_display"] == "none"
            and layers["fg"]["body_bg"] == "rgba(0, 0, 0, 0)"
            and layers["fg"]["html_bg"] == "rgba(0, 0, 0, 0)"
            and layers["fg"]["backdrop_visibility"] == "hidden"
            and layers["fg"]["foreground_display"] == "block"
            and layers["fg"]["hud_display"] == "block"
            and layers["fg"]["subtitle_display"] == "block"
        )
        check("三明治分层：composite / bg / fg 行为正确", layers_ok)
        page.evaluate("() => window.MAGIC_STAGE.setLayerMode('composite')")

        # ---- export mode ----
        page.evaluate("() => window.MAGIC_STAGE.setExportMode(true)")
        page.wait_for_timeout(120)
        export_state = page.evaluate(
            """() => ({
                body_class: document.body.className,
                toolbar_display: getComputedStyle(document.getElementById('preview-toolbar')).display,
                hd_guide_display: getComputedStyle(document.getElementById('hd-avatar-guide')).display
            })"""
        )
        report["stage"]["export_mode"] = export_state
        check(
            "导出模式：隐藏工具栏与高清占位框",
            "export-mode" in export_state["body_class"]
            and export_state["toolbar_display"] == "none"
            and export_state["hd_guide_display"] == "none",
            json.dumps(export_state, ensure_ascii=False),
        )
        page.evaluate("() => window.MAGIC_STAGE.setExportMode(false)")

        # ---- profile switch ----
        render(0, 0)
        page.select_option("#profile-select", "social_fast")
        page.wait_for_timeout(150)
        sf = page.evaluate(
            "() => ({ readout: document.getElementById('time-readout').textContent, max: document.getElementById('timeline-scrubber').max })"
        )
        report["stage"]["social_fast_profile"] = sf
        check("倍速切换：social_fast 时长 7.20s / 上限 7200", "7.20s" in sf["readout"] and sf["max"] == "7200", json.dumps(sf, ensure_ascii=False))
        page.select_option("#profile-select", "classroom")
        page.wait_for_timeout(100)

        # ---- spotlight label real measurement ----
        render(0, 5000)
        label = page.evaluate(
            """() => {
                const bg = document.getElementById('fg-spotlight-label-bg');
                const txt = document.getElementById('fg-spotlight-label-text');
                return {
                    text: txt.textContent,
                    bg_width: Number(bg.getAttribute('width')),
                    measured_text_px: Number(txt.getComputedTextLength().toFixed(1))
                };
            }"""
        )
        report["stage"]["spotlight_label"] = label
        label_ok = label["bg_width"] >= 180 and label["measured_text_px"] + 30 <= label["bg_width"] <= label["measured_text_px"] + 60
        check("聚光标签真实测宽（Z-3）", label_ok, json.dumps(label, ensure_ascii=False))

        # ---- segments meta ----
        metas = []
        for i in range(3):
            render(i, 0)
            metas.append(page.evaluate("() => window.MAGIC_STAGE.getSegmentMeta()"))
        report["stage"]["segments"] = metas
        check(
            "分段元数据：三段齐全且模式正确",
            len(metas) == 3 and metas[0]["avatar_mode"] == "cartoon" and metas[1]["avatar_mode"] == "hd_climax" and metas[2]["avatar_mode"] == "cartoon",
            ",".join(f"{m['segment_id']}:{m['avatar_mode']}" for m in metas),
        )
        page.close()

        # ================= Classroom player =================
        page = ctx.new_page()
        pbucket: dict = {}
        attach(page, pbucket)
        page.goto(PLAYER_URL, wait_until="load")
        page.wait_for_timeout(500)

        # 允许缺失未渲染分段 MP4 的预期 404
        unexpected_console = [e for e in pbucket["console_errors"] if "ERR_FILE_NOT_FOUND" not in e]
        report["player"]["console_errors"] = pbucket["console_errors"]
        report["player"]["unexpected_console_errors"] = unexpected_console
        check("播放器：无预期外控制台报错", len(unexpected_console) == 0, str(unexpected_console[:3]))
        check("播放器：无页面异常", len(pbucket["page_errors"]) == 0, str(pbucket["page_errors"][:3]))
        check("播放器：外网请求为 0", len(pbucket["external_requests"]) == 0, str(pbucket["external_requests"][:3]))

        initial = page.evaluate(
            """() => ({
                title: document.getElementById('courseTitle').textContent,
                items: document.querySelectorAll('#segmentList .seg-item').length,
                active: (document.querySelector('#segmentList .seg-item.is-active strong') || {}).textContent || ''
            })"""
        )
        report["player"]["initial"] = initial
        check("播放器：3 个分段且默认激活第 1 节", initial["items"] == 3 and initial["active"].startswith("1."), json.dumps(initial, ensure_ascii=False))

        page.click("#btnSimEnd")
        page.wait_for_timeout(120)
        paused = page.evaluate(
            """() => ({
                banner: document.getElementById('pauseBanner').classList.contains('is-visible'),
                prompt: document.getElementById('pausePrompt').textContent
            })"""
        )
        page.screenshot(path=str(OUT_DIR / "player_paused.png"))
        report["player"]["paused"] = paused
        check("播放器：模拟播完弹出末帧停顿与课堂提问", paused["banner"] and "课堂停顿" in paused["prompt"], json.dumps(paused, ensure_ascii=False))

        page.keyboard.press("Space")
        page.wait_for_timeout(250)
        after_space = page.evaluate(
            """() => ({
                banner: document.getElementById('pauseBanner').classList.contains('is-visible'),
                active: (document.querySelector('#segmentList .seg-item.is-active strong') || {}).textContent || ''
            })"""
        )
        check("播放器：Space 续播进入第 2 节并关闭横幅", (not after_space["banner"]) and after_space["active"].startswith("2."), json.dumps(after_space, ensure_ascii=False))

        page.keyboard.press("ArrowLeft")
        page.wait_for_timeout(200)
        after_left = page.evaluate("() => (document.querySelector('#segmentList .seg-item.is-active strong') || {}).textContent || ''")
        check("播放器：← 返回第 1 节", after_left.startswith("1."), after_left)

        page.keyboard.press("r")
        page.wait_for_timeout(200)
        after_r = page.evaluate("() => (document.querySelector('#segmentList .seg-item.is-active strong') || {}).textContent || ''")
        check("播放器：R 重播当前段", after_r.startswith("1."), after_r)

        page.click("#btnNext")
        page.wait_for_timeout(200)
        after_next = page.evaluate("() => (document.querySelector('#segmentList .seg-item.is-active strong') || {}).textContent || ''")
        check("播放器：下一段按钮切换至第 2 节", after_next.startswith("2."), after_next)

        page.close()
        browser.close()

    passed = sum(1 for r in results if r["passed"])
    failed = len(results) - passed
    report["summary"] = {"total": len(results), "passed": passed, "failed": failed}
    (OUT_DIR / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"\n=== 自检汇总：{passed}/{len(results)} 通过，{failed} 失败 ===")
    print(f"报告：{OUT_DIR / 'report.json'}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
