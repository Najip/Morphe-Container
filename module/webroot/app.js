/* Morphe Container WebUI. Plain JS, no build step; talks to the KernelSU WebUI bridge (global `ksu`). */
(function () {
  'use strict';
  const MOD = '/data/adb/modules/morphe-container';
  const DATA = '/data/adb/morphe-container';
  const MC = 'sh ' + MOD + '/mc.sh';
  const SELFUPD = 'sh ' + MOD + '/selfupdate.sh';
  const REPO = 'Najip/Morphe-Container';
  const REPO_URL = 'https://github.com/' + REPO;
  const DOCS_URL = REPO_URL + '#docs';
  // the author's Telegram: news in the channel, questions in the chat (Settings > Help)
  const TG_CHANNEL_URL = 'https://t.me/najipakar';
  const TG_CHAT_URL = 'https://t.me/najipakar_chat';
  const MORPHE_URL = 'https://morphe.software';
  const THEME_KEY = 'mc_theme', CH_KEY = 'mc_channel', AUTO_KEY = 'mc_autocheck';
  const CHANNELS = ['release', 'pre', 'canary'];
  const I = window.I18n, t = I.t, V = window.MCVer;
  const hasKsu = typeof ksu !== 'undefined' && typeof ksu.exec === 'function';
  let cbId = 0;

  const state = { tab: 'apps', apps: null, showAll: false, engine: null, version: '', code: '', latest: null, checking: false, upd: null };

  // ---------- bridge ----------
  // exec blocks the page until the command ends: quick commands only. Never call `exit` in a command string.
  function exec(cmd) {
    return new Promise((resolve) => {
      if (!hasKsu) return resolve(mock(cmd));
      const name = 'mc_exec_' + Date.now() + '_' + (cbId++);
      window[name] = (errno, stdout, stderr) => { delete window[name]; resolve({ errno, out: stdout || '', err: stderr || '' }); };
      try { ksu.exec(cmd, '{}', name); } catch (e) { delete window[name]; resolve({ errno: 1, out: '', err: String(e) }); }
    });
  }
  // spawn keeps the page responsive (pm lookups, downloads); exec where a manager has no spawn
  function run(cmd) {
    if (!hasKsu || typeof ksu.spawn !== 'function') return exec(cmd);
    return new Promise((resolve) => {
      const name = 'mc_spawn_' + Date.now() + '_' + (cbId++);
      const out = [], err = [];
      const sink = (arr) => ({ emit: (ev, d) => { if (ev === 'data') arr.push(d); } });
      window[name] = {
        stdout: sink(out), stderr: sink(err),
        emit: (ev, code) => { if (ev === 'exit') { delete window[name]; resolve({ errno: code, out: out.join('\n'), err: err.join('\n') }); } },
      };
      try { ksu.spawn(cmd, '[]', '{}', name); } catch (e) { delete window[name]; exec(cmd).then(resolve); }
    });
  }
  const q = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";
  const kv = (txt) => { const o = {}; String(txt || '').split('\n').forEach((l) => { const i = l.indexOf('='); if (i > 0) o[l.slice(0, i)] = l.slice(i + 1).trim(); }); return o; };
  const lsGet = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage can be unavailable */ } };

  function toast(msg, ms) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(el._h); el._h = setTimeout(() => { el.hidden = true; }, ms || 2400);
  }
  function openExternal(url) {
    if (!hasKsu) { window.open(url, '_blank'); return; }
    exec('am start -a android.intent.action.VIEW -d ' + q(url) + ' >/dev/null 2>&1');
  }

  // tiny element helper: h('div', {class: 'x', onclick: fn}, child, 'text')
  function h(tag, attrs) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (let i = 2; i < arguments.length; i++) {
      const c = arguments[i];
      if (c == null || c === false) continue;
      (Array.isArray(c) ? c : [c]).forEach((x) => el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x));
    }
    return el;
  }
  function switchEl(checked, onchange) {
    const cb = h('input', { type: 'checkbox', checked });
    cb.addEventListener('change', () => onchange(cb.checked, cb));
    return h('label', { class: 'switch' }, cb, h('span', { class: 'slider' }));
  }
  // a button that asks for a second tap before it acts
  function confirmBtn(label, cls, fn) {
    const b = h('button', { class: cls }, label);
    let armed = false, timer;
    b.addEventListener('click', () => {
      if (!armed) { armed = true; b.textContent = t('upd.confirm'); b.classList.add('armed'); timer = setTimeout(() => { armed = false; b.textContent = label; b.classList.remove('armed'); }, 3000); return; }
      clearTimeout(timer); fn();
    });
    return b;
  }

  // ---------- data ----------
  async function loadApps() {
    const btn = document.getElementById('refresh');
    btn.classList.add('spin');
    const [list, flags, eng] = await Promise.all([
      run(MC + ' list'),
      exec('[ -f ' + DATA + '/show_all ] && echo 1 || echo 0'),
      exec(MC + ' engine'),
    ]);
    state.showAll = flags.out.trim() === '1';
    const e = kv(eng.out);
    state.engine = { nm: e.nm || '', version: e.version || '' };
    state.apps = list.out.split('\n').filter(Boolean).map((l) => {
      const [id, pkg, label, ver, en, card, st, reason, mode] = l.split('\t');
      return { id, pkg, label, ver, en: en === '1', card, st, reason, mode };
    });
    btn.classList.remove('spin');
    render();
    run(MC + ' status'); // keep the module card text in step
  }

  async function loadSelf() {
    const r = await exec('cat ' + MOD + '/module.prop 2>/dev/null');
    const p = kv(r.out);
    state.version = p.version || '';
    state.code = p.versionCode || '';
    document.getElementById('ver').textContent = state.version;
  }

  // Settings live in localStorage for a fast start and in DATA/webui_prefs, which wins (browser storage can be wiped).
  async function loadPrefs() {
    const p = kv((await exec(MC + ' prefs-get')).out);
    if (!p.lang && !p.theme) { savePrefs(); return; }
    if (p.lang && p.lang !== I.getMode()) I.setMode(p.lang);
    if (p.theme) applyTheme(p.theme);
    if (CHANNELS.includes(p.channel)) lsSet(CH_KEY, p.channel);
    if (p.auto) lsSet(AUTO_KEY, p.auto);
  }
  function savePrefs() {
    return exec(MC + ' prefs-set ' + [I.getMode(), currentTheme(), channel(), autoCheck() ? 1 : 0].map(q).join(' '));
  }
  const channel = () => { const c = lsGet(CH_KEY, 'release'); return CHANNELS.includes(c) ? c : 'release'; };
  const autoCheck = () => lsGet(AUTO_KEY, '0') === '1';
  const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'system';
  function applyTheme(theme) {
    const v = ['system', 'light', 'dark', 'amoled'].includes(theme) ? theme : 'system';
    document.documentElement.setAttribute('data-theme', v);
    lsSet(THEME_KEY, v);
  }

  // ---------- rendering ----------
  function applyStatic() {
    document.title = t('app.title');
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.getAttribute('data-i18n')); });
  }
  function render() {
    applyStatic();
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
    const view = document.getElementById('view');
    view.innerHTML = '';
    view.appendChild(state.tab === 'apps' ? tabApps() : tabSettings());
  }

  const MOUNTED = ['nomount', 'standard', 'other'];
  function tabApps() {
    const wrap = h('div');
    if (!hasKsu) wrap.appendChild(h('div', { class: 'banner' }, t('err.noBridge')));
    const apps = state.apps || [];
    const n = (f) => apps.filter(f).length;
    const nm = n((a) => a.st === 'nomount'), std = n((a) => a.st === 'standard');
    const typeLine = [nm ? nm + ' ' + t('sum.nomount') : '', std ? std + ' ' + t('sum.standard') : ''].filter(Boolean).join(' · ');
    const stat = (cls, num, label, sub) => h('div', { class: 'stat ' + cls }, h('b', {}, state.apps ? String(num) : '–'), h('span', {}, label), sub ? h('span', { class: 'sub' }, sub) : null);
    wrap.appendChild(h('div', { class: 'summary' },
      stat('', apps.length, t('sum.apps')),
      stat('ok', n((a) => MOUNTED.includes(a.st)), t('sum.mounted'), typeLine),
      stat('warn', n((a) => a.st === 'notmounted' || a.st === 'missing'), t('sum.off')),
      stat('dim', n((a) => a.st === 'disabled'), t('sum.disabled'))));

    if (state.engine) {
      const has = !!state.engine.version;
      wrap.appendChild(h('div', { class: 'card engine' }, h('span', { class: 'dot' + (has ? ' nm' : '') }),
        h('div', {}, h('div', { class: 'card-title' }, t('eng.title')),
          h('div', { class: 'setting-desc' }, has ? t('eng.nm', { v: state.engine.version }) : t('eng.std')))));
    }

    wrap.appendChild(h('div', { class: 'card setting-row' },
      h('div', { class: 'text' }, h('span', { class: 'lbl' }, t('contain.title')), h('small', {}, t('contain.desc'))),
      switchEl(!state.showAll, async (on) => {
        await exec(MC + ' show-all ' + (on ? 0 : 1));
        toast(t(on ? 'contain.on' : 'contain.off'));
        loadApps();
      })));

    if (state.apps && !apps.length) wrap.appendChild(h('p', { class: 'empty' }, t('empty')));
    apps.forEach((a) => wrap.appendChild(appCard(a)));
    return wrap;
  }

  function appCard(a) {
    const mounted = MOUNTED.includes(a.st);
    const chips = [h('span', { class: 'chip ' + (mounted ? 'ok' : a.st === 'disabled' ? '' : 'bad') }, t('st.' + a.st))];
    if (mounted) chips.push(h('span', { class: 'chip ' + (a.st === 'nomount' ? 'nm' : '') }, t('type.label') + ': ' + t('type.' + a.st)));
    if (a.mode === 'nomount-only') chips.push(h('span', { class: 'chip' }, t('mode.nomount-only')));
    const img = h('img', { alt: '', src: 'ksu://icon/' + a.pkg });
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
    return h('section', { class: 'card' },
      h('div', { class: 'app-top' }, img,
        h('div', {}, h('div', { class: 'app-name' }, a.label + ' ', h('span', { class: 'app-sub' }, a.ver)),
          h('div', { class: 'app-sub' }, a.pkg), h('div', { class: 'chips' }, chips))),
      a.reason ? h('div', { class: 'reason' }, a.reason) : null,
      h('div', { class: 'rows' },
        h('div', { class: 'setting-row' }, h('span', {}, t('app.boot')), switchEl(a.en, async (on) => {
          await exec(MC + ' enable ' + q(a.id) + ' ' + (on ? 1 : 0)); toast(t(on ? 'app.bootOn' : 'app.bootOff')); loadApps();
        })),
        h('div', { class: 'setting-row' }, h('span', {}, t('app.card')), switchEl(a.card === 'shown', async (on) => {
          await exec(MC + ' card ' + q(a.id) + ' ' + (on ? 'shown' : 'hidden')); toast(t(on ? 'app.cardOn' : 'app.cardOff'));
        }))),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary', onclick: async () => { const r = await run(MC + ' open ' + q(a.id)); const l = r.out.trim().split('\n'); toast(l[l.length - 1] || '…'); } }, t('app.open')),
        h('button', { class: 'btn', onclick: async () => { const r = await exec(MC + ' log ' + q(a.id)); dialog(t('log.title', { name: a.label }), r.out || r.err || '(empty)'); } }, t('app.log'))));
  }

  function grid(options, active, onPick) {
    const g = h('div', { class: 'theme-grid' });
    options.forEach(([code, label, swatch]) => {
      const b = h('button', { type: 'button', class: 'theme-opt' + (active === code ? ' active' : '') }, swatch ? h('span', { class: 'swatch swatch-' + swatch }) : null, h('span', {}, label));
      b.addEventListener('click', () => onPick(code));
      g.appendChild(b);
    });
    return g;
  }

  function tabSettings() {
    const wrap = h('div');
    wrap.appendChild(h('div', { class: 'card' }, h('div', { class: 'card-title' }, t('settings.lang')), h('div', { class: 'setting-desc' }, t('settings.langDesc')),
      grid([['system', t('lang.system'), 'system'], ['en', t('lang.en')], ['zh', t('lang.zh')], ['id', t('lang.id')]], I.getMode(), (c) => {
        I.setMode(c); render(); toast(t('toast.lang')); savePrefs();
      })));
    wrap.appendChild(h('div', { class: 'card' }, h('div', { class: 'card-title' }, t('settings.theme')), h('div', { class: 'setting-desc' }, t('settings.themeDesc')),
      grid(['system', 'light', 'dark', 'amoled'].map((c) => [c, t('theme.' + c), c]), currentTheme(), (c) => {
        applyTheme(c); render(); toast(t('toast.theme')); savePrefs();
      })));
    wrap.appendChild(updateCard());
    wrap.appendChild(h('div', { class: 'card' }, h('div', { class: 'card-title' }, t('help.title')), h('div', { class: 'setting-desc' }, t('help.desc')),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary', onclick: () => openExternal(DOCS_URL) }, t('help.docs')),
        h('button', { class: 'btn', onclick: reportIssue }, t('help.report'))),
      h('div', { class: 'actions', style: 'margin-top:8px' },
        h('button', { class: 'btn', onclick: () => openExternal(REPO_URL) }, t('help.repo')),
        h('button', { class: 'btn', onclick: () => openExternal(MORPHE_URL) }, t('help.morphe')),
        h('button', { class: 'btn', onclick: () => openExternal(TG_CHANNEL_URL) }, t('help.tgChannel')),
        h('button', { class: 'btn', onclick: () => openExternal(TG_CHAT_URL) }, t('help.tgChat'))),
      h('p', { class: 'setting-desc', style: 'margin:10px 0 0' }, t('help.reportNote'))));
    return wrap;
  }

  // ---------- updates (same three channels as OhMyKeymint-webui-addon and RKP-Mfr-Auto-Match) ----------
  //   release  newest full release      pre  newest release or pre-release      canary  rolling CI build under the tag "canary"
  async function ghJson(url) {
    const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }
  async function checkUpdate(quiet) {
    if (state.checking) return;
    state.checking = true; if (!quiet) { toast(t('upd.checking')); render(); }
    try {
      const list = await ghJson('https://api.github.com/repos/' + REPO + '/releases?per_page=30');
      let cj = null;
      try { cj = await ghJson('https://api.github.com/repos/' + REPO + '/releases/tags/canary'); } catch (e) { cj = null; }
      const dl = REPO_URL + '/releases/download/';
      const assetOf = (rel) => (rel.assets || []).find((x) => /\.zip$/i.test(x.name || '') && String(x.browser_download_url || '').startsWith(dl));
      const mk = (rel) => {
        if (!rel) return { none: true };
        const a = assetOf(rel);
        return { tag: String(rel.tag_name), url: rel.html_url, zip: a ? a.browser_download_url : '', sha: (a && a.digest) || '', newer: V.isNewer(state.version, rel.tag_name, false) === true };
      };
      let canary = { none: true };
      const ci = V.canaryInfo(cj);
      if (ci) {
        const nw = V.canaryNewer(state.code, ci);
        canary = { tag: ci.tag, url: cj.html_url, zip: ci.asset.browser_download_url, sha: ci.asset.digest || '', newer: nw === null ? ci.tag !== state.version : nw };
      }
      state.latest = { release: mk(V.pickLatestFull(list)), pre: mk(V.pickLatestPre(list)), canary };
      const l = state.latest[channel()];
      const CH = { release: 'Release', pre: 'Pre-release', canary: 'Canary' };
      await exec(MC + ' note ' + q(l && l.newer ? '⬆️ Update: ' + l.tag + ' (' + CH[channel()] + ')' : ''));
      if (!quiet) toast(l && l.newer ? t('upd.found', { tag: l.tag }) : t('upd.uptodate'));
    } catch (e) {
      if (!quiet) toast(t('upd.failed', { err: (e && e.message) || '?' }));
    } finally { state.checking = false; render(); }
  }

  function updateCard() {
    const ch = channel(), all = state.latest, l = all && all[ch];
    const sel = h('select', { 'aria-label': t('upd.channel') },
      CHANNELS.map((c) => h('option', { value: c }, t('upd.ch.' + c) + (all && all[c] && all[c].newer ? ' · ' + t('upd.avail') : ''))));
    sel.value = ch;
    sel.addEventListener('change', async () => { lsSet(CH_KEY, sel.value); savePrefs(); if (all) await checkUpdate(true); render(); });
    const rows = [h('div', { class: 'info-row' }, h('span', { class: 'k' }, t('upd.installed')), h('span', {}, state.version || '?'))];
    if (l) rows.push(h('div', { class: 'info-row' }, h('span', { class: 'k' }, t('upd.latest')), h('span', {}, l.none ? t('upd.none') : l.tag)));
    const actions = [];
    if (state.upd && state.upd.done) {
      actions.push(state.upd.apply === 'reboot'
        ? confirmBtn(t('upd.reboot'), 'btn primary', () => exec('svc power reboot || reboot'))
        : h('button', { class: 'btn primary', onclick: () => location.reload() }, t('upd.reload')));
    } else if (l && l.newer && l.zip) actions.push(confirmBtn(t('upd.install', { tag: l.tag }), 'btn primary', () => installUpdate(l)));
    else if (l && l.newer) actions.push(h('button', { class: 'btn primary', onclick: () => openExternal(l.url) }, t('upd.open')));
    actions.push(h('button', { class: 'btn', disabled: state.checking || (state.upd && state.upd.busy) ? true : null, onclick: () => checkUpdate(false) }, state.checking ? t('upd.checking') : t('upd.check')));
    return h('div', { class: 'card' },
      h('div', { class: 'card-title' }, t('upd.title')), h('div', { class: 'setting-desc' }, t('upd.desc')),
      h('div', { class: 'setting-row', style: 'margin-top:12px' },
        h('div', { class: 'text' }, h('span', { class: 'lbl' }, t('upd.auto')), h('small', {}, t('upd.autoDesc'))),
        switchEl(autoCheck(), (on) => { lsSet(AUTO_KEY, on ? '1' : '0'); savePrefs(); if (on && !all) checkUpdate(true); })),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, t('upd.channel')), sel),
      ch !== 'release' ? h('p', { class: 'note warn' }, t('upd.warn.' + ch)) : null,
      h('div', {}, rows),
      h('div', { class: 'actions' }, actions));
  }

  // Download (own releases only, SHA-256 checked) and install with the root manager, showing the live progress file.
  async function installUpdate(l) {
    state.upd = { busy: true };
    dialog(t('upd.progress') + ' ' + l.tag, '…');
    let done = false;
    const poll = async () => {
      if (done) return;
      const r = await exec('cat ' + DATA + '/update.progress 2>/dev/null');
      if (!done) document.getElementById('dlg-text').textContent = r.out || '…';
      setTimeout(poll, 800);
    };
    poll();
    const f = kv((await run(SELFUPD + ' fetch ' + q(l.zip) + ' ' + q(l.sha))).out);
    let res = f.UPD_RESULT, apply = '';
    if (res === 'ok') { const i = kv((await run(SELFUPD + ' install')).out); res = i.UPD_RESULT; apply = i.UPD_APPLY; }
    done = true;
    const prog = (await exec('cat ' + DATA + '/update.progress 2>/dev/null')).out;
    document.getElementById('dlg-text').textContent = prog;
    if (res === 'ok') {
      state.upd = { done: true, apply };
      toast(t(apply === 'reboot' ? 'upd.doneReboot' : 'upd.doneHot', { tag: l.tag }), 6000);
      exec(MC + " note ''");
    } else {
      state.upd = null;
      toast(t('upd.fail', { why: f.UPD_DETAIL || res || '?' }), 6000);
    }
    render();
  }

  async function reportIssue() {
    const i = kv((await exec(MC + ' info')).out);
    const p = new URLSearchParams({
      template: 'bug_report.yml',
      version: state.version,
      device: [i.model, i.rom, 'Android ' + (i.android || '?')].filter(Boolean).join(', '),
      root: i.root || '',
      mount: 'NoMount: ' + (i.nomount || 'none') + ', apps: ' + (i.apps || '0'),
    });
    openExternal(REPO_URL + '/issues/new?' + p.toString());
  }

  function dialog(title, text) {
    document.getElementById('dlg-title').textContent = title;
    document.getElementById('dlg-text').textContent = text;
    const d = document.getElementById('dlg');
    if (!d.open) d.showModal();
  }

  // ---------- desktop preview without the bridge ----------
  function mock(cmd) {
    let out = '';
    if (/ list$/.test(cmd)) {
      out = [
        'app.example.video-morphe\tapp.example.video\tVideo\t20.14.43\t1\thidden\tnomount\t\tauto',
        'app.example.music-morphe\tapp.example.music\tMusic\t8.10.52\t1\thidden\tstandard\t\tauto',
        'app.example.chat-morphe\tapp.example.chat\tChat\t3.2.1\t1\thidden\tnotmounted\tv3.3.0 is installed but the patch is for v3.2.1. Open Morphe to restore it\tauto',
        'app.example.photos-morphe\tapp.example.photos\tPhotos\t7.1\t0\tshown\tdisabled\t\tnomount-only',
      ].join('\n');
    } else if (/ engine$/.test(cmd)) out = 'nm=/data/adb/modules/nomount/bin/nm\nversion=22 (605)';
    else if (/module\.prop/.test(cmd)) out = 'version=v0.1.0\nversionCode=1';
    else if (/show_all/.test(cmd)) out = '0';
    else if (/ log /.test(cmd)) out = '== log.txt ==\nRedirected with NoMount';
    return { errno: 0, out, err: '' };
  }

  // ---------- start ----------
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.tab; render(); }));
  document.getElementById('refresh').addEventListener('click', () => loadApps());
  document.getElementById('dlg-close').addEventListener('click', () => document.getElementById('dlg').close());
  I.init();
  applyTheme(lsGet(THEME_KEY, 'system'));
  render();
  (async () => {
    await Promise.all([loadPrefs(), loadSelf()]);
    render();
    await loadApps();
    if (autoCheck()) checkUpdate(true);
  })();
})();
