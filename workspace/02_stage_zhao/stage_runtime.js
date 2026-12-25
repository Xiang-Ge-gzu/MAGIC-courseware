/* ============================================================
   MAGIC 确定性演播舞台运行时（stage_runtime.js · ZHAO 自研版）
   暴露标准全局契约：window.MAGIC_STAGE
   - loadTimeline(json, profileName)
   - setProfile('classroom' | 'social_fast')
   - setSegment(index)
   - setLayerMode('composite' | 'bg' | 'fg')
   - setExportMode(bool)
   - renderAt(timeMs)   // 无状态确定性渲染，任意跳帧可复现
   - getSegmentMeta()

   改进点：
   - Z-2 不内置默认时间轴副本，读取 default_timeline.js 的 window.MAGIC_DEFAULT_TIMELINE
   - Z-3 聚光标签宽度使用 canvas measureText 真实测量
   - Z-6 reach_to 的 prop_id 支持 ion-N 及带 data-prop-id 的场景元素
   - Z-1 隐藏分支属性全量规范化（配合 avatar_rig.js）
   ============================================================ */

(function (global) {
  'use strict';

  const clamp = (global.MagicEasing && global.MagicEasing.clamp) || function (v, min, max) {
    return Math.min(max, Math.max(min, v));
  };
  const easeInOutCubic = (global.MagicEasing && global.MagicEasing.easeInOutCubic) || function (t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  const PROFILE_NAMES = ['classroom', 'social_fast'];
  const LAYER_MODES = ['composite', 'bg', 'fg'];

  const state = {
    timeline: null,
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

  // ---------- 数值与颜色工具 ----------
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#00f0ff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [0, 240, 255];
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

  // 1920x1080 世界坐标 -> 当前相机变换后的屏幕坐标（与 CSS scale() translate() 顺序一致）
  function projectCameraPoint(x, y, cam) {
    const cx = 960;
    const cy = 540;
    return [
      cx + (x - cx + cam.tx) * cam.scale,
      cy + (y - cy + cam.ty) * cam.scale
    ];
  }

  // ---------- 聚光标签真实测宽（Z-3） ----------
  const labelWidthCache = new Map();
  let labelMeasureCtx = null;

  function measureLabelWidth(text, fontSize) {
    const key = `${fontSize}|${text}`;
    if (labelWidthCache.has(key)) return labelWidthCache.get(key);
    let w = 0;
    try {
      if (!labelMeasureCtx) {
        const canvas = document.createElement('canvas');
        labelMeasureCtx = canvas.getContext('2d');
      }
      if (labelMeasureCtx) {
        labelMeasureCtx.font = `bold ${fontSize}px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif`;
        w = labelMeasureCtx.measureText(String(text || '')).width;
      }
    } catch (_) {}
    if (!(w > 0)) w = String(text || '').length * fontSize;
    labelWidthCache.set(key, w);
    return w;
  }

  // ---------- 时间轴读取 ----------
  function getSegments() {
    return (state.timeline && Array.isArray(state.timeline.segments)) ? state.timeline.segments : [];
  }

  function getActiveSegment() {
    const segs = getSegments();
    if (!segs.length) return null;
    return segs[clamp(state.segmentIndex, 0, segs.length - 1)];
  }

  function getActiveTiming() {
    const seg = getActiveSegment();
    return (seg && seg.timings && seg.timings[state.profile]) || { duration_ms: 5000, cue_times: {} };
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

  // ---------- 舞台状态提示 ----------
  function showStatus(message) {
    if (!els.status) return;
    els.status.textContent = message;
    els.status.classList.add('is-visible');
  }

  function hideStatus() {
    if (!els.status) return;
    els.status.textContent = '';
    els.status.classList.remove('is-visible');
  }

  // ---------- 底图切换 ----------
  function applyBackdrop(seg) {
    const bd = (seg && seg.backdrop) || { type: 'solid', color: '#070b14' };
    els.backdropImg.style.display = 'none';
    els.backdropVideo.style.display = 'none';
    els.stageContainer.style.backgroundColor = '';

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
      els.backdropVideo.loop = Boolean(bd.loop);
      els.backdropVideo.style.display = 'block';
    } else if (bd.type === 'solid') {
      els.stageContainer.style.backgroundColor = bd.color || '#070b14';
    }
  }

  // ---------- reach_to 道具坐标解析（Z-6） ----------
  function resolvePropPosition(propId, prevStage, currStage, p) {
    if (!propId) return null;
    const match = /^ion-(\d+)$/.exec(String(propId));
    if (match) {
      const idx = Number(match[1]) - 1;
      const prevIons = prevStage.ion_positions || [[1650, 400], [1688, 520], [1650, 640]];
      const currIons = currStage.ion_positions || prevIons;
      if (idx >= 0 && idx < 3) {
        const a = prevIons[idx] || [1650, 520];
        const b = currIons[idx] || a;
        return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
      }
    }
    // 扩展：任意带 data-prop-id 与 data-x / data-y 的 SVG / DOM 元素
    try {
      const escaped = (global.CSS && global.CSS.escape) ? global.CSS.escape(String(propId)) : String(propId);
      const node = document.querySelector(`[data-prop-id="${escaped}"]`);
      if (node) {
        const px = Number(node.getAttribute('data-x'));
        const py = Number(node.getAttribute('data-y'));
        if (Number.isFinite(px) && Number.isFinite(py)) return [px, py];
      }
    } catch (_) {}
    return null;
  }

  // ---------- 隐藏态规范化（Z-1 舞台侧） ----------
  function resetSpotlightAttrs() {
    els.spotlightCircle.setAttribute('cx', '0.0');
    els.spotlightCircle.setAttribute('cy', '0.0');
    els.spotlightCircle.setAttribute('r', '0.0');
    els.spotlightLabelBg.setAttribute('x', '0.0');
    els.spotlightLabelBg.setAttribute('y', '0.0');
    els.spotlightLabelBg.setAttribute('width', '0');
    els.spotlightLabelText.setAttribute('x', '0.0');
    els.spotlightLabelText.setAttribute('y', '0.0');
    els.spotlightLabelText.textContent = '';
  }

  function resetHdCalloutAttrs() {
    els.hdCalloutLine.setAttribute('x1', '0.0');
    els.hdCalloutLine.setAttribute('y1', '0.0');
    els.hdCalloutLine.setAttribute('x2', '0.0');
    els.hdCalloutLine.setAttribute('y2', '0.0');
    els.hdCalloutLine.setAttribute('stroke-dashoffset', '0.0');
    els.hdCalloutLine.setAttribute('opacity', '0');
  }

  function updateTransport(t, durationMs) {
    if (!els.scrubber) return;
    els.scrubber.max = String(durationMs);
    els.scrubber.value = String(Math.round(t));
    els.timeReadout.textContent = `${(t / 1000).toFixed(2)}s / ${(durationMs / 1000).toFixed(2)}s`;
  }

  // ---------- 核心：确定性渲染 ----------
  function renderAt(timeMs) {
    const seg = getActiveSegment();
    if (!seg) return;
    const timing = getActiveTiming();
    const durationMs = Math.max(100, Number(timing.duration_ms) || 5000);
    const t = clamp(Number(timeMs) || 0, 0, durationMs);
    state.currentTimeMs = t;

    const entries = buildCueTimeline(seg, timing);
    if (!entries.length) {
      updateTransport(t, durationMs);
      return;
    }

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

    // 1. 相机变换（纯函数插值，无 CSS transition）
    const prevCam = prevStage.camera || { scale: 1, tx: 0, ty: 0 };
    const currCam = currStage.camera || { scale: 1, tx: 0, ty: 0 };
    const cam = {
      scale: lerp(prevCam.scale, currCam.scale, p),
      tx: lerp(prevCam.tx, currCam.tx, p),
      ty: lerp(prevCam.ty, currCam.ty, p)
    };
    els.cameraRig.style.transform = `scale(${cam.scale.toFixed(4)}) translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px)`;

    // 底层若为电影级空镜视频，按确定性时间戳寻帧
    if (seg.backdrop && seg.backdrop.type === 'video' && els.backdropVideo.readyState >= 1) {
      const vDur = els.backdropVideo.duration;
      if (Number.isFinite(vDur) && vDur > 0) {
        const targetSec = seg.backdrop.loop ? (t / 1000) % vDur : Math.min(t / 1000, Math.max(0, vDur - 0.04));
        if (Math.abs(els.backdropVideo.currentTime - targetSec) > 0.02) {
          try { els.backdropVideo.currentTime = targetSec; } catch (_) {}
        }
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

    // 3. 能量流路径（完全由 timeMs 计算 stroke-dashoffset）
    const flowOpacity = lerp(prevStage.flow_opacity != null ? prevStage.flow_opacity : 0.3, currStage.flow_opacity != null ? currStage.flow_opacity : 0.3, p);
    const flowDir = currStage.flow_reverse ? 1 : -1;
    const dashOffset = flowDir * (t * 0.055);
    const flowStroke = currStage.flow_reverse ? '#ffaa00' : '#00f0ff';
    els.flows.forEach((pathEl) => {
      pathEl.setAttribute('opacity', flowOpacity.toFixed(3));
      pathEl.setAttribute('stroke', flowStroke);
      pathEl.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
    });

    // 4. 双电层高亮圈
    const edlOpacity = lerp(prevStage.edl_opacity != null ? prevStage.edl_opacity : 0, currStage.edl_opacity != null ? currStage.edl_opacity : 0, p);
    els.edlHighlight.setAttribute('opacity', edlOpacity.toFixed(3));

    // 5. 前景层（Layer 2）聚光标注与高潮段指引线
    const spot = currStage.spotlight;
    if (spot) {
      const [sx, sy] = projectCameraPoint(Number(spot.x), Number(spot.y), cam);
      const sr = (spot.r || 110) * cam.scale + Math.sin(t * 0.008) * 5;
      const label = spot.label || '';
      const labelW = Math.max(180, Math.ceil(measureLabelWidth(label, 22) + 34));
      els.spotlightGroup.setAttribute('opacity', '1');
      els.spotlightCircle.setAttribute('cx', sx.toFixed(1));
      els.spotlightCircle.setAttribute('cy', sy.toFixed(1));
      els.spotlightCircle.setAttribute('r', sr.toFixed(1));
      els.spotlightLabelBg.setAttribute('x', (sx + sr + 18).toFixed(1));
      els.spotlightLabelBg.setAttribute('y', (sy - 24).toFixed(1));
      els.spotlightLabelBg.setAttribute('width', String(labelW));
      els.spotlightLabelText.setAttribute('x', (sx + sr + 32).toFixed(1));
      els.spotlightLabelText.setAttribute('y', (sy + 6).toFixed(1));
      els.spotlightLabelText.textContent = label;

      if (seg.avatar_mode === 'hd_climax') {
        els.hdCalloutLine.setAttribute('x1', '1340');
        els.hdCalloutLine.setAttribute('y1', '540');
        els.hdCalloutLine.setAttribute('x2', sx.toFixed(1));
        els.hdCalloutLine.setAttribute('y2', sy.toFixed(1));
        els.hdCalloutLine.setAttribute('stroke-dashoffset', (-(t * 0.06)).toFixed(1));
        els.hdCalloutLine.setAttribute('opacity', '0.9');
      } else {
        resetHdCalloutAttrs();
      }
    } else {
      els.spotlightGroup.setAttribute('opacity', '0');
      resetSpotlightAttrs();
      resetHdCalloutAttrs();
    }

    // 6. HUD 卡片与字幕
    els.headerTitle.textContent = state.timeline.title || 'MAGIC 交互演播舞台';
    els.headerSub.textContent = `${seg.title || ''} · [${state.profile === 'classroom' ? '课堂常速版' : '抖音高速版'}]`;
    els.stepTag.textContent = currStage.badge || seg.segment_id || '';
    els.stepTitle.textContent = currStage.title || seg.title || '';
    els.stepDesc.textContent = currStage.desc || '';
    els.subtitleBar.textContent = curr.cue.subtitle || curr.cue.trigger_text || '';

    // 7. 双层数字人状态
    const currAv = curr.cue.avatar || {};
    const prevAv = prev.cue.avatar || { x: 1420, y: 875, facing: 'left', action: 'idle' };
    const action = currAv.action || 'idle';
    const fadeMs = currAv.fade_ms != null ? Math.max(0, Number(currAv.fade_ms)) : 400;
    const isHandoff = action === 'handoff_hd';
    // 前一个 Cue 已执行 handoff_hd 时，后续 Cue 直接保持高清态，禁止卡通人重复淡出/闪回
    const prevWasHandoff = activeIdx > 0 && prevAv.action === 'handoff_hd';
    const handoffDone = prevWasHandoff || !isHandoff || elapsedInCue >= fadeMs;
    const isHd = seg.avatar_mode === 'hd_climax' || isHandoff || prevWasHandoff;

    if (isHd && handoffDone) {
      avatarRig.render({ visible: false }, t);
    } else {
      const moveDur = Math.max(400, currAv.duration_ms || 1400);
      const moveProgress = activeIdx === 0 ? 1 : easeInOutCubic(clamp(elapsedInCue / moveDur, 0, 1));
      const ax = lerp(prevAv.x != null ? prevAv.x : 1420, currAv.x != null ? currAv.x : 1420, moveProgress);
      const ay = lerp(prevAv.y != null ? prevAv.y : 875, currAv.y != null ? currAv.y : 875, moveProgress);
      const isMoving = activeIdx > 0 && moveProgress < 0.99 &&
        (Math.hypot((currAv.x != null ? currAv.x : ax) - (prevAv.x != null ? prevAv.x : ax),
                    (currAv.y != null ? currAv.y : ay) - (prevAv.y != null ? prevAv.y : ay)) > 8);

      let targetWorldX = currAv.target_x;
      let targetWorldY = currAv.target_y;
      if (action === 'reach_to' && currAv.prop_id) {
        const propPos = resolvePropPosition(currAv.prop_id, prevStage, currStage, p);
        if (propPos) {
          targetWorldX = propPos[0];
          targetWorldY = propPos[1];
        }
      }

      let projectedTargetX = null;
      let projectedTargetY = null;
      if (targetWorldX != null && targetWorldY != null) {
        const pt = projectCameraPoint(Number(targetWorldX), Number(targetWorldY), cam);
        projectedTargetX = pt[0];
        projectedTargetY = pt[1];
      }

      avatarRig.render({
        visible: true,
        opacity: 1,
        action,
        x: ax,
        y: ay,
        facing: currAv.facing || 'left',
        isWalking: isMoving,
        targetX: projectedTargetX,
        targetY: projectedTargetY,
        usePointer: currAv.use_pointer,
        mood: currAv.mood || 'explain',
        speaking: currAv.speaking !== false,
        actionElapsedMs: elapsedInCue,
        fadeMs
      }, t);
    }

    els.hdGuide.classList.toggle('is-active', isHd && handoffDone && !state.exportMode && state.layerMode === 'composite');

    // 8. 同步预览滑块
    updateTransport(t, durationMs);
  }

  // ---------- 分段选择器 ----------
  function refreshSegmentSelect() {
    if (!els.segmentSelect) return;
    els.segmentSelect.innerHTML = '';
    getSegments().forEach((seg, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${idx + 1}. ${seg.segment_id || 'segment'} (${seg.avatar_mode === 'hd_climax' ? '高清高潮' : '卡通互动'})`;
      els.segmentSelect.appendChild(opt);
    });
    els.segmentSelect.value = String(state.segmentIndex);
  }

  // ---------- 公开接口 ----------
  function setLayerMode(mode) {
    state.layerMode = LAYER_MODES.includes(mode) ? mode : 'composite';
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
    const maxIdx = Math.max(0, getSegments().length - 1);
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
    if (!timelineJson || typeof timelineJson !== 'object' || !Array.isArray(timelineJson.segments) || !timelineJson.segments.length) {
      showStatus('时间轴数据无效：缺少非空 segments 数组，无法装载。');
      return false;
    }
    state.timeline = timelineJson;
    if (profileName && PROFILE_NAMES.includes(profileName)) state.profile = profileName;
    if (els.profileSelect) els.profileSelect.value = state.profile;
    state.segmentIndex = 0;
    hideStatus();
    refreshSegmentSelect();
    setSegment(0);
    return true;
  }

  function getSegmentMeta() {
    const seg = getActiveSegment();
    if (!seg) return null;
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

  // ---------- 预览播放（仅预览用，导出走直接 renderAt） ----------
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

  function stopPreview() {
    state.playing = false;
    if (els.btnPlay) els.btnPlay.textContent = '▶ 预览播放';
  }

  // ---------- 初始化 ----------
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
      fileInput: document.getElementById('timeline-file-input'),
      status: document.getElementById('stage-status')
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
      stopPreview();
      setSegment(Number(e.target.value));
    });

    els.profileSelect.addEventListener('change', (e) => setProfile(e.target.value));
    els.layerSelect.addEventListener('change', (e) => setLayerMode(e.target.value));

    els.scrubber.addEventListener('input', (e) => {
      stopPreview();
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
          showStatus('时间轴 JSON 解析失败：' + err.message);
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    window.addEventListener('keydown', (e) => {
      const tag = ((e.target && e.target.tagName) || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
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

    // 修复镜头缩放态坐标偏移：通过 SVG getScreenCTM().inverse() 反算精准世界坐标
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

    // 默认时间轴单一来源：由 workspace/schema/example_timeline.json 生成 default_timeline.js
    const defaultTl = global.MAGIC_DEFAULT_TIMELINE;
    if (defaultTl && Array.isArray(defaultTl.segments) && defaultTl.segments.length) {
      loadTimeline(defaultTl, 'classroom');
    } else {
      showStatus('未加载默认时间轴：请确认 ./default_timeline.js 存在（由 workspace/schema/example_timeline.json 生成），或点击工具栏「导入 JSON」装载 script_timeline.json。');
    }
    setLayerMode('composite');

    // 支持 URL 参数直达调试帧：?seg=0&t=5600&profile=classroom&layer=composite&export=1
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.has('profile')) setProfile(qs.get('profile'));
      if (qs.has('seg')) setSegment(Number(qs.get('seg')));
      if (qs.has('layer')) setLayerMode(qs.get('layer'));
      if (qs.get('export') === '1') setExportMode(true);
      if (qs.has('t')) renderAt(Number(qs.get('t')));
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStage);
  } else {
    initStage();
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
})(window);
