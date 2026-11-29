/**
 * 全59問の二次不等式問題データ
 * - general (14問): 一般的な二次不等式（定番・たすき掛け・符号反転・解の公式・重解・D<0）
 * - xdw_ex (8問): 2次不等式.xdw p.1 例題 (1)〜(7)（(3.5)含む）
 * - xdw_pr (37問): 2次不等式.xdw p.2 演習 (1)〜(37)
 */
(function (root) {
  'use strict';

  const M = root.MathFmt || require('./math-format.js');
  const { v, p2, frac, sqrt, pm, op } = M;

  function x2(vr = 'x') { return p2(vr); }
  function xv(vr = 'x') { return v(vr); }

  // 共通ノート文生成用ヘルパー
  const N = {
    factor: '左辺を因数分解して整理します。',
    move: 'すべての項を左辺に移項して「(二次式) ≶ 0」の形に整理します。',
    flip: '2乗の係数を正にするため両辺に −1（または負の数）を掛け、不等号の向きを逆にします。',
    mulPos: (k) => `分母を払うため両辺に ${k} を掛けます（正の数なので向きはそのままです）。`,
    mulNeg: (k) => `分母を払うため両辺に −${k} を掛け、不等号の向きを逆にします。`,
    eq0: '右辺を 0 にした二次方程式を作り、横軸との交点を求めます。',
    eqFactor: '方程式を因数分解して解（交点の座標）を求めます。',
    roots2: 'グラフが横軸と交わる 2 点の値が求まりました。',
    roots1: '重解となるため、グラフは横軸と 1 点だけで接します。',
    gtOut: 'グラフが横軸より上側にある「外側 2 つ」の範囲が解になります。',
    geOut: 'グラフが横軸より上側（軸上を含む）にある「外側 2 つ」の範囲が解になります。',
    ltIn: 'グラフが横軸より下側にある「内側」の範囲が解になります。',
    leIn: 'グラフが横軸より下側（軸上を含む）にある「内側」の範囲が解になります。'
  };

  /**
   * よく使う定型問題ビルダー（因数分解できる下に凸・標準形・移項なし or 1回整理）
   */
  function makeOutInText(vr, cond, r1Html, r2Html) {
    const strict = cond === '>' || cond === '<';
    const isGt = cond === '>' || cond === '≧';
    const leSym = strict ? '<' : '≦';
    if (isGt) {
      return {
        html: `${xv(vr)} ${op(leSym)} ${r1Html}, &nbsp;${r2Html} ${op(leSym)} ${xv(vr)}`,
        note: strict ? N.gtOut : N.geOut
      };
    }
    return {
      html: `${r1Html} ${op(leSym)} ${xv(vr)} ${op(leSym)} ${r2Html}`,
      note: strict ? N.ltIn : N.leIn
    };
  }

  // =========================================================================
  // 1. 一般的な二次不等式（14問）
  // =========================================================================
  const GENERAL_PROBLEMS = [
    {
      id: 'gen-1',
      category: 'general',
      numLabel: '一般 1',
      title: '基本の因数分解（> 0）',
      badge: '基本・D > 0',
      leftLines: [
        { html: `${x2()} ${op('−')} 3${xv()} ${op('+')} 2 ${op('>')} 0`, note: '基本の二次不等式です。まずは左辺を因数分解します。' },
        { html: `(${xv()} ${op('−')} 1)(${xv()} ${op('−')} 2) ${op('>')} 0`, note: N.factor },
        { ...makeOutInText('x', '>', '1', '2'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 3${xv()} ${op('+')} 2 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('−')} 1)(${xv()} ${op('−')} 2) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} 1, 2`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 3${xv()} + 2`, opensUp: true, rootType: 'two', roots: ['1', '2'], rootVals: [1, 2], condition: '>' }
    },
    {
      id: 'gen-2',
      category: 'general',
      numLabel: '一般 2',
      title: '基本の因数分解（< 0）',
      badge: '基本・D > 0',
      leftLines: [
        { html: `${x2()} ${op('−')} ${xv()} ${op('−')} 6 ${op('<')} 0`, note: '不等号が < 0 の基本問題です。' },
        { html: `(${xv()} ${op('+')} 2)(${xv()} ${op('−')} 3) ${op('<')} 0`, note: N.factor },
        { ...makeOutInText('x', '<', '−2', '3'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} ${xv()} ${op('−')} 6 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('+')} 2)(${xv()} ${op('−')} 3) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −2, 3`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − ${xv()} − 6`, opensUp: true, rootType: 'two', roots: ['−2', '3'], rootVals: [-2, 3], condition: '<' }
    },
    {
      id: 'gen-3',
      category: 'general',
      numLabel: '一般 3',
      title: 'たすき掛け（JPG例1）',
      badge: 'JPG例1・たすき掛け',
      leftLines: [
        { html: `2${x2()} ${op('−')} ${xv()} ${op('−')} 1 ${op('>')} 0`, note: 'スキャン画像1枚目の例題です。たすき掛けで因数分解します。' },
        { html: `(2${xv()} ${op('+')} 1)(${xv()} ${op('−')} 1) ${op('>')} 0`, note: N.factor },
        { ...makeOutInText('x', '>', `−${frac(1, 2)}`, '1'), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2()} ${op('−')} ${xv()} ${op('−')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `(2${xv()} ${op('+')} 1)(${xv()} ${op('−')} 1) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −${frac(1, 2)}, 1`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `2${x2()} − ${xv()} − 1`, opensUp: true, rootType: 'two', roots: [`−${frac(1, 2)}`, '1'], rootVals: [-0.5, 1], condition: '>' }
    },
    {
      id: 'gen-4',
      category: 'general',
      numLabel: '一般 4',
      title: '移項と共通因数（JPG例2）',
      badge: 'JPG例2・共通因数',
      leftLines: [
        { html: `2${x2()} ${op('>')} ${xv()}`, note: 'スキャン画像2枚目の例題です。まず右辺を左辺へ移項します。' },
        { html: `2${x2()} ${op('−')} ${xv()} ${op('>')} 0`, note: N.move },
        { html: `${xv()}(2${xv()} ${op('−')} 1) ${op('>')} 0`, note: '共通因数 x でくくります。' },
        { ...makeOutInText('x', '>', '0', frac(1, 2)), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2()} ${op('=')} ${xv()}`, note: '対応する方程式を立てます。' },
        { html: `2${x2()} ${op('−')} ${xv()} ${op('=')} 0`, note: '左辺に移項します。' },
        { html: `${xv()}(2${xv()} ${op('−')} 1) ${op('=')} 0`, note: '共通因数 x でくくります。' },
        { html: `${xv()} ${op('=')} 0, ${frac(1, 2)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `2${x2()} − ${xv()}`, opensUp: true, rootType: 'two', roots: ['0', frac(1, 2)], rootVals: [0, 0.5], condition: '>' }
    },
    {
      id: 'gen-5',
      category: 'general',
      numLabel: '一般 5',
      title: 'たすき掛け（≦ 0）',
      badge: 'たすき掛け・イコール付',
      leftLines: [
        { html: `3${x2()} ${op('+')} 5${xv()} ${op('−')} 2 ${op('≦')} 0`, note: 'たすき掛けとイコール付き不等号（≦）のパターンです。' },
        { html: `(3${xv()} ${op('−')} 1)(${xv()} ${op('+')} 2) ${op('≦')} 0`, note: N.factor },
        { ...makeOutInText('x', '≦', '−2', frac(1, 3)), isAnswer: true }
      ],
      centerLines: [
        { html: `3${x2()} ${op('+')} 5${xv()} ${op('−')} 2 ${op('=')} 0`, note: N.eq0 },
        { html: `(3${xv()} ${op('−')} 1)(${xv()} ${op('+')} 2) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −2, ${frac(1, 3)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `3${x2()} + 5${xv()} − 2`, opensUp: true, rootType: 'two', roots: ['−2', frac(1, 3)], rootVals: [-2, 1 / 3], condition: '≦' }
    },
    {
      id: 'gen-6',
      category: 'general',
      numLabel: '一般 6',
      title: '先頭が負（向き反転）',
      badge: '符号反転・×(−1)',
      leftLines: [
        { html: `−${x2()} ${op('+')} 4${xv()} ${op('−')} 3 ${op('≧')} 0`, note: 'x² の係数が負なので、まず全体を正の向きに直します。' },
        { html: `${x2()} ${op('−')} 4${xv()} ${op('+')} 3 ${op('≦')} 0`, badge: '×(−1) 向き反転', note: N.flip },
        { html: `(${xv()} ${op('−')} 1)(${xv()} ${op('−')} 3) ${op('≦')} 0`, note: N.factor },
        { ...makeOutInText('x', '≦', '1', '3'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 4${xv()} ${op('+')} 3 ${op('=')} 0`, note: '符号を整えた式を = 0 にした方程式を作ります。' },
        { html: `(${xv()} ${op('−')} 1)(${xv()} ${op('−')} 3) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} 1, 3`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 4${xv()} + 3`, opensUp: true, rootType: 'two', roots: ['1', '3'], rootVals: [1, 3], condition: '≦' }
    },
    {
      id: 'gen-7',
      category: 'general',
      numLabel: '一般 7',
      title: '解の公式（< 0）',
      badge: '解の公式・ルート',
      leftLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('−')} 1 ${op('<')} 0`, note: '因数分解できないので、対応する方程式を解の公式で解きます。' },
        { html: `${makeOutInText('x', '<', `1 ${op('−')} ${sqrt(2)}`, `1 ${op('+')} ${sqrt(2)}`).html}`, isAnswer: true, note: N.ltIn }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('−')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `<var class="mv">D</var> ${op('=')} (−2)<sup class="mpow">2</sup> ${op('−')} 4·1·(−1) ${op('=')} 8 ${op('>')} 0`, note: '判別式 D = b² − 4ac を計算すると D > 0 となり、異なる 2 つの実数解をもちます。' },
        { html: `${xv()} ${op('=')} ${frac(`2 ${pm()} ${sqrt(8)}`, 2)}`, note: '解の公式に a = 1, b = −2, D = 8 を代入します。' },
        { html: `${xv()} ${op('=')} 1 ${pm()} ${sqrt(2)}`, isHighlight: true, note: '√8 = 2√2 を約分して 2 つの交点が求まりました。' }
      ],
      graph: {
        varName: 'x',
        exprHtml: `${x2()} − 2${xv()} − 1`,
        opensUp: true,
        rootType: 'two',
        roots: [`1−${sqrt(2)}`, `1+${sqrt(2)}`],
        rootVals: [1 - Math.SQRT2, 1 + Math.SQRT2],
        condition: '<'
      }
    },
    {
      id: 'gen-8',
      category: 'general',
      numLabel: '一般 8',
      title: '解の公式（≧ 0）',
      badge: '解の公式・ルート',
      leftLines: [
        { html: `${x2()} ${op('+')} 4${xv()} ${op('+')} 1 ${op('≧')} 0`, note: '因数分解できないため、解の公式で交点を求めます。' },
        { html: `${makeOutInText('x', '≧', `−2 ${op('−')} ${sqrt(3)}`, `−2 ${op('+')} ${sqrt(3)}`).html}`, isAnswer: true, note: N.geOut }
      ],
      centerLines: [
        { html: `${x2()} ${op('+')} 4${xv()} ${op('+')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `<var class="mv">D</var> ${op('=')} 4<sup class="mpow">2</sup> ${op('−')} 4·1·1 ${op('=')} 12 ${op('>')} 0`, note: '判別式 D = b² − 4ac を計算すると D > 0 となり、異なる 2 つの実数解をもちます。' },
        { html: `${xv()} ${op('=')} ${frac(`−4 ${pm()} ${sqrt(12)}`, 2)}`, note: '解の公式に a = 1, b = 4, D = 12 を代入します。' },
        { html: `${xv()} ${op('=')} −2 ${pm()} ${sqrt(3)}`, isHighlight: true, note: '√12 = 2√3 を約分して 2 つの交点が求まりました。' }
      ],
      graph: {
        varName: 'x',
        exprHtml: `${x2()} + 4${xv()} + 1`,
        opensUp: true,
        rootType: 'two',
        roots: [`−2−${sqrt(3)}`, `−2+${sqrt(3)}`],
        rootVals: [-2 - Math.sqrt(3), -2 + Math.sqrt(3)],
        condition: '≧'
      }
    },
    {
      id: 'gen-9',
      category: 'general',
      numLabel: '一般 9',
      title: '重解（> 0：1点だけ除く）',
      badge: '重解 D = 0',
      leftLines: [
        { html: `${x2()} ${op('−')} 4${xv()} ${op('+')} 4 ${op('>')} 0`, note: '左辺が 2 乗の形になる重解パターンです。' },
        { html: `(${xv()} ${op('−')} 2)<sup class="mpow">2</sup> ${op('>')} 0`, note: '左辺を (x − 2)² に因数分解します。' },
        { html: `${xv()} ${op('≠')} 2 <span class="text-ans">のすべての実数</span>`, isAnswer: true, note: 'x = 2 のときだけ 0 になり、それ以外の実数はすべて 0 より大きくなります。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 4${xv()} ${op('+')} 4 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('−')} 2)<sup class="mpow">2</sup> ${op('=')} 0`, note: '2 乗の形で因数分解できます。' },
        { html: `${xv()} ${op('=')} 2 <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 4${xv()} + 4`, opensUp: true, rootType: 'one', roots: ['2'], rootVals: [2], condition: '>' }
    },
    {
      id: 'gen-10',
      category: 'general',
      numLabel: '一般 10',
      title: '重解（≧ 0：すべての実数）',
      badge: '重解 D = 0',
      leftLines: [
        { html: `${x2()} ${op('+')} 6${xv()} ${op('+')} 9 ${op('≧')} 0`, note: '重解でイコール付き（≧ 0）のパターンです。' },
        { html: `(${xv()} ${op('+')} 3)<sup class="mpow">2</sup> ${op('≧')} 0`, note: '左辺を (x + 3)² に因数分解します。' },
        { html: `<span class="text-ans">すべての実数</span>`, isAnswer: true, note: '接点（x = −3）で 0 になり、イコールを含むためすべての実数で成り立ちます。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('+')} 6${xv()} ${op('+')} 9 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('+')} 3)<sup class="mpow">2</sup> ${op('=')} 0`, note: '2 乗の形になります。' },
        { html: `${xv()} ${op('=')} −3 <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} + 6${xv()} + 9`, opensUp: true, rootType: 'one', roots: ['−3'], rootVals: [-3], condition: '≧' }
    },
    {
      id: 'gen-11',
      category: 'general',
      numLabel: '一般 11',
      title: '重解（< 0：解なし）',
      badge: '重解 D = 0',
      leftLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('+')} 1 ${op('<')} 0`, note: '重解で < 0 になるパターンです。' },
        { html: `(${xv()} ${op('−')} 1)<sup class="mpow">2</sup> ${op('<')} 0`, note: '左辺を (x − 1)² に因数分解します。' },
        { html: `<span class="text-ans">解なし</span>`, isAnswer: true, note: '実数の 2 乗は 0 以上になるため、0 より小さくなることはありません。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('+')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('−')} 1)<sup class="mpow">2</sup> ${op('=')} 0`, note: '2 乗の形になります。' },
        { html: `${xv()} ${op('=')} 1 <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 2${xv()} + 1`, opensUp: true, rootType: 'one', roots: ['1'], rootVals: [1], condition: '<' }
    },
    {
      id: 'gen-12',
      category: 'general',
      numLabel: '一般 12',
      title: '重解（≦ 0：1点だけ解）',
      badge: '重解 D = 0',
      leftLines: [
        { html: `4${x2()} ${op('−')} 4${xv()} ${op('+')} 1 ${op('≦')} 0`, note: '重解で ≦ 0 になるパターンです。' },
        { html: `(2${xv()} ${op('−')} 1)<sup class="mpow">2</sup> ${op('≦')} 0`, note: '左辺を (2x − 1)² に因数分解します。' },
        { html: `${xv()} ${op('=')} ${frac(1, 2)}`, isAnswer: true, note: '0 未満にはなりませんが、接点 x = 1/2 のときだけ「= 0」を満たします。' }
      ],
      centerLines: [
        { html: `4${x2()} ${op('−')} 4${xv()} ${op('+')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `(2${xv()} ${op('−')} 1)<sup class="mpow">2</sup> ${op('=')} 0`, note: '2 乗の形になります。' },
        { html: `${xv()} ${op('=')} ${frac(1, 2)} <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `4${x2()} − 4${xv()} + 1`, opensUp: true, rootType: 'one', roots: [frac(1, 2)], rootVals: [0.5], condition: '≦' }
    },
    {
      id: 'gen-13',
      category: 'general',
      numLabel: '一般 13',
      title: '交点なし（D < 0, > 0）',
      badge: '交点なし D < 0',
      leftLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('+')} 3 ${op('>')} 0`, note: '因数分解ができず、判別式 D を調べると負になるパターンです。' },
        { html: `<span class="text-ans">すべての実数</span>`, isAnswer: true, note: '放物線全体が常に横軸より上側にあるため、すべての実数が解です。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 2${xv()} ${op('+')} 3 ${op('=')} 0`, note: N.eq0 },
        { html: `<var class="mv">D</var> ${op('=')} (−2)<sup class="mpow">2</sup> ${op('−')} 4·1·3 ${op('=')} −8 ${op('<')} 0`, note: '判別式 D = b² − 4ac が負になります。' },
        { html: `<span class="text-sub">実数解なし（交点なし）</span>`, isHighlight: true, note: '横軸と交わらず、放物線は軸より上に浮いています。' }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 2${xv()} + 3`, opensUp: true, rootType: 'none', roots: [], rootVals: [], condition: '>' }
    },
    {
      id: 'gen-14',
      category: 'general',
      numLabel: '一般 14',
      title: '交点なし（D < 0, ≦ 0）',
      badge: '交点なし D < 0',
      leftLines: [
        { html: `${x2()} ${op('+')} 2${xv()} ${op('+')} 5 ${op('≦')} 0`, note: '判別式 D < 0 で、横軸以下（≦ 0）を問うパターンです。' },
        { html: `<span class="text-ans">解なし</span>`, isAnswer: true, note: '放物線が常に横軸より上にあるため、0 以下になる範囲は存在しません。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('+')} 2${xv()} ${op('+')} 5 ${op('=')} 0`, note: N.eq0 },
        { html: `<var class="mv">D</var> ${op('=')} 2<sup class="mpow">2</sup> ${op('−')} 4·1·5 ${op('=')} −16 ${op('<')} 0`, note: '判別式 D = b² − 4ac が負になります。' },
        { html: `<span class="text-sub">実数解なし（交点なし）</span>`, isHighlight: true, note: '横軸と交わらないため、軸より下にグラフはありません。' }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} + 2${xv()} + 5`, opensUp: true, rootType: 'none', roots: [], rootVals: [], condition: '≦' }
    }
  ];

  // =========================================================================
  // 2. 2次不等式.xdw 例題（p.1 全8問）
  // =========================================================================
  const XDW_EXAMPLES = [
    {
      id: 'ex-1',
      category: 'xdw_ex',
      numLabel: '例題 (1)',
      title: '2x² > x',
      badge: 'xdw p.1 (1)',
      leftLines: [
        { html: `2${x2()} ${op('>')} ${xv()}`, note: '右辺の x を左辺に移項します。' },
        { html: `2${x2()} ${op('−')} ${xv()} ${op('>')} 0`, note: N.move },
        { html: `${xv()}(2${xv()} ${op('−')} 1) ${op('>')} 0`, note: '共通因数 x でくくります。' },
        { ...makeOutInText('x', '>', '0', frac(1, 2)), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2()} ${op('−')} ${xv()} ${op('=')} 0`, note: N.eq0 },
        { html: `${xv()}(2${xv()} ${op('−')} 1) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} 0, ${frac(1, 2)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `2${x2()} − ${xv()}`, opensUp: true, rootType: 'two', roots: ['0', frac(1, 2)], rootVals: [0, 0.5], condition: '>' }
    },
    {
      id: 'ex-2',
      category: 'xdw_ex',
      numLabel: '例題 (2)',
      title: 'x < 3x²',
      badge: 'xdw p.1 (2)',
      leftLines: [
        { html: `${xv()} ${op('<')} 3${x2()}`, note: '右辺の 3x² を左辺に移項します。' },
        { html: `−3${x2()} ${op('+')} ${xv()} ${op('<')} 0`, note: N.move },
        { html: `3${x2()} ${op('−')} ${xv()} ${op('>')} 0`, badge: '×(−1) 向き反転', note: N.flip },
        { html: `${xv()}(3${xv()} ${op('−')} 1) ${op('>')} 0`, note: '共通因数 x でくくります。' },
        { ...makeOutInText('x', '>', '0', frac(1, 3)), isAnswer: true }
      ],
      centerLines: [
        { html: `3${x2()} ${op('−')} ${xv()} ${op('=')} 0`, note: N.eq0 },
        { html: `${xv()}(3${xv()} ${op('−')} 1) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} 0, ${frac(1, 3)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `3${x2()} − ${xv()}`, opensUp: true, rootType: 'two', roots: ['0', frac(1, 3)], rootVals: [0, 1 / 3], condition: '>' }
    },
    {
      id: 'ex-3',
      category: 'xdw_ex',
      numLabel: '例題 (3)',
      title: 't > 4/5 t²',
      badge: 'xdw p.1 (3)',
      leftLines: [
        { html: `${xv('t')} ${op('>')} ${frac(4, 5)}${x2('t')}`, note: '文字 t の二次不等式です。まず右辺を左辺へ移項します。' },
        { html: `−${frac(4, 5)}${x2('t')} ${op('+')} ${xv('t')} ${op('>')} 0`, note: N.move },
        { html: `4${x2('t')} ${op('−')} 5${xv('t')} ${op('<')} 0`, badge: '×(−5) 向き反転', note: N.mulNeg(5) },
        { html: `${xv('t')}(4${xv('t')} ${op('−')} 5) ${op('<')} 0`, note: '共通因数 t でくくります。' },
        { ...makeOutInText('t', '<', '0', frac(5, 4)), isAnswer: true }
      ],
      centerLines: [
        { html: `4${x2('t')} ${op('−')} 5${xv('t')} ${op('=')} 0`, note: N.eq0 },
        { html: `${xv('t')}(4${xv('t')} ${op('−')} 5) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv('t')} ${op('=')} 0, ${frac(5, 4)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 't', exprHtml: `4${x2('t')} − 5${xv('t')}`, opensUp: true, rootType: 'two', roots: ['0', frac(5, 4)], rootVals: [0, 1.25], condition: '<' }
    },
    {
      id: 'ex-3_5',
      category: 'xdw_ex',
      numLabel: '例題 (3.5)',
      title: 'x < 4x²（上に凸のまま）',
      badge: 'xdw p.1 (3.5) 上に凸',
      leftLines: [
        { html: `${xv()} ${op('<')} 4${x2()}`, note: 'この例題は −1 を掛けずに、上に凸のグラフのまま解く方法です。' },
        { html: `−4${x2()} ${op('+')} ${xv()} ${op('<')} 0`, note: N.move },
        { html: `−${xv()}(4${xv()} ${op('−')} 1) ${op('<')} 0`, note: '−x でくくります（不等号の向きは < のままです）。' },
        { ...makeOutInText('x', '>', '0', frac(1, 4)), isAnswer: true, note: '上に凸のグラフが横軸より「下側」にある範囲なので、0 より左と 1/4 より右が解になります。' }
      ],
      centerLines: [
        { html: `−4${x2()} ${op('+')} ${xv()} ${op('=')} 0`, note: N.eq0 },
        { html: `−${xv()}(4${xv()} ${op('−')} 1) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} 0, ${frac(1, 4)}`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `−4${x2()} + ${xv()}`, opensUp: false, rootType: 'two', roots: ['0', frac(1, 4)], rootVals: [0, 0.25], condition: '<' }
    },
    {
      id: 'ex-4',
      category: 'xdw_ex',
      numLabel: '例題 (4)',
      title: 'x² < 4',
      badge: 'xdw p.1 (4)',
      leftLines: [
        { html: `${x2()} ${op('<')} 4`, note: '右辺の 4 を左辺に移項します。' },
        { html: `${x2()} ${op('−')} 4 ${op('<')} 0`, note: N.move },
        { html: `(${xv()} ${op('+')} 2)(${xv()} ${op('−')} 2) ${op('<')} 0`, note: '2乗の差 a² − b² の因数分解を使います。' },
        { ...makeOutInText('x', '<', '−2', '2'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 4 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('+')} 2)(${xv()} ${op('−')} 2) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −2, 2`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} − 4`, opensUp: true, rootType: 'two', roots: ['−2', '2'], rootVals: [-2, 2], condition: '<' }
    },
    {
      id: 'ex-5',
      category: 'xdw_ex',
      numLabel: '例題 (5)',
      title: 'x² > 8',
      badge: 'xdw p.1 (5)',
      leftLines: [
        { html: `${x2()} ${op('>')} 8`, note: '右辺の 8 を左辺に移項します。' },
        { html: `${x2()} ${op('−')} 8 ${op('>')} 0`, note: N.move },
        { ...makeOutInText('x', '>', `−2${sqrt(2)}`, `2${sqrt(2)}`), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('−')} 8 ${op('=')} 0`, note: N.eq0 },
        { html: `${x2()} ${op('=')} 8`, note: '8 を移項して平方根をとります。' },
        { html: `${xv()} ${op('=')} ${pm()}2${sqrt(2)}`, isHighlight: true, note: '√8 = 2√2 なので、交点は −2√2 と 2√2 です。' }
      ],
      graph: {
        varName: 'x',
        exprHtml: `${x2()} − 8`,
        opensUp: true,
        rootType: 'two',
        roots: [`−2${sqrt(2)}`, `2${sqrt(2)}`],
        rootVals: [-2 * Math.SQRT2, 2 * Math.SQRT2],
        condition: '>'
      }
    },
    {
      id: 'ex-6',
      category: 'xdw_ex',
      numLabel: '例題 (6)',
      title: '5 > 2x²',
      badge: 'xdw p.1 (6)',
      leftLines: [
        { html: `5 ${op('>')} 2${x2()}`, note: '2x² を左辺へ移項します。' },
        { html: `−2${x2()} ${op('+')} 5 ${op('>')} 0`, note: N.move },
        { html: `2${x2()} ${op('−')} 5 ${op('<')} 0`, badge: '×(−1) 向き反転', note: N.flip },
        { ...makeOutInText('x', '<', `−${frac(sqrt(10), 2)}`, frac(sqrt(10), 2)), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2()} ${op('−')} 5 ${op('=')} 0`, note: N.eq0 },
        { html: `${x2()} ${op('=')} ${frac(5, 2)}`, note: 'x² = 5/2 の形に整理します。' },
        { html: `${xv()} ${op('=')} ${pm()}${frac(sqrt(5), sqrt(2))} ${op('=')} ${pm()}${frac(sqrt(10), 2)}`, isHighlight: true, note: '分母を有理化して ±√10/2 が求まります。' }
      ],
      graph: {
        varName: 'x',
        exprHtml: `2${x2()} − 5`,
        opensUp: true,
        rootType: 'two',
        roots: [`−${frac(sqrt(10), 2)}`, frac(sqrt(10), 2)],
        rootVals: [-Math.sqrt(2.5), Math.sqrt(2.5)],
        condition: '<'
      }
    },
    {
      id: 'ex-7',
      category: 'xdw_ex',
      numLabel: '例題 (7)',
      title: '5 ≧ 2/3 x²',
      badge: 'xdw p.1 (7)',
      leftLines: [
        { html: `5 ${op('≧')} ${frac(2, 3)}${x2()}`, note: '2/3 x² を左辺に移項します。' },
        { html: `−${frac(2, 3)}${x2()} ${op('+')} 5 ${op('≧')} 0`, note: N.move },
        { html: `2${x2()} ${op('−')} 15 ${op('≦')} 0`, badge: '×(−3) 向き反転', note: N.mulNeg(3) },
        { ...makeOutInText('x', '≦', `−${frac(sqrt(30), 2)}`, frac(sqrt(30), 2)), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2()} ${op('−')} 15 ${op('=')} 0`, note: N.eq0 },
        { html: `${x2()} ${op('=')} ${frac(15, 2)}`, note: 'x² = 15/2 の形に整理します。' },
        { html: `${xv()} ${op('=')} ${pm()}${frac(sqrt(15), sqrt(2))} ${op('=')} ${pm()}${frac(sqrt(30), 2)}`, isHighlight: true, note: '分母を有理化して ±√30/2 が求まります。' }
      ],
      graph: {
        varName: 'x',
        exprHtml: `2${x2()} − 15`,
        opensUp: true,
        rootType: 'two',
        roots: [`−${frac(sqrt(30), 2)}`, frac(sqrt(30), 2)],
        rootVals: [-Math.sqrt(7.5), Math.sqrt(7.5)],
        condition: '≦'
      }
    }
  ];

  // =========================================================================
  // 3. 2次不等式.xdw 演習問題（p.2 全37問）
  // =========================================================================

  /**
   * x(px + q) 型の共通因数パターンの生成ヘルパー
   */
  function buildCommonFactorPr(num, origHtml, moveHtml, flipHtml, flipBadge, p, q, vr, cond, r1Html, r2Html, r1Val, r2Val) {
    const leftLines = [{ html: origHtml, note: '問題の二次不等式を確認します。' }];
    if (moveHtml) leftLines.push({ html: moveHtml, note: N.move });
    if (flipHtml) leftLines.push({ html: flipHtml, badge: flipBadge, note: flipBadge.includes('−') ? N.flip : '分母を払って整数係数に整理します。' });
    const lin = p === 1 ? `(${xv(vr)} ${op(q >= 0 ? '+' : '−')} ${Math.abs(q)})` : `(${p}${xv(vr)} ${op(q >= 0 ? '+' : '−')} ${Math.abs(q)})`;
    leftLines.push({ html: `${xv(vr)}${lin} ${op(cond)} 0`, note: `共通因数 ${vr} でくくります。` });
    leftLines.push({ ...makeOutInText(vr, cond, r1Html, r2Html), isAnswer: true });

    const stdExpr = `${p === 1 ? '' : p}${x2(vr)} ${op(q >= 0 ? '+' : '−')} ${Math.abs(q) === 1 ? '' : Math.abs(q)}${xv(vr)}`;
    const centerLines = [
      { html: `${stdExpr} ${op('=')} 0`, note: N.eq0 },
      { html: `${xv(vr)}${lin} ${op('=')} 0`, note: N.eqFactor },
      { html: `${xv(vr)} ${op('=')} ${r1Html}, ${r2Html}`, isHighlight: true, note: N.roots2 }
    ];

    return {
      id: `pr-${num}`,
      category: 'xdw_pr',
      numLabel: `演習 (${num})`,
      title: `xdw演習 (${num})`,
      badge: `xdw p.2 (${num})`,
      leftLines,
      centerLines,
      graph: {
        varName: vr,
        exprHtml: stdExpr,
        opensUp: true,
        rootType: 'two',
        roots: [r1Html, r2Html],
        rootVals: [r1Val, r2Val],
        condition: cond
      }
    };
  }

  /**
   * ax² - c 型（平方根解）の生成ヘルパー
   */
  function buildSqrtDiffPr(num, origHtml, moveHtml, flipHtml, flipBadge, aCoef, cPos, vr, cond, rootAbsHtml, rootAbsVal, eqStep2Html, eqStep3Html) {
    const leftLines = [{ html: origHtml, note: '問題の二次不等式を確認します。' }];
    if (moveHtml) leftLines.push({ html: moveHtml, note: N.move });
    if (flipHtml) leftLines.push({ html: flipHtml, badge: flipBadge, note: flipBadge.includes('−') ? N.flip : '係数を整数に整理します。' });
    const negHtml = `−${rootAbsHtml}`;
    leftLines.push({ ...makeOutInText(vr, cond, negHtml, rootAbsHtml), isAnswer: true });

    const stdExpr = `${aCoef === 1 ? '' : aCoef}${x2(vr)} ${op('−')} ${cPos}`;
    const centerLines = [
      { html: `${stdExpr} ${op('=')} 0`, note: N.eq0 },
      { html: eqStep2Html, note: `${vr}² = ... の形に整理します。` },
      { html: eqStep3Html, isHighlight: true, note: N.roots2 }
    ];

    return {
      id: `pr-${num}`,
      category: 'xdw_pr',
      numLabel: `演習 (${num})`,
      title: `xdw演習 (${num})`,
      badge: `xdw p.2 (${num})`,
      leftLines,
      centerLines,
      graph: {
        varName: vr,
        exprHtml: stdExpr,
        opensUp: true,
        rootType: 'two',
        roots: [negHtml, rootAbsHtml],
        rootVals: [-rootAbsVal, rootAbsVal],
        condition: cond
      }
    };
  }

  /**
   * (px + q)(px - q) 型の 2 乗の差の生成ヘルパー
   */
  function buildDiffSquaresPr(num, origHtml, moveHtml, flipHtml, flipBadge, p, q, vr, cond, rAbsHtml, rAbsVal) {
    const leftLines = [{ html: origHtml, note: '問題の二次不等式を確認します。' }];
    if (moveHtml) leftLines.push({ html: moveHtml, note: N.move });
    if (flipHtml) leftLines.push({ html: flipHtml, badge: flipBadge, note: flipBadge.includes('−') ? N.flip : '分母や小数を払って整数係数にします。' });
    const pStr = p === 1 ? '' : String(p);
    const fac = `(${pStr}${xv(vr)} ${op('+')} ${q})(${pStr}${xv(vr)} ${op('−')} ${q})`;
    leftLines.push({ html: `${fac} ${op(cond)} 0`, note: '2乗の差 a² − b² の公式で因数分解します。' });
    const negHtml = `−${rAbsHtml}`;
    leftLines.push({ ...makeOutInText(vr, cond, negHtml, rAbsHtml), isAnswer: true });

    const stdExpr = `${p * p === 1 ? '' : p * p}${x2(vr)} ${op('−')} ${q * q}`;
    const centerLines = [
      { html: `${stdExpr} ${op('=')} 0`, note: N.eq0 },
      { html: `${fac} ${op('=')} 0`, note: N.eqFactor },
      { html: `${xv(vr)} ${op('=')} ${pm()}${rAbsHtml}`, isHighlight: true, note: N.roots2 }
    ];

    return {
      id: `pr-${num}`,
      category: 'xdw_pr',
      numLabel: `演習 (${num})`,
      title: `xdw演習 (${num})`,
      badge: `xdw p.2 (${num})`,
      leftLines,
      centerLines,
      graph: {
        varName: vr,
        exprHtml: stdExpr,
        opensUp: true,
        rootType: 'two',
        roots: [negHtml, rAbsHtml],
        rootVals: [-rAbsVal, rAbsVal],
        condition: cond
      }
    };
  }

  const XDW_PRACTICE = [
    // (1) x^2 - 2x > 0
    buildCommonFactorPr(1, `${x2()} ${op('−')} 2${xv()} ${op('>')} 0`, null, null, '', 1, -2, 'x', '>', '0', '2', 0, 2),
    // (2) 3x^2 >= x
    buildCommonFactorPr(2, `3${x2()} ${op('≧')} ${xv()}`, `3${x2()} ${op('−')} ${xv()} ${op('≧')} 0`, null, '', 3, -1, 'x', '≧', '0', frac(1, 3), 0, 1 / 3),
    // (3) x^2 <= x
    buildCommonFactorPr(3, `${x2()} ${op('≦')} ${xv()}`, `${x2()} ${op('−')} ${xv()} ${op('≦')} 0`, null, '', 1, -1, 'x', '≦', '0', '1', 0, 1),
    // (4) 3/2 a^2 < 2a
    buildCommonFactorPr(4, `${frac(3, 2)}${x2('a')} ${op('<')} 2${xv('a')}`, `${frac(3, 2)}${x2('a')} ${op('−')} 2${xv('a')} ${op('<')} 0`, `3${x2('a')} ${op('−')} 4${xv('a')} ${op('<')} 0`, '×2', 3, -4, 'a', '<', '0', frac(4, 3), 0, 4 / 3),
    // (5) x > 2/3 x^2
    buildCommonFactorPr(5, `${xv()} ${op('>')} ${frac(2, 3)}${x2()}`, `−${frac(2, 3)}${x2()} ${op('+')} ${xv()} ${op('>')} 0`, `2${x2()} ${op('−')} 3${xv()} ${op('<')} 0`, '×(−3) 向き反転', 2, -3, 'x', '<', '0', frac(3, 2), 0, 1.5),
    // (6) 5x >= 7x^2
    buildCommonFactorPr(6, `5${xv()} ${op('≧')} 7${x2()}`, `−7${x2()} ${op('+')} 5${xv()} ${op('≧')} 0`, `7${x2()} ${op('−')} 5${xv()} ${op('≦')} 0`, '×(−1) 向き反転', 7, -5, 'x', '≦', '0', frac(5, 7), 0, 5 / 7),
    // (7) 4x^2 <= -3x
    buildCommonFactorPr(7, `4${x2()} ${op('≦')} −3${xv()}`, `4${x2()} ${op('+')} 3${xv()} ${op('≦')} 0`, null, '', 4, 3, 'x', '≦', `−${frac(3, 4)}`, '0', -0.75, 0),
    // (8) -7/5 x^2 < 2/3 x
    buildCommonFactorPr(8, `−${frac(7, 5)}${x2()} ${op('<')} ${frac(2, 3)}${xv()}`, `−${frac(7, 5)}${x2()} ${op('−')} ${frac(2, 3)}${xv()} ${op('<')} 0`, `21${x2()} ${op('+')} 10${xv()} ${op('>')} 0`, '×(−15) 向き反転', 21, 10, 'x', '>', `−${frac(10, 21)}`, '0', -10 / 21, 0),
    // (9) x^2 - 3 > 0
    buildSqrtDiffPr(9, `${x2()} ${op('−')} 3 ${op('>')} 0`, null, null, '', 1, 3, 'x', '>', sqrt(3), Math.sqrt(3), `${x2()} ${op('=')} 3`, `${xv()} ${op('=')} ${pm()}${sqrt(3)}`),
    // (10) 3/2 x^2 - 5 <= 0
    buildSqrtDiffPr(10, `${frac(3, 2)}${x2()} ${op('−')} 5 ${op('≦')} 0`, null, `3${x2()} ${op('−')} 10 ${op('≦')} 0`, '×2', 3, 10, 'x', '≦', frac(sqrt(30), 3), Math.sqrt(10 / 3), `${x2()} ${op('=')} ${frac(10, 3)}`, `${xv()} ${op('=')} ${pm()}${frac(sqrt(30), 3)}`),
    // (11) 3 >= 3/2 x^2
    buildSqrtDiffPr(11, `3 ${op('≧')} ${frac(3, 2)}${x2()}`, `−${frac(3, 2)}${x2()} ${op('+')} 3 ${op('≧')} 0`, `${x2()} ${op('−')} 2 ${op('≦')} 0`, '×(−2/3) 向き反転', 1, 2, 'x', '≦', sqrt(2), Math.SQRT2, `${x2()} ${op('=')} 2`, `${xv()} ${op('=')} ${pm()}${sqrt(2)}`),
    // (12) -3x^2 > -7
    buildSqrtDiffPr(12, `−3${x2()} ${op('>')} −7`, `−3${x2()} ${op('+')} 7 ${op('>')} 0`, `3${x2()} ${op('−')} 7 ${op('<')} 0`, '×(−1) 向き反転', 3, 7, 'x', '<', frac(sqrt(21), 3), Math.sqrt(7 / 3), `${x2()} ${op('=')} ${frac(7, 3)}`, `${xv()} ${op('=')} ${pm()}${frac(sqrt(21), 3)}`),
    // (13) -1/2 x^2 <= -x
    buildCommonFactorPr(13, `−${frac(1, 2)}${x2()} ${op('≦')} −${xv()}`, `−${frac(1, 2)}${x2()} ${op('+')} ${xv()} ${op('≦')} 0`, `${x2()} ${op('−')} 2${xv()} ${op('≧')} 0`, '×(−2) 向き反転', 1, -2, 'x', '≧', '0', '2', 0, 2),
    // (14) -1/2 x^2 >= -1
    buildSqrtDiffPr(14, `−${frac(1, 2)}${x2()} ${op('≧')} −1`, `−${frac(1, 2)}${x2()} ${op('+')} 1 ${op('≧')} 0`, `${x2()} ${op('−')} 2 ${op('≦')} 0`, '×(−2) 向き反転', 1, 2, 'x', '≦', sqrt(2), Math.SQRT2, `${x2()} ${op('=')} 2`, `${xv()} ${op('=')} ${pm()}${sqrt(2)}`),
    // (15) 289 - x^2 < 0
    buildDiffSquaresPr(15, `289 ${op('−')} ${x2()} ${op('<')} 0`, `−${x2()} ${op('+')} 289 ${op('<')} 0`, `${x2()} ${op('−')} 289 ${op('>')} 0`, '×(−1) 向き反転', 1, 17, 'x', '>', '17', 17),
    // (16) p^2 - 289p >= 0
    buildCommonFactorPr(16, `${x2('p')} ${op('−')} 289${xv('p')} ${op('≧')} 0`, null, null, '', 1, -289, 'p', '≧', '0', '289', 0, 289),
    // (17) 289p^2 - 1 <= 0
    buildDiffSquaresPr(17, `289${x2('p')} ${op('−')} 1 ${op('≦')} 0`, null, null, '', 17, 1, 'p', '≦', frac(1, 17), 1 / 17),
    // (18) 289x^2 - x >= 0
    buildCommonFactorPr(18, `289${x2()} ${op('−')} ${xv()} ${op('≧')} 0`, null, null, '', 289, -1, 'x', '≧', '0', frac(1, 289), 0, 1 / 289),
    // (19) 169 - x^2 < 0
    buildDiffSquaresPr(19, `169 ${op('−')} ${x2()} ${op('<')} 0`, `−${x2()} ${op('+')} 169 ${op('<')} 0`, `${x2()} ${op('−')} 169 ${op('>')} 0`, '×(−1) 向き反転', 1, 13, 'x', '>', '13', 13),
    // (20) 169x^2 - x > 0
    buildCommonFactorPr(20, `169${x2()} ${op('−')} ${xv()} ${op('>')} 0`, null, null, '', 169, -1, 'x', '>', '0', frac(1, 169), 0, 1 / 169),
    // (21) x^2 - 169x <= 0
    buildCommonFactorPr(21, `${x2()} ${op('−')} 169${xv()} ${op('≦')} 0`, null, null, '', 1, -169, 'x', '≦', '0', '169', 0, 169),
    // (22) x^2 - 1/169 >= 0
    buildDiffSquaresPr(22, `${x2()} ${op('−')} ${frac(1, 169)} ${op('≧')} 0`, null, `169${x2()} ${op('−')} 1 ${op('≧')} 0`, '×169', 13, 1, 'x', '≧', frac(1, 13), 1 / 13),
    // (23) t^2 / 169 <= 1
    buildDiffSquaresPr(23, `${frac(x2('t'), 169)} ${op('≦')} 1`, `${frac(x2('t'), 169)} ${op('−')} 1 ${op('≦')} 0`, `${x2('t')} ${op('−')} 169 ${op('≦')} 0`, '×169', 1, 13, 't', '≦', '13', 13),
    // (24) a + a^2 >= 3/2
    {
      id: 'pr-24',
      category: 'xdw_pr',
      numLabel: '演習 (24)',
      title: 'xdw演習 (24)',
      badge: 'xdw p.2 (24)',
      leftLines: [
        { html: `${xv('a')} ${op('+')} ${x2('a')} ${op('≧')} ${frac(3, 2)}`, note: '移項して分数も払います。' },
        { html: `${x2('a')} ${op('+')} ${xv('a')} ${op('−')} ${frac(3, 2)} ${op('≧')} 0`, note: N.move },
        { html: `2${x2('a')} ${op('+')} 2${xv('a')} ${op('−')} 3 ${op('≧')} 0`, badge: '×2', note: N.mulPos(2) },
        { ...makeOutInText('a', '≧', frac(`−1 − ${sqrt(7)}`, 2), frac(`−1 + ${sqrt(7)}`, 2)), isAnswer: true }
      ],
      centerLines: [
        { html: `2${x2('a')} ${op('+')} 2${xv('a')} ${op('−')} 3 ${op('=')} 0`, note: N.eq0 },
        { html: `<var class="mv">D</var> ${op('=')} 2<sup class="mpow">2</sup> ${op('−')} 4·2·(−3) ${op('=')} 28 ${op('>')} 0`, note: '判別式 D = b² − 4ac を計算すると D > 0 となり、異なる 2 つの実数解をもちます。' },
        { html: `${xv('a')} ${op('=')} ${frac(`−2 ${pm()} ${sqrt(28)}`, 4)}`, note: '解の公式に a = 2, b = 2, D = 28 を代入します。' },
        { html: `${xv('a')} ${op('=')} ${frac(`−1 ${pm()} ${sqrt(7)}`, 2)}`, isHighlight: true, note: '√28 = 2√7 を 2 で約分して交点が求まります。' }
      ],
      graph: {
        varName: 'a',
        exprHtml: `2${x2('a')} + 2${xv('a')} − 3`,
        opensUp: true,
        rootType: 'two',
        roots: [frac(`−1−${sqrt(7)}`, 2), frac(`−1+${sqrt(7)}`, 2)],
        rootVals: [(-1 - Math.sqrt(7)) / 2, (-1 + Math.sqrt(7)) / 2],
        condition: '≧'
      }
    },
    // (25) x^2 - 2x <= 7x^2 + 3x
    buildCommonFactorPr(25, `${x2()} ${op('−')} 2${xv()} ${op('≦')} 7${x2()} ${op('+')} 3${xv()}`, `−6${x2()} ${op('−')} 5${xv()} ${op('≦')} 0`, `6${x2()} ${op('+')} 5${xv()} ${op('≧')} 0`, '×(−1) 向き反転', 6, 5, 'x', '≧', `−${frac(5, 6)}`, '0', -5 / 6, 0),
    // (26) 49x^2 + 14x + 1 >= 0
    {
      id: 'pr-26',
      category: 'xdw_pr',
      numLabel: '演習 (26)',
      title: 'xdw演習 (26)',
      badge: 'xdw p.2 (26)',
      leftLines: [
        { html: `49${x2()} ${op('+')} 14${xv()} ${op('+')} 1 ${op('≧')} 0`, note: '49x² = (7x)² なので 2 乗の形に因数分解できます。' },
        { html: `(7${xv()} ${op('+')} 1)<sup class="mpow">2</sup> ${op('≧')} 0`, note: N.factor },
        { html: `<span class="text-ans">すべての実数</span>`, isAnswer: true, note: '2 乗の式は常に 0 以上になるため、すべての実数が解です。' }
      ],
      centerLines: [
        { html: `49${x2()} ${op('+')} 14${xv()} ${op('+')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `(7${xv()} ${op('+')} 1)<sup class="mpow">2</sup> ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −${frac(1, 7)} <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `49${x2()} + 14${xv()} + 1`, opensUp: true, rootType: 'one', roots: [`−${frac(1, 7)}`], rootVals: [-1 / 7], condition: '≧' }
    },
    // (27) 12a + 1 + 36a^2 <= 0
    {
      id: 'pr-27',
      category: 'xdw_pr',
      numLabel: '演習 (27)',
      title: 'xdw演習 (27)',
      badge: 'xdw p.2 (27)',
      leftLines: [
        { html: `12${xv('a')} ${op('+')} 1 ${op('+')} 36${x2('a')} ${op('≦')} 0`, note: '降べきの順に並べ替えます。' },
        { html: `36${x2('a')} ${op('+')} 12${xv('a')} ${op('+')} 1 ${op('≦')} 0`, note: 'a² の項を先頭にして整理します。' },
        { html: `(6${xv('a')} ${op('+')} 1)<sup class="mpow">2</sup> ${op('≦')} 0`, note: N.factor },
        { html: `${xv('a')} ${op('=')} −${frac(1, 6)}`, isAnswer: true, note: '0 より小さくはなりませんが、接点 1 点だけ「= 0」を満たします。' }
      ],
      centerLines: [
        { html: `36${x2('a')} ${op('+')} 12${xv('a')} ${op('+')} 1 ${op('=')} 0`, note: N.eq0 },
        { html: `(6${xv('a')} ${op('+')} 1)<sup class="mpow">2</sup> ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv('a')} ${op('=')} −${frac(1, 6)} <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'a', exprHtml: `36${x2('a')} + 12${xv('a')} + 1`, opensUp: true, rootType: 'one', roots: [`−${frac(1, 6)}`], rootVals: [-1 / 6], condition: '≦' }
    },
    // (28) -20x + 25 <= -4x^2
    {
      id: 'pr-28',
      category: 'xdw_pr',
      numLabel: '演習 (28)',
      title: 'xdw演習 (28)',
      badge: 'xdw p.2 (28)',
      leftLines: [
        { html: `−20${xv()} ${op('+')} 25 ${op('≦')} −4${x2()}`, note: '右辺の −4x² を左辺に移項します。' },
        { html: `4${x2()} ${op('−')} 20${xv()} ${op('+')} 25 ${op('≦')} 0`, note: N.move },
        { html: `(2${xv()} ${op('−')} 5)<sup class="mpow">2</sup> ${op('≦')} 0`, note: N.factor },
        { html: `${xv()} ${op('=')} ${frac(5, 2)}`, isAnswer: true, note: '接点 x = 5/2 のときだけ 0 になります。' }
      ],
      centerLines: [
        { html: `4${x2()} ${op('−')} 20${xv()} ${op('+')} 25 ${op('=')} 0`, note: N.eq0 },
        { html: `(2${xv()} ${op('−')} 5)<sup class="mpow">2</sup> ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} ${frac(5, 2)} <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `4${x2()} − 20${xv()} + 25`, opensUp: true, rootType: 'one', roots: [frac(5, 2)], rootVals: [2.5], condition: '≦' }
    },
    // (29) 9a^2 < -12a - 4
    {
      id: 'pr-29',
      category: 'xdw_pr',
      numLabel: '演習 (29)',
      title: 'xdw演習 (29)',
      badge: 'xdw p.2 (29)',
      leftLines: [
        { html: `9${x2('a')} ${op('<')} −12${xv('a')} ${op('−')} 4`, note: '右辺をすべて左辺へ移項します。' },
        { html: `9${x2('a')} ${op('+')} 12${xv('a')} ${op('+')} 4 ${op('<')} 0`, note: N.move },
        { html: `(3${xv('a')} ${op('+')} 2)<sup class="mpow">2</sup> ${op('<')} 0`, note: N.factor },
        { html: `<span class="text-ans">解なし</span>`, isAnswer: true, note: '2 乗の値が 0 より小さくなることはないため、解なしです。' }
      ],
      centerLines: [
        { html: `9${x2('a')} ${op('+')} 12${xv('a')} ${op('+')} 4 ${op('=')} 0`, note: N.eq0 },
        { html: `(3${xv('a')} ${op('+')} 2)<sup class="mpow">2</sup> ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv('a')} ${op('=')} −${frac(2, 3)} <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'a', exprHtml: `9${x2('a')} + 12${xv('a')} + 4`, opensUp: true, rootType: 'one', roots: [`−${frac(2, 3)}`], rootVals: [-2 / 3], condition: '<' }
    },
    // (30) x^2 + 13x + 36 < 0
    {
      id: 'pr-30',
      category: 'xdw_pr',
      numLabel: '演習 (30)',
      title: 'xdw演習 (30)',
      badge: 'xdw p.2 (30)',
      leftLines: [
        { html: `${x2()} ${op('+')} 13${xv()} ${op('+')} 36 ${op('<')} 0`, note: '足して 13、掛けて 36 になる 2 数（4 と 9）を探します。' },
        { html: `(${xv()} ${op('+')} 4)(${xv()} ${op('+')} 9) ${op('<')} 0`, note: N.factor },
        { ...makeOutInText('x', '<', '−9', '−4'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2()} ${op('+')} 13${xv()} ${op('+')} 36 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('+')} 4)(${xv()} ${op('+')} 9) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −9, −4`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} + 13${xv()} + 36`, opensUp: true, rootType: 'two', roots: ['−9', '−4'], rootVals: [-9, -4], condition: '<' }
    },
    // (31) -2a^2 > -10 - 8a
    {
      id: 'pr-31',
      category: 'xdw_pr',
      numLabel: '演習 (31)',
      title: 'xdw演習 (31)',
      badge: 'xdw p.2 (31)',
      leftLines: [
        { html: `−2${x2('a')} ${op('>')} −10 ${op('−')} 8${xv('a')}`, note: '右辺を左辺へ移項して降べきの順に整理します。' },
        { html: `−2${x2('a')} ${op('+')} 8${xv('a')} ${op('+')} 10 ${op('>')} 0`, note: N.move },
        { html: `${x2('a')} ${op('−')} 4${xv('a')} ${op('−')} 5 ${op('<')} 0`, badge: '÷(−2) 向き反転', note: '両辺を −2 で割り、不等号の向きを逆にします。' },
        { html: `(${xv('a')} ${op('+')} 1)(${xv('a')} ${op('−')} 5) ${op('<')} 0`, note: N.factor },
        { ...makeOutInText('a', '<', '−1', '5'), isAnswer: true }
      ],
      centerLines: [
        { html: `${x2('a')} ${op('−')} 4${xv('a')} ${op('−')} 5 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv('a')} ${op('+')} 1)(${xv('a')} ${op('−')} 5) ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv('a')} ${op('=')} −1, 5`, isHighlight: true, note: N.roots2 }
      ],
      graph: { varName: 'a', exprHtml: `${x2('a')} − 4${xv('a')} − 5`, opensUp: true, rootType: 'two', roots: ['−1', '5'], rootVals: [-1, 5], condition: '<' }
    },
    // (32) 169 - x^2 < 0
    buildDiffSquaresPr(32, `169 ${op('−')} ${x2()} ${op('<')} 0`, `−${x2()} ${op('+')} 169 ${op('<')} 0`, `${x2()} ${op('−')} 169 ${op('>')} 0`, '×(−1) 向き反転', 1, 13, 'x', '>', '13', 13),
    // (33) 121x^2 - 289 > 0
    buildDiffSquaresPr(33, `121${x2()} ${op('−')} 289 ${op('>')} 0`, null, null, '', 11, 17, 'x', '>', frac(17, 11), 17 / 11),
    // (34) 289x^2 - 169 < 0
    buildDiffSquaresPr(34, `289${x2()} ${op('−')} 169 ${op('<')} 0`, null, null, '', 17, 13, 'x', '<', frac(13, 17), 13 / 17),
    // (35) 9x^2 - 0.25 <= 0
    buildDiffSquaresPr(35, `9${x2()} ${op('−')} 0.25 ${op('≦')} 0`, null, `36${x2()} ${op('−')} 1 ${op('≦')} 0`, '×4', 6, 1, 'x', '≦', frac(1, 6), 1 / 6),
    // (36) 1/9 x^2 <= -36 - 4x
    {
      id: 'pr-36',
      category: 'xdw_pr',
      numLabel: '演習 (36)',
      title: 'xdw演習 (36)',
      badge: 'xdw p.2 (36)',
      leftLines: [
        { html: `${frac(1, 9)}${x2()} ${op('≦')} −36 ${op('−')} 4${xv()}`, note: '両辺に 9 を掛けて分数を払い、左辺へ移項します。' },
        { html: `${x2()} ${op('≦')} −324 ${op('−')} 36${xv()}`, badge: '×9', note: N.mulPos(9) },
        { html: `${x2()} ${op('+')} 36${xv()} ${op('+')} 324 ${op('≦')} 0`, note: N.move },
        { html: `(${xv()} ${op('+')} 18)<sup class="mpow">2</sup> ${op('≦')} 0`, note: '324 = 18² なので 2 乗の形に因数分解できます。' },
        { html: `${xv()} ${op('=')} −18`, isAnswer: true, note: '接点 x = −18 のときだけ 0 になります。' }
      ],
      centerLines: [
        { html: `${x2()} ${op('+')} 36${xv()} ${op('+')} 324 ${op('=')} 0`, note: N.eq0 },
        { html: `(${xv()} ${op('+')} 18)<sup class="mpow">2</sup> ${op('=')} 0`, note: N.eqFactor },
        { html: `${xv()} ${op('=')} −18 <span class="tag-inline">重解</span>`, isHighlight: true, note: N.roots1 }
      ],
      graph: { varName: 'x', exprHtml: `${x2()} + 36${xv()} + 324`, opensUp: true, rootType: 'one', roots: ['−18'], rootVals: [-18], condition: '≦' }
    },
    // (37) 6 <= x^2 / 3
    buildSqrtDiffPr(37, `6 ${op('≦')} ${frac(x2(), 3)}`, `−${frac(x2(), 3)} ${op('+')} 6 ${op('≦')} 0`, `${x2()} ${op('−')} 18 ${op('≧')} 0`, '×(−3) 向き反転', 1, 18, 'x', '≧', `3${sqrt(2)}`, 3 * Math.SQRT2, `${x2()} ${op('=')} 18`, `${xv()} ${op('=')} ${pm()}3${sqrt(2)}`)
  ];

  const ALL_PROBLEMS = [
    ...GENERAL_PROBLEMS,
    ...XDW_EXAMPLES,
    ...XDW_PRACTICE
  ];

  const api = {
    GENERAL_PROBLEMS,
    XDW_EXAMPLES,
    XDW_PRACTICE,
    ALL_PROBLEMS
  };

  root.PROBLEMS = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
