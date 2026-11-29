/**
 * SVG + 座標同期HTMLオーバーレイによる放物線グラフ描画エンジン
 */
(function (root) {
  'use strict';

  const VB_W = 460;
  const VB_H = 320;
  const AXIS_Y = 200; // 横軸のY座標（下に凸の頂点が下に潜る余裕と上への伸びを両立）
  const AXIS_Y_UP = 155; // 上に凸の場合は中央寄りに配置
  const CX = 230;
  const X_MIN = 36;
  const X_MAX = 416;

  // 2点交わるパターンの標準x座標
  const R1_X = 148;
  const R2_X = 312;

  function buildParabolaPoints(a, h, k, xStart, xEnd, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const x = xStart + ((xEnd - xStart) * i) / steps;
      const y = a * (x - h) * (x - h) + k;
      pts.push([x, y]);
    }
    return pts;
  }

  function ptsToPath(pts) {
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  }

  function pctX(x) {
    return `${((x / VB_W) * 100).toFixed(2)}%`;
  }

  function pctY(y) {
    return `${((y / VB_H) * 100).toFixed(2)}%`;
  }

  /**
   * グラフエリアを描画する
   * @param {HTMLElement} container 描画先コンテナ（.graph-stage）
   * @param {Object} graph 問題データの graph オブジェクト
   * @param {Object} opts { showGraph: boolean, showHighlight: boolean }
   */
  function renderGraph(container, graph, opts) {
    if (!container || !graph) return;
    const showGraph = Boolean(opts && opts.showGraph);
    const showHighlight = Boolean(opts && opts.showHighlight);

    if (!showGraph) {
      container.innerHTML = `
        <div class="graph-placeholder">
          <div class="graph-placeholder-icon">⌒</div>
          <p>方程式の解（交点）が求まったあと、<br>ここに放物線のグラフを描きます</p>
        </div>
      `;
      return;
    }

    const opensUp = graph.opensUp !== false;
    const axisY = opensUp ? AXIS_Y : AXIS_Y_UP;
    const cond = graph.condition; // '>', '≧', '<', '≦'
    const isStrict = cond === '>' || cond === '<';
    const wantAbove = cond === '>' || cond === '≧';

    // 放物線パラメータ y = a(x - CX)^2 + vertexY（SVG座標系なので a < 0 で下に凸）
    let aCoef = 0;
    let vertexY = axisY;
    let xLeftEnd = 74;
    let xRightEnd = 386;

    if (graph.rootType === 'two') {
      if (opensUp) {
        // (148, axisY), (312, axisY) を通り頂点 (230, axisY + 54) -> a < 0
        const dx = R2_X - CX; // 82
        const depth = 54;
        vertexY = axisY + depth;
        aCoef = -depth / (dx * dx);
        // 上端 y = 42 あたりまで伸ばす
        const maxDx = Math.sqrt((vertexY - 42) / (-aCoef));
        xLeftEnd = Math.max(48, CX - maxDx);
        xRightEnd = Math.min(404, CX + maxDx);
      } else {
        // 上に凸: (148, axisY), (312, axisY) を通り頂点 (230, axisY - 62) -> a > 0
        const dx = R2_X - CX;
        const height = 62;
        vertexY = axisY - height;
        aCoef = height / (dx * dx);
        const maxDx = Math.sqrt((286 - vertexY) / aCoef);
        xLeftEnd = Math.max(54, CX - maxDx);
        xRightEnd = Math.min(402, CX + maxDx);
      }
    } else if (graph.rootType === 'one') {
      // 下に凸で横軸に接する
      vertexY = axisY;
      aCoef = -0.0082;
      const maxDx = Math.sqrt((vertexY - 44) / (-aCoef));
      xLeftEnd = Math.max(66, CX - maxDx);
      xRightEnd = Math.min(394, CX + maxDx);
    } else {
      // D < 0: 下に凸で横軸の上に浮く
      vertexY = axisY - 42;
      aCoef = -0.0078;
      const maxDx = Math.sqrt((vertexY - 42) / (-aCoef));
      xLeftEnd = Math.max(70, CX - maxDx);
      xRightEnd = Math.min(390, CX + maxDx);
    }

    const fullPts = buildParabolaPoints(aCoef, CX, vertexY, xLeftEnd, xRightEnd, 90);
    const fullPath = ptsToPath(fullPts);

    // ハイライト用のSVG要素を組み立てる
    let highlightSvg = '';
    let markersSvg = '';
    let statusBadgeText = '';
    let statusBadgeTone = 'cyan';

    if (showHighlight) {
      if (graph.rootType === 'two') {
        const satisfyOuter = (opensUp && wantAbove) || (!opensUp && !wantAbove);
        if (satisfyOuter) {
          // 外側2区間（左側 xLeftEnd..R1_X、右側 R2_X..xRightEnd）
          const leftArc = buildParabolaPoints(aCoef, CX, vertexY, xLeftEnd, R1_X, 36);
          const rightArc = buildParabolaPoints(aCoef, CX, vertexY, R2_X, xRightEnd, 36);
          const leftArea = `${ptsToPath(leftArc)} L${R1_X},${axisY} L${xLeftEnd.toFixed(1)},${axisY} Z`;
          const rightArea = `${ptsToPath(rightArc)} L${xRightEnd.toFixed(1)},${axisY} L${R2_X},${axisY} Z`;

          highlightSvg = `
            <path d="${leftArea}" class="g-area" />
            <path d="${rightArea}" class="g-area" />
            <path d="${ptsToPath(leftArc)}" class="g-curve-hi" />
            <path d="${ptsToPath(rightArc)}" class="g-curve-hi" />
            <line x1="${X_MIN}" y1="${axisY}" x2="${R1_X}" y2="${axisY}" class="g-axis-hi" />
            <line x1="${R2_X}" y1="${axisY}" x2="${X_MAX - 10}" y2="${axisY}" class="g-axis-hi" />
            <polygon points="${X_MIN},${axisY} ${X_MIN + 10},${axisY - 5} ${X_MIN + 10},${axisY + 5}" class="g-arrow-hi" />
            <polygon points="${X_MAX - 4},${axisY} ${X_MAX - 14},${axisY - 5} ${X_MAX - 14},${axisY + 5}" class="g-arrow-hi" />
          `;
          statusBadgeText = wantAbove ? '横軸より上側（外側）' : '横軸より下側（外側）';
        } else {
          // 内側1区間（R1_X..R2_X）
          const midArc = buildParabolaPoints(aCoef, CX, vertexY, R1_X, R2_X, 44);
          const midArea = `${ptsToPath(midArc)} L${R2_X},${axisY} L${R1_X},${axisY} Z`;

          highlightSvg = `
            <path d="${midArea}" class="g-area" />
            <path d="${ptsToPath(midArc)}" class="g-curve-hi" />
            <line x1="${R1_X}" y1="${axisY}" x2="${R2_X}" y2="${axisY}" class="g-axis-hi" />
          `;
          statusBadgeText = wantAbove ? '横軸より上側（内側）' : '横軸より下側（内側）';
        }

        const dotClass = isStrict ? 'g-dot-open' : 'g-dot-closed';
        markersSvg = `
          <circle cx="${R1_X}" cy="${axisY}" r="6.5" class="${dotClass}" />
          <circle cx="${R2_X}" cy="${axisY}" r="6.5" class="${dotClass}" />
        `;
      } else if (graph.rootType === 'one') {
        if (cond === '>') {
          highlightSvg = `
            <path d="${fullPath}" class="g-curve-hi" />
            <line x1="${X_MIN + 8}" y1="${axisY}" x2="${CX}" y2="${axisY}" class="g-axis-hi" />
            <line x1="${CX}" y1="${axisY}" x2="${X_MAX - 10}" y2="${axisY}" class="g-axis-hi" />
          `;
          markersSvg = `<circle cx="${CX}" cy="${axisY}" r="6.5" class="g-dot-open" />`;
          statusBadgeText = '接点以外すべて上側';
        } else if (cond === '≧') {
          highlightSvg = `
            <path d="${fullPath}" class="g-curve-hi" />
            <line x1="${X_MIN + 8}" y1="${axisY}" x2="${X_MAX - 10}" y2="${axisY}" class="g-axis-hi" />
          `;
          markersSvg = `<circle cx="${CX}" cy="${axisY}" r="6.5" class="g-dot-closed" />`;
          statusBadgeText = '接点を含めすべて0以上';
        } else if (cond === '<') {
          markersSvg = `<circle cx="${CX}" cy="${axisY}" r="6.5" class="g-dot-muted" />`;
          statusBadgeText = '軸より下の部分なし → 解なし';
          statusBadgeTone = 'pink';
        } else {
          // ≦
          markersSvg = `
            <circle cx="${CX}" cy="${axisY}" r="13" class="g-pulse-ring" />
            <circle cx="${CX}" cy="${axisY}" r="7" class="g-dot-closed" />
          `;
          statusBadgeText = '接点 1 点のみ = 0 を満たす';
        }
      } else {
        // rootType === 'none' (D < 0, 下に凸)
        if (wantAbove) {
          highlightSvg = `
            <path d="${fullPath}" class="g-curve-hi" />
            <line x1="${X_MIN + 8}" y1="${axisY}" x2="${X_MAX - 10}" y2="${axisY}" class="g-axis-hi" />
          `;
          statusBadgeText = 'グラフ全体が常に軸より上';
        } else {
          statusBadgeText = '軸以下の部分なし → 解なし';
          statusBadgeTone = 'pink';
        }
      }
    } else if (graph.rootType !== 'none') {
      // 交点の位置を示す控えめな点
      if (graph.rootType === 'two') {
        markersSvg = `
          <circle cx="${R1_X}" cy="${axisY}" r="4.5" class="g-dot-base" />
          <circle cx="${R2_X}" cy="${axisY}" r="4.5" class="g-dot-base" />
        `;
      } else if (graph.rootType === 'one') {
        markersSvg = `<circle cx="${CX}" cy="${axisY}" r="4.5" class="g-dot-base" />`;
      }
    }

    // オーバーレイHTMLラベル（式ラベル・変数名・交点数値）
    let rootLabelsHtml = '';
    if (graph.rootType === 'two') {
      const labelTop = opensUp ? pctY(axisY + 14) : pctY(axisY + 14);
      rootLabelsHtml = `
        <div class="g-root-label g-root-left" style="left:${pctX(R1_X)}; top:${labelTop};">${graph.roots[0]}</div>
        <div class="g-root-label g-root-right" style="left:${pctX(R2_X)}; top:${labelTop};">${graph.roots[1]}</div>
      `;
    } else if (graph.rootType === 'one') {
      rootLabelsHtml = `
        <div class="g-root-label" style="left:${pctX(CX)}; top:${pctY(axisY + 14)};">${graph.roots[0]}</div>
      `;
    } else {
      rootLabelsHtml = `
        <div class="g-no-root-note" style="left:${pctX(CX)}; top:${pctY(axisY + 18)};">横軸と交点なし</div>
      `;
    }

    const exprTop = opensUp ? pctY(24) : pctY(78);
    const exprLeft = opensUp ? pctX(42) : pctX(42);
    const badgeHtml = showHighlight && statusBadgeText
      ? `<div class="g-status-badge tone-${statusBadgeTone}">${statusBadgeText}</div>`
      : '';

    container.innerHTML = `
      <div class="graph-box fade-in">
        <svg class="graph-svg" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.32" />
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.08" />
            </linearGradient>
            <filter id="glowLine" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <!-- 横軸（基準線 y = 0） -->
          <line x1="${X_MIN}" y1="${axisY}" x2="${X_MAX}" y2="${axisY}" class="g-axis" />
          <polygon points="${X_MAX + 6},${axisY} ${X_MAX - 6},${axisY - 5} ${X_MAX - 6},${axisY + 5}" class="g-axis-arrow" />

          <!-- ハイライトエリア・強調線 -->
          ${highlightSvg}

          <!-- 放物線本体 -->
          <path d="${fullPath}" class="g-curve" />

          <!-- 交点マーカー -->
          ${markersSvg}
        </svg>

        <!-- 座標同期HTML数式ラベル -->
        <div class="graph-labels">
          <div class="g-expr-label" style="left:${exprLeft}; top:${exprTop};">${graph.exprHtml}</div>
          <div class="g-var-label" style="left:${pctX(X_MAX + 15)}; top:${pctY(axisY - 12)};"><var class="mv">${graph.varName || 'x'}</var></div>
          ${rootLabelsHtml}
        </div>

        ${badgeHtml}
      </div>
    `;
  }

  const api = { renderGraph };
  root.GraphRenderer = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
