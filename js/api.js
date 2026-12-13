/* ============================================================
   老胡知识库 · 数据层（浏览器直连东方财富公开接口，JSONP 绕开跨域）
   ============================================================ */
const GY = (window.GY = {});
(function (G) {
  'use strict';

  /* ---------------- 基础工具 ---------------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  G.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);
  G.n = v => { if (v === null || v === undefined || v === '' || v === '-' || v === '--') return null; const x = Number(v); return isFinite(x) ? x : null; };
  G.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  G.today = () => new Date();
  G.hhmm = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  G.ymd = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  G.relTime = ts => {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return '刚刚';
    if (s < 3600) return Math.floor(s / 60) + '分钟前';
    if (s < 86400) return Math.floor(s / 3600) + '小时前';
    if (s < 86400 * 30) return Math.floor(s / 86400) + '天前';
    return G.ymd(ts);
  };

  /* ---------------- 数值格式 ---------------- */
  const F = (G.fmt = {});
  F.num = (v, d = 2) => { const n = G.n(v); if (n === null) return '—'; return d === 0 ? String(Math.round(n)) : n.toFixed(d); };
  F.pct = v => { const n = G.n(v); if (n === null) return '—'; return (n > 0 ? '+' : '') + n.toFixed(2) + '%'; };
  F.chg = v => { const n = G.n(v); if (n === null) return '—'; return (n > 0 ? '+' : '') + n.toFixed(2); };
  F.sign = v => (G.n(v) === null ? '—' : G.n(v) > 0 ? '+' : '');
  F.cls = v => { const n = G.n(v); return n === null || n === 0 ? 'flat' : n > 0 ? 'up' : 'down'; };
  F.amt = v => {
    const n = G.n(v); if (n === null) return '—';
    const a = Math.abs(n);
    if (a >= 1e12) return (n / 1e12).toFixed(2) + '万亿';
    if (a >= 1e8) return (n / 1e8).toFixed(2) + '亿';
    if (a >= 1e4) return (n / 1e4).toFixed(1) + '万';
    return n.toFixed(0);
  };
  F.cap = v => {
    const n = G.n(v); if (n === null) return '—';
    if (Math.abs(n) >= 1e12) return (n / 1e12).toFixed(2) + '万亿';
    if (Math.abs(n) >= 1e8) return (n / 1e8).toFixed(0) + '亿';
    return fmtSmall(n);
  };
  function fmtSmall(n) { if (Math.abs(n) >= 1e4) return (n / 1e4).toFixed(0) + '万'; return n.toFixed(0); }
  F.hand = v => { const n = G.n(v); if (n === null) return '—'; if (Math.abs(n) >= 1e8) return (n / 1e8).toFixed(2) + '亿手'; if (Math.abs(n) >= 1e4) return (n / 1e4).toFixed(1) + '万手'; return n.toFixed(0) + '手'; };
  F.price = (v, dec) => { const n = G.n(v); if (n === null) return '—'; const d = dec == null ? (Math.abs(n) < 1 ? 3 : Math.abs(n) < 10 ? 2 : 2) : dec; return n.toFixed(d); };

  /* ---------------- JSONP（带一次自动重试） ---------------- */
  let seq = 0;
  function jsonpOnce(url, opt) {
    opt = opt || {};
    const cbName = '__gyk' + (++seq) + Math.random().toString(36).slice(2, 6);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      let done = false;
      const cleanup = () => { try { delete window[cbName]; } catch (e) { window[cbName] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); };
      const timer = setTimeout(() => { if (done) return; done = true; cleanup(); reject(new Error('timeout')); }, opt.timeout || 12000);
      window[cbName] = data => { if (done) return; done = true; clearTimeout(timer); cleanup(); resolve(data); };
      s.onerror = () => { if (done) return; done = true; clearTimeout(timer); cleanup(); reject(new Error('network')); };
      s.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + (opt.cbParam || 'cb') + '=' + cbName + '&_=' + Date.now();
      document.head.appendChild(s);
    });
  }
  function jsonp(url, opt) {
    opt = opt || {};
    const retries = opt.retries == null ? 1 : opt.retries;
    return jsonpOnce(url, opt).catch(err => {
      if (retries <= 0) throw err;
      return new Promise(r => setTimeout(r, 380)).then(() => jsonpOnce(url, opt));
    });
  }
  G.jsonp = jsonp;

  /* ---------------- 缓存 ---------------- */
  const mem = new Map();
  function memGet(k) { const v = mem.get(k); if (!v) return null; if (v.exp < Date.now()) { mem.delete(k); return null; } return v.v; }
  function memSet(k, v, ttl) { mem.set(k, { v, exp: Date.now() + ttl }); }
  G.clearCache = () => { mem.clear(); };

  const LS = {
    get(k) { try { const r = localStorage.getItem('gyk.c.' + k); if (!r) return null; const o = JSON.parse(r); if (o.exp < Date.now()) return null; return o.v; } catch (e) { return null; } },
    set(k, v, ttl) { try { localStorage.setItem('gyk.c.' + k, JSON.stringify({ v, exp: Date.now() + ttl })); } catch (e) { } }
  };

  async function fetchCached(key, ttl, fn) {
    const m = memGet(key);
    if (m) return m;
    try {
      const v = await fn();
      memSet(key, v, ttl);
      return v;
    } catch (e) {
      const old = memGet(key);
      if (old) return old;
      throw e;
    }
  }

  /* ---------------- secid 与市场 ---------------- */
  const EM = 'https://' + 'push2' + '.eastmoney.com';
  const EMH = 'https://push2his.eastmoney.com';
  const UTC = 'fa5fd1943c7b386f172d6893dbfba10b';

  G.marketOf = secid => {
    const m = String(secid).split('.')[0];
    if (m === '105' || m === '106' || m === '107') return 'us';
    if (m === '116') return 'hk';
    if (m === '100' || m === '124') return 'idx';
    return 'a';
  };
  G.mkLabel = mk => ({ a: 'A股', hk: '港股', us: '美股', idx: '指数' }[mk] || 'A股');
  G.mkCls = mk => ({ a: 'a', hk: 'hk', us: 'us', idx: 'a' }[mk] || 'a');

  // 从 6 位/美股代码 猜测 secid（搜索接口失败时的兜底）
  G.guessSecid = raw => {
    const c = String(raw || '').trim().toUpperCase();
    if (/^\d\.|^\d{3}\./.test(c) && c.indexOf('.') > 0) return c;
    if (/^\d{6}$/.test(c)) {
      if (/^(6|9)/.test(c)) return '1.' + c;
      if (/^(4|8|92)/.test(c)) return '0.' + c;
      return '0.' + c;
    }
    if (/^\d{4,5}$/.test(c)) return '116.' + c.padStart(5, '0');
    if (/^[A-Z][A-Z.\-]{0,6}$/.test(c)) return '105.' + c;
    return null;
  };
  G.secuCode = secid => {
    const [m, c] = String(secid).split('.');
    if (m === '1') return c + '.SH';
    if (m === '0') return c + '.SZ';
    if (m === '116') return c + '.HK';
    return c;
  };

  /* ---------------- 单只报价 ---------------- */
  const QF = 'f43,f44,f45,f46,f47,f48,f50,f57,f58,f59,f60,f84,f85,f116,f117,f127,f128,f162,f167,f168,f169,f170,f171,f177';
  function normQuote(secid, d) {
    if (!d) return null;
    const q = {
      secid, code: d.f57, name: d.f58,
      price: G.n(d.f43), high: G.n(d.f44), low: G.n(d.f45), open: G.n(d.f46),
      vol: G.n(d.f47), amount: G.n(d.f48), vr: G.n(d.f50),
      prevClose: G.n(d.f60), totalShare: G.n(d.f84), floatShare: G.n(d.f85),
      mcap: G.n(d.f116), fmcap: G.n(d.f117),
      pe: G.n(d.f162), pb: G.n(d.f167), turnover: G.n(d.f168),
      chg: G.n(d.f169), pct: G.n(d.f170),
      industry: d.f127 && d.f127 !== '-' ? d.f127 : '', region: d.f128 && d.f128 !== '-' ? d.f128 : '',
      mk: G.marketOf(secid), ts: Date.now()
    };
    if (q.price === null && q.prevClose !== null) q.price = q.prevClose;
    return q;
  }

  /* ---------------- 深度数据（datacenter） ---------------- */
  const DCW = 'https://datacenter-web.eastmoney.com/api/data/v1/get';
  const DCS = 'https://datacenter.eastmoney.com/securities/api/data/v1/get';
  async function dcq(host, report, columns, filter, sort, size, cacheKey, ttl) {
    const hit = LS.get(cacheKey);
    if (hit) return hit;
    const url = `${host}?reportName=${report}&columns=${columns}&filter=${encodeURIComponent(filter)}&pageNumber=1&pageSize=${size || 10}` +
      (sort ? `&sortColumns=${sort[0]}&sortTypes=${sort[1]}` : '') + `&source=${host === DCS ? 'HSF10' : 'WEB'}&client=PC&_=1`;
    const d = await jsonp(url, { cbParam: 'callback', timeout: 15000 });
    const rows = (d && d.result && d.result.data) || [];
    LS.set(cacheKey, rows, ttl || 6 * 3600 * 1000);
    return rows;
  }
  const pct100 = v => { const x = G.n(v); return x === null ? null : (Math.abs(x) <= 1.5 ? x * 100 : x); };

  G.api = {
    async quote(secid) {
      return fetchCached('q:' + secid, 8000, async () => {
        const d = await jsonp(`${EM}/api/qt/stock/get?secid=${secid}&fltt=2&invt=2&fields=${QF}&ut=${UTC}`);
        return normQuote(secid, d && d.data);
      });
    },

    async quotes(secids) {
      if (!secids.length) return [];
      const k = 'qs:' + secids.join(',');
      return fetchCached(k, 8000, async () => {
        const fields = 'f1,f2,f3,f4,f5,f6,f8,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23,f115';
        const d = await jsonp(`${EM}/api/qt/ulist.np/get?fltt=2&invt=2&secids=${secids.join(',')}&fields=${fields}&ut=${UTC}`);
        const arr = (d && d.data && d.data.diff) || [];
        return arr.map(o => ({
          secid: o.f13 + '.' + o.f12, code: o.f12, name: o.f14,
          price: G.n(o.f2), pct: G.n(o.f3), chg: G.n(o.f4),
          vol: G.n(o.f5), amount: G.n(o.f6), turnover: G.n(o.f8), high: G.n(o.f15), low: G.n(o.f16),
          open: G.n(o.f17), prevClose: G.n(o.f18), mcap: G.n(o.f20), fmcap: G.n(o.f21),
          pb: G.n(o.f23), pe: G.n(o.f115), mk: G.marketOf(o.f13 + '.' + o.f12), ts: Date.now()
        }));
      });
    },

    /* ---------------- K 线 / 分时 ---------------- */
    // klt: 1=1分 5=5分 15 30 60 101=日 102=周 103=月
    async kline(secid, klt, lmt) {
      klt = klt || 101; lmt = lmt || 250;
      return fetchCached(`k:${secid}:${klt}:${lmt}`, klt >= 101 ? 90000 : 30000, async () => {
        const url = `${EMH}/api/qt/stock/kline/get?secid=${secid}&ut=${UTC}&fields1=f1,f2,f3,f4,f5,f6&fields2=f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61&klt=${klt}&fqt=1&end=20500101&lmt=${lmt}`;
        const d = await jsonp(url);
        const data = d && d.data;
        if (!data || !data.klines) return { name: data ? data.name : '', bars: [] };
        const bars = data.klines.map(s => {
          const p = s.split(',');
          return { d: p[0], o: +p[1], c: +p[2], h: +p[3], l: +p[4], v: +p[5], amt: +p[6], amp: +p[7], pct: +p[8], chg: +p[9], tr: +p[10] };
        });
        return { name: data.name, dec: data.decimal, bars };
      });
    },

    async trends(secid, ndays) {
      ndays = ndays || 1;
      return fetchCached('t:' + secid + ':' + ndays, 45000, async () => {
        const url = `${EM}/api/qt/stock/trends2/get?secid=${secid}&ut=${UTC}&fields1=f1,f2,f3,f4,f5,f6,f7,f8&fields2=f51,f53,f56,f58&iscr=0&ndays=${ndays}`;
        const d = await jsonp(url);
        const data = d && d.data;
        if (!data || !data.trends) return { pre: 0, pts: [], name: data ? data.name : '' };
        const pts = data.trends.map(s => {
          const p = s.split(',');
          return { t: p[0], p: +p[1], v: +p[2], avg: +p[3] };
        });
        return { pre: G.n(data.preClose) || (pts[0] ? pts[0].p : 0), pts, name: data.name, dec: data.decimal };
      });
    },

    /* ---------------- 资金流 ---------------- */
    async fundflow(secid, lmt) {
      lmt = Math.max(lmt || 10, 10);
      return fetchCached('ff:' + secid + ':' + lmt, 600000, async () => {
        const url = `https://push2his.eastmoney.com/api/qt/stock/fflow/daykline/get?lmt=0&klt=101&secid=${secid}&fields1=f1,f2,f3,f7&fields2=f51,f52,f53,f54,f55,f56&ut=${UTC}`;
        const d = await jsonp(url);
        const kl = (d && d.data && d.data.klines) || [];
        return kl.slice(-lmt).map(s => {
          const p = s.split(',');
          return { d: p[0], main: +p[1], small: +p[2], mid: +p[3], big: +p[4], sup: +p[5] };
        });
      });
    },

    /* ---------------- 财务（仅 A 股） ---------------- */
    async finance(secucode) {
      const cacheKey = 'fin:' + secucode;
      const hit = LS.get(cacheKey);
      if (hit) return hit;
      const cols = 'SECURITY_CODE,REPORT_DATE,REPORT_DATE_NAME,REPORT_TYPE,EPSJB,BPS,MGJYXJJE,TOTALOPERATEREVE,PARENTNETPROFIT,KCFJCXSYJLR,TOTALOPERATEREVETZ,PARENTNETPROFITTZ,ROEJQ,XSMLL,XSJLL,ZCFZL,LD,JYXJLYYSR,ROIC,TOTAL_SHARE';
      const url = `https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_F10_FINANCE_MAINFINADATA&columns=${cols}&filter=(SECUCODE%3D%22${encodeURIComponent(secucode)}%22)&pageNumber=1&pageSize=8&sortColumns=REPORT_DATE&sortTypes=-1&source=HSF10&client=PC&_=1`;
      try {
        const d = await jsonp(url, { cbParam: 'callback', timeout: 14000 });
        const rows = (d && d.result && d.result.data) || [];
        const out = rows.map(r => ({
          period: r.REPORT_DATE_NAME, date: r.REPORT_DATE, type: r.REPORT_TYPE,
          eps: G.n(r.EPSJB), bps: G.n(r.BPS), cfps: G.n(r.MGJYXJJE),
          rev: G.n(r.TOTALOPERATEREVE), revYoy: G.n(r.TOTALOPERATEREVETZ),
          np: G.n(r.PARENTNETPROFIT), npYoy: G.n(r.PARENTNETPROFITTZ),
          npKcf: G.n(r.KCFJCXSYJLR),
          roe: G.n(r.ROEJQ), gpm: G.n(r.XSMLL), npm: G.n(r.XSJLL),
          debt: G.n(r.ZCFZL), cr: G.n(r.LD), cfRatio: G.n(r.JYXJLYYSR), roic: G.n(r.ROIC),
          share: G.n(r.TOTAL_SHARE)
        }));
        LS.set(cacheKey, out, 6 * 3600 * 1000);
        return out;
      } catch (e) { return []; }
    },

    /* ---------------- 公司概况 ---------------- */
    async orgn(secucode) {
      const key = 'org:' + secucode;
      const hit = LS.get(key);
      if (hit) return hit;
      const url = `https://datacenter.eastmoney.com/securities/api/data/v1/get?reportName=RPT_F10_BASIC_ORGINFO&columns=SECURITY_CODE,ORG_NAME,ORG_NAME_EN,FORMERNAME,INDUSTRYCSRC1,EM2016,CHAIRMAN,PRESIDENT,LEGAL_PERSON,SECRETARY,ORG_TEL,ORG_WEB,ADDRESS,REG_CAPITAL,EMP_NUM,FOUND_DATE,LISTING_DATE,ORG_PROFILE&filter=(SECUCODE%3D%22${encodeURIComponent(secucode)}%22)&pageNumber=1&pageSize=1&source=HSF10&client=PC&_=1`;
      try {
        const d = await jsonp(url, { cbParam: 'callback', timeout: 14000 });
        const r = (d && d.result && d.result.data && d.result.data[0]) || null;
        if (!r) { LS.set(key, null, 3600e3); return null; }
        const out = {
          name: r.ORG_NAME, en: r.ORG_NAME_EN, industry: r.EM2016 || r.INDUSTRYCSRC1,
          chairman: r.CHAIRMAN, ceo: r.PRESIDENT, tel: r.ORG_TEL, web: r.ORG_WEB,
          addr: r.ADDRESS, cap: G.n(r.REG_CAPITAL), emp: G.n(r.EMP_NUM),
          found: (r.FOUND_DATE || '').slice(0, 10), listed: (r.LISTING_DATE || '').slice(0, 10)
        };
        LS.set(key, out, 24 * 3600 * 1000);
        return out;
      } catch (e) { return null; }
    },

    /* ---------------- 公告 ---------------- */
    async anns(code) {
      return fetchCached('ann:' + code, 900000, async () => {
        const url = `https://np-anotice-stock.eastmoney.com/api/security/ann?sr=-1&page_size=14&page_index=1&ann_type=A&client_source=web&stock_list=${code}&f_node=0&s_node=0`;
        const d = await jsonp(url, { timeout: 14000 });
        const list = (d && d.data && d.data.list) || [];
        return list.map(a => ({
          title: a.title || a.title_ch, date: (a.notice_date || '').slice(0, 10),
          art: a.art_code,
          url: 'https://data.eastmoney.com/notices/detail/' + code + '/' + a.art_code + '.html',
          col: (a.columns && a.columns[0] && a.columns[0].column_name) || ''
        }));
      });
    },

    /* ---------------- 新闻 ---------------- */
    async stockNews(keyword) {
      return fetchCached('sn:' + keyword, 600000, async () => {
        const param = JSON.stringify({
          uid: '', keyword, type: ['cmsArticleWebOld'], client: 'web', clientType: 'web', clientVersion: 'curr',
          param: { cmsArticleWebOld: { searchScope: 'default', sort: 'default', pageIndex: 1, pageSize: 12, preTag: '<em>', postTag: '</em>' } }
        });
        const d = await jsonp('https://search-api-web.eastmoney.com/search/jsonp?param=' + encodeURIComponent(param));
        const arr = (d && d.result && d.result.cmsArticleWebOld) || [];
        return arr.map(a => ({
          title: (a.title || '').replace(/<\/?em>/g, ''), date: (a.date || '').slice(0, 16),
          media: a.mediaName || a.source || '', url: a.url, summary: (a.content || '').replace(/<\/?em>/g, '').slice(0, 120)
        }));
      });
    },

    async marketNews(col) {
      col = col || 345;
      return fetchCached('mn:' + col, 300000, async () => {
        const url = `https://np-listapi.eastmoney.com/comm/web/getNewsByColumns?client=web&biz=web_news_col&column=${col}&order=1&needInteractData=0&page_index=1&page_size=20&req_trace=1`;
        const d = await jsonp(url, { cbParam: 'callback', timeout: 14000 });
        const list = (d && d.data && d.data.list) || [];
        return list.map(a => ({
          title: (a.title || '').replace(/^【[^】]*】/, m => m), date: a.showTime, url: a.uniqueUrl || a.url,
          media: a.mediaName || '', summary: a.summary || ''
        }));
      });
    },

    /* ---------------- 搜索 ---------------- */
    async suggest(kw) {
      kw = String(kw || '').trim();
      if (!kw) return [];
      const key = 'sg:' + kw.toLowerCase();
      const hit = LS.get(key);
      if (hit) return hit;
      try {
        const url = 'https://searchapi.eastmoney.com/api/suggest/get?input=' + encodeURIComponent(kw) +
          '&type=14&token=D43BF722C8E33BDC906FB84D85E326E8&count=16';
        const d = await jsonp(url, { timeout: 9000 });
        const arr = (d && d.QuotationCodeTable && d.QuotationCodeTable.Data) || [];
        const out = arr.filter(a => a.QuoteID && /^\d+\./.test(a.QuoteID)).map(a => ({
          secid: a.QuoteID, code: a.Code, name: a.Name, type: a.SecurityTypeName || '',
          mk: G.marketOf(a.QuoteID)
        }));
        LS.set(key, out, 6 * 3600 * 1000);
        return out;
      } catch (e) {
        const g = G.guessSecid(kw);
        return g ? [{ secid: g, code: kw.toUpperCase(), name: kw.toUpperCase(), type: '猜测', mk: G.marketOf(g) }] : [];
      }
    },

    /* ---------------- 榜单 ---------------- */
    // fs: 板块范围  fid: 排序字段  po: 1降序0升序
    async clist(opt) {
      opt = opt || {};
      const fs = opt.fs || 'm:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23';
      const fid = opt.fid || 'f3';
      const po = opt.po === 0 ? 0 : 1;
      const pz = opt.pz || 20;
      const pn = opt.pn || 1;
      const fields = 'f2,f3,f4,f5,f6,f7,f8,f9,f10,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23,f62,f115,f128,f140';
      const key = `cl:${fs}:${fid}:${po}:${pz}:${pn}`;
      return fetchCached(key, 25000, async () => {
        const url = `${EM}/api/qt/clist/get?pn=${pn}&pz=${pz}&po=${po}&np=1&fltt=2&invt=2&fid=${fid}&fs=${fs}&fields=${fields}&ut=${UTC}`;
        const d = await jsonp(url);
        const arr = (d && d.data && d.data.diff) || [];
        return {
          total: (d && d.data && d.data.total) || 0,
          list: arr.map(o => ({
            secid: o.f13 + '.' + o.f12, code: o.f12, name: o.f14,
            price: G.n(o.f2), pct: G.n(o.f3), chg: G.n(o.f4), vol: G.n(o.f5), amount: G.n(o.f6),
            amp: G.n(o.f7), turnover: G.n(o.f8), pe: G.n(o.f9) != null ? G.n(o.f9) : G.n(o.f115),
            vr: G.n(o.f10), high: G.n(o.f15), low: G.n(o.f16), open: G.n(o.f17), prevClose: G.n(o.f18),
            mcap: G.n(o.f20), fmcap: G.n(o.f21), mainIn: G.n(o.f62), industry: o.f128 && o.f128 !== '-' ? o.f128 : '',
            mk: G.marketOf(o.f13 + '.' + o.f12)
          }))
        };
      });
    },

    /* ---------------- 涨跌分布 ---------------- */
    async breadth() {
      return fetchCached('breadth', 45000, async () => {
        const d = await jsonp('https://push2ex.eastmoney.com/getTopicZDFenBu?ut=7eea3edcaed734bea9cbfc24409ed989&dpt=wz.ztzt');
        const fb = (d && d.data && d.data.fenbu) || [];
        let up = 0, down = 0, flat = 0, limitUp = 0, limitDown = 0;
        for (const o of fb) {
          for (const k in o) {
            const v = o[k] | 0, n = Number(k);
            if (n > 0) { up += v; if (n === 11) limitUp = v; }
            else if (n < 0) { down += v; if (n === -11) limitDown = v; }
            else flat += v;
          }
        }
        return { up, down, flat, total: up + down + flat, limitUp, limitDown, date: (d && d.data && d.data.qdate) || '' };
      });
    },

    /* ---------------- 主营构成 ---------------- */
    async mainop(secucode) {
      const rows = await dcq(DCS, 'RPT_F10_FN_MAINOP', 'ALL', `(SECUCODE="${secucode}")`,
        ['MAINOP_TYPE,REPORT_DATE', '1,-1'], 24, 'mo:' + secucode, 12 * 3600 * 1000).catch(() => []);
      if (!rows.length) return null;
      const latest = rows[0].REPORT_DATE;
      const pick = type => rows.filter(r => r.REPORT_DATE === latest && String(r.MAINOP_TYPE) === type)
        .map(r => ({ name: r.ITEM_NAME, income: G.n(r.MAIN_BUSINESS_INCOME), ratio: pct100(r.MBI_RATIO), gpm: pct100(r.GROSS_RPOFIT_RATIO) }))
        .sort((a, b) => (b.income || 0) - (a.income || 0)).slice(0, 6);
      return { period: rows[0].REPORT_NAME || '', byProduct: pick('1'), byRegion: pick('2') };
    },

    /* ---------------- 股东户数（筹码集中度） ---------------- */
    async holderNum(secucode) {
      const rows = await dcq(DCS, 'RPT_HOLDERNUMLATEST', 'ALL', `(SECUCODE="${secucode}")`, null, 3, 'hn:' + secucode, 12 * 3600 * 1000).catch(() => []);
      if (!rows.length) return null;
      const r = rows[0];
      return {
        num: G.n(r.HOLDER_NUM), change: G.n(r.HOLDER_NUM_CHANGE), ratio: G.n(r.HOLDER_NUM_RATIO),
        avgCap: G.n(r.AVG_MARKET_CAP), date: (r.END_DATE || '').slice(0, 10), prev: (r.PRE_END_DATE || '').slice(0, 10)
      };
    },

    /* ---------------- 十大流通股东 ---------------- */
    async holders(secucode) {
      const rows = await dcq(DCS, 'RPT_F10_EH_FREEHOLDERS', 'ALL', `(SECUCODE="${secucode}")`,
        ['END_DATE,HOLDER_RANK', '-1,1'], 10, 'hd:' + secucode, 12 * 3600 * 1000).catch(() => []);
      if (!rows.length) return null;
      const latest = rows[0].END_DATE;
      return {
        date: (latest || '').slice(0, 10),
        list: rows.filter(r => r.END_DATE === latest).map(r => ({
          rank: G.n(r.HOLDER_RANK), name: r.HOLDER_NAME, num: G.n(r.HOLD_NUM),
          ratio: G.n(r.FREE_HOLDNUM_RATIO), change: r.HOLD_NUM_CHANGE || ''
        }))
      };
    },

    /* ---------------- 融资融券 ---------------- */
    async margin(code) {
      const rows = await dcq(DCW, 'RPTA_WEB_RZRQ_GGMX', 'ALL', `(SCODE="${code}")`, ['DATE', '-1'], 6, 'mg:' + code, 6 * 3600 * 1000).catch(() => []);
      if (!rows.length) return null;
      const r = rows[0];
      return {
        date: (r.DATE || '').slice(0, 10), rzYe: G.n(r.RZYE), rzrqYe: G.n(r.RZRQYE),
        ratio: G.n(r.RZYEZB), net5: G.n(r.RZJME5D), buy10: G.n(r.RZMRE10D), rqye: G.n(r.RQYE)
      };
    },

    /* ---------------- 业绩预告 ---------------- */
    async forecast(secucode) {
      const rows = await dcq(DCW, 'RPT_PUBLIC_OP_NEWPREDICT', 'ALL', `(SECUCODE="${secucode}")`, ['REPORT_DATE', '-1'], 4, 'fc:' + secucode, 6 * 3600 * 1000).catch(() => []);
      return rows.map(r => ({
        report: (r.REPORT_DATE || '').slice(0, 10), notice: (r.NOTICE_DATE || '').slice(0, 10),
        item: r.PREDICT_FINANCE, type: r.PREDICT_TYPE,
        low: G.n(r.ADD_AMP_LOWER), upper: G.n(r.ADD_AMP_UPPER),
        content: r.PREDICT_CONTENT || '', reason: r.CHANGE_REASON_EXPLAIN || ''
      }));
    },

    /* ---------------- 分红送配 ---------------- */
    async dividend(secucode) {
      const rows = await dcq(DCW, 'RPT_SHAREBONUS_DET', 'ALL', `(SECUCODE="${secucode}")`, ['REPORT_DATE', '-1'], 6, 'dv:' + secucode, 24 * 3600 * 1000).catch(() => []);
      return rows.map(r => ({
        report: (r.REPORT_DATE || '').slice(0, 10), cash: G.n(r.PRETAX_BONUS_RMB),
        song: G.n(r.BONUS_IT_RATIO), zhuan: G.n(r.IT_RATIO),
        exDate: (r.EX_DIVIDEND_DATE || '').slice(0, 10), plan: r.IMPL_PLAN_PROFILE || '', progress: r.ASSIGN_PROGRESS || ''
      }));
    },

    /* ---------------- 行业板块 ---------------- */
    async boards(opt) {
      opt = opt || {};
      const fid = opt.fid || 'f3';
      return fetchCached('bd:' + fid, 35000, async () => {
        const fields = 'f2,f3,f12,f14,f104,f105,f128,f140,f136,f222';
        const url = `${EM}/api/qt/clist/get?pn=1&pz=24&po=1&np=1&fltt=2&invt=2&fid=${fid}&fs=m:90+t:2&fields=${fields}&ut=${UTC}`;
        const d = await jsonp(url);
        const arr = (d && d.data && d.data.diff) || [];
        return arr.map(o => ({
          code: o.f12, name: o.f14, pct: G.n(o.f3), price: G.n(o.f2),
          up: G.n(o.f104), down: G.n(o.f105),
          leadName: o.f128, leadPct: G.n(o.f136), leadCode: o.f140,
          mainIn: G.n(o.f222)
        }));
      });
    }
  };

  /* ---------------- 个人资料存储 ---------------- */
  const KEY = 'gyk.store.v1';
  const DEF = () => ({
    ver: 2, watch: [], pos: [], notes: [], fav: [], art: {}, ai: {},
    set: { color: 'cn', auto: 1, tab: 'market', first: true, fs: 'lg', theme: 'auto', aiKey: '', aiModel: 'deepseek-chat' }
  });
  const Store = (G.store = {
    d: null,
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        this.d = raw ? Object.assign(DEF(), JSON.parse(raw)) : DEF();
      } catch (e) { this.d = DEF(); }
      const base = DEF();
      if (!this.d.set) this.d.set = base.set;
      for (const k in base.set) if (this.d.set[k] === undefined) this.d.set[k] = base.set[k];
      for (const k of ['watch', 'pos', 'notes', 'fav']) if (!Array.isArray(this.d[k])) this.d[k] = [];
      if (!this.d.ai) this.d.ai = {};
      if (!this.d.art) this.d.art = {};
      return this.d;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } },
    uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },

    // 自选
    isWatch(secid) { return this.d.watch.some(w => w.secid === secid); },
    addWatch(it) {
      if (this.isWatch(it.secid)) return false;
      this.d.watch.unshift({ secid: it.secid, code: it.code, name: it.name, mk: it.mk || G.marketOf(it.secid), ts: Date.now() });
      this.save(); return true;
    },
    delWatch(secid) { this.d.watch = this.d.watch.filter(w => w.secid !== secid); this.save(); },

    // 持仓
    posOf(secid) { return this.d.pos.find(p => p.secid === secid) || null; },
    setPos(p) {
      const i = this.d.pos.findIndex(x => x.secid === p.secid);
      if (i >= 0) this.d.pos[i] = Object.assign(this.d.pos[i], p);
      else this.d.pos.push(Object.assign({ id: this.uid(), ts: Date.now() }, p));
      this.save();
    },
    delPos(secid) { this.d.pos = this.d.pos.filter(p => p.secid !== secid); this.save(); },

    // 笔记
    addNote(n) {
      const it = Object.assign({ id: this.uid(), ts: Date.now(), title: '', body: '', secid: '', code: '', name: '', tags: [] }, n);
      this.d.notes.unshift(it); this.save(); return it;
    },
    updNote(id, n) {
      const i = this.d.notes.findIndex(x => x.id === id);
      if (i >= 0) { this.d.notes[i] = Object.assign(this.d.notes[i], n); this.save(); }
    },
    delNote(id) { this.d.notes = this.d.notes.filter(x => x.id !== id); this.save(); },

    // 知识收藏 / 阅读记录
    isFav(id) { return this.d.fav.indexOf(id) >= 0; },
    toggleFav(id) {
      const i = this.d.fav.indexOf(id);
      if (i >= 0) this.d.fav.splice(i, 1); else this.d.fav.unshift(id);
      this.save(); return i < 0;
    },
    markRead(id) { this.d.art[id] = Date.now(); this.save(); },

    // 设置
    set(k, v) { this.d.set[k] = v; this.save(); },

    exportJSON() { return JSON.stringify({ app: '老胡知识库', ver: 1, exportedAt: new Date().toISOString(), data: this.d }, null, 2); },
    importJSON(txt) {
      const o = JSON.parse(txt);
      const d = o && o.data ? o.data : o;
      if (!d || !Array.isArray(d.watch)) throw new Error('数据格式不正确');
      this.d = Object.assign(DEF(), d);
      this.save(); return true;
    },
    clearAll() { this.d = DEF(); this.save(); }
  });

  /* ---------------- 指标计算 ---------------- */
  const IND = (G.ind = {});
  IND.ma = (arr, n) => {
    const out = new Array(arr.length).fill(null);
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i];
      if (i >= n) sum -= arr[i - n];
      if (i >= n - 1) out[i] = sum / n;
    }
    return out;
  };
  IND.ema = (arr, n) => {
    const out = new Array(arr.length).fill(null);
    const k = 2 / (n + 1);
    let prev = null;
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (v == null) continue;
      prev = prev == null ? v : v * k + prev * (1 - k);
      out[i] = prev;
    }
    return out;
  };
  IND.macd = (closes, fast = 12, slow = 26, sig = 9) => {
    const ef = IND.ema(closes, fast), es = IND.ema(closes, slow);
    const dif = closes.map((_, i) => (ef[i] != null && es[i] != null ? ef[i] - es[i] : null));
    const dea = IND.ema(dif.map(v => v == null ? 0 : v), sig);
    const macd = dif.map((v, i) => (v != null && dea[i] != null ? (v - dea[i]) * 2 : null));
    return { dif, dea, macd };
  };
  IND.rsi = (closes, n = 14) => {
    const out = new Array(closes.length).fill(null);
    let up = 0, dn = 0;
    for (let i = 1; i < closes.length; i++) {
      const ch = closes[i] - closes[i - 1];
      const u = Math.max(ch, 0), d = Math.max(-ch, 0);
      if (i <= n) { up += u; dn += d; if (i === n) { const rs = dn === 0 ? 100 : up / dn; out[i] = 100 - 100 / (1 + rs); } }
      else {
        up = (up * (n - 1) + u) / n; dn = (dn * (n - 1) + d) / n;
        const rs = dn === 0 ? 100 : up / dn;
        out[i] = 100 - 100 / (1 + rs);
      }
    }
    return out;
  };
  IND.kdj = (bars, n = 9, m1 = 3, m2 = 3) => {
    const k = [], d = [], j = [];
    let pk = 50, pd = 50;
    for (let i = 0; i < bars.length; i++) {
      const s = Math.max(0, i - n + 1);
      let hi = -Infinity, lo = Infinity;
      for (let x = s; x <= i; x++) { if (bars[x].h > hi) hi = bars[x].h; if (bars[x].l < lo) lo = bars[x].l; }
      const rsv = hi === lo ? 50 : ((bars[i].c - lo) / (hi - lo)) * 100;
      pk = (rsv + (m1 - 1) * pk) / m1;
      pd = (pk + (m2 - 1) * pd) / m2;
      k.push(pk); d.push(pd); j.push(3 * pk - 2 * pd);
    }
    return { k, d, j };
  };
  IND.boll = (closes, n = 20, p = 2) => {
    const mid = IND.ma(closes, n);
    const up = [], dn = [];
    for (let i = 0; i < closes.length; i++) {
      if (mid[i] == null) { up.push(null); dn.push(null); continue; }
      let s = 0;
      for (let x = i - n + 1; x <= i; x++) s += Math.pow(closes[x] - mid[i], 2);
      const sd = Math.sqrt(s / n);
      up.push(mid[i] + p * sd); dn.push(mid[i] - p * sd);
    }
    return { mid, up, dn };
  };
})(GY);
