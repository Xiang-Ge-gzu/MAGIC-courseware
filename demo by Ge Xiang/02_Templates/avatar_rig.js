/* ============================================================
   MAGIC 2D 卡通数字人程序化动作库（AvatarRig）
   纯时间函数 render(poseState, timeMs)：零 setTimeout、100% 确定性
   支持动作：idle / walk_to / point_at / reach_to / react / handoff_hd
   ============================================================ */

(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  class MagicAvatarRig {
    constructor(hostSvg) {
      this.hostSvg = hostSvg;
      this.root = el('g', { id: 'cartoon-avatar-layer' }, hostSvg);
      this.fxLayer = el('g', { id: 'avatar-fx-layer' }, this.root);
      this.bodyRoot = el('g', { id: 'avatar-body-root' }, this.root);

      this._buildCharacter();
      this._buildFxElements();
    }

    _buildCharacter() {
      // 地面投影椭圆
      this.shadow = el('ellipse', {
        cx: 0, cy: 148, rx: 64, ry: 15,
        fill: 'rgba(0, 0, 0, 0.42)'
      }, this.bodyRoot);

      // 整体可左右翻转的角色容器（原点在脚底上方躯干中心附近）
      this.flipGroup = el('g', { id: 'avatar-flip' }, this.bodyRoot);

      // 双腿（走路摆动）
      this.legLeft = el('g', { transform: 'translate(-20, 62)' }, this.flipGroup);
      el('rect', { x: -11, y: 0, width: 22, height: 74, rx: 10, fill: '#1e293b', stroke: '#475569', 'stroke-width': 2 }, this.legLeft);
      el('ellipse', { cx: 4, cy: 76, rx: 18, ry: 9, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': 2 }, this.legLeft);

      this.legRight = el('g', { transform: 'translate(20, 62)' }, this.flipGroup);
      el('rect', { x: -11, y: 0, width: 22, height: 74, rx: 10, fill: '#1e293b', stroke: '#475569', 'stroke-width': 2 }, this.legRight);
      el('ellipse', { cx: 4, cy: 76, rx: 18, ry: 9, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': 2 }, this.legRight);

      // 后侧手臂（用于辅助手势 / 庆祝）
      this.armBack = el('g', { transform: 'translate(-38, -28)' }, this.flipGroup);
      el('rect', { x: -10, y: 0, width: 20, height: 68, rx: 10, fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 2 }, this.armBack);
      el('circle', { cx: 0, cy: 72, r: 12, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 1.8 }, this.armBack);

      // 实验白大褂躯干（材料化学导师形象）
      this.torso = el('g', { id: 'avatar-torso' }, this.flipGroup);
      el('path', {
        d: 'M -46 -46 Q 0 -60 46 -46 L 56 72 Q 0 82 -56 72 Z',
        fill: '#f1f5f9',
        stroke: '#94a3b8',
        'stroke-width': 2.5
      }, this.torso);
      // 内搭科技蓝衬衣 V 领
      el('polygon', { points: '-18,-48 18,-48 0,4', fill: '#0ea5e9' }, this.torso);
      // 领带 / 实验工牌
      el('rect', { x: 16, y: -14, width: 22, height: 28, rx: 4, fill: '#0f172a', stroke: '#00f0ff', 'stroke-width': 1.8 }, this.torso);
      el('line', { x1: 21, y1: -4, x2: 33, y2: -4, stroke: '#00f0ff', 'stroke-width': 2 }, this.torso);
      el('line', { x1: 21, y1: 4, x2: 31, y2: 4, stroke: '#94a3b8', 'stroke-width': 2 }, this.torso);

      // 头部组（带呼吸/点头微动）
      this.head = el('g', { transform: 'translate(0, -104)' }, this.flipGroup);
      // 头发后轮廓
      el('circle', { cx: -2, cy: -8, r: 54, fill: '#1e293b' }, this.head);
      // 脸部
      el('circle', { cx: 4, cy: 0, r: 46, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 2 }, this.head);
      // 刘海
      el('path', {
        d: 'M -42 -12 Q -10 -56 46 -22 Q 22 -30 -4 -18 Q -24 -26 -42 -12 Z',
        fill: '#0f172a'
      }, this.head);
      // 学者眼镜
      el('rect', { x: -16, y: -16, width: 24, height: 18, rx: 5, fill: 'rgba(56,189,248,0.16)', stroke: '#0f172a', 'stroke-width': 2.8 }, this.head);
      el('rect', { x: 16, y: -16, width: 24, height: 18, rx: 5, fill: 'rgba(56,189,248,0.16)', stroke: '#0f172a', 'stroke-width': 2.8 }, this.head);
      el('line', { x1: 8, y1: -7, x2: 16, y2: -7, stroke: '#0f172a', 'stroke-width': 2.8 }, this.head);
      // 双眼（支持眨眼）
      this.eyeLeft = el('ellipse', { cx: -4, cy: -7, rx: 4, ry: 5, fill: '#0f172a' }, this.head);
      this.eyeRight = el('ellipse', { cx: 28, cy: -7, rx: 4, ry: 5, fill: '#0f172a' }, this.head);
      // 腮红
      el('ellipse', { cx: -16, cy: 10, rx: 7, ry: 3.5, fill: 'rgba(244,63,94,0.28)' }, this.head);
      el('ellipse', { cx: 36, cy: 10, rx: 7, ry: 3.5, fill: 'rgba(244,63,94,0.28)' }, this.head);
      // 口型（按确定性时间函数切换开口高度）
      this.mouth = el('ellipse', { cx: 12, cy: 20, rx: 9, ry: 3, fill: '#9f1239' }, this.head);

      // 表情气泡（emphasize / think / celebrate）
      this.moodBadge = el('g', { opacity: 0, transform: 'translate(58, -52)' }, this.head);
      el('circle', { cx: 0, cy: 0, r: 22, fill: 'rgba(15,23,42,0.9)', stroke: '#00f0ff', 'stroke-width': 2.2 }, this.moodBadge);
      this.moodText = el('text', {
        x: 0, y: 7, fill: '#00f0ff', 'font-size': 22, 'font-weight': 'bold', 'text-anchor': 'middle'
      }, this.moodBadge);

      // 前侧交互手臂（位于独立未翻转组中，便于按世界坐标精准旋转指向任意目标！）
      this.armFrontWorld = el('g', { id: 'avatar-arm-front' }, this.bodyRoot);
      el('rect', { x: -10, y: -10, width: 78, height: 20, rx: 10, fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 2 }, this.armFrontWorld);
      el('circle', { cx: 74, cy: 0, r: 12, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 1.8 }, this.armFrontWorld);
      // 可选激光教鞭棒
      this.pointerStick = el('g', { opacity: 0 }, this.armFrontWorld);
      el('line', { x1: 78, y1: 0, x2: 185, y2: 0, stroke: '#38bdf8', 'stroke-width': 5, 'stroke-linecap': 'round' }, this.pointerStick);
      el('circle', { cx: 188, cy: 0, r: 6, fill: '#00f0ff' }, this.pointerStick);
    }

    _buildFxElements() {
      // 激光引导光束（从教鞭或指尖直达画布目标元素）
      this.laserBeam = el('line', {
        x1: 0, y1: 0, x2: 0, y2: 0,
        stroke: '#00f0ff', 'stroke-width': 3.5, 'stroke-dasharray': '12 8',
        opacity: 0
      }, this.fxLayer);

      // 触碰 / 指向目标脉冲光环
      this.targetRing = el('circle', {
        cx: 0, cy: 0, r: 30,
        fill: 'rgba(0, 240, 255, 0.14)',
        stroke: '#00f0ff', 'stroke-width': 3,
        opacity: 0
      }, this.fxLayer);
    }

    /**
     * 100% 确定性渲染入口：仅依赖 state 与 timeMs
     */
    render(state, timeMs) {
      if (!state || state.visible === false || state.opacity <= 0.01) {
        this.root.setAttribute('opacity', '0');
        return;
      }

      const opacity = clamp(state.opacity != null ? state.opacity : 1, 0, 1);
      this.root.setAttribute('opacity', opacity.toFixed(3));

      const x = state.x;
      const y = state.y;
      const action = state.action || 'idle';
      const isWalking = Boolean(state.isWalking);
      const facing = state.facing === 'left' ? -1 : 1;

      // 步态上下起伏 + 呼吸微动
      const bobY = isWalking
        ? Math.abs(Math.sin(timeMs * 0.013)) * -12
        : Math.sin(timeMs * 0.0032) * 3.5;

      this.bodyRoot.setAttribute('transform', `translate(${x.toFixed(1)}, ${(y + bobY).toFixed(1)})`);
      this.flipGroup.setAttribute('transform', `scale(${facing}, 1)`);

      // 腿部摆动
      const legSwing = isWalking ? Math.sin(timeMs * 0.013) * 24 : 0;
      this.legLeft.setAttribute('transform', `translate(-20, 62) rotate(${legSwing.toFixed(1)})`);
      this.legRight.setAttribute('transform', `translate(20, 62) rotate(${(-legSwing).toFixed(1)})`);

      // 确定性眨眼（每 3.6 秒眨一次）
      const blinkCycle = timeMs % 3600;
      const eyeRy = (blinkCycle > 3440 && blinkCycle < 3560) ? 0.8 : 5;
      this.eyeLeft.setAttribute('ry', eyeRy.toFixed(1));
      this.eyeRight.setAttribute('ry', eyeRy.toFixed(1));

      // 确定性口型（模拟语流振幅波形）
      if (state.speaking) {
        const wave = Math.abs(Math.sin(timeMs * 0.019) * Math.cos(timeMs * 0.0073));
        const mouthRy = 2.5 + wave * 9.5;
        this.mouth.setAttribute('ry', mouthRy.toFixed(1));
        this.mouth.setAttribute('rx', (8 + wave * 3.5).toFixed(1));
      } else {
        this.mouth.setAttribute('ry', '2.2');
        this.mouth.setAttribute('rx', '8');
      }

      // 头部轻微点头
      const headNod = state.speaking ? Math.sin(timeMs * 0.006) * 3 : 0;
      this.head.setAttribute('transform', `translate(0, -104) rotate(${headNod.toFixed(1)})`);

      // 表情徽章
      const mood = state.mood || 'explain';
      const moodSymbolMap = { emphasize: '!', think: '?', celebrate: '★' };
      if (moodSymbolMap[mood]) {
        this.moodBadge.setAttribute('opacity', '1');
        this.moodText.textContent = moodSymbolMap[mood];
      } else {
        this.moodBadge.setAttribute('opacity', '0');
      }

      // 后侧手臂动作
      let backArmDeg = isWalking ? -legSwing * 0.9 : 8;
      if (mood === 'celebrate') backArmDeg = -135 + Math.sin(timeMs * 0.012) * 14;
      else if (mood === 'think') backArmDeg = -115;
      else if (mood === 'emphasize') backArmDeg = -55;
      this.armBack.setAttribute('transform', `translate(-38, -28) rotate(${backArmDeg.toFixed(1)})`);

      // 前侧交互手臂（世界坐标精准解算角度）
      const shoulderX = facing * 34;
      const shoulderY = -28;
      const shoulderWorldX = x + shoulderX;
      const shoulderWorldY = y + bobY + shoulderY;

      let armAngleDeg = facing > 0 ? 55 : 125;
      let showPointer = false;
      let showLaser = false;
      let tipX = 0;
      let tipY = 0;

      if ((action === 'point_at' || action === 'reach_to') && state.targetX != null && state.targetY != null) {
        const dx = state.targetX - shoulderWorldX;
        const dy = state.targetY - shoulderWorldY;
        const rad = Math.atan2(dy, dx);
        armAngleDeg = (rad * 180) / Math.PI;
        showPointer = action === 'point_at' && state.usePointer !== false;
        const tipDist = showPointer ? 188 : 82;
        tipX = shoulderWorldX + Math.cos(rad) * tipDist;
        tipY = shoulderWorldY + Math.sin(rad) * tipDist;
        showLaser = true;
      } else if (mood === 'celebrate') {
        armAngleDeg = (facing > 0 ? -45 : -135) + Math.sin(timeMs * 0.012) * 14;
      } else if (isWalking) {
        armAngleDeg = (facing > 0 ? 85 : 95) + legSwing * 0.8;
      }

      this.armFrontWorld.setAttribute(
        'transform',
        `translate(${shoulderX.toFixed(1)}, ${shoulderY.toFixed(1)}) rotate(${armAngleDeg.toFixed(1)})`
      );
      this.pointerStick.setAttribute('opacity', showPointer ? '1' : '0');

      if (showLaser) {
        this.laserBeam.setAttribute('x1', tipX.toFixed(1));
        this.laserBeam.setAttribute('y1', tipY.toFixed(1));
        this.laserBeam.setAttribute('x2', state.targetX.toFixed(1));
        this.laserBeam.setAttribute('y2', state.targetY.toFixed(1));
        this.laserBeam.setAttribute('stroke-dashoffset', (-(timeMs * 0.06)).toFixed(1));
        this.laserBeam.setAttribute('stroke', action === 'reach_to' ? '#fbbf24' : '#00f0ff');
        this.laserBeam.setAttribute('opacity', '0.9');

        const pulseR = 26 + Math.sin(timeMs * 0.01) * 7;
        this.targetRing.setAttribute('cx', state.targetX.toFixed(1));
        this.targetRing.setAttribute('cy', state.targetY.toFixed(1));
        this.targetRing.setAttribute('r', pulseR.toFixed(1));
        this.targetRing.setAttribute('stroke', action === 'reach_to' ? '#fbbf24' : '#00f0ff');
        this.targetRing.setAttribute('opacity', '0.95');
      } else {
        this.laserBeam.setAttribute('opacity', '0');
        this.targetRing.setAttribute('opacity', '0');
      }
    }
  }

  global.MagicAvatarRig = MagicAvatarRig;
  global.MagicEasing = { clamp, easeInOutCubic };
})(window);
