/* ============================================================
   老胡知识库 · 主程序
   ============================================================ */
(function () {
  'use strict';
  const { api, store: Store, fmt: F, esc, n } = GY;
  const A = (window.APP = {});
  const $ = s => document.querySelector(s);

  /* ---------------- 图标 ---------------- */
  const ICONS = {
    bars: '<path d="M5 20V10M10 20V4M15 20v-7M20 20V7"/>',
    home: '<path d="M4 11.2L12 4.5l8 6.7"/><path d="M6.2 9.6V19a.9.9 0 00.9.9h9.8a.9.9 0 00.9-.9V9.6"/><path d="M10.2 19.9v-5.2h3.6v5.2"/>',
    mic: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.4 11.4a6.6 6.6 0 0013.2 0M12 18v3.2M9 21.2h6"/>',
    star: '<path d="M12 3.5l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17.3l-5.38 2.85 1.03-6L3.3 9.9l6-.9z"/>',
    starOn: '<path d="M12 3.5l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17.3l-5.38 2.85 1.03-6L3.3 9.9l6-.9z" fill="currentColor"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5V5.5z"/><path d="M20 18v3H6.5A2.5 2.5 0 014 18.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M20 20l-4.4-4.4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    refresh: '<path d="M20.5 12a8.5 8.5 0 10-2.8 6.3"/><path d="M20.5 4.5v6h-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 13.2h9.2L17.5 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.6M12 7.6v.7"/>',
    ext: '<path d="M14.5 4.5h5v5M19.5 4.5l-7.6 7.6"/><path d="M18 14v5.5H4.5V6H10"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>',
    chart: '<path d="M4 18.5l4.5-5.5 3.2 3 4-7.2L20 15"/><path d="M4 21h16"/>',
    flame: '<path d="M11 3.2l1.55 4.35L16.9 9.1l-4.35 1.55L11 15l-1.55-4.35L5.1 9.1l4.35-1.55z"/><path d="M17.4 14.1l.75 2.05 2.05.75-2.05.75-.75 2.05-.75-2.05-2.05-.75 2.05-.75z"/>',
    wallet: '<rect x="3.5" y="6.5" width="17" height="12" rx="2.6"/><path d="M15 12.5h3.2"/>',
    note: '<path d="M5 4.5h11l3.5 3.5v11.5H5z"/><path d="M8.5 9.5h7M8.5 13h7M8.5 16.5h4"/>',
    sort: '<path d="M7 4v16M7 20l-3.2-3.2M17 20V4M17 4l3.2 3.2"/>',
    shield: '<path d="M12 3.2l7 2.6v5.6c0 4.4-2.9 7.6-7 9.4-4.1-1.8-7-5-7-9.4V5.8z"/>',
    cfg: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.2v2.3M12 18.5v2.3M4.9 7.5l2 1.15M17.1 15.35l2 1.15M4.9 16.5l2-1.15M17.1 8.65l2-1.15"/>',
    chevDown: '<path d="M6 9.5l6 6 6-6"/>'
  };
  function ic(name, size) {
    size = size || 22;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  /* ---------------- 常量 ---------------- */
  const IDX_GROUPS = {
    cn: [
      { s: '1.000001', n: '上证指数' }, { s: '0.399001', n: '深证成指' }, { s: '0.399006', n: '创业板指' },
      { s: '1.000688', n: '科创50' }, { s: '1.000300', n: '沪深300' }, { s: '0.899050', n: '北证50' }
    ],
    ap: [
      { s: '100.HSI', n: '恒生指数' }, { s: '100.HSTECH', n: '恒生科技' }, { s: '100.N225', n: '日经225' },
      { s: '100.KS11', n: '韩国KOSPI' }, { s: '100.TWII', n: '台湾加权' }, { s: '100.SENSEX', n: '印度SENSEX' },
      { s: '100.AS51', n: '澳洲标普200' }
    ],
    eu: [
      { s: '100.NDX', n: '纳斯达克' }, { s: '100.SPX', n: '标普500' }, { s: '100.DJIA', n: '道琼斯' },
      { s: '100.GDAXI', n: '德国DAX' }, { s: '100.FTSE', n: '英国富时100' }, { s: '100.FCHI', n: '法国CAC40' },
      { s: '100.SX5E', n: '欧洲斯托克50' }, { s: '100.BVSP', n: '巴西BOVESPA' }
    ]
  };
  const RANK_TABS = [
    { k: 'up', n: '涨幅', fid: 'f3', po: 1, fs: 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23' },
    { k: 'down', n: '跌幅', fid: 'f3', po: 0, fs: 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23' },
    { k: 'amt', n: '成交额', fid: 'f6', po: 1, fs: 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23' },
    { k: 'turn', n: '换手', fid: 'f8', po: 1, fs: 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23' },
    { k: 'main', n: '主力', fid: 'f62', po: 1, fs: 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23' },
    { k: 'hk', n: '港股', fid: 'f3', po: 1, fs: 'm:116+t:3,m:116+t:4', onlyHk: 1 },
    { k: 'us', n: '美股', fid: 'f3', po: 1, fs: 'm:105,m:106,m:107', onlyUs: 1 }
  ];
  const SECS = [
    { id: 'history', name: '历史', sub: '中国史 · 世界史 · 金融史', icon: 'clock' },
    { id: 'economy', name: '经济', sub: '宏观 · 微观 · 金融', icon: 'chart' },
    { id: 'culture', name: '文化', sub: '思想 · 心理 · 艺术 · 生活', icon: 'book' },
    { id: 'masters', name: '大师', sub: '投资大师的完整策略档案', icon: 'flame' },
    { id: 'books', name: '书单', sub: '经典著作 · 直达阅读与购买', icon: 'note' }
  ];
  const PEOPLE = window.KB_PEOPLE || [];
  const KB = {
    history: (window.KB_HISTORY || []).concat((window.KB_EXTRA || []).filter(a => a.sec === 'history')),
    economy: (window.KB_ECONOMY || []).concat((window.KB_EXTRA || []).filter(a => a.sec === 'economy')),
    culture: (window.KB_CULTURE || []).concat((window.KB_EXTRA || []).filter(a => a.sec === 'culture')),
    masters: PEOPLE.filter(a => a.sec === 'masters'),
    books: PEOPLE.filter(a => a.sec === 'books')
  };
  const KB_ALL = SECS.reduce((all, s) => all.concat(KB[s.id] || []), []);
  const KB_MAP = {};
  KB_ALL.forEach(a => { KB_MAP[a.id] = a; });
  const HOT = [
    { secid: '1.600519', name: '贵州茅台', code: '600519' },
    { secid: '0.300750', name: '宁德时代', code: '300750' },
    { secid: '0.002594', name: '比亚迪', code: '002594' },
    { secid: '1.601318', name: '中国平安', code: '601318' },
    { secid: '1.510300', name: '沪深300ETF', code: '510300' },
    { secid: '116.00700', name: '腾讯控股', code: '00700' },
    { secid: '105.AAPL', name: '苹果', code: 'AAPL' },
    { secid: '105.NVDA', name: '英伟达', code: 'NVDA' }
  ];
  const VER = '1.0.0';

  /* ---------------- 状态 ---------------- */
  const S = { gen: 0, timers: [], view: '', idxTab: 'cn', rankTab: 'up', watchTab: 'watch', stock: null, kbSec: 'history' };

  /* ---------------- 设置 ---------------- */
  const MQ_LIGHT = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  function resolveTheme() {
    const t = (Store.d.set && Store.d.set.theme) || 'auto';
    if (t === 'auto') return (MQ_LIGHT && MQ_LIGHT.matches) ? 'light' : 'dark';
    return t;
  }
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', resolveTheme());
  }
  function applySettings() {
    const us = Store.d.set.color === 'us';
    document.body.classList.toggle('green-up', us);
    document.body.dataset.color = us ? 'us' : 'cn';
    document.documentElement.classList.toggle('fs-lg', Store.d.set.fs === 'lg');
    applyTheme();
  }

  /* ---------------- 提示 ---------------- */
  let toastTimer = null;
  function toast(msg, ms) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), ms || 1800);
  }

  /* ---------------- 语音输入（iOS Safari 支持 SpeechRecognition） ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function micBtn(id) {
    if (!SR) return '';
    return `<button class="mic" type="button" data-act="voice" data-target="${id}" aria-label="语音输入">${ic('mic', 18)}</button>`;
  }
  function startVoice(btn) {
    const id = btn.dataset.target;
    const target = document.getElementById(id);
    if (!target) return;
    if (btn.classList.contains('rec')) { try { btn._sr && btn._sr.stop(); } catch (e) { } return; }
    const sr = new SR();
    sr.lang = 'zh-CN'; sr.interimResults = true; sr.continuous = false;
    btn._sr = sr;
    btn.classList.add('rec');
    const base = target.value || '';
    sr.onresult = e => {
      let txt = '';
      for (let i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
      target.value = base + txt;
      target.dispatchEvent(new Event('input', { bubbles: true }));
    };
    sr.onerror = () => { btn.classList.remove('rec'); toast('语音识别失败，请检查麦克风权限'); };
    sr.onend = () => btn.classList.remove('rec');
    try { sr.start(); toast('请开始说话…'); } catch (e) { btn.classList.remove('rec'); }
  }
  function attachMic(wrap) {
    // 给容器内所有 textarea 自动加一个悬浮麦克风按钮
    (wrap || document).querySelectorAll('textarea.input, #chatInput').forEach(ta => {
      if (!ta.id || ta.parentNode.querySelector('.mic[data-target="' + ta.id + '"]')) return;
      const holder = ta.parentNode;
      holder.style.position = holder.style.position || 'relative';
      holder.insertAdjacentHTML('beforeend', micBtn(ta.id));
    });
  }

  /* ---------------- 弹层 ---------------- */
  function openSheet(html) {
    const w = $('#sheet');
    w.innerHTML = `<div class="sheet-bg" data-act="sheetClose"></div><div class="sheet"><div class="sheet-grip"></div>${html}</div>`;
    w.hidden = false;
    attachMic(w);
    return w.querySelector('.sheet');
  }
  function closeSheet() { const w = $('#sheet'); w.hidden = true; w.innerHTML = ''; }

  /* ---------------- 轻量 Markdown ---------------- */
  function md(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    let out = '', list = null, tbuf = null, firstRow = true;
    const bold = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const closeList = () => { if (list) { out += `</${list}>`; list = null; } };
    const closeTable = () => {
      if (tbuf) { out += '</tbody></table>'; tbuf = null; firstRow = true; }
    };
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const line = raw.trim();
      if (!line) { closeList(); closeTable(); continue; }
      if (/^#{2,3}\s/.test(line)) { closeList(); closeTable(); out += `<h3>${bold(line.replace(/^#{2,3}\s/, ''))}</h3>`; continue; }
      if (/^>/.test(line)) { closeList(); closeTable(); out += `<blockquote>${bold(line.replace(/^>\s?/, ''))}</blockquote>`; continue; }
      if (/^\|/.test(line)) {
        closeList();
        const cells = line.split('|').slice(1, -1).map(x => x.trim());
        if (/^[-:\s|]+$/.test(line)) { continue; }
        if (!tbuf) { tbuf = 1; out += '<table class="fin-tbl"><thead><tr>' + cells.map(c => `<th>${bold(c)}</th>`).join('') + '</tr></thead><tbody>'; firstRow = false; continue; }
        out += '<tr>' + cells.map(c => `<td>${bold(c)}</td>`).join('') + '</tr>';
        continue;
      }
      closeTable();
      if (/^-\s/.test(line)) {
        if (list !== 'ul') { closeList(); out += '<ul>'; list = 'ul'; }
        out += `<li>${bold(line.replace(/^-\s/, ''))}</li>`;
        continue;
      }
      if (/^\d+\.\s/.test(line)) {
        if (list !== 'ol') { closeList(); out += '<ol>'; list = 'ol'; }
        out += `<li>${bold(line.replace(/^\d+\.\s/, ''))}</li>`;
        continue;
      }
      closeList();
      out += `<p>${bold(line)}</p>`;
    }
    closeList(); closeTable();
    return out;
  }

  /* ---------------- 通用片段 ---------------- */
  function topbar(title, opt) {
    opt = opt || {};
    const left = opt.back ? `<button class="tb-btn plain" data-act="back" aria-label="返回">${ic('back', 21)}</button>` : '';
    const right = opt.right || `<button class="tb-btn" data-act="search" aria-label="搜索">${ic('search', 19)}</button>`;
    return `<div class="topbar"><div class="topbar-in">${left}<div class="tb-title">${esc(title)}</div>${right}</div>${opt.sub ? `<div class="tb-sub">${opt.sub}</div>` : ''}</div>`;
  }
  function tabbar(active) {
    const tabs = [
      { k: 'home', n: '首页', i: 'home' },
      { k: 'market', n: '行情', i: 'bars' },
      { k: 'watch', n: '自选', i: 'star' },
      { k: 'know', n: '知识', i: 'book' },
      { k: 'me', n: '我的', i: 'user' }
    ];
    return tabs.map(t => `<button class="tab ${active === t.k ? 'on' : ''}" data-act="go" data-to="${t.k}">` +
      `<span class="tab-ico">${ic(t.i, 22)}</span><span>${t.n}</span></button>`).join('');
  }
  function pctPill(v) {
    const c = F.cls(v);
    return `<span class="pill ${c}">${F.pct(v)}</span>`;
  }
  function mkTag(mk) {
    const map = { a: ['A股', 'a'], hk: ['港股', 'hk'], us: ['美股', 'us'], idx: ['指数', ''] };
    const m = map[mk] || ['A股', 'a'];
    return `<span class="qtag ${m[1]}">${m[0]}</span>`;
  }
  function emptyBox(t, s, ico) {
    return `<div class="empty"><div class="ico">${ic(ico || 'info', 34)}</div><div class="empty-t">${esc(t)}</div><div class="empty-s">${esc(s || '')}</div></div>`;
  }
  function skelList(n2) {
    let h = '';
    for (let i = 0; i < (n2 || 4); i++) h += `<div class="card" style="margin-bottom:8px"><div class="skel skel-line" style="width:60%"></div><div class="skel skel-line" style="width:38%;margin-bottom:0"></div></div>`;
    return h;
  }

  /* ============================================================
     路由
     ============================================================ */
  function parseHash() {
    const h = (location.hash || '#/market').replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    return { seg: parts[0] || 'market', parts, param: parts.slice(1).join('/') };
  }
  function go(to) {
    if (location.hash === '#/' + to) return;
    location.hash = '#/' + to;
  }
  function clearTimers() { S.timers.forEach(t => clearInterval(t)); S.timers = []; }

  function route() {
    const r = parseHash();
    S.gen++;
    clearTimers();
    // 只有真正换页才回到顶部；页内重渲染（切换主题/字号等）保留滚动位置
    const sameHash = S.lastHash === location.hash;
    S.lastHash = location.hash;
    if (!sameHash) window.scrollTo(0, 0);
    closeChat();
    closeSearch();
    const sh0 = document.getElementById('sheet');
    if (sh0 && !sh0.hidden) closeSheet();
    window.scrollTo(0, 0);
    document.getElementById('app').hidden = false;
    document.getElementById('tabbar').hidden = false;

    const sub = r.seg === 's' || r.seg === 'article' || r.seg === 'notes' || r.seg === 'note' || (r.seg === 'know' && r.parts[1]);
    if (r.seg === 'market') return viewMarket();
    if (r.seg === 'home') return viewHome();
    if (r.seg === 'shelf') return viewShelf();
    if (r.seg === 'company') return viewCompany();
    if (r.seg === 'screen') return viewScreener();
    if (r.seg === 'terms') {
      const m = String(location.hash).match(/[?&]q=([^&]*)/);
      return viewTerms(null, m ? decodeURIComponent(m[1]) : '');
    }
    if (r.seg === 'watch') return viewWatch();
    if (r.seg === 'know') {
      if (r.parts[1]) return viewSection(r.parts[1]);
      return viewKnow();
    }
    if (r.seg === 'me') return viewMe();
    if (r.seg === 's') return viewStock(r.parts[1]);
    if (r.seg === 'article') return viewArticle(r.parts[1]);
    if (r.seg === 'notes') return viewNotes();
    if (r.seg === 'note') return viewNote(r.parts[1]);
    return viewMarket();
  }

  const LOGO = `<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
    <defs><linearGradient id="slgg" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#c9963f"/><stop offset="1" stop-color="#f2d59a"/></linearGradient></defs>
    <rect x="1" y="1" width="62" height="62" rx="15" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.14)"/>
    <path d="M12 43 L23 31 L31 37 L45 19" fill="none" stroke="url(#slgg)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="45" cy="19" r="3.4" fill="#f2d59a"/>
    <rect x="17" y="45" width="4" height="6" rx="1.4" fill="#4c8dff"/>
    <rect x="27" y="42" width="4" height="9" rx="1.4" fill="#4c8dff" opacity=".7"/>
    <rect x="37" y="39" width="4" height="12" rx="1.4" fill="#4c8dff" opacity=".45"/>
  </svg>`;

  function sidebarHTML(active) {
    const nav = [
      { k: 'home', n: '首页', i: 'home' },
      { k: 'market', n: '行情', i: 'bars' },
      { k: 'watch', n: '自选与持仓', i: 'star' },
      { k: 'know', n: '知识库', i: 'book' },
      { k: 'me', n: '我的', i: 'user' }
    ];
    return `<div class="sb-brand"><span class="sb-logo">${LOGO}</span>
        <div><div class="sb-name">老胡知识库</div><div class="sb-sub">个人股票研究</div></div></div>
      ${nav.map(t => `<div class="sb-item ${active === t.k ? 'on' : ''}" data-act="go" data-to="${t.k}" role="button">
        <span class="sb-ico">${ic(t.i, 20)}</span><span>${t.n}</span></div>`).join('')}
      <div class="sb-item" data-act="aiChat" role="button"><span class="sb-ico">${ic('flame', 20)}</span><span>AI 研究助手</span></div>
      <div class="sb-item" data-act="search" role="button"><span class="sb-ico">${ic('search', 20)}</span><span>搜索股票 / 公司</span></div>
      <div class="sb-foot">v${VER} · 数据来自东方财富<br>仅供个人研究，不构成投资建议</div>`;
  }

  function paint(html, activeTab, hideTab) {
    document.getElementById('app').innerHTML = html;
    const tb = document.getElementById('tabbar');
    if (hideTab) { tb.hidden = true; tb.innerHTML = ''; }
    else { tb.hidden = false; tb.innerHTML = tabbar(activeTab); }
    document.body.classList.toggle('no-tab', !!hideTab);
    const sb = document.getElementById('sidebar');
    if (sb) sb.innerHTML = sidebarHTML(activeTab);
    let fab = document.getElementById('aiFab');
    if (!fab) {
      fab = document.createElement('button');
      fab.id = 'aiFab';
      fab.className = 'fab';
      fab.setAttribute('data-act', 'aiChat');
      fab.setAttribute('aria-label', 'AI 研究助手');
      document.body.appendChild(fab);
    }
    fab.innerHTML = `${ic('flame', 24)}<i class="spark"></i>`;
  }

  /* ============================================================
     首页：关注公司动向 + 推荐阅读
     ============================================================ */
  const REC_WHY = { watch: '你关注的公司', ind: '与关注行业相关', favsec: '你常读的板块', fresh: '补充盲区（换换口味）', new: '未读' };

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 13) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }
  function marketStatus() {
    const d = new Date();
    const wd = d.getDay();
    if (wd === 0 || wd === 6) return '周末休市';
    const m = d.getHours() * 60 + d.getMinutes();
    if (m >= 555 && m <= 690) return '交易中（上午）';
    if (m >= 780 && m <= 900) return '交易中（下午）';
    if (m < 555) return '开盘前';
    return '已收盘';
  }

  // 轻量推荐：可解释、带反茧房配额
  function recommend(limit) {
    limit = limit || 3;
    const read = Store.d.art || {};
    const favs = new Set(Store.d.fav || []);
    const watchCodes = new Set((Store.d.watch || []).map(w => w.code));
    const inds = S.homeInds || new Set();
    const readIds = Object.keys(read);
    const secCount = {};
    readIds.forEach(id => { const a = KB_MAP[id]; if (a) secCount[a.sec] = (secCount[a.sec] || 0) + 1; });
    const total = readIds.length || 1;

    const scored = KB_ALL.map(a => {
      let s = Math.random() * 1.3;   // 探索抖动：避免每次都一样
      let why = 'new';
      if (a.stocks && a.stocks.some(x => watchCodes.has(x.code))) { s += 5; why = 'watch'; }
      else if (a.ind && a.ind.some(i => inds.has(i))) { s += 3.4; why = 'ind'; }
      else if ((secCount[a.sec] || 0) / total > 0.4) { s -= 2.6; }          // 茧房抑制
      if (read[a.id]) s -= 6;
      if (favs.has(a.id)) s += 1.4;
      return { a, s, why };
    }).sort((x, y) => y.s - x.s);

    const out = [];
    // 前 limit-1 条按分数取（去重板块，避免全是一个板块）
    const usedSec = {};
    for (const it of scored) {
      if (out.length >= limit - 1) break;
      if ((usedSec[it.a.sec] || 0) >= 2) continue;
      usedSec[it.a.sec] = (usedSec[it.a.sec] || 0) + 1;
      out.push(it);
    }
    // 强制 1 条"补充盲区"：读得最少的板块里随机一条
    const secs = ['history', 'economy', 'culture'];
    secs.sort((x, y) => (secCount[x] || 0) - (secCount[y] || 0));
    const blindSec = secs[0];
    const blindPool0 = KB[blindSec].filter(a => !read[a.id] && !out.some(o => o.a.id === a.id));
    // 尽量挑一个"还没出现过板块"的，避免盲区条目与前面重复
    const notUsed = blindPool0.filter(a => !out.some(o => o.a.sec === a.sec));
    const blindPool = notUsed.length ? notUsed : blindPool0;
    if (blindPool.length) {
      const pick = blindPool[Math.floor(Math.random() * blindPool.length)];
      out.push({ a: pick, s: 0, why: 'fresh' });
    }
    return out;
  }

  async function viewHome() {
    const gen = S.gen;
    const d = new Date();
    const dateStr = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 周' + '日一二三四五六'[d.getDay()];
    const wcount = (Store.d.watch || []).length;
    const readCount = Object.keys(Store.d.art || {}).length;
    paint(topbar('老胡知识库', {
      sub: `<span>个人研究主页</span><span class="sp"></span><span class="dim3">${esc(marketStatus())}</span>`,
      right: `<button class="tb-btn" data-act="search">${ic('search', 19)}</button><button class="tb-btn" data-act="refresh">${ic('refresh', 19)}</button>`
    }) + `<div class="view home-grid">
        <div class="home-hero g-span">
          <div class="hh-date">${esc(dateStr)}</div>
          <div class="hh-title">${greeting()}，<span>老胡</span></div>
          <div class="hh-sub">今天先看你自己关注的公司有没有动静，再换几篇没读过的内容。</div>
          <div class="hh-stats">
            <span class="hh-pill">关注 <b>${wcount}</b> 家</span>
            <span class="hh-pill">已读 <b>${readCount}</b> 篇</span>
            <span class="hh-pill">知识库 <b>${KB_ALL.length}</b> 篇</span>
          </div>
        </div>

        <div class="sect g-span">
          <div class="idx-rail" id="homeIdx">${[1, 2, 3].map(() => `<div class="idx"><div class="skel skel-line" style="width:60px"></div><div class="skel" style="height:20px;width:80px;margin:6px 0"></div><div class="skel skel-line" style="width:46px;margin:0"></div></div>`).join('')}</div>
        </div>

        <div class="sect g-span">
          <div class="row" style="gap:10px;align-items:stretch">
            <button class="card tap" style="flex:1;padding:15px 8px;text-align:center" data-act="qccOpen">
              <div style="display:flex;justify-content:center;color:var(--gold)">${ic('search', 22)}</div>
              <div class="fs12 b6" style="margin-top:7px">企业查询</div>
              <div class="fs10 dim3" style="margin-top:2px">工商·董监高</div>
            </button>
            <button class="card tap" style="flex:1;padding:15px 8px;text-align:center" data-act="shelfOpen">
              <div style="display:flex;justify-content:center;color:var(--violet)">${ic('book', 22)}</div>
              <div class="fs12 b6" style="margin-top:7px">我的书架</div>
              <div class="fs10 dim3" style="margin-top:2px">站内阅读</div>
            </button>
            
            <button class="card tap" style="flex:1;padding:15px 8px;text-align:center" data-act="cloudOpen">
              <div style="display:flex;justify-content:center;color:var(--accent)">${ic('cfg', 22)}</div>
              <div class="fs12 b6" style="margin-top:7px">云端 / 报告</div>
              <div class="fs10 dim3" style="margin-top:2px">同步·AI 日报</div>
            </button>
            <button class="card tap" style="flex:1;padding:15px 8px;text-align:center" data-act="notes">
              <div style="display:flex;justify-content:center;color:var(--txt-2)">${ic('note', 22)}</div>
              <div class="fs12 b6" style="margin-top:7px">我的笔记</div>
              <div class="fs10 dim3" style="margin-top:2px">${Store.d.notes.length} 篇</div>
            </button>
          </div>
        </div>

        <div class="sect">
          <div class="sect-hd"><div class="sect-t">我的关注 · 最新动向</div>
            <div class="sect-x" data-act="go" data-to="watch">全部自选 ${ic('right', 13)}</div></div>
          <div id="feedBox">${skelList(3)}</div>
        </div>

        <div class="sect">
          <div class="sect-hd"><div class="sect-t">为你推荐</div><div class="sect-x">按阅读记录挑选</div></div>
          <div id="recBox"></div>
        </div>

        <div class="sect g-span">
          <div class="sect-hd"><div class="sect-t">市场要闻</div><div class="sect-x">东方财富</div></div>
          <div id="homeNews">${skelList(2)}</div>
        </div>
      </div>`, 'home');

    loadHomeIdx(gen);
    loadFeed(gen);
    renderRecs();
    loadHomeNews(gen);
    if (Store.d.set.auto) S.timers.push(setInterval(() => {
      if (!document.hidden && parseHash().seg === 'home') { loadHomeIdx(gen); loadFeed(gen, true); }
    }, 30000));
  }

  async function loadHomeIdx(gen) {
    try {
      const g = IDX_GROUPS.cn.slice(0, 4);
      const list = await api.quotes(g.map(x => x.s));
      if (gen !== S.gen) return;
      const box = $('#homeIdx'); if (!box) return;
      const byId = {}; list.forEach(q => { byId[q.secid] = q; });
      box.innerHTML = g.map(x => {
        const q = byId[x.s] || {}; const c = F.cls(q.pct);
        return `<div class="idx ${c}"><div class="idx-n">${esc(x.n)}</div>
          <div class="idx-p ${c} num">${q.price == null ? '—' : q.price.toFixed(2)}</div>
          <div class="idx-c ${c} num"><span>${F.chg(q.chg)}</span><span>${F.pct(q.pct)}</span></div></div>`;
      }).join('');
    } catch (e) { }
  }

  async function loadFeed(gen, silent) {
    const box = $('#feedBox'); if (!box) return;
    const w = (Store.d.watch || []).slice(0, 5);
    if (!w.length) {
      box.innerHTML = `<div class="feed"><div style="padding:18px 16px">
          <div class="fs13 dim" style="line-height:1.7">还没有关注任何公司。关注后，这里会自动显示它们的价格变化与最新公告。</div>
          <div class="row mt12" style="flex-wrap:wrap;gap:8px">
            ${HOT.slice(0, 5).map(h => `<button class="chip" data-act="addHot" data-s="${h.secid}" data-n="${esc(h.name)}" data-c="${h.code}">+ ${esc(h.name)}</button>`).join('')}
          </div></div></div>`;
      return;
    }
    try {
      const qs = await api.quotes(w.map(x => x.secid));
      if (gen !== S.gen) return;
      const byId = {}; qs.forEach(q => { byId[q.secid] = q; });
      // 行业标签（仅首次取，用于推荐）+ 最新公告（前 4 只，减少请求）
      const inds = new Set();
      const annMap = {};
      const needInd = !S.homeInds;
      await Promise.all(w.slice(0, 4).map(async x => {
        if (needInd) {
          try {
            const q = await api.quote(x.secid);
            if (q && q.industry) String(q.industry).split(/[、,，/]/).forEach(t => inds.add(t.trim()));
          } catch (e) { }
        }
        try {
          const a = await api.anns(x.code);
          if (a && a.length) annMap[x.secid] = a[0];
        } catch (e) { }
      }));
      if (needInd) S.homeInds = inds;
      if (gen !== S.gen) return;
      box.innerHTML = `<div class="feed">${w.map(x => {
        const q = byId[x.secid] || {}; const c = F.cls(q.pct);
        const an = annMap[x.secid];
        const move = an
          ? `<span class="fr-tag">公告</span>${esc(String(an.title || '').replace(/^[^:：]*[:：]/, '').slice(0, 46))}<span class="dim3"> · ${esc(an.date)}</span>`
          : `<span class="dim3">暂无新公告</span> · 成交 ${F.amt(q.amount)}`;
        return `<div class="feed-row" data-act="stock" data-s="${x.secid}" data-n="${esc(x.name)}" data-c="${esc(x.code)}">
          <div class="fr-left">
            <div class="fr-name">${esc(q.name || x.name)} ${mkTag(x.mk || GY.marketOf(x.secid))}</div>
            <div class="fr-move">${move}</div>
          </div>
          <div class="fr-right"><div class="fr-px ${c}">${q.price == null ? '—' : q.price.toFixed(2)}</div>
            <div class="fr-pc ${c}">${F.pct(q.pct)}</div></div>
        </div>`;
      }).join('')}</div>`;
      if (!silent) renderRecs();
    } catch (e) {
      if (gen === S.gen) box.innerHTML = `<div class="feed"><div style="padding:16px" class="fs12 dim3">关注数据加载失败，稍后重试</div></div>`;
    }
  }

  function renderRecs() {
    const box = $('#recBox'); if (!box) return;
    const list = recommend(3);
    if (!list.length) { box.innerHTML = emptyBox('知识库已全部读完', '厉害，可以去"知识"里重读经典'); return; }
    box.innerHTML = list.map((it, i) => {
      const a = it.a;
      const whyCls = it.why === 'fresh' ? 'explore' : (it.why === 'ind' || it.why === 'watch') ? 'ind' : '';
      return `<div class="rec" data-act="article" data-id="${a.id}">
        <div class="rec-idx">${i + 1}</div>
        <div class="rec-body">
          <div class="rec-t">${esc(a.t)}</div>
          <div class="rec-b">${esc(a.brief)}</div>
          <span class="rec-why ${whyCls}">${REC_WHY[it.why] || '推荐'} · ${(SECS.find(s => s.id === a.sec) || {}).name || ''}</span>
        </div>
      </div>`;
    }).join('') + `<div class="fs11 dim3" style="padding:2px 4px 0;line-height:1.6">推荐只依据你的关注与阅读记录，并强制保留一条"补充盲区"，避免越读越窄。</div>`;
  }

  async function loadHomeNews(gen) {
    try {
      const list = await api.marketNews(345);
      if (gen !== S.gen) return;
      const box = $('#homeNews'); if (!box) return;
      box.innerHTML = list.slice(0, 5).map(a => `<a class="li" href="${esc(a.url)}" target="_blank" rel="noopener">
        <div style="flex:1;min-width:0"><div class="li-t" style="font-size:14px;line-height:1.5">${esc(a.title)}</div>
        <div class="li-s mt4">${esc(a.media || '')} · ${esc(String(a.date || '').slice(5, 16))}</div></div>
        <div class="li-arrow">${ic('ext', 15)}</div></a>`).join('');
    } catch (e) { }
  }

  /* ============================================================
     行情页
     ============================================================ */
  async function viewMarket() {
    const gen = S.gen;
    paint(
      topbar('行情总览', {
        sub: `<span>行情 · 财务 · 资金流</span><span class="sp"></span><span data-live="mktTime" class="dim3"></span>`,
        right: `<button class="tb-btn" data-act="search">${ic('search', 19)}</button><button class="tb-btn" data-act="refresh">${ic('refresh', 19)}</button>`
      }) +
      `<div class="view market-grid">
        <div class="row g-span" style="gap:8px;overflow-x:auto;padding:0 2px 2px;scrollbar-width:none;margin-bottom:4px">
          <button class="chip" data-act="qccOpen">🏢 企业查询</button>
          <button class="chip" data-act="screenOpen">🎯 选股器</button>
          <button class="chip" data-act="go" data-to="watch">⭐ 我的自选</button>
          <button class="chip" data-act="go" data-to="know">📚 知识库</button>
          <button class="chip" data-act="shelfOpen">📖 书架</button>
        </div>
        <div class="sect g-span">
          <div class="seg mb8" data-act="idxTab">
            <button class="${S.idxTab === 'cn' ? 'on' : ''}" data-t="cn">A 股</button>
            <button class="${S.idxTab === 'ap' ? 'on' : ''}" data-t="ap">亚太 · 港</button>
            <button class="${S.idxTab === 'eu' ? 'on' : ''}" data-t="eu">欧美</button>
          </div>
          <div class="idx-rail" id="idxRail">${[1, 2, 3].map(() => `<div class="idx"><div class="skel skel-line" style="width:60px"></div><div class="skel" style="height:19px;width:78px;margin:6px 0"></div><div class="skel skel-line" style="width:44px;margin:0"></div></div>`).join('')}</div>
        </div>
        <div class="card mb12 g-span" id="breadthBox">${skelList(1)}</div>
        <div class="sect">
          <div class="sect-hd"><div class="sect-t">市场榜单</div><div class="sect-x" data-act="go" data-to="watch">我的自选 ${ic('right', 13)}</div></div>
          <div class="seg sm mb8" data-act="rankTab" id="rankSeg">
            ${RANK_TABS.map(t => `<button class="${S.rankTab === t.k ? 'on' : ''}" data-t="${t.k}">${t.n}</button>`).join('')}
          </div>
          <div class="card" id="rankBox" style="padding:4px 12px">${skelList(3)}</div>
        </div>
        <div class="sect">
          <div class="sect-hd"><div class="sect-t">行业板块</div><div class="sect-x">按涨幅排序</div></div>
          <div class="card" id="boardBox" style="padding:4px 12px">${skelList(2)}</div>
        </div>
        <div class="sect g-span">
          <div class="sect-hd"><div class="sect-t">市场要闻</div><div class="sect-x">东方财富</div></div>
          <div id="newsBox">${skelList(2)}</div>
        </div>
      </div>`, 'market');

    loadIndices(gen);
    loadBreadth(gen);
    loadRank(gen);
    loadBoards(gen);
    loadMarketNews(gen);
    if (Store.d.set.auto) S.timers.push(setInterval(() => { if (!document.hidden && parseHash().seg === 'market') loadIndices(gen); }, 20000));
  }

  async function loadIndices(gen) {
    try {
      const g = IDX_GROUPS[S.idxTab];
      const list = await api.quotes(g.map(x => x.s));
      if (gen !== S.gen) return;
      const box = $('#idxRail');
      if (!box) return;
      const byId = {};
      list.forEach(q => { byId[q.secid] = q; });
      box.innerHTML = g.map(x => {
        const q = byId[x.s] || {};
        const c = F.cls(q.pct);
        return `<div class="idx ${c}"><div class="idx-n">${esc(x.n)}</div>
          <div class="idx-p ${c} num">${q.price == null ? '—' : q.price.toFixed(2)}</div>
          <div class="idx-c ${c} num"><span>${F.chg(q.chg)}</span><span>${F.pct(q.pct)}</span></div></div>`;
      }).join('');
      const t = $('[data-live="mktTime"]');
      if (t) t.textContent = GY.hhmm(Date.now()) + ' 更新';
    } catch (e) { if (gen === S.gen) toast('行情加载失败，检查网络'); }
  }

  async function loadBreadth(gen) {
    try {
      const b = await api.breadth();
      if (gen !== S.gen) return;
      const box = $('#breadthBox');
      if (!box) return;
      const t = b.total || 1;
      const uw = (b.up / t) * 100, fw = (b.flat / t) * 100, dw = (b.down / t) * 100;
      box.innerHTML = `<div class="row mb8"><div class="sect-t">涨跌分布</div><div class="sp"></div>
          <div class="fs11 dim3">${b.date ? '数据日 ' + String(b.date).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3') : ''}</div></div>
        <div class="breadth-bar">
          <i style="width:${uw}%;background:var(--up)"></i><i style="width:${fw}%;background:rgba(255,255,255,.18)"></i><i style="width:${dw}%;background:var(--down)"></i>
        </div>
        <div class="breadth-lg">
          <span class="up num">↑ ${b.up} 家</span>
          <span class="dim3 num">平 ${b.flat}</span>
          <span class="down num">↓ ${b.down} 家</span>
        </div>
        <div class="sep"></div>
        <div class="g3 tc">
          <div><div class="fs11 dim3">涨停</div><div class="up b6 num" style="margin-top:2px">${b.limitUp}</div></div>
          <div><div class="fs11 dim3">跌停</div><div class="down b6 num" style="margin-top:2px">${b.limitDown}</div></div>
          <div><div class="fs11 dim3">总家数</div><div class="b6 num" style="margin-top:2px">${b.total}</div></div>
        </div>`;
    } catch (e) { }
  }

  async function loadRank(gen) {
    const tab = RANK_TABS.find(t => t.k === S.rankTab) || RANK_TABS[0];
    try {
      const r = await api.clist({ fs: tab.fs, fid: tab.fid, po: tab.po, pz: 15 });
      if (gen !== S.gen) return;
      const box = $('#rankBox');
      if (!box) return;
      if (!r.list.length) { box.innerHTML = emptyBox('暂无数据', '稍后重试'); return; }
      box.innerHTML = r.list.map((q, i) => {
        const c = F.cls(q.pct);
        const sub = tab.k === 'amt' ? '成交 ' + F.amt(q.amount) : tab.k === 'main' ? '主力 ' + F.amt(q.mainIn) : (q.industry || (q.amount ? '成交 ' + F.amt(q.amount) : GY.mkLabel(q.mk)));
        return `<div class="rank-row" data-act="stock" data-s="${q.secid}" data-n="${esc(q.name)}" data-c="${q.code}">
          <div class="rank-no ${i < 3 ? 'top' : ''}">${i + 1}</div>
          <div class="rank-n"><div class="rank-name">${esc(q.name)}</div><div class="rank-sub">${esc(q.code)} · ${esc(sub)}</div></div>
          <div class="num ${c} b6" style="font-size:13.5px">${q.price == null ? '—' : q.price.toFixed(2)}</div>
          ${pctPill(q.pct)}
        </div>`;
      }).join('');
    } catch (e) {
      console.error('[loadRank]', e);
      if (gen === S.gen) { const b = $('#rankBox'); if (b) b.innerHTML = emptyBox('榜单暂未取到', '网络波动，点右上角刷新重试'); }
    }
  }

  async function loadBoards(gen) {
    try {
      const list = await api.boards('f3');
      if (gen !== S.gen) return;
      const box = $('#boardBox');
      if (!box) return;
      box.innerHTML = list.slice(0, 8).map(b => {
        const c = F.cls(b.pct);
        return `<div class="rank-row">
          <div class="rank-n"><div class="rank-name">${esc(b.name)}</div>
            <div class="rank-sub">领涨 ${esc(b.leadName || '—')} ${b.leadPct != null ? F.pct(b.leadPct) : ''}</div></div>
          <div class="rank-sub nowrap" style="margin-right:6px">↑${b.up || 0} ↓${b.down || 0}</div>
          ${pctPill(b.pct)}
        </div>`;
      }).join('');
    } catch (e) { }
  }

  async function loadMarketNews(gen) {
    try {
      const list = await api.marketNews(345);
      if (gen !== S.gen) return;
      const box = $('#newsBox');
      if (!box) return;
      box.innerHTML = list.slice(0, 8).map(a => `<a class="li" href="${esc(a.url)}" target="_blank" rel="noopener">
          <div style="flex:1;min-width:0"><div class="li-t" style="font-size:14px;line-height:1.45">${esc(a.title)}</div>
          <div class="li-s">${esc(a.media || '')} · ${esc(String(a.date || '').slice(5, 16))}</div></div>
          <div class="li-arrow">${ic('ext', 15)}</div></a>`).join('');
    } catch (e) { }
  }

  /* ============================================================
     自选 / 持仓
     ============================================================ */
  async function viewWatch() {
    const gen = S.gen;
    applySettings();
    const isPos = S.watchTab === 'pos';
    paint(topbar('自选与持仓', {
      sub: `<span>${Store.d.watch.length} 只自选 · ${Store.d.pos.length} 笔持仓</span><span class="sp"></span><span class="dim3 fs11">本机保存</span>`,
      right: `<button class="tb-btn" data-act="search">${ic('search', 19)}</button><button class="tb-btn" data-act="refresh">${ic('refresh', 19)}</button>`
    }) +
      `<div class="view tight">
        <div class="seg mb12" data-act="watchTab">
          <button class="${!isPos ? 'on' : ''}" data-t="watch">自选股</button>
          <button class="${isPos ? 'on' : ''}" data-t="pos">我的持仓</button>
        </div>
        <div id="watchBody">${skelList(4)}</div>
        <div class="row" style="gap:8px;margin:-4px 0 12px">
          <button class="chip" data-act="search">🔍 搜索股票 / 公司</button>
          <button class="chip" data-act="posImport">📋 粘贴导入持仓</button>
        </div>
      </div>`, 'watch');

    if (isPos) loadPositions(gen); else loadWatch(gen);
    if (Store.d.set.auto) S.timers.push(setInterval(() => {
      if (!document.hidden && parseHash().seg === 'watch') { if (isPos) loadPositions(gen); else loadWatch(gen, true); }
    }, 20000));
  }

  async function loadWatch(gen, silent) {
    const body = $('#watchBody');
    if (!body) return;
    const w = Store.d.watch;
    if (!w.length) {
      body.innerHTML = emptyBox('还没有自选股', '点下方热门一键添加，或用右上角搜索任意 A 股 / 港股 / 美股') +
        `<div class="sect-t" style="padding:6px 4px 9px">热门股票</div>
         <div class="scroll-x" style="flex-wrap:wrap;overflow:visible;margin:0">
           ${HOT.map(h => `<button class="chip" data-act="addHot" data-s="${h.secid}" data-n="${esc(h.name)}" data-c="${h.code}">+ ${esc(h.name)}</button>`).join('')}
         </div>`;
      return;
    }
    try {
      const qs = await api.quotes(w.map(x => x.secid));
      if (gen !== S.gen) return;
      const byId = {};
      qs.forEach(q => { byId[q.secid] = q; });
      body.innerHTML = w.map(x => {
        const q = byId[x.secid] || {};
        const c = F.cls(q.pct);
        const pos = Store.posOf(x.secid);
        return `<div class="qrow" data-act="stock" data-s="${x.secid}" data-n="${esc(x.name || q.name || '')}" data-c="${esc(x.code)}" data-spark="${x.secid}">
          <div style="flex:1;min-width:0">
            <div class="qname">${esc(q.name || x.name)} ${mkTag(x.mk || GY.marketOf(x.secid))}</div>
            <div class="qcode">${esc(x.code)}${pos ? ` · 持仓 ${pos.shares} 股` : ''}</div>
          </div>
          <div class="spark-box" data-k="${x.secid}">${C.spark([1, 1.02, 1.01, 1.04, 1.03, 1.06])}</div>
          <div class="qprice"><div class="qp ${c} num">${q.price == null ? '—' : q.price.toFixed(2)}</div>
            <div class="qc ${c} num">${F.chg(q.chg)} ${F.pct(q.pct)}</div></div>
        </div>`;
      }).join('') +
        `<div class="mt16 tc"><button class="btn sm" data-act="search">${ic('search', 15)} 搜索添加标的</button></div>`;
      // 异步补 sparkline（最多 8 只）
      w.slice(0, 8).forEach(async x => {
        try {
          const k = await api.kline(x.secid, 101, 40);
          const box = body.querySelector(`[data-k="${x.secid}"]`);
          if (box && k.bars.length > 3) box.innerHTML = C.spark(k.bars.map(b => b.c));
        } catch (e) { }
      });
    } catch (e) {
      if (gen === S.gen) body.innerHTML = emptyBox('加载失败', '检查网络后下拉重试') +
        `<div class="mt12"><button class="btn" data-act="refresh">重试</button></div>`;
    }
  }

  async function loadPositions(gen) {
    const body = $('#watchBody');
    if (!body) return;
    const ps = Store.d.pos;
    if (!ps.length) {
      body.innerHTML = emptyBox('还没有持仓记录', '在自选股详情页底部可以录入成本价与股数，自动计算盈亏') +
        `<div class="btn-row mt12"><button class="btn primary" data-act="posImport">${ic('down', 15)} 粘贴导入持仓</button></div>`;
      return;
    }
    try {
      const qs = await api.quotes(ps.map(p => p.secid));
      if (gen !== S.gen) return;
      const byId = {};
      qs.forEach(q => { byId[q.secid] = q; });
      let mv = 0, cost = 0, dayPnl = 0, rows = '';
      const segs = [];
      const palette = ['#e6b566', '#4c8dff', '#a970ff', '#1fc98a', '#ff8a5b', '#5bc8ff', '#ff6fa5', '#8ad1a0'];
      ps.forEach((p, i) => {
        const q = byId[p.secid] || {};
        const price = q.price == null ? p.cost : q.price;
        const v = price * p.shares;
        const c = p.cost * p.shares;
        const pnl = v - c;
        const rate = c > 0 ? (pnl / c) * 100 : 0;
        const dp = (q.chg || 0) * p.shares;
        mv += v; cost += c; dayPnl += dp;
        segs.push({ value: v, color: palette[i % palette.length], name: p.name });
        const cls = pnl >= 0 ? 'up' : 'down';
        rows += `<div class="li" data-act="stock" data-s="${p.secid}" data-n="${esc(p.name)}" data-c="${esc(p.code)}">
          <div style="flex:1;min-width:0">
            <div class="li-t">${esc(p.name)} <span class="fs11 dim3">${esc(p.code)}</span></div>
            <div class="li-s">持仓 ${p.shares} 股 · 成本 ${p.cost.toFixed(2)} · 现价 ${price.toFixed(2)}</div>
          </div>
          <div class="tr" style="min-width:78px">
            <div class="num ${cls}" style="font-weight:600">${pnl >= 0 ? '+' : ''}${pnl.toFixed(0)}</div>
            <div class="num ${cls} fs11">${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%</div>
          </div>
        </div>`;
      });
      const pnl = mv - cost;
      const pct = cost > 0 ? (pnl / cost) * 100 : 0;
      const cls = pnl >= 0 ? 'up' : 'down';
      body.innerHTML = `<div class="card mb12">
          <div class="dim fs11">总市值</div>
          <div class="num b7" style="font-size:30px;letter-spacing:-.02em;margin-top:2px">${F.amt(mv)}</div>
          <div class="row mt8" style="gap:16px">
            <div><div class="dim3 fs11">浮动盈亏</div><div class="num ${cls} b6">${F.amt(pnl)}</div></div>
            <div><div class="dim3 fs11">收益率</div><div class="num ${cls} b6">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div></div>
            <div><div class="dim3 fs11">今日盈亏</div><div class="num ${F.cls(dayPnl)} b6">${F.amt(dayPnl)}</div></div>
          </div>
        </div>
        <div class="card mb12"><div class="row"><div style="flex:none" id="posDonut"></div>
          <div style="flex:1;min-width:0;padding-left:8px">
            ${ps.slice(0, 6).map((p, i) => {
        const q = byId[p.secid] || {};
        const v = (q.price == null ? p.cost : q.price) * p.shares;
        const w2 = mv > 0 ? (v / mv) * 100 : 0;
        return `<div class="row" style="padding:2.5px 0"><i style="width:7px;height:7px;border-radius:2px;background:${palette[i % palette.length]};flex:none"></i>
              <span class="fs11" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-left:5px">${esc(p.name)}</span>
              <span class="fs11 dim num">${w2.toFixed(1)}%</span></div>`;
      }).join('')}
          </div></div></div>
        ${rows}
        <div class="mt12"><button class="btn" data-act="search">${ic('plus', 15)} 添加持仓</button></div>`;
      const d = $('#posDonut');
      if (d) C.donut(d, segs, { size: 104 });
    } catch (e) {
      if (gen === S.gen) body.innerHTML = emptyBox('持仓加载失败', '检查网络后重试');
    }
  }

  /* ============================================================
     知识库首页
     ============================================================ */
  function viewKnow() {
    const favIds = Store.d.fav;
    const readIds = Object.keys(Store.d.art || {}).sort((a, b) => Store.d.art[b] - Store.d.art[a]);
    const latest = KB_ALL.slice(0, 6);
    paint(topbar('知识库', {
      sub: `<span>${KB_ALL.length} 篇结构化条目</span><span class="sp"></span><span class="dim3 fs11">离线可读</span>`,
      right: `<button class="tb-btn" data-act="kbSearch">${ic('search', 19)}</button>`
    }) +
      `<div class="view">
        <div class="row" style="gap:8px;overflow-x:auto;padding:0 2px 10px;scrollbar-width:none">
          <button class="chip" data-act="termsOpen">📖 术语词典</button>
          <button class="chip" data-act="shelfOpen">📖 我的书架</button>
          <button class="chip" data-act="favList">⭐ 收藏夹</button>
          <button class="chip" data-act="qccOpen">🏢 企业查询</button>
        </div>
        <div class="kb-hero mb12">
          <div class="kb-h1">研究底座 · 三个板块</div>
          <div class="kb-h2">把"看盘"升级为"研究"：历史给你周期感，经济给你判断力，文化给你纪律。</div>
          <div class="kb-cards">
            ${SECS.map(s => `<button class="kb-card" data-act="section" data-sec="${s.id}">
              <div class="ico">${ic(s.icon, 21)}</div>
              <div class="t">${s.name}</div><div class="c">${KB[s.id].length} 篇</div></button>`).join('')}
          </div>
        </div>
        ${favIds.length ? `<div class="sect">
          <div class="sect-hd"><div class="sect-t">我的收藏 <b>${favIds.length}</b></div></div>
          ${favIds.slice(0, 4).map(id => artRow(KB_MAP[id], true)).join('')}
        </div>` : ''}
        ${readIds.length ? `<div class="sect">
          <div class="sect-hd"><div class="sect-t">最近阅读</div></div>
          ${readIds.slice(0, 3).map(id => artRow(KB_MAP[id], true)).join('')}
        </div>` : ''}
        <div class="sect">
          <div class="sect-hd"><div class="sect-t">精选条目</div><div class="sect-x">点击阅读</div></div>
          ${latest.map(a => artRow(a)).join('')}
        </div>
      </div>`, 'know');
  }

  function artRow(a, showSec) {
    if (!a) return '';
    const sec = SECS.find(s => s.id === a.sec);
    return `<div class="art-row" data-act="article" data-id="${a.id}">
      <div style="flex:1;min-width:0">
        <div class="art-t">${esc(a.t)}</div>
        <div class="art-b">${esc(a.brief)}</div>
        <div class="art-meta">
          ${showSec ? `<span class="badge ${a.sec === 'economy' ? 'b' : a.sec === 'culture' ? 'v' : ''}">${sec ? sec.name : ''}</span>` : ''}
          ${(a.tags || []).slice(0, 2).map(t => `<span>#${esc(t)}</span>`).join('')}
          ${Store.isFav(a.id) ? `<span style="color:var(--gold)">★ 已收藏</span>` : ''}
        </div>
      </div>
      <div class="li-arrow">${ic('right', 15)}</div>
    </div>`;
  }

  function viewSection(secId) {
    const meta = SECS.find(s => s.id === secId);
    if (!meta) return viewKnow();
    S.kbSec = secId;
    const list = KB[secId] || [];
    paint(topbar(meta.name, {
      back: true,
      sub: `<span>${esc(meta.sub)}</span><span class="sp"></span><span class="dim3">${list.length} 篇</span>`,
      right: `<button class="tb-btn" data-act="kbSearch">${ic('search', 19)}</button>`
    }) + `<div class="view"><div id="secList">${list.map(a => artRow(a)).join('')}</div></div>`, 'know');
  }

  function viewArticle(id) {
    const a = KB_MAP[id];
    if (!a) { paint(topbar('未找到', { back: true }) + emptyBox('条目不存在', ''), 'know', true); return; }
    Store.markRead(id);
    const sec = SECS.find(s => s.id === a.sec);
    const idx = (KB[a.sec] || []).findIndex(x => x.id === id);
    const prev = (KB[a.sec] || [])[idx - 1], next = (KB[a.sec] || [])[idx + 1];
    const linked = (a.stocks || []).map(s => `<button class="chip" data-act="stock" data-s="${s.secid}" data-n="${esc(s.name)}" data-c="${esc(s.code)}">${esc(s.name)}</button>`).join('');
    paint(topbar(sec ? sec.name : '知识', {
      back: true,
      right: `<button class="tb-btn" data-act="fav" data-id="${a.id}" style="color:${Store.isFav(a.id) ? 'var(--gold)' : ''}">${ic(Store.isFav(a.id) ? 'starOn' : 'star', 18)}</button>`
    }) + `<div class="view">
        <div class="art-t" style="font-size:21px;line-height:1.35;font-weight:650">${esc(a.t)}</div>
        <div class="art-meta" style="margin-top:9px">
          <span class="badge ${a.sec === 'economy' ? 'b' : a.sec === 'culture' ? 'v' : ''}">${sec ? sec.name : ''}</span>
          ${(a.tags || []).map(t => `<span>#${esc(t)}</span>`).join('')}
        </div>
        <div class="art-body mt16">${md(a.body)}</div>
        ${a.link ? `<div class="art-foot">
          <div class="fs11 dim3 mb8">站内阅读</div>
          <div class="row mb12" style="gap:8px">
            <button class="btn sm" style="flex:1" data-act="shelfOpen">${ic('book', 15)} 我的书架</button>
            <button class="btn sm" style="flex:1" data-act="shelfImport">${ic('up', 15)} 导入文本</button>
          </div>
          <div class="fs11 dim3 mb8">阅读与购买（新窗口打开）</div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <a class="btn sm" style="flex:1;min-width:96px" href="${esc(a.link.douban)}" target="_blank" rel="noopener">豆瓣条目</a>
            <a class="btn sm" style="flex:1;min-width:96px" href="${esc(a.link.weread)}" target="_blank" rel="noopener" data-act="openWeread" data-k="${esc(a.t.replace(/[《》]/g, ""))}">微信读书</a>
            <a class="btn sm" style="flex:1;min-width:96px" href="${esc(a.link.buy)}" target="_blank" rel="noopener">购买</a>
            <button class="btn sm" style="flex:1;min-width:96px" data-act="copyTitle">复制书名</button>
          </div></div>` : ''}
        ${(a.links || []).length ? `<div class="art-foot">
          <div class="fs11 dim3 mb8">延伸阅读</div>
          ${(a.links || []).map(l => `<a class="li" href="${esc(l.u)}" target="_blank" rel="noopener">
            <div class="li-t" style="flex:1;font-size:13.5px">${esc(l.t)}</div>
            <div class="li-arrow">${ic('ext', 15)}</div></a>`).join('')}</div>` : ''}
        ${linked ? `<div class="art-foot"><div class="fs11 dim3 mb8">相关公司</div><div class="row" style="flex-wrap:wrap;gap:8px">${linked}</div></div>` : ''}
        <div class="art-foot">
          <div class="btn-row">
            <button class="btn ${Store.isFav(a.id) ? 'gold' : ''}" data-act="fav" data-id="${a.id}">${ic(Store.isFav(a.id) ? 'starOn' : 'star', 16)} ${Store.isFav(a.id) ? '已收藏' : '收藏'}</button>
            <button class="btn" data-act="noteNew" data-id="${a.id}">${ic('pen', 16)} 写笔记</button>
          </div>
        </div>
        <div class="btn-row mt12">
          <button class="btn sm" data-act="article" data-id="${prev ? prev.id : ''}" ${prev ? '' : 'disabled style="opacity:.4"'}>← 上一篇</button>
          <button class="btn sm" data-act="article" data-id="${next ? next.id : ''}" ${next ? '' : 'disabled style="opacity:.4"'}>下一篇 →</button>
        </div>
        <div class="fs11 dim3 tr mt12">仅供学习参考，不构成投资建议</div>
      </div>`, 'know', true);
    setTimeout(() => linkTerms(document.querySelector('.art-body')), 30);
  }

  /* ============================================================
     我的
     ============================================================ */
  function viewMe() {
    const pnlTxt = Store.d.pos.length ? `${Store.d.pos.length} 笔` : '—';
    paint(topbar('我的', {
      right: `<button class="tb-btn" data-act="settings">${ic('cfg', 19)}</button>`
    }) + `<div class="view">
        <div class="me-card mb12">
          <div class="me-h1">老胡知识库</div>
          <div class="me-h2">个人股票研究与知识库 · 数据仅存于本机</div>
          <div class="me-stats">
            <div class="me-stat"><div class="v num">${Store.d.watch.length}</div><div class="k">自选</div></div>
            <div class="me-stat"><div class="v num">${pnlTxt}</div><div class="k">持仓</div></div>
            <div class="me-stat"><div class="v num">${Store.d.notes.length}</div><div class="k">笔记</div></div>
            <div class="me-stat"><div class="v num">${Store.d.fav.length}</div><div class="k">收藏</div></div>
          </div>
        </div>

        <div class="group mb12">
          <div class="grow" data-act="notes"><span class="dim">${ic('note', 19)}</span><div class="li-t">我的笔记</div><div class="dim3 fs12">${Store.d.notes.length}</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="favList"><span class="dim">${ic('star', 19)}</span><div class="li-t">知识收藏</div><div class="dim3 fs12">${Store.d.fav.length}</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="cloudOpen"><span class="dim">${ic('cfg', 19)}</span><div class="li-t">云端同步与 AI 报告</div>
            <div class="dim3 fs12">${(window.CLOUD && CLOUD.authed) ? '已解锁' : '未配置'}</div>
            <div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="qccOpen"><span class="dim">${ic('search', 19)}</span><div class="li-t">企业查询（工商/董监高）</div>
            <div class="dim3 fs12">企查查</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="shelfOpen"><span class="dim">${ic('book', 19)}</span><div class="li-t">我的书架</div><div class="dim3 fs12">站内阅读</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="go" data-to="watch"><span class="dim">${ic('wallet', 19)}</span><div class="li-t">持仓管理</div><div class="dim3 fs12">${Store.d.pos.length}</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="posImport"><span class="dim">${ic('down', 19)}</span><div class="li-t">粘贴导入持仓</div><div class="dim3 fs12">从券商 App 复制</div><div class="li-arrow">${ic('right', 15)}</div></div>
        </div>

        <div class="sect-t mb8" style="padding-left:4px">个人资料库</div>
        <div class="group mb12">
          <div class="grow" data-act="export"><span class="dim">${ic('down', 19)}</span><div class="li-t">导出备份（JSON）</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="import"><span class="dim">${ic('up', 19)}</span><div class="li-t">导入备份</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="clearCache"><span class="dim">${ic('refresh', 19)}</span><div class="li-t">清除行情缓存</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="wipe"><span class="dim" style="color:#ff8a8a">${ic('trash', 19)}</span><div class="li-t" style="color:#ff8a8a">清空全部数据</div></div>
        </div>

        <div class="sect-t mb8" style="padding-left:4px">设置</div>
        <div class="group mb12">
          <div class="grow" data-act="aiSettings">
            <span class="dim">${ic('flame', 19)}</span><div class="li-t">AI 研究助手</div>
            <div class="dim3 fs12">${Store.d.set.aiKey ? '已配置 Key' : '未配置'}</div>
            <div class="li-arrow">${ic('right', 15)}</div>
          </div>
          <div class="grow" data-act="toggleFont">
            <span class="dim">${ic('book', 19)}</span><div class="li-t">字体大小</div>
            <div class="dim3 fs12">${Store.d.set.fs === 'lg' ? '大（推荐）' : '标准'}</div>
          </div>
          <div class="grow" data-act="toggleColor">
            <span class="dim">${ic('chart', 19)}</span><div class="li-t">涨跌配色</div>
            <div class="dim3 fs12">${Store.d.set.color === 'us' ? '绿涨红跌（欧美）' : '红涨绿跌（A股）'}</div>
          </div>
          <div class="grow" data-act="cycleTheme">
            <span class="dim">${ic('cfg', 19)}</span><div class="li-t">外观主题</div>
            <div class="dim3 fs12">${({ auto: '跟随系统', dark: '深色（黑）', light: '浅色' })[Store.d.set.theme || 'auto']}</div>
          </div>
          <div class="grow" data-act="toggleAuto">
            <span class="dim">${ic('clock', 19)}</span><div class="li-t">行情自动刷新</div>
            <div class="dim3 fs12">${Store.d.set.auto ? '每 20 秒' : '已关闭'}</div>
          </div>
        </div>

        <div class="group mb12">
          <div class="grow" data-act="about"><span class="dim">${ic('info', 19)}</span><div class="li-t">关于与数据来源</div><div class="li-arrow">${ic('right', 15)}</div></div>
          <div class="grow" data-act="installHint"><span class="dim">${ic('shield', 19)}</span><div class="li-t">添加到主屏幕</div><div class="li-arrow">${ic('right', 15)}</div></div>
        </div>
        <div class="fs11 dim3 tc" style="padding:6px 0 10px">老胡知识库 v${VER} · 数据来自东方财富公开接口</div>
      </div>`, 'me');
  }

  /* ============================================================
     笔记
     ============================================================ */
  function viewNotes() {
    const ns = Store.d.notes;
    paint(topbar('我的笔记', {
      back: true,
      right: `<button class="tb-btn" data-act="noteNew">${ic('plus', 19)}</button>`
    }) + `<div class="view">` + (ns.length ? ns.map(nt => `<div class="note-card" data-act="noteOpen" data-id="${nt.id}">
        <div class="note-t">${esc(nt.title || '（无标题）')}</div>
        <div class="note-b">${esc(nt.body || '')}</div>
        <div class="note-m">
          ${nt.name ? `<span class="badge">${esc(nt.name)}</span>` : ''}
          <span>${GY.relTime(nt.ts)}</span>
        </div>
      </div>`).join('') : emptyBox('还没有笔记', '在个股页或知识条目里点"写笔记"，边研究边记录')) + `</div>`, 'me', true);
  }

  function viewNote(id) {
    const nt = Store.d.notes.find(x => x.id === id);
    if (!nt) return viewNotes();
    paint(topbar(nt.title || '笔记', {
      back: true,
      right: `<button class="tb-btn" data-act="noteEdit" data-id="${nt.id}">${ic('pen', 18)}</button>`
    }) + `<div class="view">
        <div class="art-t" style="font-size:20px;font-weight:650">${esc(nt.title || '（无标题）')}</div>
        <div class="art-meta" style="margin-top:8px">
          ${nt.name ? `<span class="badge">${esc(nt.name)}</span>` : ''}
          <span>${new Date(nt.ts).toLocaleString('zh-CN')}</span>
        </div>
        ${nt.secid ? `<div class="mt12"><button class="chip" data-act="stock" data-s="${nt.secid}" data-n="${esc(nt.name || '')}" data-c="${esc(nt.code || '')}">查看 ${esc(nt.name || nt.code)} →</button></div>` : ''}
        <div class="art-body mt16" style="white-space:pre-wrap">${esc(nt.body || '')}</div>
        <div class="btn-row mt16">
          <button class="btn" data-act="noteEdit" data-id="${nt.id}">编辑</button>
          <button class="btn warn" data-act="noteDel" data-id="${nt.id}">删除</button>
        </div>
      </div>`, 'me', true);
  }

  function openNoteEditor(pre) {
    pre = pre || {};
    const sh = openSheet(`
      <div class="sheet-hd"><div class="sheet-t">${pre.id ? '编辑笔记' : '写笔记'}</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
      <div class="field"><label>标题</label><input class="input" id="ntTitle" placeholder="例如：茅台的批价跟踪" value="${esc(pre.title || '')}"></div>
      <div class="field"><label>内容</label><textarea class="input big" id="ntBody" placeholder="记录你的研究逻辑、数据、疑问…">${esc(pre.body || '')}</textarea></div>
      <div class="fs11 dim3 mb12">${pre.name ? '关联公司：' + esc(pre.name) : '可在个股页点"写笔记"来自动关联标的'}</div>
      <button class="btn primary" data-act="noteSave" data-id="${pre.id || ''}">保存</button>
      <div style="height:6px"></div>`);
    setTimeout(() => { const t = sh.querySelector('#ntTitle'); if (t) t.focus(); }, 240);
  }

  /* ============================================================
     个股详情
     ============================================================ */
  async function viewStock(secid) {
    if (!secid) return viewMarket();
    const gen = S.gen;
    const m = GY.marketOf(secid);
    if (!S.stock || S.stock.secid !== secid) S.stock = { secid, period: 'trend', sub: 'macd', data: {} };
    const st = S.stock;
    const inWatch = Store.isWatch(secid);
    paint(topbar('加载中…', {
      back: true,
      right: `<button class="tb-btn" data-act="favStock" data-s="${secid}" style="color:${inWatch ? 'var(--gold)' : ''}">${ic(inWatch ? 'starOn' : 'star', 18)}</button>
              <button class="tb-btn" data-act="noteNew" aria-label="写笔记">${ic('pen', 18)}</button>
              <button class="tb-btn" data-act="shareStock" data-s="${secid}">${ic('up', 17)}</button>`
    }) + `<div class="view">
        <div id="stockHero">${skelList(2)}</div>

        <div class="row mb12" style="gap:8px">
          <button class="chip" data-act="stockQcc">🏢 企业档案 · 董监高</button>
          <button class="chip" data-act="noteNew">✏️ 写笔记</button>
        </div>

        <details class="acc" open>
          <summary>走势图<span class="acc-x">分时 · 日K · 周K · 月K</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body">
            <div class="seg sm mb8" data-act="klt">
              <button class="${st.period === 'trend' ? 'on' : ''}" data-t="trend">分时</button>
              <button class="${st.period === 101 ? 'on' : ''}" data-t="101">日K</button>
              <button class="${st.period === 102 ? 'on' : ''}" data-t="102">周K</button>
              <button class="${st.period === 103 ? 'on' : ''}" data-t="103">月K</button>
            </div>
            <div class="chart-box" id="chartBox" style="min-height:180px"></div>
            <div class="legend" id="legend"></div>
            <div class="seg sm mt8" data-act="sub" id="subSeg" style="${st.period === 'trend' ? 'display:none' : ''}">
              <button class="${st.sub === 'macd' ? 'on' : ''}" data-t="macd">MACD</button>
              <button class="${st.sub === 'kdj' ? 'on' : ''}" data-t="kdj">KDJ</button>
              <button class="${st.sub === 'rsi' ? 'on' : ''}" data-t="rsi">RSI</button>
            </div>
          </div>
        </details>

        <details class="acc" open>
          <summary>深度诊断<span class="acc-x">五维评分 · 一致性检查</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="scoreBox">${skelList(2)}</div>
        </details>

        <details class="acc" open>
          <summary>赚钱能力<span class="acc-x">财务摘要</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="finBox">${skelList(1)}</div>
        </details>

        <details class="acc">
          <summary>业务构成<span class="acc-x">主营 · 产品/地区</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="opBox">${skelList(1)}</div>
        </details>

        <details class="acc">
          <summary>筹码与资金<span class="acc-x">股东户数 · 十大股东 · 两融 · 主力</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body">
            <div id="holdBox">${skelList(1)}</div>
            <div id="flowBox" class="mt12"></div>
          </div>
        </details>

        <details class="acc">
          <summary>分红回报<span class="acc-x">近三年分红派息</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="divBox">${skelList(1)}</div>
        </details>

        <details class="acc">
          <summary>业绩预告<span class="acc-x">管理层前瞻指引</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="fcBox">${skelList(1)}</div>
        </details>

        <details class="acc">
          <summary>公司概况<span class="acc-x">高管 · 上市 · 员工</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body" id="orgBox">${skelList(1)}</div>
        </details>

        <details class="acc">
          <summary>公告与资讯<span class="acc-x">最新公告 · 相关新闻</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body"><div id="annBox"></div><div id="snewsBox" class="mt12"></div></div>
        </details>

        <div id="posBox" class="sect"></div>
        <div class="btn-row mb12">
          <button class="btn gold" data-act="aiRun">${ic('flame', 17)} AI 深度解读</button>
          <button class="btn" data-act="noteNew">${ic('pen', 17)} 写笔记</button>
        </div>
        <div class="fs11 dim3 tc" style="padding:6px 0 24px">数据来自东方财富公开接口 · 行情有延迟 · 不构成投资建议</div>
      </div>`, 'watch', true);

    loadQuote(secid, gen);
    loadChart(secid, gen);
    loadExtras(secid, gen);
    loadAnn(secid, gen);
    loadStockNews(secid, gen);
    loadDeep(secid, gen);
    if (Store.d.set.auto) S.timers.push(setInterval(() => { if (!document.hidden) loadQuote(secid, gen); }, 20000));
  }

  async function loadQuote(secid, gen) {
    try {
      const q = await api.quote(secid);
      if (gen !== S.gen || !q) return;
      S.stock.data.q = q;
      const t = document.querySelector('.tb-title');
      if (t) t.textContent = q.name || q.code || '';
      const hero = $('#stockHero');
      if (!hero) return;
      const c = F.cls(q.pct);
      hero.innerHTML = `<div class="stock-hero">
        <div class="sh-name">${esc(q.name || '')} ${mkTag(q.mk)}</div>
        <div class="sh-code"><span>${esc(q.code || '')}</span>${q.industry ? `<span>· ${esc(q.industry)}</span>` : ''}${q.region ? `<span>· ${esc(q.region)}</span>` : ''}</div>
        <div class="sh-price ${c} num">${q.price == null ? '—' : q.price.toFixed(2)}</div>
        <div class="sh-chg ${c}"><span class="num">${F.chg(q.chg)}</span><span class="num">${F.pct(q.pct)}</span>
          <span class="dim3 fs11" style="margin-left:auto">${GY.hhmm(Date.now())} 更新</span></div>
      </div>
      <div class="kpi-grid">
        ${kpi('今开', q.open == null ? '—' : q.open.toFixed(2), F.cls(q.open - q.prevClose))}
        ${kpi('昨收', q.prevClose == null ? '—' : q.prevClose.toFixed(2), '')}
        ${kpi('最高', q.high == null ? '—' : q.high.toFixed(2), 'up')}
        ${kpi('最低', q.low == null ? '—' : q.low.toFixed(2), 'down')}
        ${kpi('成交量', F.hand(q.vol), '')}
        ${kpi('成交额', F.amt(q.amount), '')}
        ${kpi('换手率', q.turnover == null ? '—' : q.turnover.toFixed(2) + '%', '')}
        ${kpi('量比', q.vr == null ? '—' : q.vr.toFixed(2), q.vr > 1.5 ? 'up' : '')}
        ${kpi('市盈率', q.pe == null || q.pe <= 0 ? '亏损' : q.pe.toFixed(2), '')}
        ${kpi('市净率', q.pb == null ? '—' : q.pb.toFixed(2), '')}
        ${kpi('总市值', F.cap(q.mcap), '')}
        ${kpi('流通市值', F.cap(q.fmcap), '')}
      </div>`;
      renderPosBox(secid);
    } catch (e) { }
  }
  function kpi(k, v, cls) {
    const term = TERM_MAP[k];
    const attr = term ? ` data-gloss="${esc(term)}"` : '';
    return `<div class="kpi"${attr}><div class="kpi-k${term ? ' glossable' : ''}">${k}</div><div class="kpi-v ${cls || ''}">${v}</div></div>`;
  }

  async function loadChart(secid, gen) {
    const st = S.stock;
    const box = $('#chartBox');
    if (!box) return;
    try {
      if (st.period === 'trend') {
        const t = await api.trends(secid, 1);
        if (gen !== S.gen) return;
        const q = st.data.q;
        const pre = t.pre || (q && q.prevClose) || 0;
        C.trend(box, { pts: t.pts, pre });
        const last = t.pts.length ? t.pts[t.pts.length - 1] : null;
        const pc = pre ? ((last ? last.p : pre) - pre) / pre * 100 : 0;
        const lg = $('#legend');
        if (lg) lg.innerHTML = `<span><i style="background:#f2d59a"></i>均价 ${last && last.avg ? last.avg.toFixed(2) : '—'}</span>
          <span>昨收 ${pre ? pre.toFixed(2) : '—'}</span>
          <span class="${pc >= 0 ? 'up' : 'down'}">${(pc >= 0 ? '+' : '') + pc.toFixed(2)}%</span>`;
      } else {
        const k = await api.kline(secid, st.period, 250);
        if (gen !== S.gen) return;
        st.data.bars = k.bars;
        if (!k.bars.length) { box.innerHTML = emptyBox('暂无K线', '该股票可能尚未交易'); return; }
        C.kline(box, { bars: k.bars, sub: st.sub, max: 90 });
        buildScore(gen);
        const bars = k.bars, last = bars[bars.length - 1];
        const closes = bars.map(b => b.c);
        const ma = (n2) => { const a = GY.ind.ma(closes, n2); const v = a[a.length - 1]; return v == null ? '—' : v.toFixed(2); };
        const lg = $('#legend');
        if (lg) lg.innerHTML = `<span><i style="background:#f2d59a"></i>MA5 ${ma(5)}</span>
          <span><i style="background:#6fa8ff"></i>MA10 ${ma(10)}</span>
          <span><i style="background:#a970ff"></i>MA20 ${ma(20)}</span>`;
      }
    } catch (e) { if (gen === S.gen) box.innerHTML = emptyBox('图表加载失败', '检查网络后刷新'); }
  }

  async function loadExtras(secid, gen) {
    const st = S.stock;
    const mk = GY.marketOf(secid);
    // 评分需要日线数据：分时模式下也补一份（走缓存，不重复请求）
    if (!st.data.bars || !st.data.bars.length) {
      try {
        const k0 = await api.kline(secid, 101, 120);
        if (gen === S.gen && k0 && k0.bars && k0.bars.length) { st.data.bars = k0.bars; buildScore(gen); }
      } catch (e) { }
    }
    // 资金流
    try {
      const ff = await api.fundflow(secid, 10);
      if (gen !== S.gen) return;
      st.data.ff = ff;
      const box = $('#flowBox');
      if (box && ff.length) {
        const items = ff.slice(-10).map(x => ({ label: x.d.slice(5), v: x.main }));
        const sum5 = ff.slice(-5).reduce((a, b) => a + b.main, 0);
        const sum10 = ff.reduce((a, b) => a + b.main, 0);
        box.innerHTML = `<div class="sect-hd"><div class="sect-t">主力资金流</div><div class="sect-x">近 10 日</div></div>
          <div class="card">
            <div class="row mb8">
              <div style="flex:1"><div class="dim3 fs10">近 5 日主力净额</div><div class="num b6 ${F.cls(sum5)}" style="font-size:17px">${F.amt(sum5)}</div></div>
              <div style="flex:1"><div class="dim3 fs10">近 10 日主力净额</div><div class="num b6 ${F.cls(sum10)}" style="font-size:17px">${F.amt(sum10)}</div></div>
            </div>
            <div class="chart-box" id="flowChart"></div>
          </div>`;
        const fc = $('#flowChart');
        if (fc) C.flowBars(fc, items);
      } else if (box) box.innerHTML = '';
      buildScore(gen);
    } catch (e) { }

    // 财务（A股）
    const secu = GY.secuCode(secid);
    if (mk === 'a') {
      try {
        const rows = await api.finance(secu);
        if (gen !== S.gen) return;
        const box = $('#finBox');
        if (box && rows.length) {
          const r = rows.slice(0, 3);
          const cells = (f, fn) => r.map(x => { const v = fn(x); return `<td>${v}</td>`; }).join('');
          box.innerHTML = `<div class="sect-hd"><div class="sect-t">财务摘要</div><div class="sect-x">${esc(r[0].period || '')}</div></div>
            <div class="card" style="padding:10px 12px">
              <table class="fin-tbl"><thead><tr><th>指标</th>${r.map(x => `<th>${esc((x.period || '').replace(/^20\d\d/, m2 => m2.slice(2)))}</th>`).join('')}</tr></thead>
              <tbody>
                <tr><td>营业收入</td>${cells('rev', x => x.rev == null ? '—' : F.amt(x.rev))}</tr>
                <tr><td>营收同比</td>${cells('', x => { const v = x.revYoy; return v == null ? '—' : `<span class="${F.cls(v)}">${(v > 0 ? '+' : '') + v.toFixed(2)}%</span>`; })}</tr>
                <tr><td>归母净利</td>${cells('', x => x.np == null ? '—' : F.amt(x.np))}</tr>
                <tr><td>净利同比</td>${cells('', x => { const v = x.npYoy; return v == null ? '—' : `<span class="${F.cls(v)}">${(v > 0 ? '+' : '') + v.toFixed(2)}%</span>`; })}</tr>
                <tr><td>毛利率</td>${cells('', x => x.gpm == null ? '—' : x.gpm.toFixed(1) + '%')}</tr>
                <tr><td>净利率</td>${cells('', x => x.npm == null ? '—' : x.npm.toFixed(1) + '%')}</tr>
                <tr><td>ROE(加权)</td>${cells('', x => x.roe == null ? '—' : x.roe.toFixed(2) + '%')}</tr>
                <tr><td>资产负债率</td>${cells('', x => x.debt == null ? '—' : x.debt.toFixed(1) + '%')}</tr>
                <tr><td>每股收益</td>${cells('', x => x.eps == null ? '—' : x.eps.toFixed(2))}</tr>
                <tr><td>每股净资产</td>${cells('', x => x.bps == null ? '—' : x.bps.toFixed(2))}</tr>
              </tbody></table>
              <div class="fs10 dim3 mt8">注：同比为报告期累计口径；数据源可能含调整项。</div>
            </div>`;
          st.data.fin = rows;
          buildScore(gen);
        } else if (box) {
          box.innerHTML = `<div class="sect-hd"><div class="sect-t">财务摘要</div></div><div class="card fs12 dim3">未获取到财务数据（部分标的或新股可能缺失）。</div>`;
          buildScore(gen);
        }
      } catch (e) { buildScore(gen); }

      // 公司概况
      try {
        const o = await api.orgn(secu);
        if (gen !== S.gen) return;
        const box = $('#orgBox');
        if (box && o) {
          box.innerHTML = `<div class="sect-hd"><div class="sect-t">公司概况</div></div>
            <div class="card">
              <div class="row" style="align-items:flex-start;gap:10px">
                <div style="flex:1"><div class="dim3 fs10">所属行业</div><div class="fs12">${esc(o.industry || '—')}</div></div>
                <div style="flex:1"><div class="dim3 fs10">上市日期</div><div class="fs12">${esc(o.listed || '—')}</div></div>
                <div style="flex:1"><div class="dim3 fs10">员工人数</div><div class="fs12">${o.emp ? o.emp.toLocaleString() : '—'}</div></div>
              </div>
              <div class="sep"></div>
              <div class="row" style="align-items:flex-start;gap:10px">
                <div style="flex:1"><div class="dim3 fs10">董事长</div><div class="fs12">${esc(o.chairman || '—')}</div></div>
                <div style="flex:1"><div class="dim3 fs10">总经理</div><div class="fs12">${esc(o.ceo || '—')}</div></div>
                <div style="flex:1"><div class="dim3 fs10">注册资本</div><div class="fs12">${o.cap ? o.cap + ' 万' : '—'}</div></div>
              </div>
              <div class="sep"></div>
              <div class="fs11 dim" style="line-height:1.6">${esc(o.addr || '')}</div>
              ${o.web ? `<div class="fs11 mt4" style="color:var(--accent)">${esc(o.web)}</div>` : ''}
            </div>`;
        } else if (box) box.innerHTML = '';
      } catch (e) { }
    } else {
      const f = $('#finBox');
      if (f) f.innerHTML = `<div class="sect-hd"><div class="sect-t">财务摘要</div></div>
        <div class="card fs12 dim3">境外公司的财报数据未接入，可参考上方估值指标（PE/PB/市值）与 K 线走势。</div>`;
      const o = $('#orgBox'); if (o) o.innerHTML = '';
      buildScore(gen);
    }

    // 持仓编辑
    renderPosBox(secid);
  }

  function renderPosBox(secid) {
    const pb = $('#posBox');
    if (!pb) return;
    const p = Store.posOf(secid);
    const q2 = S.stock && S.stock.data ? S.stock.data.q : null;
    if (p && q2 && q2.price) {
      const v = q2.price * p.shares, c = p.cost * p.shares, pnl = v - c, rate = c ? (pnl / c) * 100 : 0;
      pb.innerHTML = `<div class="sect-hd"><div class="sect-t">我的持仓</div><div class="sect-x" data-act="editPos" data-s="${secid}">编辑 ${ic('pen', 12)}</div></div>
        <div class="card">
          <div class="row">
            <div style="flex:1"><div class="dim3 fs10">持仓 / 成本</div><div class="fs12 num">${p.shares} 股 · ${p.cost.toFixed(2)}</div></div>
            <div style="flex:1"><div class="dim3 fs10">市值</div><div class="fs12 num">${F.amt(v)}</div></div>
            <div style="flex:1"><div class="dim3 fs10">浮动盈亏</div><div class="num b6 ${F.cls(pnl)}">${F.amt(pnl)} (${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%)</div></div>
          </div>
        </div>`;
    } else {
      pb.innerHTML = `<button class="btn" data-act="editPos" data-s="${secid}">${ic('plus', 15)} 记录我的持仓成本</button>`;
    }
  }

  function buildScore(gen) {
    const box = $('#scoreBox');
    if (!box) return;
    const st = S.stock;
    const q = st.data.q || {};
    const bars = st.data.bars || [];
    const fin = (st.data.fin || [])[0];
    const score = computeScore(q, bars, fin);
    if (!score) { box.innerHTML = ''; return; }
    const checks = buildChecks(q, bars, fin, st.data.deep || {});
    const aiKey = 'cyk:' + st.secid;
    const cached = (Store.d.ai || {})[st.secid];
    box.innerHTML = `<div class="row" style="gap:14px;align-items:center">
        <div style="flex:none" id="radarBox"></div>
        <div style="flex:1;min-width:0">
          <div class="row" style="align-items:baseline;gap:5px">
            <div class="score-big ${score.total >= 60 ? 'up' : score.total >= 45 ? '' : 'down'}">${score.total}</div>
            <div class="fs11 dim3">/ 100</div>
            <div class="sp"></div>
            <div class="fs12 b6 ${score.total >= 60 ? 'up' : score.total < 45 ? 'down' : 'dim'}">${score.verdict}</div>
          </div>
          <div class="fs10 dim3 mt4">${score.dims.map(d => d.k).join(' · ')}</div>
        </div>
      </div>
      <div class="score-list mt12">
        ${score.dims.map(d => `<div class="score-item"><span>${d.k}</span><span class="bar"><i style="width:${d.v}%"></i></span><span class="num" style="width:22px;text-align:right">${d.v}</span></div>`).join('')}
      </div>
      <div class="fs10 dim3 mt8" style="line-height:1.6">趋势＝均线结构；动能＝MACD/RSI；估值＝PE/PB 绝对区间；质量＝ROE/毛利率/负债率（仅 A 股）；资金＝近 5 日主力净流入占成交额比。</div>
      ${checks.length ? `<div class="sep"></div>
        <div class="fs12 b6 mb4">一致性检查</div>
        <div class="fs10 dim3 mb8" style="line-height:1.55">把不同数据交叉验证，看它们是否自相矛盾。</div>
        ${checks.map(c => `<div class="pt"><div class="k ${c.k}">${c.k === 'ok' ? '✓' : c.k === 'warn' ? '!' : '✗'}</div>
          <div class="t">${esc(c.t)}<span class="v">${esc(c.v)}</span></div></div>`).join('')}` : ''}
      <div class="sep"></div>
      <div id="aiBox"></div>`;
    const rb = $('#radarBox');
    if (rb) C.radar(rb, score.dims.map(d => ({ label: d.k, value: d.v })), { size: 118 });
    renderAIBox();
  }

  function computeScore(q, bars, fin) {
    if (!q || q.price == null) return null;
    const dims = [];
    // 趋势
    if (bars.length >= 60) {
      const closes = bars.map(b => b.c);
      const ma20 = GY.ind.ma(closes, 20), ma60 = GY.ind.ma(closes, 60), ma5 = GY.ind.ma(closes, 5), ma10 = GY.ind.ma(closes, 10);
      const i = closes.length - 1;
      let v = 50;
      if (ma20[i] != null && q.price > ma20[i]) v += 12; else v -= 12;
      if (ma20[i] != null && ma60[i] != null) { if (ma20[i] > ma60[i]) v += 13; else v -= 13; }
      if (ma5[i] != null && ma10[i] != null && ma20[i] != null) { if (ma5[i] > ma10[i] && ma10[i] > ma20[i]) v += 10; else if (ma5[i] < ma10[i] && ma10[i] < ma20[i]) v -= 10; }
      const rsi = GY.ind.rsi(closes, 14);
      const r = rsi[i];
      if (r != null) { if (r > 70) v += 6; else if (r < 30) v -= 6; }
      dims.push({ k: '趋势', v: Math.max(5, Math.min(95, Math.round(v))) });
      // 动能
      const mac = GY.ind.macd(closes);
      let mv = 50;
      if (mac.dif[i] != null && mac.dea[i] != null) mv += mac.dif[i] > mac.dea[i] ? 18 : -18;
      if (mac.macd[i] != null) mv += mac.macd[i] > 0 ? 8 : -8;
      if (r != null) { if (r > 55 && r < 75) mv += 10; else if (r < 45 && r > 25) mv -= 8; else if (r >= 75) mv -= 6; else if (r <= 25) mv += 6; }
      dims.push({ k: '动能', v: Math.max(5, Math.min(95, Math.round(mv))) });
    }
    // 估值
    let ev = null;
    const pe = q.pe, pb = q.pb;
    if (pe != null && pe > 0) {
      ev = pe < 10 ? 90 : pe < 15 ? 80 : pe < 25 ? 66 : pe < 40 ? 52 : pe < 60 ? 38 : 26;
      if (pb != null) { if (pb < 1) ev = Math.min(95, ev + 8); else if (pb > 8) ev = Math.max(5, ev - 10); }
    } else if (pe != null && pe <= 0) ev = 40;
    if (ev != null) dims.push({ k: '估值', v: Math.round(ev) });
    // 质量
    if (fin && (fin.roe != null || fin.gpm != null)) {
      let qv = 50;
      if (fin.roe != null) qv = fin.roe > 20 ? 90 : fin.roe > 15 ? 80 : fin.roe > 10 ? 66 : fin.roe > 5 ? 50 : 30;
      if (fin.gpm != null) qv += fin.gpm > 50 ? 6 : fin.gpm > 30 ? 2 : -4;
      if (fin.debt != null && fin.debt > 70) qv -= 12;
      dims.push({ k: '质量', v: Math.max(5, Math.min(95, Math.round(qv))) });
    }
    // 资金
    const ff = S.stock.data.ff;
    if (ff && ff.length >= 3 && q.amount) {
      const sum = ff.slice(-5).reduce((a, b) => a + b.main, 0);
      const ratio = (sum / (q.amount * 5)) * 100;
      const fv = ratio > 5 ? 90 : ratio > 2 ? 76 : ratio > 0 ? 60 : ratio > -2 ? 46 : ratio > -5 ? 34 : 22;
      dims.push({ k: '资金', v: Math.round(fv) });
    }
    if (!dims.length) return null;
    const weights = { 趋势: 0.25, 动能: 0.15, 估值: 0.25, 质量: 0.2, 资金: 0.15 };
    let ws = 0, sum = 0;
    dims.forEach(d => { const w = weights[d.k] || 0.2; ws += w; sum += d.v * w; });
    const total = Math.round(sum / ws);
    return { total, dims, verdict: total >= 75 ? '综合较强' : total >= 60 ? '偏正面' : total >= 45 ? '中性' : total >= 30 ? '偏弱' : '较弱' };
  }

  async function loadAnn(secid, gen) {
    try {
      const code = String(secid).split('.')[1];
      const list = await api.anns(code);
      if (gen !== S.gen) return;
      const box = $('#annBox');
      if (!box) return;
      if (!list.length) { box.innerHTML = ''; return; }
      box.innerHTML = `<div class="sect-hd"><div class="sect-t">公司公告</div><div class="sect-x">最新 ${list.length} 条</div></div>
        <div class="card" style="padding:4px 13px">${list.slice(0, 8).map(a => `<a class="rank-row" href="${esc(a.url)}" target="_blank" rel="noopener" style="color:inherit">
          <div class="rank-n"><div class="rank-name" style="font-size:13px;white-space:normal;line-height:1.4">${esc(a.title)}</div>
          <div class="rank-sub">${esc(a.date)} · ${esc(a.col || '公告')}</div></div>
          <div class="li-arrow">${ic('ext', 14)}</div></a>`).join('')}</div>`;
    } catch (e) { }
  }

  async function loadStockNews(secid, gen) {
    try {
      const code = String(secid).split('.')[1];
      const q = S.stock.data.q;
      const kw = q && q.name ? q.name : code;
      const list = await api.stockNews(kw);
      if (gen !== S.gen) return;
      const box = $('#snewsBox');
      if (!box) return;
      if (!list.length) { box.innerHTML = ''; return; }
      box.innerHTML = `<div class="sect-hd"><div class="sect-t">相关资讯</div><div class="sect-x">关键词：${esc(kw)}</div></div>
        <div class="card" style="padding:4px 13px">${list.slice(0, 6).map(a => `<a class="rank-row" href="${esc(a.url)}" target="_blank" rel="noopener" style="color:inherit">
          <div class="rank-n"><div class="rank-name" style="font-size:13px;white-space:normal;line-height:1.45">${esc(a.title)}</div>
          <div class="rank-sub">${esc(a.media || '')} · ${esc(a.date || '')}</div></div>
          <div class="li-arrow">${ic('ext', 14)}</div></a>`).join('')}</div>`;
    } catch (e) { }
  }

  /* ============================================================
     深度数据：主营构成 / 股东 / 两融 / 分红 / 业绩预告
     ============================================================ */
  async function loadDeep(secid, gen) {
    const st = S.stock;
    st.data.deep = {};
    if (GY.marketOf(secid) !== 'a') {
      ['opBox', 'holdBox', 'divBox', 'fcBox'].forEach(id => {
        const e = $('#' + id);
        if (e) e.innerHTML = '<div class="fs12 dim3">境外公司暂未接入该项数据</div>';
      });
      return;
    }
    const secu = GY.secuCode(secid);
    const code = String(secid).split('.')[1];

    // 主营构成
    api.mainop(secu).then(o => {
      if (gen !== S.gen) return;
      const box = $('#opBox'); if (!box) return;
      if (!o || (!o.byProduct.length && !o.byRegion.length)) { box.innerHTML = '<div class="fs12 dim3">暂无主营构成数据</div>'; return; }
      st.data.deep.op = o;
      const seg = (title, rows, unit) => rows.length ? `<div class="fs11 dim3 mb8 mt8">${title}</div>` +
        rows.map(r => `<div class="row" style="padding:8px 0;border-bottom:.5px solid var(--line)">
          <div style="flex:1;min-width:0">
            <div class="fs13">${esc(r.name || '—')}</div>
            <div class="fs11 dim3">毛利 ${r.gpm == null ? '—' : r.gpm.toFixed(1) + '%'}</div>
          </div>
          <div class="tr" style="flex:none;margin-left:10px">
            <div class="fs13 num">${F.amt(r.income)}</div>
            <div class="fs11 dim3 num">占 ${r.ratio == null ? '—' : r.ratio.toFixed(1) + '%'}</div>
          </div></div>`).join('') : '';
      box.innerHTML = `<div class="fs11 dim3">${esc(o.period)}</div>` + seg('按产品 / 业务', o.byProduct) + seg('按地区', o.byRegion);
    }).catch(() => { });

    // 股东户数 + 十大流通股东 + 两融
    Promise.all([api.holderNum(secu).catch(() => null), api.holders(secu).catch(() => null), api.margin(code).catch(() => null)])
      .then(([hn, hd, mg]) => {
        if (gen !== S.gen) return;
        const box = $('#holdBox'); if (!box) return;
        st.data.deep.hn = hn; st.data.deep.hd = hd; st.data.deep.mg = mg;
        if (!hn && !hd && !mg) { box.innerHTML = '<div class="fs12 dim3">暂无股东数据</div>'; return; }
        let h = '';
        if (hn) {
          const good = hn.change < 0;
          h += `<div class="row" style="padding:6px 0">
            <div style="flex:1"><div class="fs11 dim3">股东户数（${esc(hn.date)}）</div>
              <div class="fs15 num b6" style="font-size:16px">${hn.num ? hn.num.toLocaleString() : '—'}</div></div>
            <div class="tr"><div class="fs11 dim3">较上期</div>
              <div class="num b6 ${good ? 'up' : hn.change > 0 ? 'down' : 'dim'}">${hn.ratio == null ? '—' : (hn.ratio > 0 ? '+' : '') + hn.ratio.toFixed(2) + '%'}</div></div>
          </div>
          <div class="fs11 dim3" style="line-height:1.6">${good ? '户数减少 → 筹码趋于集中，通常是正面信号' : hn.change > 0 ? '户数增加 → 筹码分散，散户接盘较多' : '户数基本不变'}${hn.avgCap ? '；户均持股市值 ' + F.amt(hn.avgCap) : ''}</div>`;
        }
        if (mg) {
          h += `<div class="sep"></div><div class="row" style="padding:6px 0">
            <div style="flex:1"><div class="fs11 dim3">融资余额（${esc(mg.date)}）</div>
              <div class="num b6" style="font-size:16px">${F.amt(mg.rzYe)}</div></div>
            <div class="tr"><div class="fs11 dim3">占流通市值</div><div class="num b6">${mg.ratio == null ? '—' : (mg.ratio < 1 ? (mg.ratio * 100).toFixed(2) : mg.ratio.toFixed(2)) + '%'}</div></div>
          </div>
          <div class="fs11 dim3">${mg.net5 != null ? '融资净买入（近5日）' + F.amt(mg.net5) : ''}</div>`;
        }
        if (hd && hd.list.length) {
          h += `<div class="sep"></div><div class="fs11 dim3 mb8">十大流通股东（${esc(hd.date)}）</div>` +
            hd.list.slice(0, 8).map(r => `<div class="row" style="padding:7px 0;border-bottom:.5px solid var(--line);align-items:flex-start">
              <div class="fs11 dim3" style="width:18px;flex:none">${r.rank || ''}</div>
              <div style="flex:1;min-width:0;font-size:12.5px;line-height:1.45">${esc(r.name || '')}</div>
              <div class="tr" style="flex:none;margin-left:8px"><div class="fs12 num">${r.ratio == null ? '—' : r.ratio.toFixed(2) + '%'}</div>
                <div class="fs10 dim3">${esc(r.change || '')}</div></div></div>`).join('');
        }
        box.innerHTML = h;
        buildScore(gen);
      }).catch(() => { });

    // 分红
    api.dividend(secu).then(list => {
      if (gen !== S.gen) return;
      const box = $('#divBox'); if (!box) return;
      if (!list || !list.length) { box.innerHTML = '<div class="fs12 dim3">近三年无分红记录</div>'; return; }
      st.data.deep.dv = list;
      const price = (S.stock.data.q || {}).price;
      box.innerHTML = list.slice(0, 4).map(d => {
        const per = d.cash == null ? null : d.cash / 10;
        const yieldPct = per && price ? (per / price) * 100 : null;
        return `<div class="row" style="padding:9px 0;border-bottom:.5px solid var(--line)">
          <div style="flex:1;min-width:0"><div class="fs13">${esc((d.report || '').slice(0, 7))} ${esc(d.progress || '')}</div>
            <div class="fs11 dim3">${d.plan ? esc(d.plan.slice(0, 22)) : '每10股派' + (d.cash == null ? '—' : d.cash) + '元（含税）'}</div></div>
          <div class="tr"><div class="fs13 num b6">${per == null ? '—' : '每股 ' + per.toFixed(2) + ' 元'}</div>
            <div class="fs11 dim3 num">${yieldPct ? '股息率约 ' + yieldPct.toFixed(2) + '%' : esc(d.exDate || '')}</div></div>
        </div>`;
      }).join('') + `<div class="fs10 dim3 mt8">股息率＝每股税前分红 ÷ 当前股价，仅作参考</div>`;
    }).catch(() => { });

    // 业绩预告
    api.forecast(secu).then(list => {
      if (gen !== S.gen) return;
      const box = $('#fcBox'); if (!box) return;
      if (!list || !list.length) { box.innerHTML = '<div class="fs12 dim3">暂无业绩预告</div>'; return; }
      st.data.deep.fc = list;
      box.innerHTML = list.slice(0, 3).map(f => `<div style="padding:9px 0;border-bottom:.5px solid var(--line)">
          <div class="row"><div class="fs13" style="flex:1">${esc((f.report || '').slice(0, 10))} · ${esc(f.item || '')}</div>
            <div class="fs12 num b6 ${(f.low || 0) >= 0 ? 'up' : 'down'}">${f.low == null ? '' : (f.low > 0 ? '+' : '') + f.low.toFixed(0) + '%'} ~ ${f.upper == null ? '' : (f.upper > 0 ? '+' : '') + f.upper.toFixed(0) + '%'}</div></div>
          ${f.content ? `<div class="fs11 dim3 mt4" style="line-height:1.5">${esc(f.content.slice(0, 90))}</div>` : ''}
        </div>`).join('');
    }).catch(() => { });
  }



  /* ---------------- AI 结果富文本渲染（结论/证据/风险分块） ---------------- */
  function aiRich(text) {
    const lines = String(text || '').replace(/\r/g, '').split(/\n+/).map(s => s.trim()).filter(Boolean);
    let html = '', buf = [];
    const flush = () => { if (buf.length) { html += `<p>${buf.join('<br>')}</p>`; buf = []; } };
    lines.forEach(l => {
      if (/^[①②③④⑤⑥⑦⑧⑨❿❶❷❸❹❺❻❼❽❾]/.test(l)) {
        flush();
        const mark = l.slice(0, 1);
        html += `<div class="ai-h"><i>${mark}</i><span>${esc(l.slice(1).replace(/^[、.．\s]+/, ''))}</span></div>`;
        return;
      }
      if (/^(\d+[.、)]|[-·•*])\s*/.test(l)) {
        flush();
        html += `<div class="ai-li">${esc(l.replace(/^(\d+[.、)]|[-·•*])\s*/, ''))}</div>`;
        return;
      }
      if (/^(以上为研究参考|免责|风险提示|不构成)/.test(l)) {
        flush();
        html += `<div class="ai-foot">${esc(l)}</div>`;
        return;
      }
      buf.push(esc(l.replace(/\*\*/g, '')));
    });
    flush();
    return html || `<p>${esc(text)}</p>`;
  }

  /* ---------------- AI 解读结果区 ---------------- */
  function renderAIBox() {
    const box = $('#aiBox');
    if (!box || !S.stock) return;
    const cached = (Store.d.ai || {})[S.stock.secid];
    box.innerHTML = `<div class="row mb8"><div class="fs12 b6" style="flex:1">AI 深度解读</div>
        ${cached ? `<div class="fs10 dim3">${GY.relTime(cached.ts)}生成</div>` : ''}</div>` +
      (cached
        ? `<div class="ai-doc">${aiRich(cached.text)}</div>
           <div class="btn-row mt12">
             <button class="btn sm" data-act="aiRun">重新生成</button>
             <button class="btn sm" data-act="aiChat">追问 AI</button>
           </div>`
        : `<div class="fs11 dim3 mb8" style="line-height:1.6">用你已配置的 DeepSeek 模型，把这只股票的全部数据（财务、资金、筹码、主营、公告、股东、分红）交叉分析，给出结论、证据与风险。</div>
           <button class="btn gold" data-act="aiRun">${ic('flame', 16)} 开始 AI 深度解读</button>`);
  }

  /* ============================================================
     AI 研究助手（DeepSeek，浏览器直连）
     ============================================================ */
  const AI = {
    sys() {
      return '你是一位严谨的中国股票研究员，服务对象是一位年龄较大、熟悉行业术语、但不喜欢复杂操作的投资者。\n' +
        '要求：\n' +
        '1. 必须基于用户提供的真实数据推理，不要凭空猜测。\n' +
        '2. 明确指出数据之间的一致与矛盾（例如：净利润增长但经营现金流下滑；股价上涨但主力资金流出）。\n' +
        '3. 不要只复述涨跌和指标数值，要说明"数字背后意味着什么"。\n' +
        '4. 回答结构固定：①一句话结论 ②三条关键证据（引用具体数字）③两条主要风险 ④需要继续跟踪的指标。\n' +
        '5. 语言专业、克制、口语化，不用表情符号，不使用"必涨/抄底"等诱导性表达。\n' +
        '6. 我会告诉你用户当前正在看哪个页面，回答要贴合这个页面。\n' +
        '6.5 如果用户问「某行业市盈率 5-10 的股票」这类选股问题，系统会自动帮他筛选并把股票卡片显示在对话里，你只需针对这批股票做点评。\n' +
        '7. 最后的固定格式：先写"💡 建议："+ 一条具体、可执行、能在今天就做的行动（例如核对某个指标、调整某个仓位、去读某篇条目），再写一句"以上为研究参考，不构成投资建议。"';
    },
    ctxText() {
      if (!S.stock) return '';
      const d = S.stock.data, q = d.q || {};
      const fin = (d.fin || [])[0], fin1 = (d.fin || [])[1], deep = d.deep || {};
      const L = [];
      L.push(`【股票】${q.name || ''} ${q.code || ''}（${GY.mkLabel(q.mk || GY.marketOf(S.stock.secid))}） 行业：${q.industry || '未知'}`);
      L.push(`【行情】现价 ${q.price} 涨跌 ${F.pct(q.pct)}；今开 ${q.open} 昨收 ${q.prevClose} 最高 ${q.high} 最低 ${q.low}；成交额 ${F.amt(q.amount)} 换手 ${q.turnover}% 量比 ${q.vr}`);
      L.push(`【估值】PE ${q.pe ?? '亏损/无'} PB ${q.pb ?? '无'} 总市值 ${F.cap(q.mcap)}`);
      if (d.bars && d.bars.length > 60) {
        const bs = d.bars.slice(-250);
        const ma = n2 => { const a = GY.ind.ma(bs.map(b => b.c), n2); const v = a[a.length - 1]; return v ? v.toFixed(2) : '无'; };
        const hi = Math.max(...bs.map(b => b.h)), lo = Math.min(...bs.map(b => b.l));
        L.push(`【技术】MA5 ${ma(5)} MA10 ${ma(10)} MA20 ${ma(20)} MA60 ${ma(60)}；近一年区间 ${lo.toFixed(2)}-${hi.toFixed(2)}，当前分位 ${(((q.price - lo) / (hi - lo)) * 100).toFixed(0)}%`);
      }
      if (fin) {
        L.push(`【财务·${fin.period}】营收 ${F.amt(fin.rev)}（同比 ${fin.revYoy?.toFixed(2)}%）归母净利 ${F.amt(fin.np)}（同比 ${fin.npYoy?.toFixed(2)}%）毛利率 ${fin.gpm?.toFixed(1)}% 净利率 ${fin.npm?.toFixed(1)}% ROE ${fin.roe?.toFixed(2)}% 资产负债率 ${fin.debt?.toFixed(1)}% EPS ${fin.eps} 每股经营现金流 ${fin.cfps}`);
      }
      if (fin1) L.push(`【上一期·${fin1.period}】营收同比 ${fin1.revYoy?.toFixed(2)}% 净利同比 ${fin1.npYoy?.toFixed(2)}% ROE ${fin1.roe?.toFixed(2)}%`);
      if (deep.op) {
        const rows = deep.op.byProduct.slice(0, 4).map(r => `${r.name} 收入${F.amt(r.income)} 占比${r.ratio?.toFixed(1)}% 毛利${r.gpm?.toFixed(1)}%`);
        L.push(`【主营构成 ${deep.op.period}】` + rows.join('；'));
        if (deep.op.byRegion.length) L.push(`【地区】` + deep.op.byRegion.slice(0, 3).map(r => `${r.name} ${r.ratio?.toFixed(1)}%`).join('；'));
      }
      if (deep.hn) L.push(`【股东户数 ${deep.hn.date}】${deep.hn.num} 户，较上期 ${deep.hn.ratio?.toFixed(2)}%`);
      if (deep.mg) L.push(`【融资余额 ${deep.mg.date}】${F.amt(deep.mg.rzYe)}，占流通市值 ${deep.mg.ratio}%`);
      if (deep.dv && deep.dv.length) L.push(`【最近分红】` + deep.dv.slice(0, 2).map(x => `${(x.report || '').slice(0, 7)} 每10股派${x.cash}元`).join('；'));
      if (deep.fc && deep.fc.length) L.push(`【业绩预告】` + deep.fc.slice(0, 2).map(x => `${x.report} ${x.item} ${x.low}%~${x.upper}%`).join('；'));
      if (d.ff && d.ff.length) {
        const s5 = d.ff.slice(-5).reduce((a, b) => a + b.main, 0);
        const s10 = d.ff.reduce((a, b) => a + b.main, 0);
        L.push(`【主力资金】近5日净 ${F.amt(s5)}，近10日净 ${F.amt(s10)}`);
      }
      const sc = computeScore(q, d.bars || [], fin);
      if (sc) L.push(`【规则评分】总分 ${sc.total}（${sc.verdict}）；` + sc.dims.map(x => `${x.k}${x.v}`).join(' '));
      return L.join('\n');
    },
    /* 当前页面上下文：让 AI 知道用户正在看什么 */
    pageCtx() {
      const r = parseHash();
      const L = [];
      if (r.seg === 's' && S.stock && S.stock.data.q) {
        L.push('【当前页面】个股分析页：' + (S.stock.data.q.name || ''));
      } else if (r.seg === 'company') {
        L.push('【当前页面】企业查询页' + (S.qccName ? '：正在查 ' + S.qccName : ''));
        if (S.qccLast) L.push('【已查到的企业信息】' + String(S.qccLast).slice(0, 900));
      } else if (r.seg === 'article') {
        const a = KB_MAP[r.param || (r.parts && r.parts[1])];
        if (a) L.push('【当前页面】知识条目《' + a.t + '》，板块：' + a.sec + '，摘要：' + a.brief);
      } else if (r.seg === 'home') {
        const w = (Store.d.watch || []).map(x => x.name).slice(0, 8);
        L.push('【当前页面】首页。关注列表：' + (w.length ? w.join('、') : '（空）'));
      } else if (r.seg === 'watch') {
        L.push('【当前页面】自选与持仓页');
      } else if (r.seg === 'market') {
        L.push('【当前页面】行情页');
      }
      return L.join('\n');
    },

    async liveCtx(text) {
      try {
        var codes = (String(text).match(/(?<!\d)\d{6}(?!\d)/g) || []).slice(0, 3);
        var cands = codes.slice();
        if (!cands.length) {
          var words = String(text).match(/[\u4e00-\u9fa5]{2,8}|[A-Za-z]{2,6}/g) || [];
          for (var wi = 0; wi < words.slice(0, 8).length; wi++) {
            try {
              var hit = await api.suggest(words[wi]);
              if (hit && hit.length && hit[0].secid) { cands.push(hit[0].secid); break; }
            } catch (e) { }
          }
        }
        var out = [];
        for (var ci = 0; ci < cands.slice(0, 2).length; ci++) {
          var secid = /^\d{6}$/.test(String(cands[ci])) ? GY.guessSecid(cands[ci]) : cands[ci];
          if (!secid) continue;
          try {
            var q = await api.quote(secid);
            if (q && q.name) out.push(q.name + "(" + q.code + ") 现价 " + q.price + " 涨跌 " + F.pct(q.pct) + " 最高 " + q.high + " 最低 " + q.low + " 成交额 " + F.amt(q.amount) + " 换手 " + q.turnover + "% PE " + (q.pe == null ? "无" : q.pe) + " PB " + q.pb);
          } catch (e) { }
        }
        return out.length ? "【刚刚获取的实时行情】" + out.join("；") : "";
      } catch (e) { return ""; }
    },
    async chat(messages) {
      const key = (Store.d.set.aiKey || '').trim();
      if (!key) throw new Error('还没有配置 API Key。请到「我的 → AI 研究助手」填入 DeepSeek Key。');
      const r = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify({
          model: Store.d.set.aiModel || 'deepseek-chat',
          messages, temperature: 0.6, max_tokens: 2000, stream: false
        })
      });
      const txt = await r.text();
      if (!r.ok) {
        let msg = txt.slice(0, 200);
        try { const j = JSON.parse(txt); msg = j.error?.message || msg; } catch (e) { }
        throw new Error('API ' + r.status + '：' + msg);
      }
      const j = JSON.parse(txt);
      return (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '(空回复)';
    }
  };

  async function aiRun() {
    if (!S.stock) { openChat(); return; }
    const box = $('#aiBox');
    if (box) box.innerHTML = `<div class="row"><div class="typing"><i></i><i></i><i></i></div><div class="fs12 dim3" style="margin-left:8px">AI 正在读取数据并交叉分析…（约 10-30 秒）</div></div>`;
    try {
      const text = await AI.chat([
        { role: 'system', content: AI.sys() },
        { role: 'user', content: AI.ctxText() + '\n\n请对这家公司做一次深度解读，严格按既定结构输出。' }
      ]);
      Store.d.ai[S.stock.secid] = { ts: Date.now(), text };
      Store.save();
      renderAIBox();
    } catch (e) {
      if (box) box.innerHTML = `<div class="msg err" style="max-width:100%">${esc(e.message)}</div>
        <button class="btn sm mt8" data-act="aiSettings">去设置 API Key</button>`;
    }
  }

  /* ---------------- 对话面板 ---------------- */
  const CH = { msgs: [], busy: false };
  function setFabMode(open) {
    const f = document.getElementById('aiFab');
    if (!f) return;
    f.classList.toggle('on', !!open);
    f.setAttribute('aria-label', open ? '收起 AI 助手' : 'AI 研究助手');
    f.innerHTML = open ? ic('x', 22) : ic('flame', 24) + '<i class="spark"></i>';
  }
  function toggleChat() {
    if (document.getElementById('chatWrap')) closeChat();
    else openChat();
  }
  function openChat(preset) {
    const old = $('#chatWrap');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'chatWrap';
    wrap.className = 'chat-wrap';
    wrap.innerHTML = `<div class="chat-hd">
        <button class="tb-btn plain" data-act="chatClose">${ic('back', 21)}</button>
        <div style="flex:1;min-width:0"><div class="t">AI 研究助手</div>
          <div class="s">${S.stock && S.stock.data.q ? esc(S.stock.data.q.name || '') + ' · 已载入该股全部数据' : '通用投资问答'}</div></div>
        <button class="tb-btn" data-act="aiSettings">${ic('cfg', 19)}</button>
      </div>
      <div class="chat-body" id="chatBody"></div>
      <div class="chat-chips" id="chatChips"></div>
      <div class="chat-in">
        <textarea id="chatInput" rows="1" placeholder="问点什么…"></textarea>
        <button class="chat-send" data-act="chatSend" id="chatSend">${ic('up', 19)}</button>
      </div>`;
    document.body.appendChild(wrap);
    attachMic(wrap);
    if (!CH.msgs.length && Array.isArray(Store.d.chat) && Store.d.chat.length) CH.msgs = Store.d.chat.slice(-24);
    setFabMode(true);
    renderChips();
    renderChat();
    const inp = $('#chatInput');
    inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(130, inp.scrollHeight) + 'px'; });
    setTimeout(() => inp.focus(), 200);
    if (!CH.msgs.length) {
      CH.msgs.push({ role: 'assistant', content: S.stock
        ? '我已经读取了这只股票的行情、财务、资金、筹码与主营数据。你可以直接问我，或者点下面的问题。'
        : '你好。我可以解释估值、财务、周期等问题，也能结合个股数据分析。请先打开一只股票，或直接提问。' });
      renderChat();
      if (preset) setTimeout(() => chatSend(preset), 300);
    }
  }
  function closeChat() { const w = $('#chatWrap'); if (w) w.remove(); setFabMode(false); }
  function renderChips() {
    const box = $('#chatChips');
    if (!box) return;
    const stock = !!(S.stock && S.stock.data && S.stock.data.q);
    const chips = stock
      ? ['护城河在哪里？', '现在的价格贵吗？', '最大风险是什么？', '数据有什么矛盾？', '如果只能看三个指标，看哪三个？']
      : ['解释五维评分', 'PE 多少算便宜', '怎么判断财务造假', '白酒行业怎么看', '总结历史板块要点'];
    box.innerHTML = chips.map(c => `<button class="chip" data-act="chatAsk" data-q="${esc(c)}">${esc(c)}</button>`).join('');
  }
  function saveChat() { try { Store.d.chat = CH.msgs.slice(-24); Store.save(); } catch (e) { } }
  function renderChat() {
    const box = $('#chatBody');
    if (!box) return;
    box.innerHTML = CH.msgs.map(m => m.role === 'user'
      ? `<div class="msg me">${esc(m.content)}</div>`
      : `<div class="msg ai ai-doc">${m.html ? m.html : aiRich(m.content)}</div>`).join('');
    box.scrollTop = box.scrollHeight;
  }
  async function chatSend(text) {
    const inp = $('#chatInput');
    let q = (text || (inp ? inp.value : '') || '').trim();
    if (!q || CH.busy) return;
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    try {
      const sc = await aiScreen(q);
      if (sc) {
        CH.msgs.push({ role: 'user', content: q });
        if (sc.needIndustry) {
          CH.msgs.push({ role: 'assistant', html: '<div class="as-empty">请告诉我行业名称，例如「非金属材料」「化学制品」「银行」，我就去筛。</div>' });
          saveChat(); renderChat(); return;
        }
        CH.msgs.push({ role: 'assistant', html: sc.html });
        saveChat(); renderChat();
        q = sc.prompt;
      }
    } catch (e) { }
    CH.msgs.push({ role: 'user', content: q });
    saveChat();
    renderChat();
    CH.busy = true;
    const sd = $('#chatSend'); if (sd) sd.disabled = true;
    const box = $('#chatBody');
    const tip = document.createElement('div');
    tip.className = 'msg ai';
    tip.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
    box.appendChild(tip);
    box.scrollTop = box.scrollHeight;
    try {
      const msgs = [{ role: 'system', content: AI.sys() }];
      const ctx = S.stock && S.stock.data && S.stock.data.q ? AI.ctxText() : '';
      if (ctx) msgs.push({ role: 'system', content: '当前讨论股票的真实数据：\n' + ctx });
      const pc = AI.pageCtx ? AI.pageCtx() : '';
      if (pc) msgs.push({ role: 'system', content: pc });
      try { var live = await AI.liveCtx(q); if (live) msgs.push({ role: 'system', content: live }); } catch (e) { }
      CH.msgs.slice(-10).forEach(m => {
        const c = String(m.content || '').trim() || (m.html ? '（上方已展示股票筛选结果卡片）' : '');
        if (c) msgs.push({ role: m.role, content: c });
      });
      const ans = await AI.chat(msgs);
      tip.remove();
      CH.msgs.push({ role: 'assistant', content: ans });
      saveChat();
      renderChat();
    } catch (e) {
      tip.remove();
      CH.msgs.push({ role: 'assistant', content: '' });
      const err = document.createElement('div');
      err.className = 'msg err';
      err.textContent = e.message;
      box.appendChild(err);
      box.scrollTop = box.scrollHeight;
      CH.msgs.pop();
    } finally {
      CH.busy = false;
      const sd2 = $('#chatSend'); if (sd2) sd2.disabled = false;
    }
  }

  /* ---------------- AI 设置 ---------------- */
  function openAISettings() {
    const set = Store.d.set;
    openSheet(`<div class="sheet-hd"><div class="sheet-t">AI 研究助手</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
      <div class="fs11 dim3 mb12" style="line-height:1.7">使用你自己的 DeepSeek API Key。Key 只保存在这台手机的浏览器里，不会上传到任何服务器；本页面代码是公开的，因此不要把 Key 分享给别人。</div>
      <div class="field"><label>DeepSeek API Key</label>
        <input class="input" id="aiKeyIn" type="password" autocomplete="off" placeholder="sk-..." value="${esc(set.aiKey || '')}"></div>
      <div class="field"><label>模型</label>
        <select class="input" id="aiModelIn">
          <option value="deepseek-chat" ${set.aiModel === 'deepseek-chat' ? 'selected' : ''}>deepseek-chat（推荐，快）</option>
          <option value="deepseek-reasoner" ${set.aiModel === 'deepseek-reasoner' ? 'selected' : ''}>deepseek-reasoner（更严谨，慢）</option>
        </select></div>
      <div class="btn-row mb12">
        <button class="btn" data-act="aiTest">测试连接</button>
        <button class="btn primary" data-act="aiSave">保存</button>
      </div>
      <div class="fs11 dim3" style="line-height:1.7">获取 Key：登录 platform.deepseek.com → API keys → 创建。<br>费用按 token 计，一次深度解读通常几分钱到几毛钱。</div>`);
  }


  function buildChecks(q, bars, fin, deep) {
    const out = [];
    const add = (k, t, v) => out.push({ k, t, v });
    // 1 盈利质量
    if (fin && fin.eps && fin.cfps != null && Math.abs(fin.eps) > 0.01) {
      const r = fin.cfps / fin.eps;
      add(r >= 1 ? 'ok' : r >= 0.7 ? 'warn' : 'bad', '利润有现金支撑吗',
        `每股经营现金流 ${fin.cfps.toFixed(2)} 元 / 每股收益 ${fin.eps.toFixed(2)} 元 = ${r.toFixed(2)}。` +
        (r >= 1 ? '现金流覆盖利润，盈利质量扎实。' : r >= 0.7 ? '现金流略低于利润，需留意应收与存货。' : '利润没有现金支撑，是典型的高风险信号。'));
    }
    // 2 增收不增利
    if (fin && fin.revYoy != null && fin.npYoy != null) {
      const bothUp = fin.revYoy > 0 && fin.npYoy > 0;
      const diverge = fin.revYoy > 0 && fin.npYoy < 0;
      add(bothUp ? 'ok' : diverge ? 'bad' : fin.revYoy < 0 && fin.npYoy < 0 ? 'warn' : 'warn', '增长质量',
        `营收同比 ${fin.revYoy.toFixed(1)}%，净利同比 ${fin.npYoy.toFixed(1)}%。` +
        (bothUp ? '收入与利润同向增长。' : diverge ? '增收不增利：成本或费用在吞噬利润，通常意味着竞争加剧。' : '收入与利润同时承压，处于下行期。'));
    }
    // 3 赚钱能力
    if (fin && fin.roe != null) {
      add(fin.roe > 15 ? 'ok' : fin.roe > 8 ? 'warn' : 'bad', '股东回报水平',
        `加权 ROE ${fin.roe.toFixed(2)}%，毛利率 ${fin.gpm == null ? '—' : fin.gpm.toFixed(1) + '%'}，净利率 ${fin.npm == null ? '—' : fin.npm.toFixed(1) + '%'}。` +
        (fin.roe > 15 ? '长期高于 15% 属于优秀生意的量化证据。' : '低于 15% 说明资本回报一般，需看是否处于低谷。'));
    }
    // 4 杠杆
    if (fin && fin.debt != null) {
      add(fin.debt < 50 ? 'ok' : fin.debt < 70 ? 'warn' : 'bad', '负债安全性',
        `资产负债率 ${fin.debt.toFixed(1)}%。` + (fin.debt < 50 ? '杠杆温和。' : fin.debt < 70 ? '偏高，需关注偿债能力。' : '高杠杆，利率与景气波动会被放大。'));
    }
    // 5 估值位置
    if (q && q.pe != null) {
      const pe = q.pe, pb = q.pb;
      add(pe > 0 && pe < 25 ? 'ok' : pe > 45 || pe <= 0 ? 'bad' : 'warn', '估值是否合理',
        pe > 0 ? `PE ${pe.toFixed(1)} 倍，PB ${pb == null ? '—' : pb.toFixed(2)} 倍。` + (pe < 15 ? '历史偏低估区间。' : pe < 25 ? '中等水平。' : pe < 45 ? '偏高，需要增长来消化。' : '很高，依赖强预期。') : '当前为亏损状态，PE 失效，应改用 PS 或 PB 或产能价值判断。');
    }
    // 6 筹码
    if (deep && deep.hn && deep.hn.ratio != null) {
      const r = deep.hn.ratio;
      add(r < -3 ? 'ok' : r > 10 ? 'bad' : r > 3 ? 'warn' : 'warn', '筹码结构',
        `股东户数较上期 ${r > 0 ? '+' : ''}${r.toFixed(1)}%。` + (r < -3 ? '户数下降，筹码集中，通常有大资金增持。' : r > 10 ? '户数大增，筹码分散，往往是散户接盘。' : '变化不大。'));
    }
    // 7 位置
    if (bars && bars.length > 120 && q && q.price) {
      const hi = Math.max(...bars.map(b => b.h)), lo = Math.min(...bars.map(b => b.l));
      const pos = hi > lo ? ((q.price - lo) / (hi - lo)) * 100 : 50;
      add(pos > 85 ? 'warn' : pos < 20 ? 'ok' : 'warn', '价格所处位置',
        `近 ${bars.length} 个交易日区间 ${lo.toFixed(2)}–${hi.toFixed(2)}，当前处于 ${pos.toFixed(0)}% 分位。` +
        (pos > 85 ? '接近区间高点，追高需谨慎。' : pos < 20 ? '接近区间低点，安全边际相对好。' : '位于区间中部。'));
    }
    // 8 资金
    const ff = S.stock && S.stock.data ? S.stock.data.ff : null;
    if (ff && ff.length >= 3) {
      const sum = ff.slice(-5).reduce((a, b) => a + b.main, 0);
      add(sum > 0 ? 'ok' : 'warn', '主力资金动向',
        `近 5 日主力净${sum >= 0 ? '流入' : '流出'} ${F.amt(Math.abs(sum))}。` + (sum > 0 ? '短期资金偏积极。' : '短期资金偏谨慎，注意与基本面的背离。'));
    }
    return out;
  }


  /* ---------------- 持仓粘贴导入 ---------------- */
  function parsePositions(text) {
    const out = [];
    const seen = {};
    String(text || '').split(/\r?\n/).forEach(line => {
      const ln = line.trim();
      if (!ln || ln.length < 4) return;
      if (/持仓|成本|市值|盈亏|总资产|可用|参考/.test(ln) && !/\d{6}/.test(ln)) return;
      const codeM = ln.match(/\b(\d{6})\b/) || ln.match(/\b([A-Z]{1,5})\b/);
      if (!codeM) return;
      const code = codeM[1];
      const nums = (ln.match(/\d+(?:\.\d+)?/g) || []).filter(x => x !== code);
      const ints = nums.filter(x => !x.includes('.') && +x >= 100 && +x < 1e9);
      const decs = nums.filter(x => x.includes('.') && +x > 0);
      if (!ints.length || !decs.length) return;
      const shares = Math.max.apply(null, ints.map(Number));
      // 成本价一般是最小的那个小数（现价往往更大），若只有一个小数直接用它
      const cost = decs.length > 1 ? Math.min.apply(null, decs.map(Number)) : Number(decs[0]);
      if (!shares || !cost || cost > 100000) return;
      const secid = GY.guessSecid(code);
      if (!secid || seen[secid]) return;
      seen[secid] = 1;
      out.push({ secid, code, shares, cost });
    });
    return out;
  }

  function openPosImport() {
    openSheet(`<div class="sheet-hd"><div class="sheet-t">粘贴导入持仓</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
      <div class="fs12 dim" style="line-height:1.7;margin-bottom:12px">
        在券商 App 的「持仓」页面长按全选复制，粘贴到下面即可。<br>
        每行需要能看出 <b>6 位代码</b>、<b>股数</b>、<b>成本价</b>，其它文字会自动忽略。
      </div>
      <textarea class="input big" id="posIn" placeholder="例如：&#10;贵州茅台 600519 持仓 100 股 成本 1500.20&#10;宁德时代 300750 500 股 185.5"></textarea>
      <div class="fs11 dim3 mt8" style="line-height:1.6">导入只在本机解析，不上传任何服务器。已存在的同一代码会被覆盖。</div>
      <div class="btn-row mt12">
        <button class="btn" data-act="sheetClose">取消</button>
        <button class="btn primary" data-act="posImportDo">识别并导入</button>
      </div>
      <div style="height:6px"></div>`);
  }

  async function doPosImport() {
    const txt = (($('#posIn') || {}).value) || '';
    const rows = parsePositions(txt);
    if (!rows.length) { toast('没识别到持仓：请确认每行含 6 位代码 + 股数 + 成本价'); return; }
    let ok = 0, names = [];
    for (const r of rows) {
      try {
        const q = await api.quote(r.secid);
        Store.setPos({
          secid: r.secid, code: (q && q.code) || r.code,
          name: (q && q.name) || r.code, shares: r.shares, cost: r.cost
        });
        if (q && q.name) names.push(q.name);
        ok++;
      } catch (e) { }
    }
    closeSheet();
    toast('已导入 ' + ok + ' 条持仓' + (names.length ? '：' + names.slice(0, 3).join('、') : ''));
    S.gen++; route();
  }

  function openPosEditor(secid) {
    const p = Store.posOf(secid) || { shares: '', cost: '' };
    const q = S.stock && S.stock.data.q;
    const name = q ? q.name : '';
    openSheet(`
      <div class="sheet-hd"><div class="sheet-t">${esc(name || '')} · 持仓</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
      <div class="field"><label>持仓股数</label><input class="input" id="psShares" type="number" inputmode="numeric" placeholder="例如 1000" value="${p.shares || ''}"></div>
      <div class="field"><label>成本价（元）</label><input class="input" id="psCost" type="number" inputmode="decimal" step="0.001" placeholder="例如 1680.5" value="${p.cost || ''}"></div>
      <div class="fs11 dim3 mb12">留空股数则删除该持仓。盈亏按实时价计算，仅存本机。</div>
      <button class="btn primary" data-act="savePos" data-s="${secid}" data-n="${esc(name || '')}" data-c="${esc(q ? q.code : '')}">保存</button>
      <div style="height:8px"></div>
      <button class="btn warn" data-act="delPos" data-s="${secid}">删除持仓记录</button>
      <div style="height:6px"></div>`);
    setTimeout(() => { const el = $('#psShares'); if (el) el.focus(); }, 240);
  }

  /* ============================================================
     搜索
     ============================================================ */
  function openSearch(kbMode) {
    let wrap = $('#searchWrap');
    if (wrap) wrap.remove();
    wrap = document.createElement('div');
    wrap.id = 'searchWrap';
    wrap.className = 'search-wrap';
    wrap.innerHTML = `<div class="search-bar">
        <input class="search-input" id="sInput" placeholder="${kbMode ? '搜索知识条目…' : '代码 / 名称 / 拼音，如 600519、茅台'}" autocomplete="off" autocorrect="off" spellcheck="false">
        <button class="search-cancel" data-act="searchClose">取消</button>
      </div><div class="search-body" id="sBody"></div>`;
    document.body.appendChild(wrap);
    const inp = $('#sInput');
    setTimeout(() => inp.focus(), 120);
    const body = $('#sBody');
    if (kbMode) {
      body.innerHTML = KB_ALL.slice(0, 8).map(a => artRow(a, true)).join('');
      inp.addEventListener('input', GY.debounce(() => {
        const kw = inp.value.trim().toLowerCase();
        if (!kw) { body.innerHTML = KB_ALL.slice(0, 8).map(a => artRow(a, true)).join(''); return; }
        const hit = KB_ALL.filter(a => (a.t + a.brief + a.body + (a.tags || []).join('')).toLowerCase().indexOf(kw) >= 0);
        body.innerHTML = hit.length ? hit.map(a => artRow(a, true)).join('') : emptyBox('没有匹配的知识条目', '试试"估值""周期""护城河"');
      }, 180));
      return;
    }
    const histHTML = () => {
      const h = Store.d.set.searchHist || [];
      return `<div class="row mb8" style="padding-left:4px"><div class="fs11 dim3" style="flex:1">搜索记录</div>
          ${h.length ? `<button class="chip" style="padding:4px 10px;font-size:11px" data-act="searchHistClear">清空</button>` : ''}</div>
        <div class="row" id="searchHist" style="flex-wrap:wrap;gap:8px;margin-bottom:16px">${h.length
          ? h.map(k => `<button class="chip" data-act="searchHistRun" data-kw="${esc(k)}">${esc(k)}</button>`).join('')
          : '<div class="fs11 dim3" style="padding:6px 4px">暂无搜索记录</div>'}</div>`;
    };
    const hotHTML = () => `<div class="fs11 dim3 mb8" style="padding-left:4px">热门股票（支持繁体输入）</div>
      <div class="row" style="flex-wrap:wrap;gap:8px">${HOT.map(h => `<button class="chip" data-act="addHot" data-s="${h.secid}" data-n="${esc(h.name)}" data-c="${h.code}">${esc(h.name)}</button>`).join('')}</div>`;
    body.innerHTML = histHTML() + hotHTML();
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') pushSearchHist(inp.value); });
    inp.addEventListener('input', GY.debounce(async () => {
      const kw = inp.value.trim();
      if (!kw) { body.innerHTML = histHTML() + hotHTML(); return; }
      body.innerHTML = skelList(3);
      let list = await api.suggest(kw);
      const simp = t2s(kw);
      if (!list.length && simp !== kw) list = await api.suggest(simp);
      if (!list.length) { body.innerHTML = emptyBox('没找到相关股票', '试试完整代码或名称（繁体已自动转换）'); return; }
      body.innerHTML = list.map(x => `<div class="qrow" style="margin-bottom:8px" data-act="stock" data-s="${x.secid}" data-n="${esc(x.name)}" data-c="${esc(x.code)}">
        <div style="flex:1;min-width:0"><div class="qname">${esc(x.name)} ${mkTag(x.mk)}</div><div class="qcode">${esc(x.code)} · ${esc(x.type || '')}</div></div>
        <div class="li-arrow">${ic('right', 16)}</div></div>`).join('') +
        (simp !== kw ? `<div class="fs11 dim3 mt8 tr">已按简体「${esc(simp)}」检索</div>` : '');
    }, 260));
  }
  function closeSearch() { const w = $('#searchWrap'); if (w) w.remove(); }

  /* ============================================================
     事件
     ============================================================ */
  /* ============================================================
     书架 + 站内阅读器（自有文件导入 / 公版古文）
     ============================================================ */
  const PUBLIC_BOOKS = [
    {
      id: 'pb05', t: '国富论（导读）', a: '亚当·斯密 · 1776', tag: '公版 · 导读',
      ext: { t: 'Project Gutenberg 英文原版全文（公有领域）', u: 'https://www.gutenberg.org/ebooks/3300' },
      text: `【导读】《国富论》为什么值得读

一、它回答的核心问题
一个国家为什么富、为什么穷。斯密的答案不是黄金储备，也不是君主英明，而是"劳动生产力"——同样的人口，分工越细、交换越自由，产出就越高。

二、全书最有名的三个思想
1）分工受市场范围限制。小镇养不起专职铁匠，只能什么都做一点；市场越大，专业化越深，效率越高。这条规律今天用来解释城市化、平台经济、全球供应链都成立。
2）看不见的手。每个人只想自己的利益，但在竞争中会被价格引导着去满足别人的需要。注意：斯密并没有说"逐利自然向善"，他强调的是竞争与规则存在，私利才会产生公益结果。
3）政府的三项职责：国防、司法、公共工程。除此之外少干预——这是"小政府"论述的源头。

三、容易被忽略的一篇：论殖民地
斯密用大量篇幅批评重商主义：把贸易当零和、用关税与垄断保护本国商人，最终伤害的是本国消费者。他主张的是"更大市场 + 更自由交换"。

四、今天怎么用
- 一家公司靠"专业化分工 + 规模"降成本 → 斯密式护城河。
- 行业被地方保护、牌照、关税切成碎片市场 → 分工无法深化，效率天花板很低。
- 判断政策：扩大市场范围的（统一大市场、互联互通、降关税）长期利多生产率；切割市场的，短期护住既得利益，长期压低效率。

五、阅读建议
全书五篇、体量很大。普通读者建议只读：第一篇前三章（分工与价值）、第四篇（重商主义批判），其余当工具书。
中文译本注意：郭大力、王亚南等现代译本仍受版权保护，本站不提供；英文原版自 1776 年起属公有领域，可用下方按钮读全文。`
    },
    {
      id: 'pb06', t: '道德情操论（导读）', a: '亚当·斯密 · 1759', tag: '公版 · 导读',
      ext: { t: 'Project Gutenberg 英文原版全文（公有领域）', u: 'https://www.gutenberg.org/ebooks/67363' },
      text: `【导读】斯密的另一本书：《道德情操论》

一、为什么读它
《国富论》讲"人如何逐利"，《道德情操论》讲"人为什么会有道德感"。两本合起来才是完整的斯密。只读前者，容易把他误读成纯粹的功利主义者。

二、三个核心概念
1）同情共感：我们天生会设身处地感受他人处境，看到别人痛苦自己也不适。这是道德判断的起点。
2）公正的旁观者：在心里设想一个中立观察者，用它检验自己的行为是否得体。这是良心的原型。
3）合宜性：道德不是算利弊，而是"在这个场合，这样的情绪与行为是否恰当"。

三、与《国富论》的关系
市场需要信任、契约与声誉才能运转。斯密并不认为人只知自私，而是认为人同时具备自利与同情，制度要做的是让两者不冲突。

四、今天的映射
公司治理中的信任成本、品牌声誉、行业自律，本质都在处理"看不见的手够不到的地方"。凡是需要长期合作的场景，道德与声誉都是效率的一部分。`
    },
    {
      id: 'pb01', t: '师说', a: '韩愈', tag: '公版古文',
      text: `古之学者必有师。师者，所以传道受业解惑也。人非生而知之者，孰能无惑？惑而不从师，其为惑也，终不解矣。生乎吾前，其闻道也固先乎吾，吾从而师之；生乎吾后，其闻道也亦先乎吾，吾从而师之。吾师道也，夫庸知其年之先后生于吾乎？是故无贵无贱，无长无少，道之所存，师之所存也。\n\n嗟乎！师道之不传也久矣！欲人之无惑也难矣！古之圣人，其出人也远矣，犹且从师而问焉；今之众人，其下圣人也亦远矣，而耻学于师。是故圣益圣，愚益愚。圣人之所以为圣，愚人之所以为愚，其皆出于此乎？\n\n爱其子，择师而教之；于其身也，则耻师焉，惑矣。彼童子之师，授之书而习其句读者，非吾所谓传其道解其惑者也。句读之不知，惑之不解，或师焉，或不焉，小学而大遗，吾未见其明也。\n\n巫医乐师百工之人，不耻相师。士大夫之族，曰师曰弟子云者，则群聚而笑之。问之，则曰："彼与彼年相若也，道相似也。位卑则足羞，官盛则近谀。"呜呼！师道之不复可知矣。巫医乐师百工之人，君子不齿，今其智乃反不能及，其可怪也欤！\n\n圣人无常师。孔子师郯子、苌弘、师襄、老聃。郯子之徒，其贤不及孔子。孔子曰：三人行，则必有我师。是故弟子不必不如师，师不必贤于弟子，闻道有先后，术业有专攻，如是而已。\n\n李氏子蟠，年十七，好古文，六艺经传皆通习之，不拘于时，学于余。余嘉其能行古道，作《师说》以贻之。`
    },
    {
      id: 'pb02', t: '岳阳楼记', a: '范仲淹', tag: '公版古文',
      text: `庆历四年春，滕子京谪守巴陵郡。越明年，政通人和，百废具兴。乃重修岳阳楼，增其旧制，刻唐贤今人诗赋于其上。属予作文以记之。\n\n予观夫巴陵胜状，在洞庭一湖。衔远山，吞长江，浩浩汤汤，横无际涯；朝晖夕阴，气象万千。此则岳阳楼之大观也，前人之述备矣。然则北通巫峡，南极潇湘，迁客骚人，多会于此，览物之情，得无异乎？\n\n若夫淫雨霏霏，连月不开，阴风怒号，浊浪排空；日星隐曜，山岳潜形；商旅不行，樯倾楫摧；薄暮冥冥，虎啸猿啼。登斯楼也，则有去国怀乡，忧谗畏讥，满目萧然，感极而悲者矣。\n\n至若春和景明，波澜不惊，上下天光，一碧万顷；沙鸥翔集，锦鳞游泳；岸芷汀兰，郁郁青青。而或长烟一空，皓月千里，浮光跃金，静影沉璧，渔歌互答，此乐何极！登斯楼也，则有心旷神怡，宠辱偕忘，把酒临风，其喜洋洋者矣。\n\n嗟夫！予尝求古仁人之心，或异二者之为，何哉？不以物喜，不以己悲；居庙堂之高则忧其民；处江湖之远则忧其君。是进亦忧，退亦忧。然则何时而乐耶？其必曰"先天下之忧而忧，后天下之乐而乐"乎。噫！微斯人，吾谁与归？时六年九月十五日。`
    },
    {
      id: 'pb03', t: '陋室铭', a: '刘禹锡', tag: '公版古文',
      text: `山不在高，有仙则名。水不在深，有龙则灵。斯是陋室，惟吾德馨。苔痕上阶绿，草色入帘青。谈笑有鸿儒，往来无白丁。可以调素琴，阅金经。无丝竹之乱耳，无案牍之劳形。南阳诸葛庐，西蜀子云亭。孔子云：何陋之有？`
    },
    {
      id: 'pb04', t: '清静经', a: '传为葛玄录', tag: '公版道家',
      text: `老君曰：大道无形，生育天地；大道无情，运行日月；大道无名，长养万物；吾不知其名，强名曰道。\n\n夫道者：有清有浊，有动有静；天清地浊，天动地静。男清女浊，男动女静。降本流末，而生万物。清者浊之源，动者静之基。人能常清静，天地悉皆归。\n\n夫人神好清，而心扰之；人心好静，而欲牵之。常能遣其欲，而心自静；澄其心，而神自清。自然六欲不生，三毒消灭。所以不能者，为心未澄，欲未遣也。\n\n能遣之者，内观其心，心无其心；外观其形，形无其形；远观其物，物无其物。三者既悟，唯见于空。观空亦空，空无所空；所空既无，无无亦无；无无既无，湛然常寂。寂无所寂，欲岂能生？欲既不生，即是真静。真常应物，真常得性；常应常静，常清静矣。\n\n如此清静，渐入真道；既入真道，名为得道，虽名得道，实无所得；为化众生，名为得道；能悟之者，可传圣道。\n\n老君曰：上士无争，下士好争；上德不德，下德执德。执著之者，不明道德。众生所以不得真道者，为有妄心。既有妄心，即惊其神；既惊其神，即著万物；即著万物，即生贪求；既生贪求，即是烦恼；烦恼妄想，忧苦身心，便遭浊辱，流浪生死，常沉苦海，永失真道。真常之道，悟者自得，得悟道者，常清静矣。`
    }
  ];

  function shelfBooks() {
    Store.d.shelf = Store.d.shelf || [];
    return Store.d.shelf;
  }
  function allBooks() {
    const mine = shelfBooks().map(b => Object.assign({ own: true }, b));
    const pub = PUBLIC_BOOKS.map(b => Object.assign({ own: false }, b));
    return pub.concat(mine);
  }

  function viewShelf() {
    const books = allBooks();
    paint(topbar('我的书架', {
      back: true,
      sub: `<span>站内阅读 · 进度自动保存</span><span class="sp"></span><span class="dim3">${books.length} 本</span>`,
      right: `<button class="tb-btn" data-act="shelfImport" aria-label="导入">${ic('plus', 20)}</button>`
    }) + `<div class="view">
      <button class="btn primary mb12" data-act="shelfImport">${ic('up', 16)} 导入本地文件（.txt / .md）</button>
      <div class="fs11 dim3" style="line-height:1.7;padding:0 4px 12px">
        导入的正文只存在你手机里，不上传服务器。<b>受版权保护的整书无法在站内分发</b>，可用「书单」里的官方免费入口在浏览器中阅读，或把自己合法获得的文本导入书架。
      </div>
      ${books.map(b => `<div class="li" data-act="readerOpen" data-id="${b.id}">
        <div style="flex:1;min-width:0">
          <div class="li-t">${esc(b.t)}</div>
          <div class="li-s">${esc(b.a || '未知作者')} · ${esc(b.tag || (b.own ? '我的文件' : '公版'))} · ${String(b.text || '').length} 字</div>
        </div>
        <div class="li-arrow">${ic('right', 16)}</div></div>`).join('')}
    </div>`, 'know', true);
  }

  function importBook() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.txt,.md,text/plain,text/markdown';
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      if (f.size > 1.2 * 1024 * 1024) { toast('文件太大（>1.2MB），请拆分后导入'); return; }
      const rd = new FileReader();
      rd.onload = () => {
        const text = String(rd.result || '').replace(/\r\n/g, '\n');
        if (!text.trim()) return toast('文件没有内容');
        const id = 'my' + Date.now().toString(36);
        shelfBooks().push({ id, t: f.name.replace(/\.(txt|md)$/i, ''), a: '本地文件', tag: '导入', text: text.slice(0, 400000) });
        Store.save();
        toast('已加入书架');
        S.gen++; route();
      };
      rd.readAsText(f, 'utf-8');
    });
    inp.click();
  }

  const RD = { size: 17, lh: 2.0, theme: 'auto', id: null };
  function openReader(id) {
    const b = allBooks().find(x => x.id === id);
    if (!b) return;
    RD.id = id;
    const prog = (Store.d.readPos || {})[id] || 0;
    const wrap = document.createElement('div');
    wrap.className = 'reader';
    wrap.id = 'reader';
    wrap.innerHTML = `<div class="rd-hd">
        <button class="tb-btn plain" data-act="readerClose">${ic('back', 22)}</button>
        <div style="flex:1;min-width:0"><div class="rd-t">${esc(b.t)}</div><div class="rd-s">${esc(b.a || '')}</div></div>
        <button class="tb-btn" data-act="readerCfg">${ic('cfg', 20)}</button>
      </div>
      <div class="rd-body" id="rdBody">
        ${String(b.text || '').split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}
        <div class="rd-end">— 全文完 —</div>
      </div>
      ${b.ext ? '<a class="rd-ext" href="' + esc(b.ext.u) + '" target="_blank" rel="noopener">' + esc(b.ext.t) + ' ↗</a>' : ''}
      <div class="rd-ft"><div class="rd-bar"><i id="rdBar"></i></div><div class="rd-pct" id="rdPct">${Math.round(prog * 100)}%</div></div>`;
    document.body.appendChild(wrap);
    const body = wrap.querySelector('#rdBody');
    body.scrollTop = prog * (body.scrollHeight - body.clientHeight);
    const upd = () => {
      const max = body.scrollHeight - body.clientHeight;
      const p = max > 0 ? body.scrollTop / max : 0;
      const bar = wrap.querySelector('#rdBar'); if (bar) bar.style.width = (p * 100) + '%';
      const pct = wrap.querySelector('#rdPct'); if (pct) pct.textContent = Math.round(p * 100) + '%';
      Store.d.readPos = Store.d.readPos || {};
      Store.d.readPos[id] = Math.min(1, Math.max(0, p));
      clearTimeout(wrap._t); wrap._t = setTimeout(() => Store.save(), 400);
    };
    body.addEventListener('scroll', upd);
    upd();
    applyReaderStyle();
  }
  function applyReaderStyle() {
    const w = document.getElementById('reader');
    if (!w) return;
    w.style.setProperty('--rd-size', RD.size + 'px');
    w.style.setProperty('--rd-lh', String(RD.lh));
    w.dataset.rdtheme = RD.theme;
  }
  function closeReader() {
    const w = document.getElementById('reader');
    if (w) w.remove();
    Store.save();
  }
  function readerCfg() {
    openSheet(`<div class="sheet-hd"><div class="sheet-t">阅读设置</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
      <div class="fs11 dim3 mb8">字号</div>
      <div class="seg mb12"><button data-act="rdSize" data-v="-1">A−</button><button data-act="rdSize" data-v="0">标准</button><button data-act="rdSize" data-v="1">A+</button></div>
      <div class="fs11 dim3 mb8">行距</div>
      <div class="seg mb12"><button data-act="rdLh" data-v="-1">紧</button><button data-act="rdLh" data-v="0">中</button><button data-act="rdLh" data-v="1">松</button></div>
      <div class="fs11 dim3 mb8">底色</div>
      <div class="seg"><button data-act="rdTheme" data-v="auto">跟随系统</button><button data-act="rdTheme" data-v="sepia">米黄</button><button data-act="rdTheme" data-v="dark">夜间</button></div>
      <div style="height:10px"></div>`);
  }

  /* ============================================================
     搜索：历史记录 + 繁体转简体
     ============================================================ */
  const T2S_PAIRS = '國国學学經经現现務务發发體体價价買买賣卖產产業业資资銀银錢钱開开關关東东車车長长馬马鳥鸟魚鱼龍龙門门話话說说請请謝謝愛爱戀恋歡欢樂乐戲戏艺藝術术書书報报紙纸筆笔畫画圖图題题風风雲云電电氣气機机網网絡络軟软電电脑脑貿贸運运輸输鐵铁鋼钢礦矿農农漁渔藥药醫医險险債债貸贷匯汇歐欧亞亚灣湾臺台區区縣县鄉乡運运動动遊游傳传統统歷历歲岁萬万億亿兩两隻只個个們们這这來来時时後后裡里為为對对與与將将從从會会現现當当實際际經濟济企業业銀银行银行銀行银行農业業農園园廠厂員员總总專专線线設设計计標标準准許许證证監监審审稅税費费額额紅红綠绿藍蓝黃黄鐘钟錶表檯台矽硅';
  let T2S_MAP = null;
  function buildT2S() {
    T2S_MAP = {};
    for (let i = 0; i + 1 < T2S_PAIRS.length; i += 2) T2S_MAP[T2S_PAIRS[i]] = T2S_PAIRS[i + 1];
  }
  function t2s(str) {
    if (!T2S_MAP) buildT2S();
    let out = '';
    for (const ch of String(str || '')) out += T2S_MAP[ch] || ch;
    return out;
  }
  function pushSearchHist(kw) {
    kw = String(kw || '').trim();
    if (!kw) return;
    const h = (Store.d.set.searchHist || []).filter(x => x !== kw);
    h.unshift(kw);
    Store.d.set.searchHist = h.slice(0, 12);
    Store.save();
  }

  /* 供 cloud.js 等外部模块调用 */
  /* ============================================================
     企业查询（企查查 · 走 CloudBase 国内网关）
     ============================================================ */
  const QCC_EP = 'https://ycbasr-d5gvv7az2cb986021-1316612369.ap-shanghai.app.tcloudbase.com/qccProxy';

  async function qccQuery(name) {
    const ck = 'qcc:' + name;
    try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && Date.now() - c.ts < 30 * 864e5) return c.data; } catch (e) { }

    const hit = (j) => {
      const d = (j && j.data) || {};
      const kp = d.get_key_personnel && d.get_key_personnel.ok ? d.get_key_personnel.data : null;
      const reg = d.get_company_registration_info && d.get_company_registration_info.ok ? d.get_company_registration_info.data : null;
      return !!((kp && (kp['主要人员信息'] || kp['企业名称'])) || (reg && reg['企业名称']));
    };
    const ask = async (n) => {
      const r = await fetch(QCC_EP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: n }) });
      return await r.json();
    };

    let last = null;
    // 1) 先按原样 / 常见后缀试
    for (const n of [name, name + '股份有限公司', name + '有限公司']) {
      try { last = await ask(n); if (hit(last)) { cache(ck, last); return last; } } catch (e) { }
    }
    // 2) 兜底：用股票简称解析工商全称（东财 F10 的 ORG_NAME）
    try {
      const list = await api.suggest(name);
      if (list && list.length) {
        const o = await api.orgn(GY.secuCode(list[0].secid));
        const full = o && o.name;
        if (full) {
          last = await ask(full);
          if (hit(last)) { cache(ck, last); return last; }
        }
      }
    } catch (e) { }
    return last;
  }
  function cache(k, v) { try { localStorage.setItem(k, JSON.stringify({ ts: Date.now(), data: v })); } catch (e) { } }

  function kvRows(obj, skip) {
    return Object.keys(obj || {}).filter(k => !(skip || []).includes(k)).map(k => {
      const v = obj[k];
      if (v == null || v === '' ) return '';
      return `<div class="row" style="padding:9px 0;border-bottom:.5px solid var(--line);align-items:flex-start">
        <div class="fs11 dim3" style="width:88px;flex:none">${esc(k)}</div>
        <div class="fs12" style="flex:1;min-width:0;line-height:1.55">${esc(String(v)).slice(0, 220)}</div></div>`;
    }).join('');
  }

  function viewCompany() {
    const q = S.qccName || '';
    paint(topbar('企业查询', {
      back: true,
      sub: `<span>企查查 · 工商/董监高/实控人</span><span class="sp"></span><span class="dim3">30 天缓存</span>`,
      right: `<button class="tb-btn" data-act="search">${ic('search', 19)}</button>`
    }) + `<div class="view">
      <div class="card mb12">
        <div class="field" style="margin-bottom:10px"><label>输入公司名称（可先写简称，自动补全）</label>
          <input class="input" id="qccName" placeholder="如 贵州茅台 / 宁德时代 / 比亚迪" value="${esc(q)}"></div>
        <button class="btn primary" data-act="qccRun">${ic('search', 16)} 查询企业档案</button>
      </div>
      <div id="qccBox">${emptyBox('输入公司名称开始查询', '会返回：工商登记 · 主要人员（董监高）· 实际控制人 · 公司概况')}</div>
    </div>`, 'me', true);
  }

  async function runQcc(name) {
    const box = $('#qccBox');
    if (!box) return;
    if (!name) return toast('请输入公司名称');
    S.qccName = name;
    box.innerHTML = `<div class="card"><div class="row"><div class="typing"><i></i><i></i><i></i></div>
      <div class="fs12 dim3" style="margin-left:8px">正在查询 ${esc(name)} …（约 5–15 秒）</div></div></div>`;
    try {
      const j = await qccQuery(name);
      const d = (j && j.data) || {};
      const reg = d.get_company_registration_info && d.get_company_registration_info.ok ? d.get_company_registration_info.data : null;
      const kp = d.get_key_personnel && d.get_key_personnel.ok ? d.get_key_personnel.data : null;
      const ac = d.get_actual_controller && d.get_actual_controller.ok ? d.get_actual_controller.data : null;
      const pf = d.get_company_profile && d.get_company_profile.ok ? d.get_company_profile.data : null;
      if (!reg && !kp) {
        box.innerHTML = emptyBox('没有查到', '请试完整名称，如「贵州茅台酒股份有限公司」');
        return;
      }
      let h = '';
      if (kp && kp['主要人员信息']) {
        const list = kp['主要人员信息'] || [];
        h += `<details class="acc" open><summary>主要人员（董监高）<span class="acc-x">${list.length} 人</span><span class="chev">${ic('right', 15)}</span></summary>
          <div class="acc-body">${esc(kp['企业名称'] || '')}
          ${list.map(p => `<div class="row" style="padding:9px 0;border-bottom:.5px solid var(--line);align-items:flex-start">
            <div style="width:52px;flex:none" class="fs13 b6">${esc(p['姓名'] || '')}</div>
            <div style="flex:1;min-width:0"><div class="fs12">${esc(p['职务'] || '')}</div>
              <div class="fs11 dim3">${esc(p['本届任期'] || '')}</div></div>
            ${p['持股数'] ? `<div class="tr fs11 dim">${esc(p['持股数'])}<br>${esc(p['持股比例'] || '')}</div>` : ''}
          </div>`).join('')}</div></details>`;
      }
      if (reg) h += `<details class="acc" open><summary>工商登记<span class="acc-x">注册资本 / 成立日期 / 地址</span><span class="chev">${ic('right', 15)}</span></summary>
        <div class="acc-body">${kvRows(reg, ['企业名称'])}</div></details>`;
      if (ac) h += `<details class="acc"><summary>实际控制人<span class="acc-x">${esc(String(Object.values(ac)[0] || '').slice(0, 18))}</span><span class="chev">${ic('right', 15)}</span></summary>
        <div class="acc-body">${kvRows(ac)}</div></details>`;
      if (pf) h += `<details class="acc"><summary>公司概况<span class="acc-x">简介 / 主营</span><span class="chev">${ic('right', 15)}</span></summary>
        <div class="acc-body">${kvRows(pf)}</div></details>`;
      h += `<div class="btn-row mt12"><button class="btn" data-act="qccRun">重新查询</button>
        <button class="btn" data-act="noteNew">${ic('pen', 15)} 记笔记</button></div>
        <div class="fs10 dim3 mt8">数据来源：企查查 · 30 天内不重复查询以节省积分</div>`;
      // 把查到的企业信息存成上下文，供 AI 使用
      S.qccLast = '企业：' + (S.qccName || '') +
        ' | 主要人员：' + ((kp && kp['主要人员信息']) || []).slice(0, 12).map(x => x['姓名'] + '/' + x['职务']).join('；') +
        ' | 工商：' + (reg ? [reg['企业名称'], reg['法定代表人'], reg['注册资本'], reg['成立日期']].filter(Boolean).join(' / ') : '无');
      box.innerHTML = h;
    } catch (e) {
      box.innerHTML = `<div class="card fs12" style="color:#ff9a9a">查询失败：${esc(e.message)}<br><span class="dim3">检查网络或稍后再试</span></div>`;
    }
  }

  /* ============================================================
     股票术语词典
     ============================================================ */
  const TERMS = window.KB_TERMS || [];
  const TERM_CATS = ['全部'].concat(Array.from(new Set(TERMS.map(t => t.c))));
  // 个股页指标 → 术语词典条目
  const TERM_MAP = {
    '市盈率': 'PE（市盈率）', '市净率': 'PB（市净率）', '换手率': '换手率',
    '量比': '量比', '成交额': '成交额', '成交量': '成交量'
  };

  function viewTerms(cat, kw) {
    S.termCat = cat || S.termCat || '全部';
    const q = (kw == null ? (S.termKw || '') : kw).trim();
    S.termKw = q;
    let list = TERMS;
    if (S.termCat !== '全部') list = list.filter(t => t.c === S.termCat);
    if (q) {
      const low = q.toLowerCase(), low2 = t2s(q).toLowerCase();
      list = list.filter(t => (t.t + t.d + (t.e || '')).toLowerCase().indexOf(low) >= 0 ||
        (t.t + t.d + (t.e || '')).toLowerCase().indexOf(low2) >= 0);
    }
    paint(topbar('股票术语词典', {
      back: true,
      sub: `<span>${TERMS.length} 条 · 用人话说清</span><span class="sp"></span><span class="dim3">${list.length} 条命中</span>`
    }) + `<div class="view">
      <div class="field" style="margin-bottom:10px">
        <input class="input" id="termQ" placeholder="搜术语：PE / 换手率 / 涨停 / 商誉…" value="${esc(q)}"
          oninput="(function(v){window.__termTimer&&clearTimeout(window.__termTimer);window.__termTimer=setTimeout(function(){location.hash='#/terms?q='+encodeURIComponent(v)},320)})(this.value)">
      </div>
      <div class="row" style="gap:8px;overflow-x:auto;padding:0 2px 12px;scrollbar-width:none">
        ${TERM_CATS.map(c => `<button class="chip ${S.termCat === c ? 'on' : ''}" data-act="termCat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
      </div>
      ${list.length ? list.map(t => `<details class="acc">
        <summary>${esc(t.t)}<span class="acc-x">${esc(t.c)}</span><span class="chev">${ic('right', 15)}</span></summary>
        <div class="acc-body">
          <div class="fs13" style="line-height:1.8">${esc(t.d)}</div>
          ${t.e ? `<div class="fs12 dim3 mt8" style="line-height:1.75;padding:9px 11px;background:var(--glass-2);border-radius:10px">${esc(t.e)}</div>` : ''}
        </div></details>`).join('')
        : emptyBox('没找到这个术语', '换个说法试试，或点"全部"浏览')}
      <div class="fs10 dim3 tc" style="padding:14px 0 6px">共 ${TERMS.length} 条 · 仅供学习参考</div>
    </div>`, 'know', true);
  }

  /* 把正文里的术语变成可点（文章/知识条目用） */
  function linkTerms(root) {
    if (!root || !TERMS.length) return;
    const SKIP = { '大盘': 1, '公司': 1, '股票': 1, '市场': 1, '业绩': 1 };
    const names = TERMS.map(t => String(t.t).replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim())
      .filter(n => n.length >= 2 && !SKIP[n])
      .sort((a, b) => b.length - a.length);
    if (!names.length) return;
    const esc2 = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(' + names.map(esc2).join('|') + ')', 'g');
    const jobs = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || node.nodeValue.length < 2) continue;
      re.lastIndex = 0;
      if (re.test(node.nodeValue)) jobs.push(node);
    }
    jobs.forEach(nd => {
      re.lastIndex = 0;
      const span = document.createElement('span');
      span.innerHTML = esc(nd.nodeValue).replace(re, m => `<b class="gloss-b" data-gloss="${esc(m)}">${esc(m)}</b>`);
      if (nd.parentNode) nd.parentNode.replaceChild(span, nd);
    });
  }
  window.GY_LINK_TERMS = linkTerms;

  /* ---------- 长按术语 → 小气泡解释（点任意处关闭） ---------- */
  function findTerm(name) {
    if (!name) return null;
    const n = String(name).replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
    return TERMS.find(x => x.t === name) ||
      TERMS.find(x => String(x.t).indexOf(n) >= 0) ||
      TERMS.find(x => n.indexOf(String(x.t).replace(/（.*?）/g, '')) >= 0 && String(x.t).length >= 2) ||
      null;
  }
  function closeGloss() {
    const p = document.getElementById('glossPop');
    if (p) p.remove();
    document.removeEventListener('click', closeGloss, true);
    document.removeEventListener('touchstart', closeGloss, true);
    document.removeEventListener('scroll', closeGloss, true);
  }
  function showGloss(name, x, y) {
    closeGloss();
    const t = findTerm(name);
    if (!t) return;
    const p = document.createElement('div');
    p.id = 'glossPop';
    p.className = 'gloss';
    p.innerHTML = `<div class="gloss-hd"><b>${esc(t.t)}</b><span class="gloss-x">✕</span></div>
      <div class="gloss-d">${esc(t.d)}</div>
      ${t.e ? `<div class="gloss-e">${esc(t.e)}</div>` : ''}
      <div class="gloss-ft" data-act="termsOpen">完整索引 →</div>`;
    document.body.appendChild(p);
    // 定位：优先显示在手指上方，不超出屏幕
    const w = Math.min(300, window.innerWidth - 24);
    p.style.width = w + 'px';
    const rect = p.getBoundingClientRect();
    let left = Math.max(12, Math.min(window.innerWidth - w - 12, x - w / 2));
    let top = y - rect.height - 14;
    if (top < 70) top = y + 22;
    if (top + rect.height > window.innerHeight - 20) top = Math.max(70, window.innerHeight - rect.height - 20);
    p.style.left = left + 'px';
    p.style.top = top + 'px';
    p.classList.add('on');
    const stop = e => { if (!p.contains(e.target)) closeGloss(); };
    setTimeout(() => {
      document.addEventListener('click', stop, true);
      document.addEventListener('touchstart', stop, true);
      document.addEventListener('scroll', closeGloss, true);
    }, 30);
    p.addEventListener('click', e => { if (e.target.classList.contains('gloss-x')) { e.stopPropagation(); closeGloss(); } });
  }
  window.GY_GLOSS = showGloss;

  /* 长按（450ms）触发，短按无反应；鼠标环境用右键或双击 */
  (function bindGloss() {
    let timer = null, sx = 0, sy = 0, target = null;
    const start = e => {
      const el = e.target.closest ? e.target.closest('[data-gloss]') : null;
      if (!el) return;
      const pt = (e.touches && e.touches[0]) || e;
      sx = pt.clientX; sy = pt.clientY; target = el;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) { } }
        showGloss(el.dataset.gloss, sx, sy);
        target = null;
      }, 450);
    };
    const cancel = () => { clearTimeout(timer); target = null; };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!target) return;
      const pt = e.touches[0];
      if (Math.abs(pt.clientX - sx) > 12 || Math.abs(pt.clientY - sy) > 12) cancel();
    }, { passive: true });
    document.addEventListener('touchend', cancel);
    document.addEventListener('touchcancel', cancel);
    // 桌面端：右键 / 双击
    document.addEventListener('contextmenu', e => {
      const el = e.target.closest && e.target.closest('[data-gloss]');
      if (!el) return;
      e.preventDefault();
      showGloss(el.dataset.gloss, e.clientX, e.clientY);
    });
    document.addEventListener('dblclick', e => {
      const el = e.target.closest && e.target.closest('[data-gloss]');
      if (!el) return;
      showGloss(el.dataset.gloss, e.clientX, e.clientY);
    });
  })();

  /* 微信读书：手机优先唤起 App，失败再落到 App Store / 网页 */
  function openWeread(keyword) {
    const kw = encodeURIComponent(keyword || '');
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    const isMobile = isIOS || /Android/i.test(navigator.userAgent);
    if (!isMobile) { window.open('https://weread.qq.com/web/search/books?keyword=' + kw, '_blank'); return; }
    const appUrl = 'weread://search?keyword=' + kw;
    const webUrl = 'https://weread.qq.com/web/search/books?keyword=' + kw;
    const storeUrl = isIOS ? 'https://apps.apple.com/cn/app/id1098642650' : 'https://app.mi.com/details?id=com.tencent.weread';
    let left = false;
    const onHide = () => { left = true; };
    document.addEventListener('visibilitychange', onHide, { once: true });
    const t = Date.now();
    try { location.href = appUrl; } catch (e) { }
    setTimeout(() => {
      document.removeEventListener('visibilitychange', onHide);
      if (left || document.hidden || Date.now() - t < 1200) return;
      if (confirm('没安装微信读书？确定=去应用商店，取消=网页版打开')) window.location.href = storeUrl;
      else window.open(webUrl, '_blank');
    }, 1600);
  }

  /* ============================================================
     选股器：行业板块 + 条件筛选
     ============================================================ */
  const SCREEN = { board: "", peMin: 5, peMax: 10, pbMax: "", mcapMin: "", data: null };

  function viewScreener() {
    paint(topbar("选股器", {
      back: true,
      sub: `<span>行业板块 + 条件筛选</span><span class="sp"></span><span class="dim3">数据来自东方财富</span>`
    }) + `<div class="view">
      <div class="card mb12">
        <div class="fs11 dim3 mb8">① 选择行业板块</div>
        <div id="scIndustries" class="row" style="flex-wrap:wrap;gap:8px;max-height:150px;overflow-y:auto">正在加载…</div>
        <div class="sep"></div>
        <div class="fs11 dim3 mb8">② 设置条件</div>
        <div class="g2" style="gap:9px">
          <div><div class="fs10 dim3">市盈率 ≥</div><input class="input" id="scPeMin" type="number" inputmode="decimal" value="${SCREEN.peMin}" placeholder="5"></div>
          <div><div class="fs10 dim3">市盈率 ≤</div><input class="input" id="scPeMax" type="number" inputmode="decimal" value="${SCREEN.peMax}" placeholder="10"></div>
          <div><div class="fs10 dim3">市净率 ≤</div><input class="input" id="scPbMax" type="number" inputmode="decimal" value="${SCREEN.pbMax}" placeholder="不限"></div>
          <div><div class="fs10 dim3">总市值 ≥（亿）</div><input class="input" id="scMcap" type="number" inputmode="decimal" value="${SCREEN.mcapMin}" placeholder="不限"></div>
        </div>
        <div class="btn-row mt12">
          <button class="btn primary" data-act="scRun">开始筛选</button>
          <button class="btn" data-act="scAi">让 AI 解读</button>
        </div>
      </div>
      <div id="screenBox">${emptyBox("选一个行业再点开始筛选", "例如：行业选「非金属材料」，市盈率 5–10")}</div>
    </div>`, "market", true);
    loadIndustries();
  }

  async function loadIndustries() {
    const box = $("#scIndustries");
    if (!box) return;
    try {
      if (!S.industries) {
        const r = await api.clist({ fs: "m:90+t:2", fid: "f3", po: 1, pz: 100 });
        S.industries = (r.list || []).filter(x => /^BK/.test(x.code));
      }
      const list = S.industries.slice(0, 80);
      box.innerHTML = list.map(x => `<button class="chip ${SCREEN.board === x.code ? "on" : ""}" data-act="scPick" data-c="${x.code}" data-n="${esc(x.name)}">${esc(x.name)}</button>`).join("");
    } catch (e) {
      box.innerHTML = `<span class="fs12 dim3">行业列表加载失败</span>`;
    }
  }

  async function runScreen() {
    const box = $("#screenBox");
    if (!SCREEN.board) return toast("先选一个行业板块");
    SCREEN.peMin = numOrNull($("#scPeMin"));
    SCREEN.peMax = numOrNull($("#scPeMax"));
    SCREEN.pbMax = numOrNull($("#scPbMax"));
    SCREEN.mcapMin = numOrNull($("#scMcap"));
    box.innerHTML = `<div class="card"><div class="row"><div class="typing"><i></i><i></i><i></i></div><div class="fs12 dim3" style="margin-left:8px">正在筛选…</div></div></div>`;
    try {
      let all = [], total = 0;
      for (let pn = 1; pn <= 4; pn++) {
        const r = await api.clist({ fs: "b:" + SCREEN.board, fid: "f3", po: 1, pz: 100, pn });
        total = r.total || all.length;
        all = all.concat(r.list || []);
        if (all.length >= total || (r.list || []).length < 100) break;
      }
      const f = SCREEN;
      const list = all.filter(x => {
        const pe = x.pe;
        if (f.peMin != null && (pe == null || pe < f.peMin)) return false;
        if (f.peMax != null && (pe == null || pe > f.peMax)) return false;
        if (f.pbMax != null && (x.pb == null || x.pb > f.pbMax)) return false;
        if (f.mcapMin != null && (x.mcap == null || x.mcap < f.mcapMin * 1e8)) return false;
        return true;
      }).sort((a, b) => (a.pe == null ? 1e9 : a.pe) - (b.pe == null ? 1e9 : b.pe));
      SCREEN.data = list;
      if (!list.length) { box.innerHTML = emptyBox("没有符合条件的股票", `该行业共 ${total} 只，放宽条件再试`); return; }
      box.innerHTML = `<div class="sect-hd"><div class="sect-t">命中 <b>${list.length}</b> 只</div><div class="sect-x">行业共 ${total} 只</div></div>`
        + list.slice(0, 60).map((x, i) => `<div class="li" data-act="stock" data-s="${x.secid}" data-n="${esc(x.name)}" data-c="${esc(x.code)}">
            <div style="width:22px;flex:none" class="fs11 dim3">${i + 1}</div>
            <div style="flex:1;min-width:0"><div class="li-t">${esc(x.name)}</div>
              <div class="li-s">${esc(x.code)} · PE ${x.pe == null ? "—" : x.pe.toFixed(1)} · PB ${x.pb == null ? "—" : x.pb.toFixed(2)} · 市值 ${F.cap(x.mcap)}</div></div>
            <div class="tr"><div class="${F.cls(x.pct)} num b6">${F.pct(x.pct)}</div>
              <div class="fs11 dim3 num">${x.price == null ? "—" : x.price.toFixed(2)}</div></div>
            <button class="chip" data-act="addHot" data-s="${x.secid}" data-n="${esc(x.name)}" data-c="${esc(x.code)}">+ 自选</button>
          </div>`).join("")
        + (list.length > 60 ? `<div class="fs11 dim3 tc mt8">仅显示前 60 只</div>` : "")
        + `<div class="fs10 dim3 mt12">筛选口径：东财实时行情 · PE 为动态市盈率 · 亏损股 PE 显示为空会被排除</div>`;
    } catch (e) {
      box.innerHTML = `<div class="card fs12" style="color:#ff9a9a">筛选失败：${esc(e.message)}</div>`;
    }
  }

  function numOrNull(el) {
    const v = el ? String(el.value).trim() : "";
    if (!v) return null;
    const n = Number(v);
    return isFinite(n) ? n : null;
  }

  /* ---------- AI 本地工具：自然语言选股 ---------- */
  async function ensureIndustries() {
    if (S.industries && S.industries.length) return S.industries;
    const r = await api.clist({ fs: "m:90+t:2", fid: "f3", po: 1, pz: 100 });
    S.industries = (r.list || []).filter(x => /^BK/.test(x.code));
    return S.industries;
  }

  function parseScreenIntent(text) {
    const t = t2s(String(text || ""));
    if (!/(市盈率|PE|pe|筛选|选股|找|推荐|便宜|低估值)/.test(t)) return null;
    const out = {};
    const peRange = t.match(/(?:市盈率|PE|pe)[^0-9]{0,6}(\d+(?:\.\d+)?)\s*[到\-~至]\s*(\d+(?:\.\d+)?)/);
    if (peRange) { out.peMin = Number(peRange[1]); out.peMax = Number(peRange[2]); }
    else {
      const peMax = t.match(/(?:市盈率|PE|pe)[^0-9]{0,6}(?:低于|小于|不超过|<|≤)\s*(\d+(?:\.\d+)?)/);
      if (peMax) out.peMax = Number(peMax[1]);
      const peMin = t.match(/(?:市盈率|PE|pe)[^0-9]{0,6}(?:高于|大于|超过|>|≥)\s*(\d+(?:\.\d+)?)/);
      if (peMin) out.peMin = Number(peMin[1]);
    }
    const pbMax = t.match(/(?:市净率|PB|pb)[^0-9]{0,6}(?:低于|小于|不超过|<|≤)\s*(\d+(?:\.\d+)?)/);
    if (pbMax) out.pbMax = Number(pbMax[1]);
    if (out.peMin == null && out.peMax == null) return null;
    return out;
  }

  async function findIndustryIn(text) {
    const t = t2s(String(text || ""));
    const inds = await ensureIndustries();
    let best = null;
    for (const x of inds) {
      const n = String(x.name || "");
      if (n.length >= 2 && t.indexOf(n) >= 0) { if (!best || n.length > best.name.length) best = x; }
    }
    return best;
  }

  async function aiScreen(text) {
    const intent = parseScreenIntent(text);
    if (!intent) return null;
    const ind = await findIndustryIn(text);
    if (!ind) return { needIndustry: true };
    let all = [], total = 0;
    for (let pn = 1; pn <= 4; pn++) {
      const r = await api.clist({ fs: "b:" + ind.code, fid: "f3", po: 1, pz: 100, pn });
      total = r.total || all.length;
      all = all.concat(r.list || []);
      if (all.length >= total || (r.list || []).length < 100) break;
    }
    const list = all.filter(x => {
      if (intent.peMin != null && (x.pe == null || x.pe < intent.peMin)) return false;
      if (intent.peMax != null && (x.pe == null || x.pe > intent.peMax)) return false;
      if (intent.pbMax != null && (x.pb == null || x.pb > intent.pbMax)) return false;
      return true;
    }).sort((a, b) => (a.pe == null ? 1e9 : a.pe) - (b.pe == null ? 1e9 : b.pe));
    SCREEN.board = ind.code;
    SCREEN.peMin = intent.peMin; SCREEN.peMax = intent.peMax; SCREEN.pbMax = intent.pbMax == null ? "" : intent.pbMax;
    SCREEN.data = list;
    S.screenBoardName = ind.name;
    const cond = "市盈率 " + (intent.peMin == null ? "不限" : intent.peMin) + "–" + (intent.peMax == null ? "不限" : intent.peMax) + (intent.pbMax != null ? "，市净率 ≤ " + intent.pbMax : "");
    let html = `<div class="ai-screen"><div class="as-hd">🎯 已按你的要求筛选：${esc(ind.name)} · ${esc(cond)}</div>`;
    if (!list.length) {
      html += `<div class="as-empty">该行业共 ${total} 只，没有符合条件的。可以放宽区间或换行业。</div></div>`;
      return { html, prompt: `我在${ind.name}行业按${cond}筛选，没有符合的股票。请说明可能的原因，并建议我如何调整条件。` };
    }
    html += `<div class="as-sub">命中 ${list.length} 只（行业共 ${total} 只），按市盈率从低到高：</div>`;
    html += list.slice(0, 12).map((x, i) => `<div class="as-row" data-act="stock" data-s="${x.secid}" data-n="${esc(x.name)}" data-c="${esc(x.code)}">      <span class="as-i">${i + 1}</span>      <span class="as-n">${esc(x.name)}<em>${esc(x.code)}</em></span>      <span class="as-k">PE ${x.pe == null ? "—" : x.pe.toFixed(1)}<em>PB ${x.pb == null ? "—" : x.pb.toFixed(2)}</em></span>      <span class="as-p ${F.cls(x.pct)}">${F.pct(x.pct)}</span></div>`).join("");
    html += `<div class="as-ft"><button class="chip" data-act="screenOpen">在选股器中继续调整 →</button></div></div>`;
    const rowsTxt = list.slice(0, 12).map(x => x.name + "(" + x.code + ") PE " + (x.pe == null ? "—" : x.pe.toFixed(1)) + " PB " + (x.pb == null ? "—" : x.pb.toFixed(2)) + " 市值 " + F.cap(x.mcap)).join("；");
    return { html, prompt: `我在${ind.name}行业按${cond}筛出这些股票：${rowsTxt}。请分析这批股票的共同特征、可能的估值陷阱，并给我三条可执行的核实建议。` };
  }

  window.GY_UI = { openSheet, closeSheet, toast, go, route: () => { S.gen++; route(); } };
  window.GY_STORE = Store;

  const ACT = {
    go(el) {
      const to = el.dataset.to;
      // 已经在当前页：回到顶部（首页再刷新一次），这是 iOS 上点选当前标签的惯常行为
      if (location.hash === '#/' + to) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (to === 'home') { S.gen++; route(); }
        return;
      }
      go(to);
    },
    back() { if (history.length > 1) history.back(); else go('market'); },
    search() { openSearch(false); },
    kbSearch() { openSearch(true); },
    searchClose() { closeSearch(); },
    sheetClose() { closeSheet(); },
    refresh() { const r = parseHash(); S.gen++; clearTimers(); route(); toast('已刷新'); },
    stock(el) {
      const si = $('#sInput');
      if (si && si.value.trim()) pushSearchHist(si.value);
      openSearchCloseSafe();
      go('s/' + el.dataset.s);
    },
    addHot(el) {
      const s = el.dataset.s;
      Store.addWatch({ secid: s, code: el.dataset.c, name: el.dataset.n });
      closeSearch();
      toast('已加入自选');
      if (parseHash().seg === 'watch') { S.gen++; route(); }
      go('s/' + s);
    },
    favStock(el) {
      const s = el.dataset.s;
      if (Store.isWatch(s)) { Store.delWatch(s); toast('已移出自选'); }
      else { Store.addWatch({ secid: s, code: (S.stock.data.q || {}).code, name: (S.stock.data.q || {}).name }); toast('已加入自选'); }
      S.gen++; route();
    },
    shareStock(el) {
      const s = el.dataset.s;
      const q = S.stock.data.q || {};
      const url = location.origin + location.pathname + '#/s/' + s;
      if (navigator.share) navigator.share({ title: q.name || s, text: q.name + ' ' + (q.price || '') + ' ' + F.pct(q.pct), url }).catch(() => { });
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('链接已复制'));
      else toast('长按地址栏可分享');
    },
    idxTab(el, e) {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      S.idxTab = b.dataset.t;
      document.querySelectorAll('[data-act="idxTab"] button').forEach(x => x.classList.toggle('on', x.dataset.t === S.idxTab));
      loadIndices(S.gen);
    },
    rankTab(el, e) {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      S.rankTab = b.dataset.t;
      document.querySelectorAll('#rankSeg button').forEach(x => x.classList.toggle('on', x.dataset.t === S.rankTab));
      const box = $('#rankBox'); if (box) box.innerHTML = skelList(3);
      loadRank(S.gen);
    },
    watchTab(el, e) {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      S.watchTab = b.dataset.t;
      S.gen++;
      viewWatch();
    },
    klt(el, e) {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      S.stock.period = b.dataset.t === 'trend' ? 'trend' : Number(b.dataset.t);
      document.querySelectorAll('[data-act="klt"] button').forEach(x => x.classList.toggle('on', x.dataset.t === String(S.stock.period)));
      const ss = $('#subSeg'); if (ss) ss.style.display = S.stock.period === 'trend' ? 'none' : 'flex';
      const box = $('#chartBox'); if (box) box.innerHTML = skelList(1);
      loadChart(S.stock.secid, S.gen);
    },
    sub(el, e) {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      S.stock.sub = b.dataset.t;
      document.querySelectorAll('[data-act="sub"] button').forEach(x => x.classList.toggle('on', x.dataset.t === S.stock.sub));
      loadChart(S.stock.secid, S.gen);
    },
    section(el) { go('know/' + el.dataset.sec); },
    article(el) { if (el.dataset.id) go('article/' + el.dataset.id); },
    fav(el) {
      const id = el.dataset.id;
      const on = Store.toggleFav(id);
      toast(on ? '已收藏' : '已取消收藏');
      S.gen++; route();
    },
    notes() { go('notes'); },
    noteNew(el) {
      const pre = {};
      if (el && el.dataset.id) { const a = KB_MAP[el.dataset.id]; if (a) { pre.title = a.t; pre.body = ''; pre.ref = a.id; } }
      const q = S.stock && S.stock.data.q;
      if (!pre.title && q && q.name) { pre.title = q.name + ' 研究笔记'; pre.secid = S.stock.secid; pre.code = q.code; pre.name = q.name; }
      if (pre.ref) { const a = KB_MAP[pre.ref]; pre.body = ''; }
      openNoteEditor(pre);
    },
    noteOpen(el) { go('note/' + el.dataset.id); },
    noteEdit(el) { const nt = Store.d.notes.find(x => x.id === el.dataset.id); if (nt) openNoteEditor(nt); },
    noteSave(el) {
      const id = el.dataset.id;
      const title = ($('#ntTitle') || {}).value || '';
      const body = ($('#ntBody') || {}).value || '';
      if (!title.trim() && !body.trim()) { toast('内容为空'); return; }
      if (id) Store.updNote(id, { title, body });
      else {
        const onStock = parseHash().seg === 's';
        const q = onStock && S.stock ? S.stock.data.q : null;
        Store.addNote({ title, body, secid: q ? S.stock.secid : '', code: q ? q.code : '', name: q ? q.name : '' });
      }
      closeSheet(); toast('已保存');
      S.gen++; route();
    },
    noteDel(el) {
      if (!confirm('确定删除这条笔记？')) return;
      Store.delNote(el.dataset.id); toast('已删除'); go('notes');
    },
    editPos(el) { openPosEditor(el.dataset.s); },
    posImport() { openPosImport(); },
    posImportDo() { doPosImport(); },
    savePos(el) {
      const secid = el.dataset.s;
      const shares = parseFloat(($('#psShares') || {}).value || '0');
      const cost = parseFloat(($('#psCost') || {}).value || '0');
      if (!shares || shares <= 0) { Store.delPos(secid); closeSheet(); toast('已删除持仓记录'); S.gen++; route(); return; }
      if (!cost || cost <= 0) { toast('请填写有效成本价'); return; }
      Store.setPos({ secid, code: el.dataset.c, name: el.dataset.n, shares, cost });
      closeSheet(); toast('持仓已保存'); S.gen++; route();
    },
    delPos(el) { Store.delPos(el.dataset.s); closeSheet(); toast('已删除'); S.gen++; route(); },
    export() {
      const txt = Store.exportJSON();
      const blob = new Blob([txt], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '老胡知识库备份-' + GY.ymd(Date.now()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('已导出，可在"文件"App 中查看');
    },
    import() {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.json,application/json';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try { Store.importJSON(String(rd.result)); toast('导入成功'); S.gen++; route(); }
          catch (e) { toast('导入失败：' + e.message); }
        };
        rd.readAsText(f);
      });
      inp.click();
    },
    clearCache() { GY.clearCache(); toast('行情缓存已清除'); },
    wipe() {
      if (!confirm('将清空自选、持仓、笔记与收藏，且不可恢复。建议先导出备份。确定继续？')) return;
      Store.clearAll(); toast('已清空'); S.gen++; route();
    },
    toggleColor() { Store.set('color', Store.d.set.color === 'us' ? 'cn' : 'us'); applySettings(); S.gen++; route(); },
    toggleFont() { Store.set('fs', Store.d.set.fs === 'lg' ? 'sm' : 'lg'); applySettings(); S.gen++; route(); },
    cycleTheme() {
      const order = ['auto', 'dark', 'light'];
      const cur = Store.d.set.theme || 'auto';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      Store.set('theme', next);
      applySettings();
      toast('外观：' + ({ auto: '跟随系统', dark: '深色', light: '浅色' })[next]);
      S.gen++; route();
    },
    toggleAuto() { Store.set('auto', Store.d.set.auto ? 0 : 1); S.gen++; route(); },
    aiSettings() { openAISettings(); },
    aiSave() {
      const k = (($('#aiKeyIn') || {}).value || '').trim();
      const m = (($('#aiModelIn') || {}).value) || 'deepseek-chat';
      Store.set('aiKey', k);
      Store.set('aiModel', m);
      closeSheet();
      toast(k ? 'AI 已启用' : '已清空 Key');
      S.gen++; route();
    },
    async aiTest(el) {
      const k = (($('#aiKeyIn') || {}).value || '').trim();
      const m = (($('#aiModelIn') || {}).value) || 'deepseek-chat';
      if (!k) return toast('请先填入 API Key');
      const old = el.textContent;
      el.textContent = '测试中…'; el.disabled = true;
      try {
        const r = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k },
          body: JSON.stringify({ model: m, messages: [{ role: 'user', content: '只回复两个字：正常' }], max_tokens: 10 })
        });
        const t = await r.text();
        if (!r.ok) { let msg = t.slice(0, 160); try { msg = JSON.parse(t).error.message; } catch (e) { } throw new Error(msg); }
        const j = JSON.parse(t);
        toast('连接正常：' + ((j.choices && j.choices[0].message.content) || 'OK'));
      } catch (e) {
        toast('失败：' + e.message.slice(0, 90), 3600);
      } finally { el.textContent = old; el.disabled = false; }
    },
    aiRun() { aiRun(); },
    voice(el) { startVoice(el); },
    shelfOpen() { go('shelf'); },
    shelfImport() { importBook(); },
    readerOpen(el) { openReader(el.dataset.id); },
    readerClose() { closeReader(); },
    readerCfg() { readerCfg(); },
    rdSize(el) { const v = +el.dataset.v; RD.size = v === 0 ? 17 : Math.max(13, Math.min(25, RD.size + v)); applyReaderStyle(); },
    rdLh(el) { const v = +el.dataset.v; RD.lh = v === 0 ? 2.0 : Math.max(1.4, Math.min(2.6, +(RD.lh + v * 0.15).toFixed(2))); applyReaderStyle(); },
    rdTheme(el) { RD.theme = el.dataset.v; applyReaderStyle(); },
    searchHistClear() { Store.set('searchHist', []); const b = $('#searchHist'); if (b) b.innerHTML = '<div class="fs11 dim3" style="padding:6px 4px">暂无搜索记录</div>'; },
    searchHistRun(el) { const i = $('#sInput'); if (i) { i.value = el.dataset.kw; i.dispatchEvent(new Event('input', { bubbles: true })); } },
    /* ---------- 云端同步 / 报告 ---------- */
    msgCloud() { },
    cloudOpen() { CLOUD.sheet(); },
    qccRun() {
      const inp = $('#qccName');
      const name = ((inp && inp.value) || S.qccName || '').trim();
      runQcc(name);
    },
    qccOpen() { go('company'); },
    termCat(el) { S.termCat = el.dataset.c; viewTerms(S.termCat, S.termKw || ''); },
    termPop(el) {
      const want = el.dataset.t || '';
      const t = TERMS.find(x => x.t === want) || TERMS.find(x => want.indexOf(x.t) >= 0 || x.t.indexOf(want) >= 0);
      if (!t) return toast('词典里暂无该术语');
      openSheet(`<div class="sheet-hd"><div class="sheet-t">${esc(t.t)}</div>
          <div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
        <div class="fs11 dim3 mb8">${esc(t.c)}</div>
        <div class="fs13" style="line-height:1.85">${esc(t.d)}</div>
        ${t.e ? `<div class="fs12 dim3 mt12" style="line-height:1.8;padding:11px 13px;background:var(--glass-2);border-radius:11px">${esc(t.e)}</div>` : ''}
        <div class="btn-row mt12">
          <button class="btn" data-act="termsOpen">查看完整词典</button>
        </div>
        <div style="height:6px"></div>`);
    },
    termsOpen() { go('terms'); },
    screenOpen() { go('screen'); },
    scPick(el) { SCREEN.board = el.dataset.c; S.screenBoardName = el.dataset.n; loadIndustries(); },
    scRun() { runScreen(); },
    scAi() {
      const list = (SCREEN.data || []).slice(0, 15);
      if (!list.length) return toast('先筛选出结果');
      const name = S.screenBoardName || '该行业';
      const rows = list.map(x => x.name + '(' + x.code + ') PE ' + (x.pe == null ? '—' : x.pe.toFixed(1)) + ' PB ' + (x.pb == null ? '—' : x.pb.toFixed(2)) + ' 市值 ' + F.cap(x.mcap) + ' 涨跌 ' + F.pct(x.pct)).join('；');
      openChat();
      setTimeout(() => chatSend('我在「' + name + '」行业里按市盈率 ' + (SCREEN.peMin == null ? '不限' : SCREEN.peMin) + '–' + (SCREEN.peMax == null ? '不限' : SCREEN.peMax) + ' 筛出这些股票：' + rows + '。请分析这批股票的共同特征、可能存在哪些估值陷阱，并给出我应该重点核实的三件事。'), 400);
    },
    copyTitle() {
      const el = document.querySelector('.art-t') || document.querySelector('.tb-title');
      const raw = el ? String(el.textContent || '').trim() : '';
      const t = raw.replace(/[《》]/g, '').trim();
      if (!t) return toast('没找到书名');
      const done = () => toast('已复制：' + t);
      const fallback = () => {
        const x = document.createElement('textarea');
        x.value = t; document.body.appendChild(x); x.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请长按选择'); }
        x.remove();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(fallback);
      else fallback();
    },
    openWeread(el, e) { if (e) e.preventDefault(); openWeread(el.dataset.k || ''); },
    stockQcc() {
      const q = S.stock && S.stock.data && S.stock.data.q;
      if (!q || !q.name) return toast('等行情加载完再点');
      S.qccName = q.name;
      go('company');
      setTimeout(() => { const i = $('#qccName'); if (i) i.value = q.name; runQcc(q.name); }, 350);
    },
    cloudClose() { closeSheet(); },
    async cloudSave() { },
    async cloudUnlock() {
      const pass = (($('#clPass') || {}).value || '').trim();
      if (!pass) return toast('请输入口令');
      try {
        await CLOUD.unlock(pass);
        closeSheet();
        toast('已解锁云端 · 之后改动 3 秒自动上传');
        S.gen++; route();
      } catch (e) { toast('失败：' + e.message, 3600); }
    },
    async cloudDaily() {
      try {
        const rep = await CLOUD.autoDaily(AI.chat, AI.ctxText());
        closeSheet();
        toast(rep && rep.length ? '已生成 ' + rep.length + ' 份报告' : '今天已生成过；换个股后再试');
        S.gen++; route();
      } catch (e) { toast('失败：' + e.message, 3600); }
    },
    async cloudVerify() { },
    async cloudPush() {
      try { const r = await CLOUD.push(); toast('已上传（' + new Date(r.at).toLocaleTimeString('zh-CN') + '）'); }
      catch (e) { toast('上传失败：' + e.message, 3000); }
    },
    async cloudPull() {
      try {
        const d = await CLOUD.pull();
        if (!d) return toast('云端还没有数据');
        if (!confirm('用云端数据覆盖本机吗？（本机当前的自选/持仓/笔记会被替换）')) return;
        const s = Store.d;
        s.watch = d.watchlist || s.watch;
        s.pos = d.positions || s.pos;
        s.notes = d.notes || s.notes;
        Store.save(); closeSheet(); toast('已恢复'); S.gen++; route();
      } catch (e) { toast('拉取失败：' + e.message, 3000); }
    },
    async cloudReports() {
      try {
        const list = await CLOUD.reports();
        openSheet(`<div class="sheet-hd"><div class="sheet-t">AI 报告</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
          ${list.length ? list.map(r => `<div class="note-card">
            <div class="note-t">${esc(r.label || '报告')} · ${esc(r.date || '')}</div>
            <div class="ai-doc mt8">${aiRich(r.content || '')}</div></div>`).join('')
            : '<div class="fs12 dim3" style="padding:16px 0">还没有报告。云函数首次定时运行后（每天 08:05）会生成。</div>'}`);
      } catch (e) { toast('读取失败：' + e.message, 3000); }
    },
    aiChat() { toggleChat(); },
    chatClose() { closeChat(); },
    chatSend() { chatSend(); },
    chatAsk(el) { chatSend(el.dataset.q); },
    about() {
      openSheet(`<div class="sheet-hd"><div class="sheet-t">关于老胡知识库</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
        <div class="art-body" style="font-size:14px;line-height:1.75">
          <p><strong>老胡知识库 v${VER}</strong> 是一个纯前端的个人股票研究与知识库：所有个人数据（自选、持仓、笔记、收藏）只保存在本机浏览器中，不上传任何服务器。</p>
          <h3>数据来源</h3>
          <ul>
            <li>行情、K 线、资金流、公告、财务指标：东方财富公开接口</li>
            <li>知识库：本地内置，共 ${KB_ALL.length} 篇（历史 ${KB.history.length} / 经济 ${KB.economy.length} / 文化 ${KB.culture.length}）</li>
          </ul>
          <h3>使用提示</h3>
          <ul>
            <li>行情为公开接口数据，可能有数十秒延迟，仅用于个人研究。</li>
            <li>图表支持手指按住拖动查看十字光标数据。</li>
            <li>换手机或清理浏览器数据前，请先在"我的 → 导出备份"保存 JSON。</li>
          </ul>
          <h3>免责声明</h3>
          <p>本应用提供的所有数据、评分与内容仅用于个人学习研究，<strong>不构成任何投资建议</strong>。股市有风险，投资需谨慎。</p>
        </div>`);
    },
    installHint() {
      openSheet(`<div class="sheet-hd"><div class="sheet-t">添加到 iPhone 主屏幕</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
        <div class="art-body" style="font-size:14px">
          <ol>
            <li>用 <strong>Safari</strong> 打开本页面（必须是 Safari，微信/Chrome 内无法添加）。</li>
            <li>点击底部的 <strong>分享按钮 ⬆</strong>。</li>
            <li>向下滑动，选择 <strong>"添加到主屏幕"</strong>。</li>
            <li>点右上角"添加"，桌面就会出现「老胡知识库」图标。</li>
          </ol>
          <p>添加后是全屏无地址栏的独立 App，双击图标即可打开，已读的知识条目与界面可离线查看。</p>
        </div>`);
    },
    favList() {
      const ids = Store.d.fav;
      openSheet(`<div class="sheet-hd"><div class="sheet-t">知识收藏 ${ids.length}</div><div class="sheet-close" data-act="sheetClose">${ic('x', 16)}</div></div>
        ${ids.length ? ids.map(id => artRow(KB_MAP[id], true)).join('') : `<div class="fs12 dim3" style="padding:20px 0;text-align:center">还没有收藏，在条目底部点"收藏"</div>`}`);
    },
    settings() { go('me'); }
  };
  function openSearchCloseSafe() { closeSearch(); }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    // 段控件内部按钮的点击交给容器
    if (['idxTab', 'rankTab', 'watchTab', 'klt', 'sub'].indexOf(el.dataset.act) >= 0 && !e.target.closest('button[data-t]')) return;
    e.preventDefault();
    try { fn(el, e); } catch (err) { console.error(err); }
  });

  /* 键盘：Esc 依次收起 聊天 → 搜索 → 弹层（电脑端） */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('chatWrap')) return closeChat();
    if (document.getElementById('searchWrap')) return closeSearch();
    const sh = document.getElementById('sheet');
    if (sh && !sh.hidden) return closeSheet();
  });

  /* ---------------- 启动 ---------------- */
  function boot() {
    Store.load();
    applySettings();
    if (MQ_LIGHT && MQ_LIGHT.addEventListener) {
      MQ_LIGHT.addEventListener('change', () => {
        if ((Store.d.set.theme || 'auto') === 'auto') applyTheme();
      });
    }
    window.addEventListener('hashchange', route);
    if (!location.hash) location.replace('#/home');
    route();
    setTimeout(() => {
      const b = document.getElementById('boot');
      if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 420); }
    }, 420);
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
    if (Store.d.set.first) {
      Store.set('first', false);
      setTimeout(() => ACT.installHint(), 900);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
