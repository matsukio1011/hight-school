/**
 * 二次不等式 解説アプリ メインロジック
 */
(function () {
  'use strict';

  const { GENERAL_PROBLEMS, XDW_EXAMPLES, XDW_PRACTICE, ALL_PROBLEMS } = window.PROBLEMS;
  const { buildCustomProblem, generateRandomProblem } = window.MathFmt;
  const { renderGraph } = window.GraphRenderer;

  const SETS = {
    general: GENERAL_PROBLEMS,
    xdw_ex: XDW_EXAMPLES,
    xdw_pr: XDW_PRACTICE
  };

  const PROBLEM_MAP = new Map((ALL_PROBLEMS || []).map((p) => [p.id, p]));

  const state = {
    category: 'general',
    index: 0,
    customProblem: null,
    playlist: [],
    draftSelection: [],
    stepIdx: 0,
    steps: [],
    guideEnabled: true,
    modalCat: 'general'
  };

  // DOM要素キャッシュ
  const el = {
    catTabs: document.querySelectorAll('.app-header .cat-tab'),
    modalCatTabs: document.querySelectorAll('#modalCatTabs .cat-tab'),
    btnPrevProb: document.getElementById('btnPrevProb'),
    btnNextProb: document.getElementById('btnNextProb'),
    btnOpenPicker: document.getElementById('btnOpenPicker'),
    pickerLabel: document.getElementById('pickerLabel'),
    pickerBadge: document.getElementById('pickerBadge'),
    btnOpenCustom: document.getElementById('btnOpenCustom'),
    btnToggleGuide: document.getElementById('btnToggleGuide'),
    btnFullscreen: document.getElementById('btnFullscreen'),

    leftLines: document.getElementById('leftLines'),
    centerLines: document.getElementById('centerLines'),
    answerBox: document.getElementById('answerBox'),
    answerMath: document.getElementById('answerMath'),
    graphStage: document.getElementById('graphStage'),

    stepDots: document.getElementById('stepDots'),
    stepCounter: document.getElementById('stepCounter'),
    guideBar: document.getElementById('guideBar'),
    btnReset: document.getElementById('btnReset'),
    btnPrevStep: document.getElementById('btnPrevStep'),
    btnNextStep: document.getElementById('btnNextStep'),
    btnShowAll: document.getElementById('btnShowAll'),

    pickerModal: document.getElementById('pickerModal'),
    btnClosePicker: document.getElementById('btnClosePicker'),
    probGrid: document.getElementById('probGrid'),
    pickerSelectionSummary: document.getElementById('pickerSelectionSummary'),
    btnClearSelection: document.getElementById('btnClearSelection'),
    btnStartSelected: document.getElementById('btnStartSelected'),

    customModal: document.getElementById('customModal'),
    btnCloseCustom: document.getElementById('btnCloseCustom'),
    btnCancelCustom: document.getElementById('btnCancelCustom'),
    customForm: document.getElementById('customForm'),
    inA: document.getElementById('inA'),
    inB: document.getElementById('inB'),
    inC: document.getElementById('inC'),
    inIneq: document.getElementById('inIneq'),
    inVar: document.getElementById('inVar'),
    lblVar2: document.getElementById('lblVar2'),
    lblVar1: document.getElementById('lblVar1'),
    customError: document.getElementById('customError'),

    btnOpenPdfMaker: document.getElementById('btnOpenPdfMaker'),
    pdfModal: document.getElementById('pdfModal'),
    btnClosePdfModal: document.getElementById('btnClosePdfModal'),
    btnCancelPdfModal: document.getElementById('btnCancelPdfModal'),
    pdfForm: document.getElementById('pdfForm'),
    pdfType: document.getElementById('pdfType'),
    pdfCount: document.getElementById('pdfCount'),
    pdfPerPage: document.getElementById('pdfPerPage'),
    pdfSummary: document.getElementById('pdfSummary'),
    printSheetRoot: document.getElementById('printSheetRoot')
  };

  function getActiveList() {
    if (state.category === 'playlist') {
      return state.playlist;
    }
    return SETS[state.category] || GENERAL_PROBLEMS;
  }

  function getCurrentProblem() {
    if (state.category === 'custom' && state.customProblem) {
      return state.customProblem;
    }
    const list = getActiveList();
    return list[state.index] || list[0] || GENERAL_PROBLEMS[0];
  }

  function buildSteps(problem) {
    const leftWork = problem.leftLines.filter((l) => !l.isAnswer);
    const answerLine = problem.leftLines.find((l) => l.isAnswer) || { html: '', note: '' };
    const center = problem.centerLines || [];
    const steps = [];

    // 左列1行目〜最終変形行
    for (let i = 0; i < leftWork.length; i++) {
      steps.push({
        leftVisible: i + 1,
        centerVisible: 0,
        showGraph: false,
        showHighlight: false,
        showAnswer: false,
        focusArea: 'left',
        focusIdx: i,
        note: leftWork[i].note || '式を整理します。'
      });
    }

    // 中央列（方程式 = 0）
    for (let j = 0; j < center.length; j++) {
      steps.push({
        leftVisible: leftWork.length,
        centerVisible: j + 1,
        showGraph: false,
        showHighlight: false,
        showAnswer: false,
        focusArea: 'center',
        focusIdx: j,
        note: center[j].note || '方程式の解を求めます。'
      });
    }

    // グラフ本体表示
    const graphNote = problem.graph.rootType === 'none'
      ? '交点がないため、横軸より上に浮いた放物線を描きます。'
      : problem.graph.rootType === 'one'
      ? '横軸と 1 点で接する放物線を描きます。'
      : '求まった交点を通るように放物線のグラフを描きます。';

    steps.push({
      leftVisible: leftWork.length,
      centerVisible: center.length,
      showGraph: true,
      showHighlight: false,
      showAnswer: false,
      focusArea: 'graph',
      focusIdx: 0,
      note: graphNote
    });

    // グラフ該当範囲ハイライト
    const cond = problem.graph.condition;
    const isStrict = cond === '>' || cond === '<';
    const wantAbove = cond === '>' || cond === '≧';
    let hlNote = '';
    if (problem.graph.rootType === 'none') {
      hlNote = wantAbove
        ? 'グラフ全体が常に横軸より上側にあることを確認します。'
        : '横軸以下になる部分が存在しないことを確認します。';
    } else if (problem.graph.rootType === 'one') {
      hlNote = `不等号「${cond} 0」に当てはまる範囲（接点は${isStrict ? '白丸○で除外' : '黒丸●で含む'}）を確認します。`;
    } else {
      hlNote = `グラフが横軸より${wantAbove ? '上側' : '下側'}にある範囲（端点は${isStrict ? '白丸○で含まない' : '黒丸●で含む'}）を色付けします。`;
    }

    steps.push({
      leftVisible: leftWork.length,
      centerVisible: center.length,
      showGraph: true,
      showHighlight: true,
      showAnswer: false,
      focusArea: 'graph',
      focusIdx: 1,
      note: hlNote
    });

    // 最終解表示
    steps.push({
      leftVisible: leftWork.length,
      centerVisible: center.length,
      showGraph: true,
      showHighlight: true,
      showAnswer: true,
      focusArea: 'answer',
      focusIdx: 0,
      note: answerLine.note || 'グラフの範囲を読み取って答えを書きます。'
    });

    return { leftWork, answerLine, center, steps };
  }

  function renderProblem() {
    const prob = getCurrentProblem();
    const built = buildSteps(prob);
    state.steps = built.steps;
    if (state.stepIdx >= state.steps.length) {
      state.stepIdx = state.steps.length - 1;
    }
    const cur = state.steps[state.stepIdx];

    // ヘッダータブとナビ更新
    el.catTabs.forEach((btn) => {
      const active = btn.dataset.cat === state.category;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const isCustom = state.category === 'custom';
    const isPlaylist = state.category === 'playlist';
    const list = getActiveList();
    el.btnPrevProb.disabled = isCustom || state.index <= 0;
    el.btnNextProb.disabled = isCustom || state.index >= list.length - 1;
    el.pickerLabel.textContent = isPlaylist ? `${state.index + 1} / ${list.length}：${prob.numLabel}` : prob.numLabel;
    el.pickerBadge.textContent = isPlaylist ? '連続解説' : (prob.badge || '');
    el.pickerBadge.classList.toggle('is-playlist-badge', isPlaylist);

    // 左列描画
    el.leftLines.classList.toggle('compact', built.leftWork.length >= 4);
    el.leftLines.innerHTML = built.leftWork
      .map((line, i) => {
        const hidden = i >= cur.leftVisible;
        const isCurrent = !hidden && cur.focusArea === 'left' && cur.focusIdx === i;
        const badge = line.badge ? `<span class="flip-badge">${line.badge}</span>` : '';
        return `<div class="math-line${hidden ? ' is-hidden' : ''}${isCurrent ? ' is-current' : ''}"><span>${line.html}</span>${badge}</div>`;
      })
      .join('');

    // 左列の最終解ボックス
    el.answerMath.innerHTML = built.answerLine.html;
    el.answerBox.classList.toggle('is-hidden', !cur.showAnswer);

    // 中央列描画
    el.centerLines.classList.toggle('compact', built.center.length >= 4);
    el.centerLines.innerHTML = built.center
      .map((line, j) => {
        const hidden = j >= cur.centerVisible;
        const isCurrent = !hidden && cur.focusArea === 'center' && cur.focusIdx === j;
        const hi = line.isHighlight ? ' is-highlight' : '';
        return `<div class="math-line${hidden ? ' is-hidden' : ''}${isCurrent ? ' is-current' : ''}${hi}"><span>${line.html}</span></div>`;
      })
      .join('');

    // 右列グラフ描画
    renderGraph(el.graphStage, prob.graph, {
      showGraph: cur.showGraph,
      showHighlight: cur.showHighlight
    });

    // フッター進捗ドット・ガイド・ボタン制御
    el.stepDots.innerHTML = state.steps
      .map((_, idx) => {
        const cls = idx === state.stepIdx ? 'active' : idx < state.stepIdx ? 'passed' : '';
        return `<button class="step-dot ${cls}" data-step="${idx}" title="ステップ ${idx + 1}" aria-label="ステップ ${idx + 1}"></button>`;
      })
      .join('');

    const atStart = state.stepIdx <= 0;
    const atEnd = state.stepIdx >= state.steps.length - 1;
    const hasNextProblem = isPlaylist && state.index < list.length - 1;
    const canAdvanceProblem = atEnd && hasNextProblem;

    if (isPlaylist && atEnd && !hasNextProblem) {
      el.guideBar.textContent = `${cur.note}（選択した全 ${list.length} 問が完了しました）`;
    } else {
      el.guideBar.textContent = cur.note;
    }
    el.guideBar.classList.toggle('is-off', !state.guideEnabled);

    el.btnReset.disabled = atStart;
    el.btnPrevStep.disabled = atStart;
    el.btnNextStep.disabled = atEnd && !hasNextProblem;
    el.btnNextStep.textContent = canAdvanceProblem ? '次の問題へ →' : '次へ →';
    el.btnNextStep.classList.toggle('next-problem', canAdvanceProblem);
    el.btnShowAll.disabled = atEnd;
  }

  function selectProblem(cat, idx) {
    state.category = cat;
    state.index = idx;
    state.stepIdx = 0;
    renderProblem();
  }

  function nextStep() {
    if (state.stepIdx < state.steps.length - 1) {
      state.stepIdx++;
      renderProblem();
      return;
    }
    if (state.category === 'playlist' && state.index < state.playlist.length - 1) {
      state.index++;
      state.stepIdx = 0;
      renderProblem();
    }
  }

  function prevStep() {
    if (state.stepIdx > 0) {
      state.stepIdx--;
      renderProblem();
    }
  }

  function resetSteps() {
    state.stepIdx = 0;
    renderProblem();
  }

  function showAllSteps() {
    state.stepIdx = state.steps.length - 1;
    renderProblem();
  }

  // =========================================================
  // 問題一覧モーダル（複数選択・連続解説対応）
  // =========================================================
  function renderSelectionFooter() {
    const count = state.draftSelection.length;
    if (count === 0) {
      el.pickerSelectionSummary.innerHTML =
        '<span>解説したい問題をクリックして選択（複数可・ダブルクリックで1問すぐ解説）</span>';
      el.btnClearSelection.disabled = true;
      el.btnStartSelected.disabled = true;
      el.btnStartSelected.textContent = '選択した問題を解説';
      return;
    }

    const chipsHtml = state.draftSelection
      .map((id, idx) => {
        const p = PROBLEM_MAP.get(id);
        if (!p) return '';
        return `<button type="button" class="selection-chip" data-id="${id}" title="クリックで解除"><span class="selection-chip-num">${idx + 1}.</span><span>${p.numLabel}</span><span aria-hidden="true">×</span></button>`;
      })
      .join('');

    el.pickerSelectionSummary.innerHTML = `<span class="selection-count">${count} 問選択中</span><div class="selection-chips">${chipsHtml}</div>`;
    const chipsBox = el.pickerSelectionSummary.querySelector('.selection-chips');
    if (chipsBox) chipsBox.scrollLeft = chipsBox.scrollWidth;

    el.btnClearSelection.disabled = false;
    el.btnStartSelected.disabled = false;
    el.btnStartSelected.textContent =
      count === 1 ? 'この問題を解説' : `選択した ${count} 問を続けて解説`;
  }

  function renderPickerGrid() {
    const cat = state.modalCat;
    const list = SETS[cat] || GENERAL_PROBLEMS;
    const currentProb = getCurrentProblem();
    el.modalCatTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === cat);
    });
    el.probGrid.classList.toggle('dense', cat === 'xdw_pr');
    el.probGrid.innerHTML = list
      .map((p, i) => {
        const isCurrent = state.category === 'playlist'
          ? currentProb && currentProb.id === p.id
          : state.category === cat && state.index === i;
        const orderIdx = state.draftSelection.indexOf(p.id);
        const isSelected = orderIdx !== -1;
        const orderBadge = isSelected
          ? `<span class="prob-order-badge">${orderIdx + 1}</span>`
          : '';
        const firstLine = p.leftLines[0] ? p.leftLines[0].html : p.title;
        return `
          <button type="button" class="prob-item${isCurrent ? ' active' : ''}${isSelected ? ' selected' : ''}" data-idx="${i}" data-id="${p.id}">
            ${orderBadge}
            <div class="prob-item-top">
              <span>${p.numLabel}</span>
              <span>${p.badge || ''}</span>
            </div>
            <div class="prob-item-expr">${firstLine}</div>
          </button>
        `;
      })
      .join('');
    renderSelectionFooter();
  }

  function updatePickerCardStates() {
    const items = el.probGrid.querySelectorAll('.prob-item');
    items.forEach((item) => {
      const id = item.dataset.id;
      const orderIdx = state.draftSelection.indexOf(id);
      const isSelected = orderIdx !== -1;
      item.classList.toggle('selected', isSelected);
      let badge = item.querySelector('.prob-order-badge');
      if (isSelected) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'prob-order-badge';
          item.prepend(badge);
        }
        badge.textContent = String(orderIdx + 1);
      } else if (badge) {
        badge.remove();
      }
    });
    renderSelectionFooter();
  }

  function toggleDraftSelection(id) {
    if (!id) return;
    const idx = state.draftSelection.indexOf(id);
    if (idx === -1) {
      state.draftSelection.push(id);
    } else {
      state.draftSelection.splice(idx, 1);
    }
    updatePickerCardStates();
  }

  function startSelectedProblems() {
    const picked = state.draftSelection
      .map((id) => PROBLEM_MAP.get(id))
      .filter(Boolean);
    if (picked.length === 0) return;

    if (picked.length === 1) {
      const only = picked[0];
      const catList = SETS[only.category] || [];
      const catIdx = catList.findIndex((p) => p.id === only.id);
      if (catIdx !== -1) {
        selectProblem(only.category, catIdx);
        closePickerModal();
        return;
      }
    }

    state.playlist = picked;
    state.category = 'playlist';
    state.index = 0;
    state.stepIdx = 0;
    closePickerModal();
    renderProblem();
  }

  function openPickerModal() {
    state.draftSelection = state.category === 'playlist'
      ? state.playlist.map((p) => p.id)
      : [];
    state.modalCat = state.category === 'custom' || state.category === 'playlist'
      ? 'general'
      : state.category;
    renderPickerGrid();
    el.pickerModal.classList.add('open');
  }

  function closePickerModal() {
    el.pickerModal.classList.remove('open');
  }

  // =========================================================
  // 自由入力モーダル
  // =========================================================
  function openCustomModal() {
    el.customError.textContent = '';
    el.customModal.classList.add('open');
    el.inA.focus();
  }

  function closeCustomModal() {
    el.customModal.classList.remove('open');
  }

  function updateCustomVarLabels() {
    const vr = el.inVar.value || 'x';
    el.lblVar2.innerHTML = `<var class="mv">${vr}</var><sup class="mpow">2</sup>`;
    el.lblVar1.innerHTML = `<var class="mv">${vr}</var>`;
  }

  // =========================================================
  // PDF問題作成モーダル ＆ 印刷ページ生成
  // =========================================================
  const PDF_TYPE_LABELS = {
    all: 'すべての収録問題',
    general: '一般的な問題',
    xdw_ex: '2次不等式.xdw 例題',
    xdw_pr: '2次不等式.xdw 演習',
    factor: '因数分解・共通因数',
    sqrt: '平方根・解の公式',
    special: '重解・交点なし',
    random_gen: 'ランダム自動生成'
  };

  function getPdfPool(type) {
    if (type === 'general') return GENERAL_PROBLEMS;
    if (type === 'xdw_ex') return XDW_EXAMPLES;
    if (type === 'xdw_pr') return XDW_PRACTICE;
    if (type === 'factor') {
      return ALL_PROBLEMS.filter(
        (p) => p.graph.rootType === 'two' && !p.graph.roots.some((r) => r.includes('sqrt'))
      );
    }
    if (type === 'sqrt') {
      return ALL_PROBLEMS.filter(
        (p) => p.graph.rootType === 'two' && p.graph.roots.some((r) => r.includes('sqrt'))
      );
    }
    if (type === 'special') {
      return ALL_PROBLEMS.filter(
        (p) => p.graph.rootType === 'one' || p.graph.rootType === 'none'
      );
    }
    return ALL_PROBLEMS;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickPdfProblems(type, countVal) {
    if (type === 'random_gen') {
      const target = countVal === 'all' ? 20 : Number(countVal);
      const list = [];
      const seen = new Set();
      let attempts = 0;
      while (list.length < target && attempts < target * 10) {
        attempts++;
        const prob = generateRandomProblem(list.length + 1);
        const key = prob.leftLines[0].html;
        if (!seen.has(key) || attempts > target * 6) {
          seen.add(key);
          prob.numLabel = `(${list.length + 1})`;
          list.push(prob);
        }
      }
      return list;
    }

    const pool = getPdfPool(type);
    if (countVal === 'all') {
      return type === 'all' ? shuffleArray(pool) : pool.slice();
    }
    const n = Math.min(Number(countVal), pool.length);
    return shuffleArray(pool).slice(0, n);
  }

  function updatePdfSummary() {
    const type = el.pdfType.value;
    const countVal = el.pdfCount.value;
    const perPage = Number(el.pdfPerPage.value);
    const modeInput = el.pdfForm.querySelector('input[name="pdfAnswerMode"]:checked');
    const isBoth = modeInput && modeInput.value === 'both';

    let actualCount = 0;
    if (type === 'random_gen') {
      actualCount = countVal === 'all' ? 20 : Number(countVal);
    } else {
      const poolLen = getPdfPool(type).length;
      actualCount = countVal === 'all' ? poolLen : Math.min(Number(countVal), poolLen);
    }

    const basePages = Math.max(1, Math.ceil(actualCount / perPage));
    if (isBoth) {
      el.pdfSummary.textContent = `合計 ${actualCount} 問 ／ 問題${basePages}P ＋ 答え1P ＝ 計${basePages + 1}ページ（A4縦）`;
    } else {
      el.pdfSummary.textContent = `合計 ${actualCount} 問 ／ ${perPage}問×${basePages}ページ（A4縦・問題のみ）`;
    }
  }

  function renderQuestionPages(problems, perPage, typeLabel, grandTotalPages) {
    const sectionPages = Math.ceil(problems.length / perPage);
    const cols = perPage <= 4 ? 1 : 2;
    const rowsPerPage = cols === 1 ? perPage : Math.ceil(perPage / 2);
    const denseClass = rowsPerPage >= 5 ? ' dense-rows' : '';

    const pagesHtml = [];
    for (let pageIdx = 0; pageIdx < sectionPages; pageIdx++) {
      const slice = problems.slice(pageIdx * perPage, (pageIdx + 1) * perPage);
      const globalPageNum = pageIdx + 1;
      const isLast = globalPageNum === grandTotalPages;

      const cardsHtml = slice
        .map((p, offset) => {
          const num = pageIdx * perPage + offset + 1;
          const exprHtml = p.leftLines[0] ? p.leftLines[0].html : '';
          return `
            <div class="print-prob-card">
              <div class="print-prob-top">
                <span class="print-prob-num">(${num})</span>
                <div class="print-prob-expr">${exprHtml}</div>
              </div>
              <div class="print-work-space"></div>
            </div>
          `;
        })
        .join('');

      pagesHtml.push(`
        <section class="print-page${isLast ? ' last-page' : ''}">
          <div class="print-page-head">
            <div class="print-page-title">2次不等式 問題用紙（${typeLabel}）</div>
            <div class="print-page-meta">${globalPageNum} / ${grandTotalPages} ページ</div>
          </div>
          <div class="print-prob-grid cols-${cols}${denseClass}" style="grid-template-rows: repeat(${rowsPerPage}, 1fr);">
            ${cardsHtml}
          </div>
        </section>
      `);
    }
    return pagesHtml;
  }

  function renderAnswerSheetPage(problems, typeLabel, pageNum, grandTotalPages) {
    const n = problems.length;
    const cols = n <= 14 ? 1 : n <= 36 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const compactClass = n >= 37 ? ' ans-compact' : '';

    const itemsHtml = problems
      .map((p, i) => {
        const ansLine = p.leftLines.find((l) => l.isAnswer);
        const ansHtml = ansLine ? ansLine.html : '';
        return `
          <div class="print-ans-item">
            <span class="print-ans-num">(${i + 1})</span>
            <div class="print-ans-only">${ansHtml}</div>
          </div>
        `;
      })
      .join('');

    return `
      <section class="print-page last-page">
        <div class="print-page-head">
          <div class="print-page-title">2次不等式 解答（${typeLabel}）</div>
          <div class="print-page-meta">${pageNum} / ${grandTotalPages} ページ</div>
        </div>
        <div class="print-ans-sheet cols-${cols}${compactClass}" style="grid-template-rows: repeat(${rows}, minmax(0, auto));">
          ${itemsHtml}
        </div>
      </section>
    `;
  }

  function buildPrintPages(problems, perPage, isBoth, typeLabel) {
    const basePages = Math.ceil(problems.length / perPage);
    const grandTotalPages = isBoth ? basePages + 1 : basePages;
    const allPages = renderQuestionPages(problems, perPage, typeLabel, grandTotalPages);
    if (isBoth) {
      allPages.push(renderAnswerSheetPage(problems, typeLabel, basePages + 1, grandTotalPages));
    }
    el.printSheetRoot.innerHTML = allPages.join('');
  }

  function openPdfModal() {
    updatePdfSummary();
    el.pdfModal.classList.add('open');
  }

  function closePdfModal() {
    el.pdfModal.classList.remove('open');
  }

  // =========================================================
  // 全画面表示ボタン
  // =========================================================
  function updateFullscreenButton() {
    const isFs = Boolean(document.fullscreenElement);
    el.btnFullscreen.textContent = isFs ? '✕ 全画面解除' : '⛶ 全画面';
    el.btnFullscreen.classList.toggle('active', isFs);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {
      // iframe等で制限される環境でもクラッシュさせない
    }
  }

  // =========================================================
  // イベントリスナー登録
  // =========================================================
  el.catTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectProblem(btn.dataset.cat, 0);
    });
  });

  el.btnPrevProb.addEventListener('click', () => {
    if (state.index > 0) selectProblem(state.category, state.index - 1);
  });

  el.btnNextProb.addEventListener('click', () => {
    const list = getActiveList();
    if (state.index < list.length - 1) selectProblem(state.category, state.index + 1);
  });

  el.btnOpenPicker.addEventListener('click', openPickerModal);
  el.btnClosePicker.addEventListener('click', closePickerModal);
  el.pickerModal.addEventListener('click', (e) => {
    if (e.target === el.pickerModal) closePickerModal();
  });

  el.modalCatTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalCat = btn.dataset.cat;
      renderPickerGrid();
    });
  });

  el.probGrid.addEventListener('click', (e) => {
    const item = e.target.closest('.prob-item');
    if (!item) return;
    toggleDraftSelection(item.dataset.id);
  });

  el.probGrid.addEventListener('dblclick', (e) => {
    const item = e.target.closest('.prob-item');
    if (!item) return;
    const idx = Number(item.dataset.idx);
    selectProblem(state.modalCat, idx);
    closePickerModal();
  });

  el.pickerSelectionSummary.addEventListener('click', (e) => {
    const chip = e.target.closest('.selection-chip');
    if (!chip) return;
    toggleDraftSelection(chip.dataset.id);
  });

  el.btnClearSelection.addEventListener('click', () => {
    state.draftSelection = [];
    updatePickerCardStates();
  });

  el.btnStartSelected.addEventListener('click', startSelectedProblems);

  el.btnOpenCustom.addEventListener('click', openCustomModal);
  el.btnCloseCustom.addEventListener('click', closeCustomModal);
  el.btnCancelCustom.addEventListener('click', closeCustomModal);
  el.customModal.addEventListener('click', (e) => {
    if (e.target === el.customModal) closeCustomModal();
  });
  el.inVar.addEventListener('change', updateCustomVarLabels);

  el.btnOpenPdfMaker.addEventListener('click', openPdfModal);
  el.btnClosePdfModal.addEventListener('click', closePdfModal);
  el.btnCancelPdfModal.addEventListener('click', closePdfModal);
  el.pdfModal.addEventListener('click', (e) => {
    if (e.target === el.pdfModal) closePdfModal();
  });
  el.pdfType.addEventListener('change', updatePdfSummary);
  el.pdfCount.addEventListener('change', updatePdfSummary);
  el.pdfPerPage.addEventListener('change', updatePdfSummary);
  el.pdfForm.querySelectorAll('input[name="pdfAnswerMode"]').forEach((r) => {
    r.addEventListener('change', updatePdfSummary);
  });

  el.pdfForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = el.pdfType.value;
    const countVal = el.pdfCount.value;
    const perPage = Number(el.pdfPerPage.value);
    const modeInput = el.pdfForm.querySelector('input[name="pdfAnswerMode"]:checked');
    const isBoth = modeInput && modeInput.value === 'both';

    const problems = pickPdfProblems(type, countVal);
    buildPrintPages(problems, perPage, isBoth, PDF_TYPE_LABELS[type] || '二次不等式');
    closePdfModal();
    setTimeout(() => {
      window.print();
    }, 80);
  });

  el.customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = buildCustomProblem(
      el.inA.value,
      el.inB.value,
      el.inC.value,
      el.inVar.value,
      el.inIneq.value
    );
    if (res.error) {
      el.customError.textContent = res.error;
      return;
    }
    state.customProblem = res;
    state.category = 'custom';
    state.stepIdx = 0;
    closeCustomModal();
    renderProblem();
  });

  el.btnToggleGuide.addEventListener('click', () => {
    state.guideEnabled = !state.guideEnabled;
    el.btnToggleGuide.textContent = state.guideEnabled ? 'ガイド ON' : 'ガイド OFF';
    el.btnToggleGuide.classList.toggle('active', state.guideEnabled);
    el.guideBar.classList.toggle('is-off', !state.guideEnabled);
  });

  el.btnFullscreen.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenButton);

  el.btnReset.addEventListener('click', resetSteps);
  el.btnPrevStep.addEventListener('click', prevStep);
  el.btnNextStep.addEventListener('click', nextStep);
  el.btnShowAll.addEventListener('click', showAllSteps);

  el.stepDots.addEventListener('click', (e) => {
    const dot = e.target.closest('.step-dot');
    if (!dot) return;
    state.stepIdx = Number(dot.dataset.step);
    renderProblem();
  });

  // キーボード操作
  document.addEventListener('keydown', (e) => {
    if (el.pickerModal.classList.contains('open')) {
      if (e.key === 'Escape') closePickerModal();
      return;
    }
    if (el.customModal.classList.contains('open')) {
      if (e.key === 'Escape') closeCustomModal();
      return;
    }
    if (el.pdfModal.classList.contains('open')) {
      if (e.key === 'Escape') closePdfModal();
      return;
    }
    if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      nextStep();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevStep();
    } else if (e.key === 'a' || e.key === 'A') {
      showAllSteps();
    } else if (e.key === 'r' || e.key === 'R') {
      resetSteps();
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    }
  });

  // 初期表示（JPGの1枚目と同じ例が見やすいよう、一般3などではなく一般1から開始）
  renderProblem();
  updateFullscreenButton();
})();
