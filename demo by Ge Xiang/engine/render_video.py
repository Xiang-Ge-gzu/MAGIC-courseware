#!/usr/bin/env python3
"""MAGIC 轻量 Python 确定性压片机（Playwright 逐帧驱动 + FFmpeg 三明治合成）。

功能：
1. 读取唯一契约 script_timeline.json，先自动运行契约校验。
2. 常规段 (cartoon)：Playwright 逐帧调用 window.MAGIC_STAGE.renderAt(t) 导出全层帧并编码 MP4。
3. 高潮段 (hd_climax)：分别获取底层空镜 + 透明前景交互层 (Layer 2 RGBA PNG) + 高清数字人 (Layer 1)，
   由 FFmpeg 一次完成 chromakey / alpha 三明治叠层合成。
4. 根据 profile 一键输出：
   - classroom：常速分段 MP4 + 注入内联 manifest 的零依赖 classroom_player.html
   - social_fast：高速版合并成片（支持 16:9 原画幅或 9:16 抖音封装 Preset）

用法示例：
    python engine/render_video.py schema/example_timeline.json --profile classroom --dry-run
    python engine/render_video.py schema/example_timeline.json --profile social_fast --dry-run
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

from validate_timeline import validate_timeline


def build_ffmpeg_segment_cmd(
    seg: dict[str, Any],
    timing: dict[str, Any],
    fps: int,
    width: int,
    height: int,
    frames_dir: Path,
    fg_frames_dir: Path,
    output_mp4: Path,
    timeline_dir: Path,
    layout: str,
    use_sandwich: bool,
) -> list[str]:
    """构造单段确定性合成 FFmpeg 命令（支持常规整帧与高潮三明治抠像合层）。"""
    duration_sec = timing["duration_ms"] / 1000.0
    audio_src = timing.get("audio_src")
    audio_path = (timeline_dir / audio_src).resolve() if audio_src else None
    has_audio = bool(audio_path and audio_path.exists())

    cmd: list[str] = ["ffmpeg", "-y"]
    filter_parts: list[str] = []

    if use_sandwich:
        hd = seg["hd_avatar"]
        hd_path = (timeline_dir / hd["src"]).resolve()
        bd = seg.get("backdrop", {})
        bd_type = bd.get("type", "image")
        bd_path = (timeline_dir / bd["src"]).resolve() if bd.get("src") else None

        # Input 0: Layer 0（AI 电影级 4K 空镜视频或渲染的静态底图层帧）
        if bd_type == "video" and bd_path and bd_path.exists():
            if bd.get("loop"):
                cmd += ["-stream_loop", "-1"]
            cmd += ["-i", str(bd_path)]
        else:
            cmd += ["-framerate", str(fps), "-i", str(frames_dir / "frame_%06d.png")]

        # Input 1: Layer 1（高清数字人绿幕 / Alpha 视频）
        cmd += ["-i", str(hd_path)]

        # Input 2: Layer 2（Playwright 导出的透明背景前景交互层 PNG 序列）
        cmd += ["-framerate", str(fps), "-i", str(fg_frames_dir / "frame_%06d.png")]

        rect = hd["rect"]
        keying = hd.get("keying", "chromakey")
        if keying == "chromakey":
            key_color = hd.get("key_color", "0x00ff00").replace("#", "0x")
            sim = hd.get("similarity", 0.22)
            blend = hd.get("blend", 0.08)
            avatar_chain = (
                f"[1:v]scale={rect['w']}:{rect['h']}:force_original_aspect_ratio=decrease,"
                f"chromakey={key_color}:{sim}:{blend}[av]"
            )
        else:
            avatar_chain = (
                f"[1:v]format=rgba,scale={rect['w']}:{rect['h']}:force_original_aspect_ratio=decrease[av]"
            )

        filter_parts.append(f"[0:v]scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}[bg]")
        filter_parts.append(avatar_chain)
        filter_parts.append(f"[bg][av]overlay=x={rect['x']}:y={rect['y']}:shortest=0[mid]")
        filter_parts.append("[mid][2:v]overlay=0:0:format=auto[stage169]")
        audio_input_idx = 3
    else:
        # 常规段：单轨全层确定性帧序列
        cmd += ["-framerate", str(fps), "-i", str(frames_dir / "frame_%06d.png")]
        filter_parts.append(f"[0:v]scale={width}:{height}[stage169]")
        audio_input_idx = 1

    # 音频输入（无外部配音时注入标准静音轨，确保后续合并与课堂播零兼容问题）
    if has_audio:
        cmd += ["-i", str(audio_path)]
    else:
        cmd += ["-f", "lavfi", "-t", f"{duration_sec:.3f}", "-i", "anullsrc=r=44100:cl=stereo"]

    # 16:9 原画幅 vs 9:16 抖音封装 Preset
    if layout == "9x16_preset":
        filter_parts.append(
            "[stage169]scale=1080:608:flags=lanczos,"
            "pad=1080:1920:0:520:color=#070b14[vout]"
        )
    else:
        filter_parts.append("[stage169]copy[vout]")

    cmd += [
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]",
        "-map", f"{audio_input_idx}:a:0",
        "-t", f"{duration_sec:.3f}",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-r", str(fps),
        "-crf", "18",
        "-c:a", "aac",
        "-b:a", "192k",
        "-movflags", "+faststart",
        str(output_mp4),
    ]
    return cmd


def generate_classroom_bundle(
    timeline: dict[str, Any],
    output_dir: Path,
    repo_root: Path,
    segment_files: list[tuple[dict[str, Any], Path]],
) -> Path:
    """生成离线零依赖课堂断点播放包（内联 manifest，双击 file:// 零 CORS）。"""
    template_player = repo_root / "02_Templates" / "classroom_player.html"
    target_player = output_dir / "classroom_player.html"

    manifest = {
        "project_id": timeline["project_id"],
        "title": timeline["title"],
        "ab_variant": timeline.get("ab_variant", "baseline_engine"),
        "segments": [
            {
                "segment_id": seg["segment_id"],
                "title": seg["title"],
                "src": f"./segments/{mp4.name}",
                "avatar_mode": seg["avatar_mode"],
                "pause_after_in_classroom": bool(seg.get("pause_after_in_classroom", False)),
                "classroom_prompt": seg.get("classroom_prompt", ""),
            }
            for seg, mp4 in segment_files
        ],
    }

    (output_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    if template_player.exists():
        html = template_player.read_text(encoding="utf-8")
        inline_script = (
            f"<script>window.MAGIC_CLASSROOM_MANIFEST = {json.dumps(manifest, ensure_ascii=False)};</script>\n  "
        )
        marker = "<!-- 压片机导出课堂包时会自动注入内联"
        if marker in html:
            html = html.replace(marker, inline_script + marker, 1)
        else:
            html = html.replace("</body>", inline_script + "</body>", 1)
        target_player.write_text(html, encoding="utf-8")
    return target_player


def capture_segment_frames(
    page: Any,
    seg_index: int,
    total_frames: int,
    fps: int,
    layer_mode: str,
    out_dir: Path,
    omit_background: bool,
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    page.evaluate(
        "({idx, mode}) => { window.MAGIC_STAGE.setSegment(idx); window.MAGIC_STAGE.setLayerMode(mode); }",
        {"idx": seg_index, "mode": layer_mode},
    )
    for frame in range(total_frames):
        time_ms = (frame * 1000.0) / fps
        page.evaluate("(t) => window.MAGIC_STAGE.renderAt(t)", time_ms)
        page.screenshot(
            path=str(out_dir / f"frame_{frame:06d}.png"),
            omit_background=omit_background,
        )


def run_engine(args: argparse.Namespace) -> int:
    timeline_path = Path(args.timeline).resolve()
    errors, warnings, _ = validate_timeline(timeline_path)
    if errors:
        print("[ERROR] 时间轴契约校验未通过，渲染中止：")
        for err in errors:
            print(f"  x {err}")
        return 1

    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    timeline_dir = timeline_path.parent
    repo_root = Path(__file__).resolve().parent.parent

    profile_name = args.profile
    profile_cfg = timeline["profiles"][profile_name]
    layout = args.layout or profile_cfg["layout"]
    stage_cfg = timeline["stage_config"]
    width = int(stage_cfg["width"])
    height = int(stage_cfg["height"])
    fps = int(stage_cfg["fps"])
    stage_html = (timeline_dir / stage_cfg["stage_html"]).resolve()

    out_root = (
        Path(args.output_dir).resolve()
        if args.output_dir
        else (repo_root / "04_Final_Videos" / f"{timeline['project_id']}_{profile_name}")
    )
    segments_dir = out_root / "segments"
    tmp_dir = out_root / "tmp_render"

    selected_ids = set(args.segments.split(",")) if args.segments else None
    target_segments = [
        (idx, seg)
        for idx, seg in enumerate(timeline["segments"])
        if selected_ids is None or seg["segment_id"] in selected_ids
    ]

    if not target_segments:
        print("[ERROR] 未匹配到任何要渲染的分段 ID。")
        return 1

    print(f"=== MAGIC 压片机渲染计划 ({'DRY-RUN 干跑模式' if args.dry_run else '正式渲染'}) ===")
    print(f"工程: {timeline['project_id']} | 模式: {profile_name} ({profile_cfg['label']})")
    print(f"画幅: {layout} | 基准舞台: {width}x{height} @ {fps}fps")
    print(f"输出目录: {out_root}")
    if warnings:
        print(f"提示: 检测到 {len(warnings)} 项缺失外部素材（缺失高潮高清视频时自动降级为舞台预览合成）")

    planned_cmds: list[tuple[dict[str, Any], Path, list[str], bool, int]] = []
    for idx, seg in target_segments:
        timing = seg["timings"][profile_name]
        total_frames = max(1, math.ceil((timing["duration_ms"] / 1000.0) * fps))
        seg_id = seg["segment_id"]
        frames_dir = tmp_dir / seg_id / "composite_or_bg"
        fg_dir = tmp_dir / seg_id / "fg_rgba"
        out_mp4 = segments_dir / f"{seg_id}.mp4"

        hd_info = seg.get("hd_avatar") or {}
        hd_exists = bool(
            seg["avatar_mode"] == "hd_climax"
            and hd_info.get("src")
            and (timeline_dir / hd_info["src"]).resolve().exists()
        )
        use_sandwich = seg["avatar_mode"] == "hd_climax" and (hd_exists or args.dry_run)

        cmd = build_ffmpeg_segment_cmd(
            seg=seg,
            timing=timing,
            fps=fps,
            width=width,
            height=height,
            frames_dir=frames_dir,
            fg_frames_dir=fg_dir,
            output_mp4=out_mp4,
            timeline_dir=timeline_dir,
            layout=layout,
            use_sandwich=use_sandwich,
        )
        planned_cmds.append((seg, out_mp4, cmd, use_sandwich, total_frames))

    if args.dry_run:
        for seg, out_mp4, cmd, use_sandwich, total_frames in planned_cmds:
            mode_tag = "三明治分层抠像(L0+L1+L2)" if use_sandwich else "舞台内置2D卡通全层"
            print(f"\n--- [{seg['segment_id']}] {mode_tag} | 共 {total_frames} 帧 -> {out_mp4.name} ---")
            print("FFmpeg:", " ".join(f'"{c}"' if " " in c else c for c in cmd))
        if profile_cfg.get("concat"):
            print(f"\n--- 合并输出 ---\nFFmpeg concat -> {out_root / f'final_{profile_name}.mp4'}")
        if profile_cfg.get("generate_player"):
            print(f"\n--- 课堂断点包 ---\n将生成 {out_root / 'classroom_player.html'} 与 manifest.json")
        print("\n[OK] 干跑检查完成，未写入任何大文件。")
        return 0

    # 正式渲染前检查环境依赖
    if shutil.which("ffmpeg") is None:
        print("[ERROR] 未在系统 PATH 中找到 ffmpeg，请先安装 FFmpeg 后重试。")
        return 1
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("[ERROR] 未安装 playwright，请运行: pip install -r engine/requirements.txt && python -m playwright install chromium")
        return 1

    segments_dir.mkdir(parents=True, exist_ok=True)
    rendered_pairs: list[tuple[dict[str, Any], Path]] = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(stage_html.as_uri(), wait_until="load")
        page.evaluate(
            "({tl, prof}) => { window.MAGIC_STAGE.setExportMode(true); window.MAGIC_STAGE.loadTimeline(tl, prof); }",
            {"tl": timeline, "prof": profile_name},
        )

        for (idx, seg), (_, out_mp4, cmd, use_sandwich, total_frames) in zip(target_segments, planned_cmds):
            seg_id = seg["segment_id"]
            frames_dir = tmp_dir / seg_id / "composite_or_bg"
            fg_dir = tmp_dir / seg_id / "fg_rgba"
            print(f"\n[渲染中] {seg_id}: {total_frames} 帧 ({'三明治分层' if use_sandwich else '卡通全层'})...")

            if use_sandwich:
                bd = seg.get("backdrop", {})
                bd_is_video = bd.get("type") == "video" and bd.get("src") and (timeline_dir / bd["src"]).resolve().exists()
                if not bd_is_video:
                    capture_segment_frames(page, idx, total_frames, fps, "bg", frames_dir, omit_background=False)
                capture_segment_frames(page, idx, total_frames, fps, "fg", fg_dir, omit_background=True)
            else:
                capture_segment_frames(page, idx, total_frames, fps, "composite", frames_dir, omit_background=False)

            subprocess.run(cmd, check=True)
            rendered_pairs.append((seg, out_mp4))

        browser.close()

    # 拼接高速发布版
    if profile_cfg.get("concat") and rendered_pairs:
        concat_list = tmp_dir / "concat_list.txt"
        concat_list.write_text(
            "\n".join(f"file '{mp4.as_posix()}'" for _, mp4 in rendered_pairs),
            encoding="utf-8",
        )
        final_mp4 = out_root / f"final_{profile_name}.mp4"
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(final_mp4)],
            check=True,
        )
        print(f"\n[OK] 合并成片已生成: {final_mp4}")

    # 生成课堂断点播放包
    if profile_cfg.get("generate_player") and rendered_pairs:
        player_path = generate_classroom_bundle(timeline, out_root, repo_root, rendered_pairs)
        print(f"[OK] 离线课堂断点播放器已生成: {player_path}")

    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="MAGIC 轻量 Python 确定性视频渲染压片机")
    parser.add_argument("timeline", help="script_timeline.json 路径")
    parser.add_argument(
        "--profile",
        choices=["classroom", "social_fast"],
        default="classroom",
        help="输出配置：classroom(常速课堂分段+断点播放器) 或 social_fast(高速合并发布)",
    )
    parser.add_argument(
        "--layout",
        choices=["16x9", "9x16_preset"],
        default=None,
        help="覆盖画幅配置（默认读取 timeline.profiles 里的设定）",
    )
    parser.add_argument("--segments", default=None, help="仅渲染指定分段 ID（逗号分隔），便于快速调试")
    parser.add_argument("--output-dir", default=None, help="自定义输出目录")
    parser.add_argument("--dry-run", action="store_true", help="干跑模式：只打印帧数与 FFmpeg 合成指令，不渲染大文件")
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(run_engine(parse_args()))
