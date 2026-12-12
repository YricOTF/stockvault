/* ============================================================
   老胡知识库 · 纯手写 SVG 图表（零依赖，Retina 清晰，支持手指十字光标）
   ============================================================ */
const C = (window.C = {});
(function (C) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const nf = v => (v == null || !isFinite(v) ? '—' : Math.abs(v) >= 1e8 ? (v / 1e8).toFixed(2) + '亿' : Math.abs(v) >= 1e4 ? (v / 1e4).toFixed(2) + '万' : v.toFixed(2));
  const px = (v, d) => (v == null || !isFinite(v) ? '—' : v.toFixed(d == null ? 2 : d));
  const P = (x, y) => x.toFixed(1) + ',' + y.toFixed(1);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function width(el) {
    const w = el && el.clientWidth ? el.clientWidth : 0;
    return w > 40 ? w : Math.min(420, (window.innerWidth || 375) - 24);
  }
  function col(el, name) {
    try { return getComputedStyle(document.body).getPropertyValue(name).trim() || '#888'; } catch (e) { return '#888'; }
  }
  function mk(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    return e;
  }
  function pathFrom(pts) {
    let d = '', pen = false;
    for (const p of pts) {
      if (!p) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      pen = true;
    }
    return d;
  }

  /* ---------- 十字光标 ---------- */
  function wireCross(el, geom, onShow) {
    const box = el;
    let tip = box.querySelector('.chart-tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; tip.style.display = 'none'; box.appendChild(tip); }
    let vl = null, hl = null, dot = null;
    const svg = geom.svg;
    const hide = () => {
      if (vl) { vl.setAttribute('opacity', 0); hl.setAttribute('opacity', 0); if (dot) dot.setAttribute('opacity', 0); }
      tip.style.display = 'none';
    };
    const show = ev => {
      const r = svg.getBoundingClientRect();
      const x = (ev.clientX - r.left) * (geom.w / r.width);
      let i = Math.round((x - geom.l) / geom.step - 0.5);
      i = Math.max(0, Math.min(geom.n - 1, i));
      const cx = geom.l + (i + 0.5) * geom.step;
      const g = onShow(i);
      if (!g) return hide();
      if (!vl) {
        vl = mk('line', { stroke: 'rgba(255,255,255,.42)', 'stroke-width': 1, 'stroke-dasharray': '3 3', y1: geom.top, y2: geom.bottom || (geom.top + geom.h) });
        hl = mk('line', { stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1, 'stroke-dasharray': '3 3', x1: geom.l, x2: geom.l + geom.n * geom.step });
        dot = mk('circle', { r: 2.8, fill: '#fff', stroke: 'rgba(0,0,0,.4)', 'stroke-width': 1 });
        svg.appendChild(vl); svg.appendChild(hl); svg.appendChild(dot);
      }
      vl.setAttribute('opacity', 1); hl.setAttribute('opacity', 1); dot.setAttribute('opacity', 1);
      vl.setAttribute('x1', cx); vl.setAttribute('x2', cx);
      vl.setAttribute('y1', geom.top); vl.setAttribute('y2', geom.top + geom.h);
      hl.setAttribute('x1', geom.l); hl.setAttribute('x2', geom.l + geom.n * geom.step);
      hl.setAttribute('y1', g.y); hl.setAttribute('y2', g.y);
      dot.setAttribute('cx', cx); dot.setAttribute('cy', g.y);
      tip.innerHTML = g.html;
      tip.style.display = 'block';
      const tw = tip.offsetWidth || 120;
      let left = (cx / geom.w) * r.width;
      left = Math.max(tw / 2 + 4, Math.min(r.width - tw / 2 - 4, left));
      tip.style.left = left + 'px';
      tip.style.top = Math.max(2, Math.min(r.height - 70, (g.y / geom.h2) * r.height - 8)) + 'px';
    };
    if (svg.__wired) svg.removeEventListener('pointermove', svg.__wired);
    svg.__wired = show;
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerup', () => setTimeout(hide, 1400));
    svg.addEventListener('pointercancel', hide);
    svg.addEventListener('pointerleave', () => setTimeout(hide, 200));
  }

  /* ============================================================
     K 线（主图 + 成交量 + 副图指标）
     ============================================================ */
  C.kline = function (el, opts) {
    const bars = opts.bars || [];
    if (!bars.length) { el.innerHTML = '<div class="empty"><div class="empty-s">暂无 K 线数据</div></div>'; return; }
    const n = Math.min(bars.length, opts.max || 90);
    const view = bars.slice(-n);
    const W = width(el);
    const rAxis = 40, l = 2, plotW = W - l - rAxis;
    const step = plotW / n;
    const cw = Math.max(1.4, Math.min(9, step * 0.62));
    const H1 = 148, VH = 30, H2 = 46, gap1 = 9, gap2 = 9;
    const y1 = 8, yv = y1 + H1 + gap1, y2 = yv + VH + gap2;
    const H = y2 + H2 + 14;

    const closes = bars.map(b => b.c);
    const cView = view.map(b => b.c);
    const ma5 = GY.ind.ma(closes, 5).slice(-n);
    const ma10 = GY.ind.ma(closes, 10).slice(-n);
    const ma20 = GY.ind.ma(closes, 20).slice(-n);
    const ma60 = GY.ind.ma(closes, 60).slice(-n);
    const up = col(el, '--up'), dn = col(el, '--down'), dim = col(el, '--txt-3'), line = col(el, '--line');

    let hi = -Infinity, lo = Infinity;
    view.forEach(b => { if (b.h > hi) hi = b.h; if (b.l < lo) lo = b.l; });
    [ma5, ma10, ma20].forEach(a => a.forEach(v => { if (v != null) { if (v > hi) hi = v; if (v < lo) lo = v; } }));
    const pad = (hi - lo) * 0.08 || 0.1;
    hi += pad; lo -= pad;
    const Y = v => y1 + H1 - ((v - lo) / (hi - lo)) * H1;
    const vmax = Math.max(...view.map(b => b.v)) || 1;

    const s = [];
    s.push(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="${NS}">`);
    // 网格
    for (let i = 0; i <= 3; i++) {
      const y = y1 + (H1 / 3) * i;
      s.push(`<line x1="${l}" x2="${l + plotW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${line}" stroke-width=".7"/>`);
      s.push(`<text x="${l + plotW + 5}" y="${(y + 3.4).toFixed(1)}" fill="${dim}" font-size="9">${(hi - (hi - lo) / 3 * i).toFixed(2)}</text>`);
    }
    // 蜡烛
    view.forEach((b, i) => {
      const x = l + (i + 0.5) * step;
      const isUp = b.c >= b.o;
      const cl = isUp ? up : dn;
      const yo = Y(b.o), yc = Y(b.c);
      const top = Math.min(yo, yc), hgt = Math.max(1, Math.abs(yc - yo));
      s.push(`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${Y(b.h).toFixed(1)}" y2="${Y(b.l).toFixed(1)}" stroke="${cl}" stroke-width="1"/>`);
      s.push(`<rect x="${(x - cw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${cw.toFixed(1)}" height="${hgt.toFixed(1)}" fill="${isUp ? 'none' : cl}" stroke="${cl}" stroke-width="1"/>`);
      if (isUp) s.push(`<rect x="${(x - cw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${cw.toFixed(1)}" height="${hgt.toFixed(1)}" fill="${cl}" opacity=".18"/>`);
      // 量
      const vh = (b.v / vmax) * VH;
      s.push(`<rect x="${(x - cw / 2).toFixed(1)}" y="${(yv + VH - vh).toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(0.8, vh).toFixed(1)}" fill="${cl}" opacity=".55"/>`);
    });
    // MA
    const maLine = (arr, color, w) => {
      const pts = arr.map((v, i) => (v == null ? null : [l + (i + 0.5) * step, Y(v)]));
      s.push(`<path d="${pathFrom(pts)}" fill="none" stroke="${color}" stroke-width="${w || 1.1}" stroke-linejoin="round" opacity=".95"/>`);
    };
    maLine(ma5, '#f2d59a'); maLine(ma10, '#6fa8ff'); maLine(ma20, '#a970ff');

    // 副图
    let subGeom = null;
    const sub = opts.sub || 'macd';
    if (sub === 'macd') {
      const m = GY.ind.macd(closes);
      const dif = m.dif.slice(-n), dea = m.dea.slice(-n), mac = m.macd.slice(-n);
      const all = [...dif, ...dea, ...mac].filter(v => v != null);
      const mx = Math.max(...all.map(Math.abs)) || 1;
      const midY = y2 + H2 / 2;
      s.push(`<line x1="${l}" x2="${l + plotW}" y1="${midY}" y2="${midY}" stroke="${line}" stroke-width=".7"/>`);
      mac.forEach((v, i) => {
        if (v == null) return;
        const x = l + (i + 0.5) * step;
        const h = (Math.abs(v) / mx) * (H2 / 2 - 2);
        s.push(`<rect x="${(x - cw / 2).toFixed(1)}" y="${(v >= 0 ? midY - h : midY).toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(0.8, h).toFixed(1)}" fill="${v >= 0 ? up : dn}" opacity=".5"/>`);
      });
      const YM = v => midY - (v / mx) * (H2 / 2 - 2);
      s.push(`<path d="${pathFrom(dif.map((v, i) => v == null ? null : [l + (i + 0.5) * step, YM(v)]))}" fill="none" stroke="#f2d59a" stroke-width="1.1"/>`);
      s.push(`<path d="${pathFrom(dea.map((v, i) => v == null ? null : [l + (i + 0.5) * step, YM(v)]))}" fill="none" stroke="#6fa8ff" stroke-width="1.1"/>`);
      s.push(`<text x="${l + 2}" y="${y2 + 9}" fill="${dim}" font-size="8.5">MACD(12,26,9)</text>`);
      subGeom = { dif, dea, mac };
    } else if (sub === 'kdj') {
      const k = GY.ind.kdj(bars, 9, 3, 3);
      const K = k.k.slice(-n), D = k.d.slice(-n), J = k.j.slice(-n);
      const lo2 = 0, hi2 = 100;
      const YK = v => y2 + H2 - ((Math.max(lo2, Math.min(hi2, v)) - lo2) / (hi2 - lo2)) * H2;
      [20, 80].forEach(v => s.push(`<line x1="${l}" x2="${l + plotW}" y1="${YK(v)}" y2="${YK(v)}" stroke="${line}" stroke-width=".7" stroke-dasharray="2 3"/>`));
      s.push(`<path d="${pathFrom(K.map((v, i) => [l + (i + 0.5) * step, YK(v)]))}" fill="none" stroke="#f2d59a" stroke-width="1.1"/>`);
      s.push(`<path d="${pathFrom(D.map((v, i) => [l + (i + 0.5) * step, YK(v)]))}" fill="none" stroke="#6fa8ff" stroke-width="1.1"/>`);
      s.push(`<path d="${pathFrom(J.map((v, i) => [l + (i + 0.5) * step, YK(v)]))}" fill="none" stroke="#a970ff" stroke-width="1" opacity=".8"/>`);
      s.push(`<text x="${l + 2}" y="${y2 + 9}" fill="${dim}" font-size="8.5">KDJ(9,3,3)</text>`);
      subGeom = { k: K, d: D, j: J };
    } else {
      const r = GY.ind.rsi(closes, 14).slice(-n);
      const YR = v => y2 + H2 - ((Math.max(0, Math.min(100, v || 0))) / 100) * H2;
      [30, 70].forEach(v => s.push(`<line x1="${l}" x2="${l + plotW}" y1="${YR(v)}" y2="${YR(v)}" stroke="${line}" stroke-width=".7" stroke-dasharray="2 3"/>`));
      s.push(`<path d="${pathFrom(r.map((v, i) => v == null ? null : [l + (i + 0.5) * step, YR(v)]))}" fill="none" stroke="#f2d59a" stroke-width="1.1"/>`);
      s.push(`<text x="${l + 2}" y="${y2 + 9}" fill="${dim}" font-size="8.5">RSI(14)</text>`);
      subGeom = { r };
    }
    // 时间轴
    const tick = 3;
    for (let i = 0; i < n; i += Math.ceil(n / tick)) {
      const b = view[i];
      const x = l + (i + 0.5) * step;
      s.push(`<text x="${x.toFixed(1)}" y="${H - 3}" fill="${dim}" font-size="8.5" text-anchor="middle">${esc((b.d || '').slice(2, 10))}</text>`);
    }
    s.push(`</svg>`);
    el.innerHTML = s.join('');

    const svg = el.querySelector('svg');
    const geom = { svg, l, step, n, w: W, h: H1, h2: H, top: y1, bottom: y2 + H2 };
    wireCross(el, geom, i => {
      const b = view[i]; if (!b) return null;
      const isUp = b.c >= b.o;
      const rows = [
        `<b>${esc(b.d)}</b>`,
        `开 ${px(b.o)}　收 <span style="color:${isUp ? up : dn}">${px(b.c)}</span>`,
        `高 ${px(b.h)}　低 ${px(b.l)}`,
        `涨跌 <span style="color:${(b.pct || 0) >= 0 ? up : dn}">${(b.pct > 0 ? '+' : '') + px(b.pct)}%</span>　量 ${nf(b.v * 100)}`,
        `MA5 ${px(ma5[i])}　MA10 ${px(ma10[i])}`,
        `MA20 ${px(ma20[i])}　MA60 ${px(ma60[i])}`
      ];
      return { y: Y(b.c), html: rows.join('<br>') };
    });
  };

  /* ============================================================
     分时图
     ============================================================ */
  C.trend = function (el, opts) {
    const pts = (opts.pts || []).filter(p => p && isFinite(p.p));
    const pre = opts.pre || (pts[0] && pts[0].p) || 1;
    const W = width(el), rAxis = 46, l = 1, plotW = W - l - rAxis;
    const H1 = 150, VH = 26, gap = 8, y1 = 6, yv = y1 + H1 + gap, H = yv + VH + 12;
    if (!pts.length) { el.innerHTML = '<div class="empty"><div class="empty-s">非交易时段 · 暂无分时数据</div></div>'; return; }
    const N = Math.max(240, pts.length);
    let dev = 0;
    pts.forEach(p => { if (Math.abs(p.p - pre) > dev) dev = Math.abs(p.p - pre); });
    dev = Math.max(dev, pre * 0.004);
    const hi = pre + dev, lo = pre - dev;
    const step = plotW / N;
    const Y = v => y1 + H1 - ((v - lo) / (hi - lo)) * H1;
    const up = col(el, '--up'), dn = col(el, '--down'), dim = col(el, '--txt-3'), line = col(el, '--line');
    const last = pts[pts.length - 1];
    const mainCol = last.p >= pre ? up : dn;
    const s = [];
    s.push(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="${NS}">`);
    // 上下 4 档
    for (let i = 0; i <= 4; i++) {
      const y = y1 + (H1 / 4) * i;
      const v = hi - ((hi - lo) / 4) * i;
      const pc = ((v - pre) / pre) * 100;
      s.push(`<line x1="${l}" x2="${l + plotW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${line}" stroke-width=".7" stroke-dasharray="${i === 2 ? '0' : '2 3'}"/>`);
      s.push(`<text x="${l + plotW + 5}" y="${(y + 3.2).toFixed(1)}" fill="${i === 2 ? dim : (pc > 0 ? up : dn)}" font-size="8.8">${(pc > 0 ? '+' : '') + pc.toFixed(2)}%</text>`);
    }
    // 面积 + 线
    const linePts = pts.map((p, i) => [l + i * step, Y(p.p)]);
    const dline = pathFrom(linePts);
    const areaD = dline + `L${(l + (pts.length - 1) * step).toFixed(1)} ${Y(lo) < 0 ? y1 + H1 : Y(pre)}L${l.toFixed(1)} ${Y(pre)}Z`;
    const gid = 'ga' + Math.random().toString(36).slice(2, 7);
    s.push(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${mainCol}" stop-opacity=".34"/><stop offset="1" stop-color="${mainCol}" stop-opacity=".02"/></linearGradient></defs>`);
    s.push(`<path d="${areaD}" fill="url(#${gid})" stroke="none"/>`);
    s.push(`<path d="${dline}" fill="none" stroke="${mainCol}" stroke-width="1.25" stroke-linejoin="round"/>`);
    // 均价线
    const avgPts = pts.map((p, i) => (p.avg ? [l + i * step, Y(p.avg)] : null));
    s.push(`<path d="${pathFrom(avgPts)}" fill="none" stroke="${col(el, '--gold')}" stroke-width=".9" opacity=".8" stroke-dasharray="0"/>`);
    // 量
    const vmax = Math.max(...pts.map(p => p.v)) || 1;
    const vw = Math.max(1, step * 0.8);
    pts.forEach((p, i) => {
      const vh = (p.v / vmax) * VH;
      s.push(`<rect x="${(l + i * step).toFixed(1)}" y="${(yv + VH - vh).toFixed(1)}" width="${vw.toFixed(1)}" height="${Math.max(0.6, vh).toFixed(1)}" fill="${p.p >= pre ? up : dn}" opacity=".45"/>`);
    });
    s.push(`</svg>`);
    el.innerHTML = s.join('');
    const svg = el.querySelector('svg');
    const geom = { svg, l, step, n: pts.length, w: W, h: H1, h2: H, top: y1, bottom: yv + VH };
    wireCross(el, geom, i => {
      const p = pts[i]; if (!p) return null;
      const pc = ((p.p - pre) / pre) * 100;
      return {
        y: Y(p.p),
        html: `<b>${esc((p.t || '').slice(5, 16))}</b><br>价 <span style="color:${p.p >= pre ? up : dn}">${px(p.p)}</span>　<b style="color:${p.p >= pre ? up : dn}">${(pc > 0 ? '+' : '') + pc.toFixed(2)}%</b><br>均价 ${px(p.avg)}<br>量 ${nf(p.v * 100)}`
      };
    });
  };

  /* ============================================================
     资金流柱状图
     ============================================================ */
  C.flowBars = function (el, items) {
    if (!items || !items.length) { el.innerHTML = ''; return; }
    const W = width(el), H = 92, l = 2, rAxis = 34, plotW = W - l - rAxis;
    const up = col(el, '--up'), dn = col(el, '--down'), dim = col(el, '--txt-3'), line = col(el, '--line');
    const mx = Math.max(...items.map(i => Math.abs(i.v))) || 1;
    const midY = 12 + (H - 34) / 2;
    const step = plotW / items.length;
    const bw = Math.max(3, Math.min(15, step * 0.56));
    const s = [`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="${NS}">`];
    s.push(`<line x1="${l}" x2="${l + plotW}" y1="${midY}" y2="${midY}" stroke="${line}" stroke-width=".8"/>`);
    items.forEach((it, i) => {
      const x = l + (i + 0.5) * step;
      const h = (Math.abs(it.v) / mx) * ((H - 34) / 2);
      s.push(`<rect x="${(x - bw / 2).toFixed(1)}" y="${(it.v >= 0 ? midY - h : midY).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="1.5" fill="${it.v >= 0 ? up : dn}" opacity=".78"/>`);
      if (i % Math.ceil(items.length / 5) === 0 || i === items.length - 1)
        s.push(`<text x="${x.toFixed(1)}" y="${H - 3}" fill="${dim}" font-size="8" text-anchor="middle">${esc(it.label)}</text>`);
    });
    s.push(`<text x="${l + plotW + 4}" y="${midY + 3}" fill="${dim}" font-size="8">0</text>`);
    s.push(`<text x="${l + plotW + 4}" y="${midY - ((H - 34) / 2) + 8}" fill="${dim}" font-size="8">${(mx / 1e8).toFixed(1)}亿</text>`);
    s.push(`</svg>`);
    el.innerHTML = s.join('');
  };

  /* ============================================================
     迷你走势线（列表用，返回字符串）
     ============================================================ */
  C.spark = function (vals, opt) {
    opt = opt || {};
    const v = (vals || []).filter(x => x != null && isFinite(x));
    const w = opt.w || 58, h = opt.h || 26;
    if (v.length < 2) return `<svg width="${w}" height="${h}"></svg>`;
    const hi = Math.max(...v), lo = Math.min(...v);
    const rg = hi - lo || 1;
    const pts = v.map((x, i) => [i / (v.length - 1) * (w - 2) + 1, h - 3 - ((x - lo) / rg) * (h - 6)]);
    const c = v[v.length - 1] >= v[0] ? '#ff5b5b' : '#1fc98a';
    const d = pathFrom(pts);
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="${NS}">
      <path d="${d}L${(w - 1)} ${h}L1 ${h}Z" fill="${c}" opacity=".1"/>
      <path d="${d}" fill="none" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  };

  /* ============================================================
     环形图（持仓占比）
     ============================================================ */
  C.donut = function (el, segs, opt) {
    opt = opt || {};
    const size = opt.size || 118, r = size / 2 - 9, cx = size / 2, cy = size / 2;
    const total = segs.reduce((a, b) => a + b.value, 0) || 1;
    let acc = -Math.PI / 2;
    const s = [`<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="${NS}">`];
    s.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="11"/>`);
    segs.forEach(sg => {
      const ang = (sg.value / total) * Math.PI * 2;
      if (ang <= 0.0001) return;
      const a1 = acc, a2 = acc + ang;
      const large = ang > Math.PI ? 1 : 0;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      acc = a2;
      s.push(`<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}"
        fill="none" stroke="${sg.color}" stroke-width="11" stroke-linecap="round" opacity=".92"/>`);
    });
    s.push(`</svg>`);
    el.innerHTML = s.join('');
  };

  /* ============================================================
     雷达图（五维评分）
     ============================================================ */
  C.radar = function (el, axes, opt) {
    opt = opt || {};
    const size = opt.size || 132, cx = size / 2, cy = size / 2, R = size / 2 - 22;
    const n = axes.length;
    const pt = (i, v) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v];
    };
    const line = 'rgba(255,255,255,.12)', gold = col(el, '--gold'), accent = col(el, '--accent');
    const s = [`<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="${NS}">`];
    [0.25, 0.5, 0.75, 1].forEach(k => {
      const p = axes.map((_, i) => pt(i, k).map(v => v.toFixed(1)).join(',')).join(' ');
      s.push(`<polygon points="${p}" fill="none" stroke="${line}" stroke-width=".7"/>`);
    });
    axes.forEach((_, i) => {
      const [x, y] = pt(i, 1);
      s.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${line}" stroke-width=".7"/>`);
    });
    const poly = axes.map((a, i) => pt(i, Math.max(0.06, Math.min(1, (a.value || 0) / 100))).map(v => v.toFixed(1)).join(' '));
    s.push(`<polygon points="${poly}" fill="${accent}" fill-opacity=".2" stroke="${accent}" stroke-width="1.3" stroke-linejoin="round"/>`);
    axes.forEach((a, i) => {
      const [x, y] = pt(i, Math.max(0.06, Math.min(1, (a.value || 0) / 100)));
      s.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="${gold}"/>`);
      const [lx, ly] = pt(i, 1.19);
      s.push(`<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" fill="${col(el, '--txt-2')}" font-size="8.5" text-anchor="middle">${esc(a.label)}</text>`);
    });
    s.push(`</svg>`);
    el.innerHTML = s.join('');
  };
})(C);
