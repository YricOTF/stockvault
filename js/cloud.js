/* ============================================================
   老胡知识库 · 云端同步（走 CloudBase 云函数 qccProxy，不直连数据库）
   - 口令 → 云函数内 SHA-256 派生成文档 ID，前端只保存口令（本机）
   - 上传/恢复：关注、持仓、笔记、设置
   - AI 报告：每日首次打开生成，日报/周报/月报存云端
   ============================================================ */
(function () {
  'use strict';
  const EP = 'https://ycbasr-d5gvv7az2cb986021-1316612369.ap-shanghai.app.tcloudbase.com/qccProxy';
  const KEY = 'gyk.cloud.v3';

  async function call(body) {
    const r = await fetch(EP, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error('网关错误 HTTP ' + r.status);
    const j = await r.json();
    if (!j || j.ok === false) throw new Error((j && j.msg) || '云端返回失败');
    return j;
  }

  const C = (window.CLOUD = {
    get cfg() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    save(o) { localStorage.setItem(KEY, JSON.stringify(o)); },
    get authed() { const c = this.cfg; return !!(c && c.pass); },
    get docId() { const c = this.cfg; return c ? c.id : null; },

    async unlock(pass) {
      pass = String(pass || '').trim();
      if (!pass) throw new Error('请输入口令');
      const j = await call({ action: 'fetch', pass });
      this.save({ pass, id: j.id || null });
      return j;
    },

    snapshot() {
      const d = GY.store.d;
      return {
        watchlist: d.watch || [], positions: d.pos || [],
        notes: (d.notes || []).slice(0, 60), settings: d.set || {},
        device: (navigator.platform || 'web') + ' / ' + String(navigator.userAgent || '').slice(0, 60),
        updatedAt: Date.now()
      };
    },
    async push() {
      const c = this.cfg; if (!c || !c.pass) throw new Error('请先输入口令解锁');
      return await call({ action: 'sync', pass: c.pass, payload: this.snapshot() });
    },
    async pull() {
      const c = this.cfg; if (!c || !c.pass) throw new Error('请先输入口令解锁');
      const j = await call({ action: 'fetch', pass: c.pass });
      return (j.data && j.data.payload) || null;
    },
    async reports() {
      const c = this.cfg; if (!c || !c.pass) throw new Error('请先输入口令解锁');
      const j = await call({ action: 'reports', pass: c.pass });
      return j.list || [];
    },
    async saveReport(rep) {
      const c = this.cfg; if (!c || !c.pass) return;
      await call({ action: 'reportSave', pass: c.pass, report: rep });
    },

    today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
    /** 每天首次打开时生成（周一加周报、月初加月报），已生成则跳过 */
    async autoDaily(aiChat, ctxText) {
      if (!this.authed) return null;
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
        try { await this.saveReport(rep); } catch (e) { }
        made.push(rep);
      }
      return made;
    },

    /* ---------- 自动云存档：本地一保存，3 秒后自动上传 ---------- */
    hookAutoSave() {
      const S = window.GY_STORE;
      if (!S || S.__cloudHooked) return;
      const orig = S.save.bind(S);
      let timer = null;
      S.save = function () {
        orig.apply(null, arguments);
        if (!C.authed) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          C.push().then(() => { C.savedAt = Date.now(); })
            .catch(() => { });
        }, 3000);
      };
      S.__cloudHooked = true;
    },

    sheet() {
      const c = this.cfg || {};
      const ui = window.GY_UI || {};
      ui.openSheet(`<div class="sheet-hd"><div class="sheet-t">云端同步与 AI 报告</div>
          <div class="sheet-close" data-act="cloudClose">✕</div></div>
        <div class="fs11 dim3" style="line-height:1.7;margin-bottom:12px">
          状态 <b>${c.pass ? '已解锁' : '未解锁'}</b> · 文档 <b>${(c.id || '—').slice(0, 12)}</b><br>
          口令在云函数里做 SHA-256 派生，前端只保存在本机；数据库集合已设为"无权限"，只有云函数能读写。
        </div>
        <div class="field"><label>云同步口令</label>
          <input class="input" id="clPass" type="password" placeholder="输入口令" autocomplete="off" autocorrect="off" spellcheck="false"></div>
        <div class="btn-row mb12">
          <button class="btn primary" data-act="cloudUnlock">解锁</button>
          <button class="btn" data-act="cloudDaily">生成今日报告</button>
        </div>
        <div class="group mb12">
          <div class="grow" data-act="cloudPush"><span class="dim">↑</span><div class="li-t">上传本机数据到云端</div></div>
          <div class="grow" data-act="cloudPull"><span class="dim">↓</span><div class="li-t">从云端恢复到本机</div></div>
          <div class="grow" data-act="cloudReports"><span class="dim">📄</span><div class="li-t">查看 AI 日报 / 周报 / 月报</div></div>
        </div>
        <div class="fs10 dim3" style="line-height:1.7">同一个口令在任何设备上都是同一份数据；每天的第一次打开会自动生成日报（周一加周报、月初加月报）。</div>`);
    }
  });
  window.CLOUD.hookAutoSave();
})();
