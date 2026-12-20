#!/usr/bin/env python3
"""MAGIC 唯一契约校验器（零第三方依赖，仅使用 Python 3 标准库）。

用法：
    python engine/validate_timeline.py schema/example_timeline.json
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

VALID_FPS = {24, 25, 30, 60}
VALID_AVATAR_MODES = {"cartoon", "hd_climax"}
VALID_ACTIONS = {"idle", "walk_to", "point_at", "reach_to", "react", "handoff_hd"}
VALID_LAYOUTS = {"16x9", "9x16_preset"}
REQUIRED_PROFILES = ("classroom", "social_fast")


def validate_timeline(timeline_path: Path) -> tuple[list[str], list[str], dict[str, Any]]:
    errors: list[str] = []
    warnings: list[str] = []
    stats: dict[str, Any] = {
        "segments": 0,
        "cartoon_segments": 0,
        "hd_climax_segments": 0,
        "classroom_ms": 0,
        "social_fast_ms": 0,
    }

    if not timeline_path.exists():
        return [f"找不到时间轴文件: {timeline_path}"], warnings, stats

    try:
        data = json.loads(timeline_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"JSON 语法解析失败: {exc}"], warnings, stats

    base_dir = timeline_path.parent

    # 1. 顶层必填字段
    for key in (
        "schema_version",
        "project_id",
        "title",
        "timing_status",
        "stage_config",
        "profiles",
        "segments",
    ):
        if key not in data:
            errors.append(f"缺少顶层必填字段: {key}")

    if data.get("schema_version") != "1.0.0":
        errors.append(f"不支持的 schema_version: {data.get('schema_version')}（期望 1.0.0）")

    if data.get("timing_status") not in {"draft", "aligned"}:
        errors.append(f"timing_status 必须为 draft 或 aligned，当前为: {data.get('timing_status')}")

    # 2. 舞台配置校验
    stage_cfg = data.get("stage_config", {})
    if isinstance(stage_cfg, dict):
        fps = stage_cfg.get("fps")
        if fps not in VALID_FPS:
            errors.append(f"stage_config.fps 必须为 {sorted(VALID_FPS)} 之一，当前为: {fps}")
        stage_html = stage_cfg.get("stage_html")
        if not stage_html:
            errors.append("缺少 stage_config.stage_html")
        else:
            resolved_html = (base_dir / stage_html).resolve()
            if not resolved_html.exists():
                errors.append(f"stage_html 不存在: {stage_html} (解析路径: {resolved_html})")
    else:
        errors.append("stage_config 必须为对象")

    # 3. 输出 Profile 校验
    profiles = data.get("profiles", {})
    for prof_name in REQUIRED_PROFILES:
        prof = profiles.get(prof_name)
        if not isinstance(prof, dict):
            errors.append(f"缺少 profiles.{prof_name} 配置")
        elif prof.get("layout") not in VALID_LAYOUTS:
            errors.append(f"profiles.{prof_name}.layout 必须为 {sorted(VALID_LAYOUTS)}")

    # 4. 分段与 Cue 逐项校验
    segments = data.get("segments", [])
    if not isinstance(segments, list) or not segments:
        errors.append("segments 必须为非空数组")
        return errors, warnings, stats

    seen_seg_ids: set[str] = set()
    stats["segments"] = len(segments)

    for idx, seg in enumerate(segments):
        prefix = f"segments[{idx}] ({seg.get('segment_id', 'unknown')})"
        seg_id = seg.get("segment_id")
        if not seg_id:
            errors.append(f"{prefix}: 缺少 segment_id")
        elif seg_id in seen_seg_ids:
            errors.append(f"{prefix}: segment_id 重复: {seg_id}")
        else:
            seen_seg_ids.add(seg_id)

        avatar_mode = seg.get("avatar_mode")
        if avatar_mode not in VALID_AVATAR_MODES:
            errors.append(f"{prefix}: avatar_mode 无效: {avatar_mode}")
        elif avatar_mode == "cartoon":
            stats["cartoon_segments"] += 1
        else:
            stats["hd_climax_segments"] += 1
            hd = seg.get("hd_avatar")
            if not isinstance(hd, dict) or not hd.get("src"):
                errors.append(f"{prefix}: hd_climax 分段必须提供 hd_avatar.src")
            else:
                hd_path = (base_dir / hd["src"]).resolve()
                if not hd_path.exists():
                    warnings.append(f"{prefix}: 高清数字人素材尚未就位 -> {hd['src']}")

        # 底图/空镜检查
        backdrop = seg.get("backdrop", {})
        if backdrop.get("type") in {"image", "video"} and backdrop.get("src"):
            bd_path = (base_dir / backdrop["src"]).resolve()
            if not bd_path.exists():
                warnings.append(f"{prefix}: 底图/空镜素材尚未就位 -> {backdrop['src']}")

        # Cue 列表与语义锚点检查
        cues = seg.get("cues", [])
        narration = seg.get("narration_text", "")
        if not isinstance(cues, list) or not cues:
            errors.append(f"{prefix}: cues 必须为非空数组")
            continue

        cue_ids: list[str] = []
        for c_idx, cue in enumerate(cues):
            cid = cue.get("cue_id")
            if not cid:
                errors.append(f"{prefix}.cues[{c_idx}]: 缺少 cue_id")
                continue
            if cid in cue_ids:
                errors.append(f"{prefix}: cue_id 重复: {cid}")
            cue_ids.append(cid)

            trigger = cue.get("trigger_text", "")
            if not trigger:
                errors.append(f"{prefix}.{cid}: 缺少语义锚点 trigger_text")
            elif narration and trigger not in narration:
                warnings.append(
                    f"{prefix}.{cid}: trigger_text「{trigger}」未在 narration_text 中精确匹配，可能影响自动时间戳回填"
                )

            action = (cue.get("avatar") or {}).get("action")
            if action not in VALID_ACTIONS:
                errors.append(f"{prefix}.{cid}: 不支持的 avatar.action: {action}")

        # 双倍速时间码单调性检查
        timings = seg.get("timings", {})
        for prof_name in REQUIRED_PROFILES:
            t_cfg = timings.get(prof_name)
            if not isinstance(t_cfg, dict):
                errors.append(f"{prefix}: 缺少 timings.{prof_name}")
                continue
            dur = t_cfg.get("duration_ms")
            if not isinstance(dur, int) or dur < 500:
                errors.append(f"{prefix}.timings.{prof_name}.duration_ms 必须为 >= 500 的整数")
                continue
            stats[f"{prof_name}_ms"] += dur

            audio_src = t_cfg.get("audio_src")
            if audio_src:
                audio_path = (base_dir / audio_src).resolve()
                if not audio_path.exists():
                    warnings.append(f"{prefix}.timings.{prof_name}: 配音文件尚未就位 -> {audio_src}")

            cue_times = t_cfg.get("cue_times", {})
            prev_ms = -1
            for cid in cue_ids:
                if cid not in cue_times:
                    errors.append(f"{prefix}.timings.{prof_name}.cue_times 缺少 {cid}")
                    continue
                ms = cue_times[cid]
                if not isinstance(ms, int) or ms < 0 or ms > dur:
                    errors.append(
                        f"{prefix}.timings.{prof_name}.{cid}: 时间码 {ms}ms 超出 [0, {dur}] 范围"
                    )
                elif ms < prev_ms:
                    errors.append(
                        f"{prefix}.timings.{prof_name}.{cid}: 时间码 {ms}ms 小于前一个 Cue ({prev_ms}ms)，非单调递增"
                    )
                prev_ms = ms

    return errors, warnings, stats


def main() -> int:
    if len(sys.argv) < 2:
        print("用法: python engine/validate_timeline.py <script_timeline.json>")
        return 2

    target = Path(sys.argv[1]).resolve()
    errors, warnings, stats = validate_timeline(target)

    print(f"=== MAGIC 契约校验报告: {target.name} ===")
    print(
        f"分段总数: {stats['segments']} "
        f"(卡通互动 {stats['cartoon_segments']} 段 / 高清高潮 {stats['hd_climax_segments']} 段)"
    )
    print(
        f"总时长对比: 课堂常速版 {stats['classroom_ms'] / 1000:.2f}s  vs  "
        f"发布高速版 {stats['social_fast_ms'] / 1000:.2f}s"
    )

    if warnings:
        print(f"\n[WARN] 共 {len(warnings)} 条提示（不阻断结构校验）:")
        for w in warnings:
            print(f"  - {w}")

    if errors:
        print(f"\n[ERROR] 共 {len(errors)} 处契约错误:")
        for e in errors:
            print(f"  x {e}")
        return 1

    print("\n[OK] 契约结构、语义锚点与双倍速时间码校验全部通过！")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
