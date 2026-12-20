/* ============================================================
   MAGIC V1 确定性演播舞台运行时（stage_runtime.js）
   暴露标准全局契约：window.MAGIC_STAGE
   - loadTimeline(json, profileName)
   - setProfile('classroom' | 'social_fast')
   - setSegment(index)
   - setLayerMode('composite' | 'bg' | 'fg')
   - setExportMode(bool)
   - renderAt(timeMs)  // 纯确定性函数，支持 Playwright 逐帧截屏
   ============================================================ */

(function (global) {
  'use strict';

  const { clamp, easeInOutCubic } = global.MagicEasing;

  // 内置离线默认示范时间轴（与 schema/example_timeline.json 同构，确保双击 file:// 零报错立即可玩）
  const DEFAULT_TIMELINE = {
    schema_version: '1.0.0',
    project_id: 'magic_v1_vertical_slice',
    title: '电化学界面演化：锂离子脱嵌与双电层重构（引擎验证示范）',
    timing_status: 'aligned',
    ab_variant: 'baseline_engine',
    stage_config: { width: 1920, height: 1080, fps: 30, stage_html: '../02_Templates/stage_template.html' },
    profiles: {
      classroom: { label: '课堂常速分段版', layout: '16x9', concat: false, generate_player: true },
      social_fast: { label: '抖音高速合并版', layout: '9x16_preset', concat: true, generate_player: false }
    },
    segments: [
      {
        segment_id: 'seg_01_cartoon_interact',
        title: '第 1 节：开路平衡态与卡通数字人手推锂离子充电演示',
        avatar_mode: 'cartoon',
        pause_after_in_classroom: true,
        classroom_prompt: '【课堂停顿】请思考：充电偏压下 Li+ 为何必须脱除溶剂化鞘才能嵌入石墨层间？',
        narration_text: '先看开路平衡态，锂离子稳稳待在右侧正极晶格里。现在我们走过去给体系施加充电电压，直接把这颗锂离子推过中央隔膜，看它嵌入左侧负极石墨层。',
        backdrop: { type: 'image', src: '../assets/bg.png', loop: false },
        hd_avatar: null,
        timings: {
          classroom: { duration_ms: 9500, audio_src: null, cue_times: { c1_intro: 0, c1_walk: 2600, c1_push_ion: 4800 } },
          social_fast: { duration_ms: 7200, audio_src: null, cue_times: { c1_intro: 0, c1_walk: 1800, c1_push_ion: 3400 } }
        },
        cues: [
          {
            cue_id: 'c1_intro',
            trigger_text: '先看开路平衡态',
            subtitle: '开路平衡态：Li⁺ 稳定嵌存于右侧正极层状晶格中',
            stage: {
              badge: 'SEG 01 · CARTOON RIG',
              title: '开路平衡态：Li⁺ 稳定晶格占位',
              desc: '常规讲解段采用舞台内置 2D 卡通数字人，无需外部视频重渲即可与元素精准互动。',
              camera: { scale: 1.0, tx: 0, ty: 0 },
              ion_positions: [[1650, 400], [1688, 520], [1650, 640]],
              ion_color: '#fbbf24',
              flow_opacity: 0.25,
              flow_reverse: false,
              edl_opacity: 0.0,
              spotlight: null
            },
            avatar: { action: 'idle', x: 1420, y: 875, facing: 'right', mood: 'explain', speaking: true }
          },
          {
            cue_id: 'c1_walk',
            trigger_text: '现在我们走过去',
            subtitle: '施加充电偏压：卡通教师走向电极界面准备演示脱嵌过程',
            stage: {
              badge: 'SEG 01 · WALK INTERACT',
              title: '施加充电偏压：准备跨膜迁移',
              desc: '数字人通过 walk_to 走近中央电解液区域，视线和动作自然引导观众注意力。',
              camera: { scale: 1.04, tx: 40, ty: 0 },
              ion_positions: [[1560, 400], [1500, 520], [1560, 640]],
              ion_color: '#38bdf8',
              flow_opacity: 0.65,
              flow_reverse: false,
              edl_opacity: 0.2,
              spotlight: null
            },
            avatar: { action: 'walk_to', x: 1060, y: 875, facing: 'left', duration_ms: 1800, mood: 'emphasize', speaking: true }
          },
          {
            cue_id: 'c1_push_ion',
            trigger_text: '直接把这颗锂离子推过中央隔膜',
            subtitle: '伸手联动：Li⁺ 穿过隔膜嵌入负极石墨层，同时激活界面双电层',
            stage: {
              badge: 'SEG 01 · REACH & PUSH',
              title: '充电脱嵌：手势联动推动 Li⁺ 跨膜',
              desc: 'reach_to 动作驱动卡通人伸手触碰离子并带动全部 Li⁺ 同步迁移至左侧石墨层。',
              camera: { scale: 1.12, tx: 180, ty: -10 },
              ion_positions: [[257, 400], [215, 520], [257, 640]],
              ion_color: '#00f0ff',
              flow_opacity: 1.0,
              flow_reverse: false,
              edl_opacity: 0.85,
              spotlight: { x: 332, y: 520, r: 115, label: '负极固液界面双电层 (EDL)' }
            },
            avatar: {
              action: 'reach_to', x: 840, y: 825, facing: 'left',
              target_x: 332, target_y: 520, prop_id: 'ion-2', drag_to: [215, 520],
              duration_ms: 1600, mood: 'celebrate', speaking: true
            }
          }
        ]
      },
      {
        segment_id: 'seg_02_hd_climax',
        title: '第 2 节（电影级高潮）：双电层重构特写与高清数字人三明治合成',
        avatar_mode: 'hd_climax',
        pause_after_in_classroom: true,
        classroom_prompt: '【课堂停顿】高潮段支持 4K AI 空镜底层 + 高清真人数字人中层 + 精准科学前景标注。',
        narration_text: '把镜头拉近到纳米级固液界面！溶剂化鞘层脱除，双电层剧烈重构，这是决定电池快充动力学与析锂风险的核心瓶颈。',
        backdrop: { type: 'image', src: '../assets/bg.png', loop: true },
        hd_avatar: {
          src: '../03_Projects/demo_template/assets/hd_avatar/climax_green.mp4',
          keying: 'chromakey', key_color: '#00ff00', similarity: 0.22, blend: 0.08,
          rect: { x: 1240, y: 240, w: 620, h: 840 }
        },
        timings: {
          classroom: { duration_ms: 6500, audio_src: null, cue_times: { c2_zoom_climax: 0, c2_edl_callout: 2800 } },
          social_fast: { duration_ms: 4800, audio_src: null, cue_times: { c2_zoom_climax: 0, c2_edl_callout: 2000 } }
        },
        cues: [
          {
            cue_id: 'c2_zoom_climax',
            trigger_text: '把镜头拉近到纳米级固液界面',
            subtitle: '电影级高潮段：切入高清生物特征数字人（Layer 1）与纳米界面特写',
            stage: {
              badge: 'SEG 02 · HD CLIMAX SANDWICH',
              title: '高潮特写：纳米界面溶剂化鞘脱除',
              desc: '高潮段自动隐藏 2D 卡通人，渲染透明前景层与底层电影级空镜，由 FFmpeg 夹入高清数字人。',
              camera: { scale: 1.24, tx: 340, ty: -25 },
              ion_positions: [[257, 400], [215, 520], [257, 640]],
              ion_color: '#00f0ff',
              flow_opacity: 1.0,
              flow_reverse: false,
              edl_opacity: 1.0,
              spotlight: { x: 332, y: 520, r: 140, label: '去溶剂化能垒 · 快充瓶颈' }
            },
            avatar: { action: 'handoff_hd', x: 1450, y: 875, facing: 'left', speaking: true }
          },
          {
            cue_id: 'c2_edl_callout',
            trigger_text: '决定电池快充动力学与析锂风险',
            subtitle: '三明治前景层：激光指引线直接越过高清数字人指向 EDL 核心区',
            stage: {
              badge: 'SEG 02 · FOREGROUND OVERLAY',
              title: '双电层重构：快充动力学与析锂边界',
              desc: '精确科学标注位于 Layer 2 前景层，确保 4K 电影级氛围下关键物理量零模糊、零遮挡。',
              camera: { scale: 1.28, tx: 380, ty: -15 },
              ion_positions: [[245, 415], [205, 520], [245, 625]],
              ion_color: '#38bdf8',
              flow_opacity: 0.9,
              flow_reverse: false,
              edl_opacity: 1.0,
              spotlight: { x: 332, y: 520, r: 155, label: '界面过电位 ↑ → 析锂风险' }
            },
            avatar: { action: 'handoff_hd', x: 1450, y: 875, facing: 'left', speaking: true }
          }
        ]
      },
      {
        segment_id: 'seg_03_discharge_summary',
        title: '第 3 节：放电回嵌与教鞭指向总结',
        avatar_mode: 'cartoon',
        pause_after_in_classroom: false,
        classroom_prompt: '',
        narration_text: '最后接通外部负载进入放电态，看教鞭指出的反向能量流，锂离子自发回嵌正极晶格，化学能转化为电能输出。',
        backdrop: { type: 'image', src: '../assets/bg.png', loop: false },
        hd_avatar: null,
        timings: {
          classroom: { duration_ms: 6000, audio_src: null, cue_times: { c3_point_flow: 0, c3_celebrate: 3400 } },
          social_fast: { duration_ms: 4500, audio_src: null, cue_times: { c3_point_flow: 0, c3_celebrate: 2400 } }
        },
        cues: [
          {
            cue_id: 'c3_point_flow',
            trigger_text: '看教鞭指出的反向能量流',
            subtitle: '放电回嵌：卡通教师举起激光教鞭，精准指向跨膜回流路径',
            stage: {
              badge: 'SEG 03 · POINTER INTERACT',
              title: '放电过程：自发氧化还原与离子回流',
              desc: 'point_at 自动解算手臂与教鞭朝向角度，实时射出激光指示线锁定中央隔膜能量流。',
              camera: { scale: 1.0, tx: 0, ty: 0 },
              ion_positions: [[1180, 400], [1032, 520], [1180, 640]],
              ion_color: '#10b981',
              flow_opacity: 0.95,
              flow_reverse: true,
              edl_opacity: 0.0,
              spotlight: { x: 953, y: 520, r: 120, label: 'Li⁺ 跨隔膜自发回流' }
            },
            avatar: {
              action: 'point_at', x: 1460, y: 875, facing: 'left',
              target_x: 953, target_y: 520, use_pointer: true, mood: 'explain', speaking: true
            }
          },
          {
            cue_id: 'c3_celebrate',
            trigger_text: '化学能转化为电能输出',
            subtitle: '全流程闭环：同一时间轴一键输出课堂常速分段版与抖音高速合并版',
            stage: {
              badge: 'SEG 03 · SUMMARY',
              title: '能量释放完成 · 同一时间轴双模交付',
              desc: 'Li⁺ 回到正极晶格；课堂版自动支持断点停顿，抖音版直接无缝衔接导出。',
              camera: { scale: 1.0, tx: 0, ty: 0 },
              ion_positions: [[1650, 400], [1688, 520], [1650, 640]],
              ion_color: '#10b981',
              flow_opacity: 0.4,
              flow_reverse: true,
              edl_opacity: 0.0,
              spotlight: null
            },
            avatar: { action: 'react', x: 1460, y: 875, facing: 'left', mood: 'celebrate', speaking: true }
          }
        ]
      }
    ]
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = (hex || '#00f0ff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerpHex(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const r = Math.round(lerp(a[0], b[0], t));
    const g = Math.round(lerp(a[1], b[1], t));
    const bl = Math.round(lerp(a[2], b[2], t));
    return `rgb(${r}, ${g}, ${bl})`;
  }

  // 把 1920x1080 舞台世界坐标映射到当前相机变换后的前景屏幕坐标
  function projectCameraPoint(x, y, cam) {
    const cx = 960;
    const cy = 540;
    return [
      cx + (x - cx + cam.tx) * cam.scale,
      cy + (y - cy + cam.ty) * cam.scale
    ];
  }

  const state = {
    timeline: DEFAULT_TIMELINE,
    profile: 'classroom',
    segmentIndex: 0,
    layerMode: 'composite',
    exportMode: false,
    currentTimeMs: 0,
    playing: false,
    lastRafTs: 0,
    debugCoords: false
  };

  let els = {};
  let avatarRig = null;

  function getActiveSegment() {
    const segs = state.timeline.segments || [];
    return segs[clamp(state.segmentIndex, 0, Math.max(0, segs.length - 1))];
  }

  function getActiveTiming() {
    const seg = getActiveSegment();
    return (seg && seg.timings && seg.timings[state.profile]) || { duration_ms: 5000, cue_times: {} };
  }

  function applyBackdrop(seg) {
    const bd = seg.backdrop || { type: 'solid', color: '#070b14' };
    els.backdropImg.style.display = 'none';
    els.backdropVideo.style.display = 'none';
    if (bd.type === 'image' && bd.src) {
      if (els.backdropImg.getAttribute('data-src') !== bd.src) {
        els.backdropImg.src = bd.src;
        els.backdropImg.setAttribute('data-src', bd.src);
      }
      els.backdropImg.style.display = 'block';
    } else if (bd.type === 'video' && bd.src) {
      if (els.backdropVideo.getAttribute('data-src') !== bd.src) {
        els.backdropVideo.src = bd.src;
        els.backdropVideo.setAttribute('data-src', bd.src);
      }
      els.backdropVideo.style.display = 'block';
    }
  }

  function buildCueTimeline(seg, timing) {
    const cueTimes = timing.cue_times || {};
    return (seg.cues || [])
      .map((cue, idx) => ({
        cue,
        atMs: typeof cueTimes[cue.cue_id] === 'number' ? cueTimes[cue.cue_id] : idx * 2000
      }))
      .sort((a, b) => a.atMs - b.atMs);
  }

  function renderAt(timeMs) {
    const seg = getActiveSegment();
    if (!seg) return;
    const timing = getActiveTiming();
    const durationMs = Math.max(100, timing.duration_ms || 5000);
    const t = clamp(Number(timeMs) || 0, 0, durationMs);
    state.currentTimeMs = t;

    const entries = buildCueTimeline(seg, timing);
    if (!entries.length) return;

    let activeIdx = 0;
    for (let i = 0; i < entries.length; i++) {
      if (t >= entries[i].atMs) activeIdx = i;
    }

    const curr = entries[activeIdx];
    const prev = entries[Math.max(0, activeIdx - 1)];
    const elapsedInCue = Math.max(0, t - curr.atMs);
    const transitionMs = Math.max(400, (curr.cue.avatar && curr.cue.avatar.duration_ms) || 1100);
    const p = activeIdx === 0 ? 1 : easeInOutCubic(clamp(elapsedInCue / transitionMs, 0, 1));

    const prevStage = prev.cue.stage || {};
    const currStage = curr.cue.stage || {};

    // 1. 相机变换（纯函数插值，无 CSS transition 抖动）
    const prevCam = prevStage.camera || { scale: 1, tx: 0, ty: 0 };
    const currCam = currStage.camera || { scale: 1, tx: 0, ty: 0 };
    const cam = {
      scale: lerp(prevCam.scale, currCam.scale, p),
      tx: lerp(prevCam.tx, currCam.tx, p),
      ty: lerp(prevCam.ty, currCam.ty, p)
    };
    els.cameraRig.style.transform = `scale(${cam.scale.toFixed(4)}) translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px)`;

    // 若底层是电影级空镜视频，按确定性时间戳寻帧
    if (seg.backdrop && seg.backdrop.type === 'video' && els.backdropVideo.readyState >= 1) {
      const vDur = els.backdropVideo.duration || 10;
      const targetSec = seg.backdrop.loop ? (t / 1000) % vDur : Math.min(t / 1000, Math.max(0, vDur - 0.04));
      if (Math.abs(els.backdropVideo.currentTime - targetSec) > 0.02) {
        try { els.backdropVideo.currentTime = targetSec; } catch (_) {}
      }
    }

    // 2. 锂离子粒子位置与颜色插值
    const prevIons = prevStage.ion_positions || [[1650, 400], [1688, 520], [1650, 640]];
    const currIons = currStage.ion_positions || prevIons;
    const ionColor = lerpHex(prevStage.ion_color || '#fbbf24', currStage.ion_color || '#00f0ff', p);
    for (let i = 0; i < 3; i++) {
      const a = prevIons[i] || [1650, 520];
      const b = currIons[i] || a;
      const ix = lerp(a[0], b[0], p);
      const iy = lerp(a[1], b[1], p);
      const ionEl = els.ions[i];
      if (ionEl) {
        ionEl.setAttribute('transform', `translate(${ix.toFixed(1)}, ${iy.toFixed(1)})`);
        ionEl.setAttribute('color', ionColor);
      }
    }

    // 3. 能量流路径（完全由 timeMs 算 stroke-dashoffset，零 CSS animation 漂移）
    const flowOpacity = lerp(prevStage.flow_opacity ?? 0.3, currStage.flow_opacity ?? 0.3, p);
    const flowDir = currStage.flow_reverse ? 1 : -1;
    const dashOffset = flowDir * (t * 0.055);
    const flowStroke = currStage.flow_reverse ? '#ffaa00' : '#00f0ff';
    els.flows.forEach((pathEl) => {
      pathEl.setAttribute('opacity', flowOpacity.toFixed(3));
      pathEl.setAttribute('stroke', flowStroke);
      pathEl.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
    });

    // 4. 双电层高亮圈
    const edlOpacity = lerp(prevStage.edl_opacity ?? 0, currStage.edl_opacity ?? 0, p);
    els.edlHighlight.setAttribute('opacity', edlOpacity.toFixed(3));

    // 5. 前景层（Layer 2）聚光标注与高潮段指引线
    const spot = currStage.spotlight;
    if (spot) {
      const [sx, sy] = projectCameraPoint(spot.x, spot.y, cam);
      const sr = (spot.r || 110) * cam.scale + Math.sin(t * 0.008) * 5;
      els.spotlightGroup.setAttribute('opacity', '1');
      els.spotlightCircle.setAttribute('cx', sx.toFixed(1));
      els.spotlightCircle.setAttribute('cy', sy.toFixed(1));
      els.spotlightCircle.setAttribute('r', sr.toFixed(1));
      els.spotlightLabelBg.setAttribute('x', (sx + sr + 18).toFixed(1));
      els.spotlightLabelBg.setAttribute('y', (sy - 24).toFixed(1));
      els.spotlightLabelText.setAttribute('x', (sx + sr + 32).toFixed(1));
      els.spotlightLabelText.setAttribute('y', (sy + 6).toFixed(1));
      els.spotlightLabelText.textContent = spot.label || '';
      const estW = Math.max(180, (spot.label || '').length * 22 + 34);
      els.spotlightLabelBg.setAttribute('width', String(estW));

      // 高潮段：在 Layer 2 自动画出从高清数字人区域指向核心目标的前景激光线
      if (seg.avatar_mode === 'hd_climax') {
        els.hdCalloutLine.setAttribute('opacity', '0.9');
        els.hdCalloutLine.setAttribute('x1', '1340');
        els.hdCalloutLine.setAttribute('y1', '540');
        els.hdCalloutLine.setAttribute('x2', sx.toFixed(1));
        els.hdCalloutLine.setAttribute('y2', sy.toFixed(1));
        els.hdCalloutLine.setAttribute('stroke-dashoffset', (-(t * 0.06)).toFixed(1));
      } else {
        els.hdCalloutLine.setAttribute('opacity', '0');
      }
    } else {
      els.spotlightGroup.setAttribute('opacity', '0');
      els.hdCalloutLine.setAttribute('opacity', '0');
    }

    // 6. HUD 卡片与字幕
    els.headerTitle.textContent = state.timeline.title || 'MAGIC 交互演播舞台';
    els.headerSub.textContent = `${seg.title} · [${state.profile === 'classroom' ? '课堂常速版' : '抖音高速版'}]`;
    els.stepTag.textContent = currStage.badge || seg.segment_id;
    els.stepTitle.textContent = currStage.title || seg.title;
    els.stepDesc.textContent = currStage.desc || '';
    els.subtitleBar.textContent = curr.cue.subtitle || curr.cue.trigger_text || '';

    // 7. 双层数字人状态（常规段 2D 卡通动作库 vs 高潮段高清数字人占位）
    const isHd = seg.avatar_mode === 'hd_climax' || (curr.cue.avatar && curr.cue.avatar.action === 'handoff_hd');
    els.hdGuide.classList.toggle('is-active', isHd && !state.exportMode && state.layerMode === 'composite');

    if (isHd) {
      avatarRig.render({ visible: false, opacity: 0 }, t);
    } else {
      const prevAv = prev.cue.avatar || { x: 1420, y: 875, facing: 'left', action: 'idle' };
      const currAv = curr.cue.avatar || prevAv;
      const moveDur = Math.max(400, currAv.duration_ms || 1400);
      const moveProgress = activeIdx === 0 ? 1 : easeInOutCubic(clamp(elapsedInCue / moveDur, 0, 1));
      const ax = lerp(prevAv.x ?? 1420, currAv.x ?? 1420, moveProgress);
      const ay = lerp(prevAv.y ?? 875, currAv.y ?? 875, moveProgress);
      const isMoving = activeIdx > 0 && moveProgress < 0.99 && (Math.hypot((currAv.x ?? ax) - (prevAv.x ?? ax), (currAv.y ?? ay) - (prevAv.y ?? ay)) > 8);

      let targetWorldX = currAv.target_x;
      let targetWorldY = currAv.target_y;
      if (currAv.action === 'reach_to' && currAv.prop_id === 'ion-2' && prevIons[1] && currIons[1]) {
        targetWorldX = lerp(prevIons[1][0], currIons[1][0], p);
        targetWorldY = lerp(prevIons[1][1], currIons[1][1], p);
      }

      let projectedTargetX = null;
      let projectedTargetY = null;
      if (targetWorldX != null && targetWorldY != null) {
        const pt = projectCameraPoint(targetWorldX, targetWorldY, cam);
        projectedTargetX = pt[0];
        projectedTargetY = pt[1];
      }

      avatarRig.render({
        visible: true,
        opacity: 1,
        action: currAv.action || 'idle',
        x: ax,
        y: ay,
        facing: currAv.facing || 'left',
        isWalking: isMoving,
        targetX: projectedTargetX,
        targetY: projectedTargetY,
        usePointer: currAv.use_pointer,
        mood: currAv.mood || 'explain',
        speaking: currAv.speaking !== false
      }, t);
    }

    // 同步预览滑块
    if (els.scrubber) {
      els.scrubber.max = String(durationMs);
      els.scrubber.value = String(Math.round(t));
      els.timeReadout.textContent = `${(t / 1000).toFixed(2)}s / ${(durationMs / 1000).toFixed(2)}s`;
    }
  }

  function refreshSegmentSelect() {
    if (!els.segmentSelect) return;
    els.segmentSelect.innerHTML = '';
    (state.timeline.segments || []).forEach((seg, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${idx + 1}. ${seg.segment_id} (${seg.avatar_mode === 'hd_climax' ? '高清高潮' : '卡通互动'})`;
      els.segmentSelect.appendChild(opt);
    });
    els.segmentSelect.value = String(state.segmentIndex);
  }

  function setLayerMode(mode) {
    state.layerMode = ['composite', 'bg', 'fg'].includes(mode) ? mode : 'composite';
    document.body.classList.remove('layer-mode-composite', 'layer-mode-bg', 'layer-mode-fg');
    document.body.classList.add(`layer-mode-${state.layerMode}`);
    if (els.layerSelect) els.layerSelect.value = state.layerMode;
    renderAt(state.currentTimeMs);
  }

  function setExportMode(flag) {
    state.exportMode = Boolean(flag);
    document.body.classList.toggle('export-mode', state.exportMode);
    renderAt(state.currentTimeMs);
  }

  function setSegment(index) {
    const maxIdx = Math.max(0, (state.timeline.segments || []).length - 1);
    state.segmentIndex = clamp(Number(index) || 0, 0, maxIdx);
    const seg = getActiveSegment();
    if (seg) applyBackdrop(seg);
    if (els.segmentSelect) els.segmentSelect.value = String(state.segmentIndex);
    renderAt(0);
  }

  function setProfile(profileName) {
    state.profile = profileName === 'social_fast' ? 'social_fast' : 'classroom';
    if (els.profileSelect) els.profileSelect.value = state.profile;
    renderAt(state.currentTimeMs);
  }

  function loadTimeline(timelineJson, profileName) {
    state.timeline = timelineJson || DEFAULT_TIMELINE;
    if (profileName) state.profile = profileName;
    state.segmentIndex = 0;
    refreshSegmentSelect();
    setSegment(0);
  }

  function getSegmentMeta() {
    const seg = getActiveSegment();
    const timing = getActiveTiming();
    return {
      segment_id: seg.segment_id,
      title: seg.title,
      avatar_mode: seg.avatar_mode,
      duration_ms: timing.duration_ms,
      fps: (state.timeline.stage_config && state.timeline.stage_config.fps) || 30,
      pause_after_in_classroom: Boolean(seg.pause_after_in_classroom),
      classroom_prompt: seg.classroom_prompt || ''
    };
  }

  function tickPreview(ts) {
    if (!state.playing) return;
    if (!state.lastRafTs) state.lastRafTs = ts;
    const dt = ts - state.lastRafTs;
    state.lastRafTs = ts;
    const timing = getActiveTiming();
    const nextMs = state.currentTimeMs + dt;
    if (nextMs >= timing.duration_ms) {
      renderAt(timing.duration_ms);
      state.playing = false;
      if (els.btnPlay) els.btnPlay.textContent = '▶ 预览播放';
      return;
    }
    renderAt(nextMs);
    requestAnimationFrame(tickPreview);
  }

  function initStage() {
    els = {
      stageContainer: document.getElementById('stage-container'),
      cameraRig: document.getElementById('camera-rig'),
      backdropImg: document.getElementById('backdrop-img'),
      backdropVideo: document.getElementById('backdrop-video'),
      vectorOverlay: document.getElementById('vector-overlay'),
      foregroundLayer: document.getElementById('foreground-layer'),
      ions: [
        document.getElementById('ion-1'),
        document.getElementById('ion-2'),
        document.getElementById('ion-3')
      ],
      flows: [
        document.getElementById('ion-path-1'),
        document.getElementById('ion-path-2'),
        document.getElementById('ion-path-3')
      ],
      edlHighlight: document.getElementById('edl-highlight'),
      spotlightGroup: document.getElementById('fg-spotlight-group'),
      spotlightCircle: document.getElementById('fg-spotlight-circle'),
      spotlightLabelBg: document.getElementById('fg-spotlight-label-bg'),
      spotlightLabelText: document.getElementById('fg-spotlight-label-text'),
      hdCalloutLine: document.getElementById('fg-hd-callout-line'),
      headerTitle: document.getElementById('hud-title'),
      headerSub: document.getElementById('hud-subtitle'),
      stepTag: document.getElementById('step-tag'),
      stepTitle: document.getElementById('step-title'),
      stepDesc: document.getElementById('step-desc'),
      subtitleBar: document.getElementById('subtitle-bar'),
      hdGuide: document.getElementById('hd-avatar-guide'),
      toolbar: document.getElementById('preview-toolbar'),
      btnPlay: document.getElementById('btn-play'),
      segmentSelect: document.getElementById('segment-select'),
      profileSelect: document.getElementById('profile-select'),
      layerSelect: document.getElementById('layer-select'),
      scrubber: document.getElementById('timeline-scrubber'),
      timeReadout: document.getElementById('time-readout'),
      coordInspector: document.getElementById('coord-inspector'),
      coordOutput: document.getElementById('coord-output'),
      fileInput: document.getElementById('timeline-file-input')
    };

    avatarRig = new global.MagicAvatarRig(els.foregroundLayer);

    // 预览控制栏事件绑定
    els.btnPlay.addEventListener('click', () => {
      const timing = getActiveTiming();
      if (!state.playing && state.currentTimeMs >= timing.duration_ms - 10) {
        state.currentTimeMs = 0;
      }
      state.playing = !state.playing;
      state.lastRafTs = 0;
      els.btnPlay.textContent = state.playing ? '⏸ 暂停' : '▶ 预览播放';
      if (state.playing) requestAnimationFrame(tickPreview);
    });

    els.segmentSelect.addEventListener('change', (e) => {
      state.playing = false;
      els.btnPlay.textContent = '▶ 预览播放';
      setSegment(Number(e.target.value));
    });

    els.profileSelect.addEventListener('change', (e) => setProfile(e.target.value));
    els.layerSelect.addEventListener('change', (e) => setLayerMode(e.target.value));
    els.scrubber.addEventListener('input', (e) => {
      state.playing = false;
      els.btnPlay.textContent = '▶ 预览播放';
      renderAt(Number(e.target.value));
    });

    document.getElementById('btn-hide-ui').addEventListener('click', () => {
      els.toolbar.classList.toggle('is-hidden');
    });

    document.getElementById('btn-debug-coord').addEventListener('click', () => {
      state.debugCoords = !state.debugCoords;
      els.coordInspector.classList.toggle('is-active', state.debugCoords);
    });

    els.fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          loadTimeline(parsed, state.profile);
        } catch (err) {
          alert('Timeline JSON 解析失败: ' + err.message);
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'h') els.toolbar.classList.toggle('is-hidden');
      if (e.key.toLowerCase() === 'd') {
        state.debugCoords = !state.debugCoords;
        els.coordInspector.classList.toggle('is-active', state.debugCoords);
      }
      if (e.code === 'Space' && !state.exportMode) {
        e.preventDefault();
        els.btnPlay.click();
      }
    });

    // 修复原 demo/index.html 镜头缩放态坐标偏移 Bug：通过 SVG getScreenCTM().inverse() 反算精准世界坐标
    els.stageContainer.addEventListener('click', (e) => {
      if (!state.debugCoords) return;
      const ctm = els.vectorOverlay.getScreenCTM();
      if (!ctm) return;
      const pt = els.vectorOverlay.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());
      els.coordOutput.textContent = `SVG 世界坐标 x: ${Math.round(svgPt.x)} , y: ${Math.round(svgPt.y)}`;
    });

    loadTimeline(DEFAULT_TIMELINE, 'classroom');
    setLayerMode('composite');

    // 支持通过 URL 参数快速直达调试帧，如 ?seg=0&t=5600&profile=classroom&layer=composite&export=1
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.has('profile')) setProfile(qs.get('profile'));
      if (qs.has('seg')) setSegment(Number(qs.get('seg')));
      if (qs.has('layer')) setLayerMode(qs.get('layer'));
      if (qs.get('export') === '1') setExportMode(true);
      if (qs.has('t')) renderAt(Number(qs.get('t')));
    } catch (_) {}
  }

  global.MAGIC_STAGE = {
    loadTimeline,
    setProfile,
    setSegment,
    setLayerMode,
    setExportMode,
    renderAt,
    getSegmentMeta
  };

  document.addEventListener('DOMContentLoaded', initStage);
})(window);
