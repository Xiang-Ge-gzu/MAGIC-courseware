#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验 default_timeline.js 与 workspace/schema/example_timeline.json 内容完全一致（Z-2 单一来源）。

用法：
    python tests/check_timeline_sync.py

退出码：0 一致；1 不一致或解析失败。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

STAGE_DIR = Path(__file__).resolve().parents[1]
WORKSPACE_DIR = STAGE_DIR.parent
EXAMPLE_PATH = WORKSPACE_DIR / "schema" / "example_timeline.json"
DEFAULT_JS_PATH = STAGE_DIR / "default_timeline.js"
PREFIX = "window.MAGIC_DEFAULT_TIMELINE ="


def load_example() -> dict:
    return json.loads(EXAMPLE_PATH.read_text(encoding="utf-8"))


def load_default_js() -> dict:
    text = DEFAULT_JS_PATH.read_text(encoding="utf-8")
    start = text.find(PREFIX)
    if start < 0:
        raise ValueError(f"未在 {DEFAULT_JS_PATH.name} 中找到前缀: {PREFIX}")
    body = text[start + len(PREFIX):].strip()
    if body.endswith(";"):
        body = body[:-1].rstrip()
    return json.loads(body)


def main() -> int:
    if not EXAMPLE_PATH.exists():
        print(f"[FAIL] 找不到示例时间轴：{EXAMPLE_PATH}")
        return 1
    if not DEFAULT_JS_PATH.exists():
        print(f"[FAIL] 找不到默认时间轴：{DEFAULT_JS_PATH}")
        return 1
    try:
        example = load_example()
        default_js = load_default_js()
    except Exception as exc:  # noqa: BLE001
        print(f"[FAIL] 解析失败：{exc}")
        return 1

    if example == default_js:
        segs = example.get("segments", [])
        print(f"[PASS] default_timeline.js 与 example_timeline.json 内容完全一致（{len(segs)} 个分段）")
        return 0

    print("[FAIL] default_timeline.js 与 example_timeline.json 不一致：")
    for key in sorted(set(example) | set(default_js)):
        if example.get(key) != default_js.get(key):
            print(f"  - 顶层字段差异: {key}")
    ex_segs = example.get("segments", [])
    js_segs = default_js.get("segments", [])
    if len(ex_segs) != len(js_segs):
        print(f"  - 分段数量不同: example={len(ex_segs)} vs default_js={len(js_segs)}")
    for i, (a, b) in enumerate(zip(ex_segs, js_segs)):
        if a != b:
            sid = a.get("segment_id", f"index_{i}")
            print(f"  - segments[{i}] ({sid}) 内容不同")
    print("请从 workspace/schema/example_timeline.json 重新生成 default_timeline.js。")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
