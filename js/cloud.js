/* ============================================================
   老胡知识库 · CloudBase 接入层（可选模块，未配置时完全不影响本地使用）
   - 匿名登录（每台设备一个 uid）+ 云函数口令校验（服务端鉴权）
   - 本地数据上传 / 云端数据拉取
   - 云端 AI 报告（日报/周报/月报）读取
   依赖：云函数 gykAuth、gykReport（见 cloud/ 目录）
   ============================================================ */
(function () {
  'use strict';
  const KEY = 'gyk.cloud.v1';
  const SDK_URLS = [
    'https://static.cloudbase.net/cloudbase-js-sdk/2.17.5/cloudbase.full.js',
    'https://imgcache.qq.com/qcloud/cloudbase-js-sdk/2.17.5/cloudbase.full.js',
    'https://unpkg.com/@cloudbase/js-sdk@2.17.5/dist/cloudbase.full.js'
  ];

  const C = (window.CLOUD = {
    c: null,          // { env, pass, token, uid }
    app: null,
    db: null,
    ready: false,
    get cfg() {
      try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
    },
    save(cfg) { localStorage.setItem(KEY, JSON.stringify(cfg)); },
    clear() { localStorage.removeItem(KEY); },

    loadSDK() {
      if (window.cloudbase) return Promise.resolve(true);
      return new Promise((resolve, reject) => {
        let i = 0;
        const tryNext = () => {
          if (i >= SDK_URLS.length) return reject(new Error('SDK 加载失败（检查网络或安全域名）'));
          const s = document.createElement('script');
          s.src = SDK_URLS[i++];
          s.onload = () => (window.cloudbase ? resolve(true) : tryNext());
          s.onerror = tryNext;
          document.head.appendChild(s);
        };
        tryNext();
      });
    },

    async init() {
      const cfg = this.cfg;
      if (!cfg || !cfg.env) throw new Error('还没有配置环境 ID');
      await this.loadSDK();
      this.app = window.cloudbase.init({ env: cfg.env });
      const auth = this.app.auth({ persistence: 'local' });
      if (!auth.hasLoginState()) {
        const p = auth.anonymousAuthProvider ? auth.anonymousAuthProvider() : auth.anonymousAuth;
        await p.signIn();
      }
      this.db = this.app.database();
      this.c = cfg;
      this.ready = true;
      return true;
    },

    async verify(pass) {
      await this.init();
      const r = await this.app.callFunction({ name: 'gykAuth', data: { pass } });
      const res = (r && r.result) || {};
      if (!res.ok) throw new Error(res.msg || '口令不正确');
      this.c = Object.assign({}, this.cfg, { pass, token: res.token, uid: res.uid });
      this.save(this.c);
      return res;
    },

    /* ---------- 同步 ---------- */
    snapshot() {
      const d = GY.store.d;
      return {
        watchlist: d.watch || [],
        positions: d.pos || [],
        notes: (d.notes || []).slice(0, 80),
        settings: d.set || {},
        updatedAt: Date.now()
      };
    },
    async push() {
      if (!this.ready) await this.init();
      const cfg = this.cfg;
      if (!cfg || !cfg.token) throw new Error('请先输入口令完成鉴权');
      const r = await this.app.callFunction({
        name: 'gykAuth',
        data: { action: 'sync', token: cfg.token, payload: this.snapshot() }
      });
      const res = (r && r.result) || {};
      if (!res.ok) throw new Error(res.msg || '上传失败');
      return res;
    },
    async pull() {
      if (!this.ready) await this.init();
      const cfg = this.cfg;
      if (!cfg || !cfg.token) throw new Error('请先输入口令完成鉴权');
      const r = await this.app.callFunction({ name: 'gykAuth', data: { action: 'fetch', token: cfg.token } });
      const res = (r && r.result) || {};
      if (!res.ok) throw new Error(res.msg || '拉取失败');
      return res.data;
    },
    async reports(kind) {
      if (!this.ready) await this.init();
      const cfg = this.cfg;
      if (!cfg || !cfg.token) throw new Error('请先输入口令完成鉴权');
      const r = await this.app.callFunction({ name: 'gykAuth', data: { action: 'reports', token: cfg.token, kind: kind || '' } });
      const res = (r && r.result) || {};
      if (!res.ok) throw new Error(res.msg || '读取失败');
      return res.list || [];
    },

    /* ---------- UI ---------- */
    sheet() {
      const cfg = this.cfg || {};
      const ui = window.GY_UI || {};
      ui.openSheet(`<div class="sheet-hd"><div class="sheet-t">云端同步与 AI 报告</div>
          <div class="sheet-close" data-act="cloudClose">✕</div></div>
        <div class="fs11 dim3" style="line-height:1.7;margin-bottom:12px">
          CloudBase 环境 <b>${(cfg.env || '未配置').replace(/[<>&]/g, '')}</b>；口令在云函数服务端校验，不是前端写死的密码。
        </div>
        <div class="field"><label>环境 ID（envId）</label>
          <input class="input" id="clEnv" placeholder="如 ycbasr-xxxx" value="${(cfg.env || '').replace(/"/g, '')}"></div>
        <div class="field"><label>云同步口令</label>
          <input class="input" id="clPass" type="password" placeholder="输入口令" value=""></div>
        <div class="btn-row mb12">
          <button class="btn" data-act="cloudVerify">鉴权</button>
          <button class="btn primary" data-act="cloudSave">保存并鉴权</button>
        </div>
        <div class="group mb12">
          <div class="grow" data-act="cloudPush"><span class="dim">↑</span><div class="li-t">上传本机数据到云端</div></div>
          <div class="grow" data-act="cloudPull"><span class="dim">↓</span><div class="li-t">从云端恢复到本机</div></div>
          <div class="grow" data-act="cloudReports"><span class="dim">📄</span><div class="li-t">查看 AI 每日/周/月报告</div></div>
        </div>
        <div class="fs10 dim3" style="line-height:1.7">状态：${cfg.token ? '已鉴权（' + String(cfg.uid || '').slice(0, 8) + '…）' : '未鉴权'}</div>`);
    }
  });
})();
