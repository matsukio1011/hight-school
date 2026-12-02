/**
 * 数式HTML組版ヘルパー & 自由入力用の二次不等式自動ソルバー
 */
(function (root) {
  'use strict';

  function v(name) {
    return `<var class="mv">${name || 'x'}</var>`;
  }

  function p2(name) {
    return `${v(name)}<sup class="mpow">2</sup>`;
  }

  function frac(num, den, compact) {
    const cls = compact ? 'frac frac-sm' : 'frac';
    return `<span class="${cls}"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span>`;
  }

  function sqrt(inner) {
    return `<span class="sqrt"><span class="sr-only">√</span><svg class="sqrt-svg" viewBox="0 0 16 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0.8,13.8 L4.0,11.4 L7.6,19.8 L14.2,0 L16,0 L16,1.5 L15.0,1.5 L7.4,23.2 L6.6,23.2 L3.0,13.4 L1.3,14.7 Z" fill="currentColor"/></svg><span class="sqrt-rad">${inner}</span></span>`;
  }

  function pm() {
    return '<span class="mop">±</span>';
  }

  function op(sym) {
    return `<span class="mop">${sym}</span>`;
  }

  /**
   * 係数と変数項からきれいな二次式文字列（HTML）を組み立てる
   * @param {number} a x^2の係数
   * @param {number} b xの係数
   * @param {number} c 定数項
   * @param {string} vr 変数名
   */
  function formatPoly(a, b, c, vr) {
    const parts = [];
    const pushTerm = (coef, suffix) => {
      if (coef === 0) return;
      const abs = Math.abs(coef);
      const sign = coef < 0 ? '−' : '+';
      let body = '';
      if (suffix === '') {
        body = String(abs);
      } else {
        body = (abs === 1 ? '' : String(abs)) + suffix;
      }
      if (parts.length === 0) {
        parts.push((coef < 0 ? '−' : '') + body);
      } else {
        parts.push(` ${op(sign)} ${body}`);
      }
    };
    pushTerm(a, p2(vr));
    pushTerm(b, v(vr));
    pushTerm(c, '');
    return parts.length > 0 ? parts.join('') : '0';
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function gcd3(a, b, c) {
    return gcd(gcd(a, b), c);
  }

  /**
   * 正の整数 n を k^2 * r に分解して { k, r } を返す
   */
  function simplifySqrtInt(n) {
    let k = 1;
    let r = n;
    for (let d = 2; d * d <= r; d++) {
      while (r % (d * d) === 0) {
        k *= d;
        r /= d * d;
      }
    }
    return { k, r };
  }

  /**
   * 有理数 num / den (den > 0) を既約化してHTML文字列を返す
   */
  function formatRational(num, den) {
    if (num === 0) return '0';
    const sign = num * den < 0 ? '−' : '';
    const n = Math.abs(num);
    const d = Math.abs(den);
    const g = gcd(n, d);
    const rn = n / g;
    const rd = d / g;
    if (rd === 1) return sign + String(rn);
    return sign + frac(rn, rd);
  }

  /**
   * 平方根を含む実数 (num + sign * k * sqrt(r)) / den の表示を生成
   */
  function formatRootExpr(num, k, r, den, sign) {
    // r === 1 の場合は有理数
    if (r === 1) {
      return formatRational(num + sign * k, den);
    }
    const g = gcd3(num, k, den);
    let n = num / g;
    let kk = k / g;
    let d = den / g;
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const sqrtPart = (kk === 1 ? '' : String(kk)) + sqrt(r);
    const signChar = sign > 0 ? '+' : '−';

    if (n === 0) {
      const prefix = sign < 0 ? '−' : '';
      return d === 1 ? prefix + sqrtPart : prefix + frac(sqrtPart, d);
    }
    if (d === 1) {
      return `${n} ${op(signChar)} ${sqrtPart}`;
    }
    // 分子にまとめる（例: (-1 - √7) / 2）
    const numStr = `${n} ${signChar} ${sqrtPart}`;
    return frac(numStr, d);
  }

  /**
   * 判別式 D = b^2 - 4ac の計算行を生成
   */
  function formatDiscriminantLine(a, b, c, D, cmpSym) {
    const bTerm = b < 0 ? `(−${Math.abs(b)})` : String(b);
    const cTerm = c < 0 ? `(−${Math.abs(c)})` : String(c);
    const dTerm = D < 0 ? `−${Math.abs(D)}` : String(D);
    return `${v('D')} ${op('=')} ${bTerm}<sup class="mpow">2</sup> ${op('−')} 4·${a}·${cTerm} ${op('=')} ${dTerm} ${op(cmpSym)} 0`;
  }

  /**
   * ±形式の2解表示 (num ± k*sqrt(r)) / den
   */
  function formatPlusMinusExpr(num, k, r, den) {
    const g = gcd3(num, k, den);
    let n = num / g;
    let kk = k / g;
    let d = den / g;
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const sqrtPart = (kk === 1 ? '' : String(kk)) + sqrt(r);
    if (n === 0) {
      return d === 1 ? `${pm()}${sqrtPart}` : `${pm()}${frac(sqrtPart, d)}`;
    }
    if (d === 1) {
      return `${n} ${pm()} ${sqrtPart}`;
    }
    return frac(`${n} ± ${sqrtPart}`, d);
  }

  /**
   * 整数係数 (a != 0, b, c) の一次因子 (px + q) をフォーマット
   */
  function formatLinearFactor(p, q, vr) {
    const xPart = p === 1 ? v(vr) : p === -1 ? `−${v(vr)}` : `${p}${v(vr)}`;
    if (q === 0) return xPart;
    const sign = q > 0 ? '+' : '−';
    return `(${xPart} ${op(sign)} ${Math.abs(q)})`;
  }

  /**
   * 自由入力：整数係数 a (!=0), b, c と変数 vr, 不等号 ineq ('>', '>=', '<', '<=') から
   * 完全な問題オブジェクトを生成する
   */
  function buildCustomProblem(rawA, rawB, rawC, vr, ineq) {
    const a0 = parseInt(rawA, 10);
    const b0 = parseInt(rawB, 10);
    const c0 = parseInt(rawC, 10);
    if (!Number.isFinite(a0) || a0 === 0 || !Number.isFinite(b0) || !Number.isFinite(c0)) {
      return { error: 'a は 0 以外の整数、b・c は整数を入力してください。' };
    }

    const symMap = { '>': '>', '>=': '≧', '<': '<', '<=': '≦' };
    const flipMap = { '>': '<', '>=': '≦', '<': '>', '<=': '≧' };
    const sym0 = symMap[ineq] || '>';

    const leftLines = [];
    const origPoly = formatPoly(a0, b0, c0, vr);
    leftLines.push({
      html: `${origPoly} ${op(sym0)} 0`,
      note: '元の二次不等式を確認します。'
    });

    // a < 0 の場合は -1 を掛けて下に凸にする
    let a = a0;
    let b = b0;
    let c = c0;
    let sym = sym0;
    if (a < 0) {
      a = -a;
      b = -b;
      c = -c;
      sym = flipMap[ineq] === '>=' ? '≧' : flipMap[ineq] === '<=' ? '≦' : flipMap[ineq];
      leftLines.push({
        html: `${formatPoly(a, b, c, vr)} ${op(sym)} 0`,
        badge: '×(−1) 向き反転',
        note: `${p2(vr)} の係数を正にするため両辺に −1 を掛け、不等号の向きを逆にします。`
      });
    }

    // 最大公約数で割れる場合
    const gAll = gcd3(a, b, c);
    if (gAll > 1) {
      a /= gAll;
      b /= gAll;
      c /= gAll;
      leftLines.push({
        html: `${formatPoly(a, b, c, vr)} ${op(sym)} 0`,
        badge: `÷${gAll}`,
        note: `両辺を正の数 ${gAll} で割って係数を簡単にします（向きは変わりません）。`
      });
    }

    const stdPoly = formatPoly(a, b, c, vr);
    const D = b * b - 4 * a * c;
    const centerLines = [];
    const isStrict = sym === '>' || sym === '<';
    const isGreater = sym === '>' || sym === '≧';

    let graph;
    let answerHtml = '';
    let answerNote = '';

    if (D > 0) {
      const { k, r } = simplifySqrtInt(D);
      if (r === 1) {
        // 有理数解（因数分解可能）
        const num1 = -b - k;
        const num2 = -b + k;
        const den = 2 * a;
        const g1 = gcd(num1, den);
        const p1 = den / g1;
        const q1 = -num1 / g1;
        const g2 = gcd(num2, den);
        const p2f = den / g2;
        const q2f = -num2 / g2;

        // 因数分解行を左列へ追加（c===0 と通常で整理）
        let factorExpr = '';
        if (c === 0) {
          const lin = formatLinearFactor(a, b, vr);
          factorExpr = `${v(vr)}${lin}`;
        } else {
          const f1 = p1 === 1 && q1 === 0 ? v(vr) : formatLinearFactor(p1, q1, vr);
          const f2 = p2f === 1 && q2f === 0 ? v(vr) : formatLinearFactor(p2f, q2f, vr);
          factorExpr = `${f1}${f2}`;
        }
        leftLines.push({
          html: `${factorExpr} ${op(sym)} 0`,
          note: '左辺を因数分解します。'
        });

        // 中央列
        centerLines.push({
          html: `${stdPoly} ${op('=')} 0`,
          note: '右辺を 0 にした二次方程式を作り、横軸との交点を求めます。'
        });
        centerLines.push({
          html: `${factorExpr} ${op('=')} 0`,
          note: '方程式を因数分解します。'
        });

        const r1Html = formatRational(num1, den);
        const r2Html = formatRational(num2, den);
        const r1Val = num1 / den;
        const r2Val = num2 / den;
        const rootsSorted = r1Val <= r2Val
          ? [{ val: r1Val, html: r1Html }, { val: r2Val, html: r2Html }]
          : [{ val: r2Val, html: r2Html }, { val: r1Val, html: r1Html }];

        centerLines.push({
          html: `${v(vr)} ${op('=')} ${rootsSorted[0].html}, ${rootsSorted[1].html}`,
          isHighlight: true,
          note: 'グラフが横軸と交わる 2 点の値が求まりました。'
        });

        graph = {
          varName: vr,
          exprHtml: stdPoly,
          opensUp: true,
          rootType: 'two',
          roots: [rootsSorted[0].html, rootsSorted[1].html],
          rootVals: [rootsSorted[0].val, rootsSorted[1].val],
          condition: sym
        };

        if (isGreater) {
          answerHtml = `${v(vr)} ${op(sym === '>' ? '<' : '≦')} ${rootsSorted[0].html}, &nbsp;${rootsSorted[1].html} ${op(sym === '>' ? '<' : '≦')} ${v(vr)}`;
          answerNote = `グラフが横軸より${isStrict ? '上側' : '上側（軸上を含む）'}にある外側 2 つの範囲が解です。`;
        } else {
          answerHtml = `${rootsSorted[0].html} ${op(sym)} ${v(vr)} ${op(sym)} ${rootsSorted[1].html}`;
          answerNote = `グラフが横軸より${isStrict ? '下側' : '下側（軸上を含む）'}にある内側の範囲が解です。`;
        }
      } else {
        // 無理数解
        const r1Html = formatRootExpr(-b, k, r, 2 * a, -1);
        const r2Html = formatRootExpr(-b, k, r, 2 * a, 1);
        const r1Val = (-b - Math.sqrt(D)) / (2 * a);
        const r2Val = (-b + Math.sqrt(D)) / (2 * a);

        centerLines.push({
          html: `${stdPoly} ${op('=')} 0`,
          note: '因数分解が難しいため、対応する方程式を解いて交点を求めます。'
        });
        if (b === 0) {
          centerLines.push({
            html: `${a === 1 ? '' : a}${p2(vr)} ${op('=')} ${-c}`,
            note: '定数項を移項して平方根で解きます。'
          });
          centerLines.push({
            html: `${v(vr)} ${op('=')} ${formatPlusMinusExpr(-b, k, r, 2 * a)}`,
            isHighlight: true,
            note: 'グラフが横軸と交わる 2 点の値が求まりました。'
          });
        } else {
          centerLines.push({
            html: formatDiscriminantLine(a, b, c, D, '>'),
            note: '判別式 D = b² − 4ac を計算すると D > 0 となり、異なる 2 つの実数解をもちます。'
          });
          const negBStr = -b < 0 ? `−${Math.abs(-b)}` : String(-b);
          const needsSimplify = k > 1 || gcd3(-b, k, 2 * a) > 1;
          centerLines.push({
            html: `${v(vr)} ${op('=')} ${frac(`${negBStr} ${pm()} ${sqrt(D)}`, 2 * a)}`,
            isHighlight: !needsSimplify,
            note: `解の公式に a = ${a}, b = ${b < 0 ? `−${Math.abs(b)}` : b}, D = ${D} を代入します。`
          });
          if (needsSimplify) {
            centerLines.push({
              html: `${v(vr)} ${op('=')} ${formatPlusMinusExpr(-b, k, r, 2 * a)}`,
              isHighlight: true,
              note: '根号を簡単にして約分すると、2 つの交点が求まります。'
            });
          }
        }

        graph = {
          varName: vr,
          exprHtml: stdPoly,
          opensUp: true,
          rootType: 'two',
          roots: [r1Html, r2Html],
          rootVals: [r1Val, r2Val],
          condition: sym
        };

        if (isGreater) {
          answerHtml = `${v(vr)} ${op(sym === '>' ? '<' : '≦')} ${r1Html}, &nbsp;${r2Html} ${op(sym === '>' ? '<' : '≦')} ${v(vr)}`;
          answerNote = `グラフが横軸より${isStrict ? '上側' : '上側（軸上を含む）'}にある外側 2 つの範囲が解です。`;
        } else {
          answerHtml = `${r1Html} ${op(sym)} ${v(vr)} ${op(sym)} ${r2Html}`;
          answerNote = `グラフが横軸より${isStrict ? '下側' : '下側（軸上を含む）'}にある内側の範囲が解です。`;
        }
      }
    } else if (D === 0) {
      // 重解 (a > 0 なので a = m^2, b = 2mn, c = n^2 になる)
      const sa = Math.round(Math.sqrt(a));
      const sc = Math.round(Math.sqrt(c)) * (b >= 0 ? 1 : -1);
      const lin = formatLinearFactor(sa, sc, vr);
      const sqExpr = `${lin}<sup class="mpow">2</sup>`;
      const rootHtml = formatRational(-b, 2 * a);
      const rootVal = -b / (2 * a);

      leftLines.push({
        html: `${sqExpr} ${op(sym)} 0`,
        note: '左辺は 2 乗の形に因数分解できます（重解になるパターンです）。'
      });

      centerLines.push({
        html: `${stdPoly} ${op('=')} 0`,
        note: '対応する二次方程式を作ります。'
      });
      centerLines.push({
        html: `${sqExpr} ${op('=')} 0`,
        note: '左辺が 2 乗の形になるため、重解をもちます。'
      });
      centerLines.push({
        html: `${v(vr)} ${op('=')} ${rootHtml} <span class="tag-inline">重解</span>`,
        isHighlight: true,
        note: 'グラフは横軸と 1 点だけで接します。'
      });

      graph = {
        varName: vr,
        exprHtml: stdPoly,
        opensUp: true,
        rootType: 'one',
        roots: [rootHtml],
        rootVals: [rootVal],
        condition: sym
      };

      if (sym === '>') {
        answerHtml = `${v(vr)} ${op('≠')} ${rootHtml} <span class="text-ans">のすべての実数</span>`;
        answerNote = `接点 ${rootHtml} のときだけ 0 になり、それ以外はすべて 0 より大きくなります。`;
      } else if (sym === '≧') {
        answerHtml = `<span class="text-ans">すべての実数</span>`;
        answerNote = `接点も含めてグラフ全体が横軸の上側（または軸上）にあるため、すべての実数が解です。`;
      } else if (sym === '<') {
        answerHtml = `<span class="text-ans">解なし</span>`;
        answerNote = `下に凸で横軸より下になる部分がないため、解はありません。`;
      } else {
        answerHtml = `${v(vr)} ${op('=')} ${rootHtml}`;
        answerNote = `0 より小さくはなりませんが、接点 1 点だけ 0 になるのでその値だけが解になります。`;
      }
    } else {
      // D < 0 (虚数解・交点なし)
      centerLines.push({
        html: `${stdPoly} ${op('=')} 0`,
        note: '対応する二次方程式を作ります。'
      });
      centerLines.push({
        html: formatDiscriminantLine(a, b, c, D, '<'),
        note: '判別式 D を計算すると負になります。'
      });
      centerLines.push({
        html: `<span class="text-sub">実数解なし（交点なし）</span>`,
        isHighlight: true,
        note: 'D < 0 のため、放物線は横軸と交わらず浮いた状態になります。'
      });

      graph = {
        varName: vr,
        exprHtml: stdPoly,
        opensUp: true,
        rootType: 'none',
        roots: [],
        rootVals: [],
        condition: sym
      };

      if (isGreater) {
        answerHtml = `<span class="text-ans">すべての実数</span>`;
        answerNote = '放物線全体が常に横軸より上側にあるため、すべての実数が解です。';
      } else {
        answerHtml = `<span class="text-ans">解なし</span>`;
        answerNote = '放物線が常に横軸より上にあり、0 以下になる部分がないため解はありません。';
      }
    }

    leftLines.push({
      html: answerHtml,
      isAnswer: true,
      note: answerNote
    });

    return {
      id: 'custom',
      category: 'custom',
      numLabel: '自由入力',
      title: 'カスタム問題',
      badge: D > 0 ? 'D > 0' : D === 0 ? '重解 D = 0' : 'D < 0',
      leftLines,
      centerLines,
      graph
    };
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * ランダムな二次不等式を1問生成する（因数分解型 / 解の公式型）
   */
  function generateRandomProblem(idx) {
    const ineqs = ['>', '>=', '<', '<='];
    const vars = ['x', 'x', 'x', 'a', 't'];
    const ineq = ineqs[randInt(0, ineqs.length - 1)];
    const vr = vars[randInt(0, vars.length - 1)];

    let a = 1;
    let b = 0;
    let c = 0;

    if (Math.random() < 0.72) {
      // 因数分解できるパターン: (p1*x - q1)(x - q2)
      const p1 = Math.random() < 0.25 ? 2 : 1;
      let q1 = randInt(-5, 5);
      let q2 = randInt(-5, 5);
      while (q1 / p1 === q2) {
        q2 = randInt(-5, 5);
      }
      a = p1;
      b = -(p1 * q2 + q1);
      c = q1 * q2;
      if (Math.random() < 0.2) {
        a = -a;
        b = -b;
        c = -c;
      }
    } else {
      // 解の公式（ルートあり）パターン
      let found = false;
      for (let t = 0; t < 40; t++) {
        const ta = Math.random() < 0.25 ? 2 : 1;
        const tb = randInt(-5, 5);
        const tc = randInt(-5, 5);
        const d = tb * tb - 4 * ta * tc;
        if (d > 0 && simplifySqrtInt(d).r > 1) {
          a = ta;
          b = tb;
          c = tc;
          found = true;
          break;
        }
      }
      if (!found) {
        a = 1;
        b = -2;
        c = -1;
      }
    }

    const prob = buildCustomProblem(a, b, c, vr, ineq);
    prob.id = `rand-${idx}`;
    prob.numLabel = `(${idx})`;
    return prob;
  }

  const api = {
    v,
    p2,
    frac,
    sqrt,
    pm,
    op,
    formatPoly,
    formatRational,
    simplifySqrtInt,
    buildCustomProblem,
    generateRandomProblem
  };

  root.MathFmt = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
