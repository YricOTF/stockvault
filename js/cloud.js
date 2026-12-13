/* ============================================================
   老胡知识库 · CloudBase 云端同步（无需云函数即可工作）
   - 匿名登录：SDK 自动分配 uid，数据落云
   - 口令保护：口令 SHA-256 前 16 位作为数据文档 ID，口令错误就读不到你的文档
   - 同步：关注 / 持仓 / 笔记 / 设置
   - AI 报告：每天首次打开时自动生成日报（周一加周报、月初加月报），写入云库
   前置（控制台 2 下）：①身份认证开「允许匿名登入」 ②建集合 gyk_data（权限：所有用户可读写）
   ============================================================ */
(function () {
  'use strict';
  const KEY = 'gyk.cloud.v2';
  const SDK = [
    'https://static.cloudbase.net/cloudbase-js-sdk/2.17.5/cloudbase.full.js',
    'https://imgcache.qq.com/qcloud/cloudbase-js-sdk/2.17.5/cloudbase.full.js',
    'https://unpkg.com/@cloudbase/js-sdk@2.17.5/dist/cloudbase.full.js'
  ];
  const sha = async (s) => {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  };

  const C = (window.CLOUD = {
    app: null, db: null, docId: null, ready: false,
    get cfg() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    save(o) { localStorage.setItem(KEY, JSON.stringify(o)); },
    get authed() { const c = this.cfg; return !!(c && c.docId); },

    loadSDK() {
      if (window.cloudbase) return Promise.resolve(true);
      return new Promise((res, rej) => {
        let i = 0;
        const next = () => {
          if (i >= SDK.length) return rej(new Error('SDK 加载失败（网络或安全域名限制）'));
          const s = document.createElement('script');
          s.src = SDK[i++]; s.onload = () => window.cloudbase ? res(true) : next(); s.onerror = next;
          document.head.appendChild(s);
        };
        next();
      });
    },

    async init(env) {
      const cfg = this.cfg || {};
      env = env || cfg.env;
      if (!env) throw new Error('请先填 CloudBase 环境 ID');
      await this.loadSDK();
      this.app = window.cloudbase.init({ env });
      const auth = this.app.auth({ persistence: 'local' });
      if (!auth.hasLoginState()) {
        const p = auth.anonymousAuthProvider ? auth.anonymousAuthProvider() : auth.anonymousAuth;
        await p.signIn();
      }
      this.db = this.app.database();
      this.ready = true;
      this.save(Object.assign(cfg, { env }));
      return true;
    },

    /* 口令 → 文档 ID；首次使用会在云库创建该文档 */
    async unlock(pass, env) {
      await this.init(env);
      const h = await sha(pass);
      const id = 'u' + h.slice(0, 16);
      let doc = null;
      try {
        const r = await this.db.collection('gyk_data').doc(id).get();
        doc = r.data && (Array.isArray(r.data) ? r.data[0] : r.data);
      } catch (e) { }
      if (!doc) {
        try {
          await this.db.collection('gyk_data').add({
            _id: id, passHash: h.slice(0, 24), createdAt: Date.now(),
            device: navigator.platform || 'web', ua: (navigator.userAgent || '').slice(0, 120)
          });
        } catch (e) { throw new Error('写入云库失败：请检查集合 gyk_data 是否存在、权限是否允许匿名读写'); }
        doc = { _id: id };
      } else if (doc.passHash && doc.passHash !== h.slice(0, 24)) {
        throw new Error('口令与云端记录不一致');
      }
      this.docId = id;
      this.save({ env: (this.cfg || {}).env, docId: id });
      await this.db.collection('gyk_data').doc(id).update({ lastSeen: Date.now() }).catch(() => { });
      return { docId: id };
    },

    snapshot() {
      const d = GY.store.d;
      return { watchlist: d.watch || [], positions: d.pos || [], notes: (d.notes || []).slice(0, 60), settings: d.set || {}, updatedAt: Date.now() };
    },
    async push() {
      if (!this.ready) await this.init();
      if (!this.docId) throw new Error('请先输入口令解锁');
      await this.db.collection('gyk_data').doc(this.docId).update({ payload: this.snapshot(), updatedAt: Date.now() });
      return { at: Date.now() };
    },
    async pull() {
      if (!this.ready) await this.init();
      if (!this.docId) throw new Error('请先输入口令解锁');
      const r = await this.db.collection('gyk_data').doc(this.docId).get();
      const doc = r.data && (Array.isArray(r.data) ? r.data[0] : r.data);
      return (doc && doc.payload) || null;
    },

    /* ---------- AI 报告：每天首次打开自动生成 ---------- */
    today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
    async reports() {
      if (!this.ready) await this.init();
      if (!this.docId) throw new Error('请先输入口令解锁');
      const r = await this.db.collection('gyk_data').doc(this.docId).get();
      const doc = r.data && (Array.isArray(r.data) ? r.data[0] : r.data);
      return (doc && doc.reports) || [];
    },
    async saveReport(rep) {
      if (!this.docId) return;
      const list = await this.reports();
      list.unshift(rep);
      await this.db.collection('gyk_data').doc(this.docId).update({ reports: list.slice(0, 40) });
    },
    /** 需要时（每天第一次打开）生成日报；返回 null 表示无需生成 */
    async autoDaily(aiChat, ctxText) {
      if (!this.authed) return null;
      try { await this.init(); } catch (e) { return null; }
      if (!this.docId) return null;
      let list = [];
      try { list = await this.reports(); } catch (e) { return null; }
      const today = this.today();
      if (list.some(x => x.date === today && x.kind === 'daily')) return null;
      const d = new Date();
      const kinds = [{ k: 'daily', n: '每日' }];
      if (d.getDay() === 1) kinds.push({ k: 'weekly', n: '每周' });
      if (d.getDate() <= 2) kinds.push({ k: 'monthly', n: '每月' });
      const made = [];
      for (const it of kinds) {
        let text = '';
        try {
          text = await aiChat([
            { role: 'system', content: '你是严谨的股票研究员。只基于给定数据，指出矛盾，不要编造。结构：①结论 ②关键证据（带数字）③风险 ④下阶段观察指标。结尾写"以上为研究参考，不构成投资建议"。' },
            { role: 'user', content: (ctxText || '') + '\n\n请做一次' + it.n + '回顾与展望。' }
          ]);
        } catch (e) { text = '生成失败：' + e.message; }
        const rep = { kind: it.k, label: it.n, date: today, ts: Date.now(), content: text };
        await this.saveReport(rep).catch(() => { });
        made.push(rep);
      }
      return made;
    },

    /* ---------- UI ---------- */
    sheet() {
      const c = this.cfg || {};
      const ui = window.GY_UI || {};
      ui.openSheet(`<div class="sheet-hd"><div class="sheet-t">云端同步与 AI 报告</div>
          <div class="sheet-close" data-act="cloudClose">${(window.APP_ICON && APP_ICON.x) || '✕'}</div></div>
        <div class="fs11 dim3" style="line-height:1.7;margin-bottom:12px">
          环境 <b>${(c.env || '未填写').replace(/[<>&]/g, '')}</b> · 状态 <b>${c.docId ? '已解锁' : '未解锁'}</b><br>
          口令用 SHA-256 派生出云端文档 ID：口令不对读不到你的数据，口令不上传明文。
        </div>
        <div class="field"><label>环境 ID</label><input class="input" id="clEnv" value="${(c.env || '').replace(/"/g, '')}" placeholder="ycbasr-xxxxxxxx"></div>
        <div class="field"><label>口令</label><input class="input" id="clPass" type="password" placeholder="输入口令"></div>
        <div class="btn-row mb12">
          <button class="btn" data-act="cloudUnlock">解锁</button>
          <button class="btn primary" data-act="cloudDaily">生成今日报告</button>
        </div>
        <div class="group mb12">
          <div class="grow" data-act="cloudPush"><span class="dim">↑</span><div class="li-t">上传本机数据到云端</div></div>
          <div class="grow" data-act="cloudPull"><span class="dim">↓</span><div class="li-t">从云端恢复到本机</div></div>
          <div class="grow" data-act="cloudReports"><span class="dim">📄</span><div class="li-t">查看 AI 报告</div></div>
        </div>
        <div class="fs10 dim3" style="line-height:1.7">控制台只需 2 下：①身份认证 →「允许匿名登入」打开 ②文档型数据库 → 建集合 <b>gyk_data</b>，权限选「所有用户可读写」。</div>`);
    }
  });
})();
