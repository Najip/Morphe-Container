/* Morphe Container - translations: English (default), Simplified Chinese, Indonesian. */
(function (root) {
  'use strict';
  const LANG_KEY = 'mc_lang';
  const SUPPORTED = ['en', 'zh', 'id'];
  const I18N = {
    en: {
      'app.title': 'Morphe Container',
      'app.sub': 'All Morphe root-mounted apps in one card. Morphe Manager keeps managing them.',
      'tab.apps': 'Apps', 'tab.settings': 'Settings',
      'err.noBridge': 'No KernelSU WebUI bridge: open this from KernelSU, APatch, MMRL or WebUI X. Showing demo data.',
      'sum.apps': 'apps', 'sum.mounted': 'mounted', 'sum.off': 'not mounted', 'sum.disabled': 'disabled',
      'contain.title': 'Contain Morphe cards',
      'contain.desc': 'Hide each Morphe app\'s card from the module list. Morphe Manager still installs, updates and removes them.',
      'contain.on': 'Morphe cards contained', 'contain.off': 'Morphe cards shown again',
      'st.nomount': 'Mounted', 'st.standard': 'Mounted', 'st.other': 'Mounted',
      'type.nomount': 'NoMount', 'type.standard': 'Standard', 'type.other': 'Other provider',
      'type.label': 'Mount type', 'mode.nomount-only': 'NoMount only (no bind-mount fallback)',
      'eng.title': 'Mount engine', 'eng.nm': 'NoMount {v} available: Morphe redirects APKs in the kernel, nothing in the mount table.',
      'eng.std': 'NoMount not found: Morphe uses standard bind mounts.',
      'sum.nomount': 'NoMount', 'sum.standard': 'standard', 'st.notmounted': 'Not mounted',
      'st.missing': 'App not installed', 'st.disabled': 'Off at boot',
      'app.boot': 'Mount at boot', 'app.card': 'Show its own card',
      'app.open': 'Open app', 'app.log': 'Log',
      'app.bootOn': 'Mounts at the next boot', 'app.bootOff': 'Will not mount at the next boot',
      'app.cardOn': 'Card shown in the module list', 'app.cardOff': 'Card contained',
      'empty': 'No Morphe root-mounted apps yet. Patch an app in Morphe with the root mount option and it shows up here.',
      'log.title': '{name} log', 'btn.close': 'Close', 'btn.refresh': 'Refresh',
      'settings.lang': 'Language', 'settings.langDesc': 'System follows your phone\'s language.',
      'lang.system': 'System', 'lang.en': 'English', 'lang.zh': '简体中文', 'lang.id': 'Bahasa Indonesia',
      'settings.theme': 'Theme', 'settings.themeDesc': 'AMOLED uses pure black.',
      'theme.system': 'System', 'theme.light': 'Light', 'theme.dark': 'Dark', 'theme.amoled': 'AMOLED',
      'toast.lang': 'Language updated', 'toast.theme': 'Theme updated',
      'upd.title': 'Updates', 'upd.desc': 'Checks this module\'s GitHub releases. Nothing is checked unless you ask or turn on the check below.',
      'upd.auto': 'Check when the WebUI opens', 'upd.autoDesc': 'One GitHub request each time; found updates show on the module card.',
      'upd.channel': 'Channel', 'upd.ch.release': 'Release', 'upd.ch.pre': 'Pre-release', 'upd.ch.canary': 'Canary (CI)',
      'upd.warn.pre': 'Pre-releases are for testing and may have bugs.',
      'upd.warn.canary': 'Canary is every build of the main branch. It may be broken; use it only to test.',
      'upd.installed': 'Installed', 'upd.latest': 'Latest', 'upd.none': 'none yet', 'upd.avail': 'update',
      'upd.check': 'Check for updates', 'upd.checking': 'Checking…', 'upd.failed': 'Check failed ({err})',
      'upd.uptodate': 'Up to date', 'upd.found': 'Update found: {tag}',
      'upd.install': 'Update to {tag}', 'upd.open': 'Open release page',
      'upd.progress': 'Updating', 'upd.doneHot': 'Updated to {tag}, live now', 'upd.doneReboot': 'Updated to {tag}, reboot to finish',
      'upd.fail': 'Update failed: {why}', 'upd.reload': 'Reload WebUI', 'upd.reboot': 'Reboot now', 'upd.confirm': 'Tap again to confirm',
      'help.title': 'Help', 'help.desc': 'Read the docs first; most questions are answered there.',
      'help.docs': 'Documentation', 'help.report': 'Report issue', 'help.repo': 'Repository', 'help.morphe': 'Morphe',
      'help.tgChannel': 'Telegram Channel', 'help.tgChat': 'Telegram Chat',
      'help.reportNote': 'Opens a GitHub issue with your device and module version filled in.',
    },
    zh: {
      'app.title': 'Morphe Container',
      'app.sub': '把所有 Morphe 挂载的应用收进一张卡片。Morphe Manager 照常管理它们。',
      'tab.apps': '应用', 'tab.settings': '设置',
      'err.noBridge': '没有 KernelSU WebUI 接口：请从 KernelSU、APatch、MMRL 或 WebUI X 打开。当前显示演示数据。',
      'sum.apps': '应用', 'sum.mounted': '已挂载', 'sum.off': '未挂载', 'sum.disabled': '已停用',
      'contain.title': '收纳 Morphe 卡片',
      'contain.desc': '在模块列表中隐藏每个 Morphe 应用的卡片。Morphe Manager 仍然可以安装、更新和移除它们。',
      'contain.on': '已收纳 Morphe 卡片', 'contain.off': 'Morphe 卡片已重新显示',
      'st.nomount': '已挂载', 'st.standard': '已挂载', 'st.other': '已挂载',
      'type.nomount': 'NoMount', 'type.standard': '标准', 'type.other': '其他提供者',
      'type.label': '挂载方式', 'mode.nomount-only': '仅 NoMount（不回退到 bind mount）',
      'eng.title': '挂载引擎', 'eng.nm': 'NoMount {v} 可用：Morphe 在内核中重定向 APK，挂载表中没有记录。',
      'eng.std': '未找到 NoMount：Morphe 使用标准 bind mount。',
      'sum.nomount': 'NoMount', 'sum.standard': '标准', 'st.notmounted': '未挂载',
      'st.missing': '应用未安装', 'st.disabled': '开机不挂载',
      'app.boot': '开机挂载', 'app.card': '显示它自己的卡片',
      'app.open': '打开应用', 'app.log': '日志',
      'app.bootOn': '下次开机时挂载', 'app.bootOff': '下次开机时不挂载',
      'app.cardOn': '卡片已显示在模块列表中', 'app.cardOff': '卡片已收纳',
      'empty': '还没有 Morphe 挂载的应用。在 Morphe 中用 root 挂载方式修补应用后，它会出现在这里。',
      'log.title': '{name} 日志', 'btn.close': '关闭', 'btn.refresh': '刷新',
      'settings.lang': '语言', 'settings.langDesc': '“跟随系统”使用手机的语言。',
      'lang.system': '跟随系统', 'lang.en': 'English', 'lang.zh': '简体中文', 'lang.id': 'Bahasa Indonesia',
      'settings.theme': '主题', 'settings.themeDesc': 'AMOLED 使用纯黑色。',
      'theme.system': '跟随系统', 'theme.light': '浅色', 'theme.dark': '深色', 'theme.amoled': 'AMOLED',
      'toast.lang': '语言已更新', 'toast.theme': '主题已更新',
      'upd.title': '更新', 'upd.desc': '检查本模块的 GitHub 发布。除非你手动检查或打开下方开关，否则不会联网检查。',
      'upd.auto': '打开 WebUI 时检查', 'upd.autoDesc': '每次一个 GitHub 请求；发现的更新会显示在模块卡片上。',
      'upd.channel': '通道', 'upd.ch.release': '正式版', 'upd.ch.pre': '预发布', 'upd.ch.canary': 'Canary (CI)',
      'upd.warn.pre': '预发布用于测试，可能有问题。',
      'upd.warn.canary': 'Canary 是 main 分支的每次构建，可能无法使用，仅用于测试。',
      'upd.installed': '已安装', 'upd.latest': '最新', 'upd.none': '暂无', 'upd.avail': '有更新',
      'upd.check': '检查更新', 'upd.checking': '检查中…', 'upd.failed': '检查失败 ({err})',
      'upd.uptodate': '已是最新', 'upd.found': '发现更新：{tag}',
      'upd.install': '更新到 {tag}', 'upd.open': '打开发布页',
      'upd.progress': '正在更新', 'upd.doneHot': '已更新到 {tag}，立即生效', 'upd.doneReboot': '已更新到 {tag}，重启后完成',
      'upd.fail': '更新失败：{why}', 'upd.reload': '重新加载 WebUI', 'upd.reboot': '立即重启', 'upd.confirm': '再点一次确认',
      'help.title': '帮助', 'help.desc': '请先阅读文档，大多数问题都有答案。',
      'help.docs': '文档', 'help.report': '报告问题', 'help.repo': '仓库', 'help.morphe': 'Morphe',
      'help.tgChannel': 'Telegram 频道', 'help.tgChat': 'Telegram 群组',
      'help.reportNote': '打开一个已填好设备和模块版本的 GitHub issue。',
    },
    id: {
      'app.title': 'Morphe Container',
      'app.sub': 'Semua aplikasi root mount Morphe dalam satu kartu. Morphe Manager tetap mengelolanya.',
      'tab.apps': 'Aplikasi', 'tab.settings': 'Pengaturan',
      'err.noBridge': 'Tidak ada bridge WebUI KernelSU: buka dari KernelSU, APatch, MMRL atau WebUI X. Menampilkan data contoh.',
      'sum.apps': 'aplikasi', 'sum.mounted': 'ter-mount', 'sum.off': 'belum mount', 'sum.disabled': 'nonaktif',
      'contain.title': 'Tampung kartu Morphe',
      'contain.desc': 'Sembunyikan kartu tiap aplikasi Morphe dari daftar modul. Morphe Manager tetap bisa memasang, memperbarui dan menghapusnya.',
      'contain.on': 'Kartu Morphe ditampung', 'contain.off': 'Kartu Morphe ditampilkan lagi',
      'st.nomount': 'Ter-mount', 'st.standard': 'Ter-mount', 'st.other': 'Ter-mount',
      'type.nomount': 'NoMount', 'type.standard': 'Standar', 'type.other': 'Penyedia lain',
      'type.label': 'Jenis mount', 'mode.nomount-only': 'Hanya NoMount (tanpa cadangan bind mount)',
      'eng.title': 'Mesin mount', 'eng.nm': 'NoMount {v} tersedia: Morphe mengalihkan APK di kernel, tidak ada di tabel mount.',
      'eng.std': 'NoMount tidak ditemukan: Morphe memakai bind mount standar.',
      'sum.nomount': 'NoMount', 'sum.standard': 'standar', 'st.notmounted': 'Belum ter-mount',
      'st.missing': 'Aplikasi tidak terpasang', 'st.disabled': 'Mati saat boot',
      'app.boot': 'Mount saat boot', 'app.card': 'Tampilkan kartunya sendiri',
      'app.open': 'Buka aplikasi', 'app.log': 'Log',
      'app.bootOn': 'Di-mount saat boot berikutnya', 'app.bootOff': 'Tidak di-mount saat boot berikutnya',
      'app.cardOn': 'Kartu tampil di daftar modul', 'app.cardOff': 'Kartu ditampung',
      'empty': 'Belum ada aplikasi root mount Morphe. Patch aplikasi di Morphe dengan opsi root mount, nanti muncul di sini.',
      'log.title': 'Log {name}', 'btn.close': 'Tutup', 'btn.refresh': 'Muat ulang',
      'settings.lang': 'Bahasa', 'settings.langDesc': 'Sistem mengikuti bahasa ponsel.',
      'lang.system': 'Sistem', 'lang.en': 'English', 'lang.zh': '简体中文', 'lang.id': 'Bahasa Indonesia',
      'settings.theme': 'Tema', 'settings.themeDesc': 'AMOLED memakai hitam pekat.',
      'theme.system': 'Sistem', 'theme.light': 'Terang', 'theme.dark': 'Gelap', 'theme.amoled': 'AMOLED',
      'toast.lang': 'Bahasa diperbarui', 'toast.theme': 'Tema diperbarui',
      'upd.title': 'Pembaruan', 'upd.desc': 'Memeriksa rilis GitHub modul ini. Tidak ada pemeriksaan kecuali kamu minta atau menyalakan opsi di bawah.',
      'upd.auto': 'Periksa saat WebUI dibuka', 'upd.autoDesc': 'Satu permintaan GitHub tiap kali; pembaruan yang ditemukan tampil di kartu modul.',
      'upd.channel': 'Kanal', 'upd.ch.release': 'Rilis', 'upd.ch.pre': 'Pra-rilis', 'upd.ch.canary': 'Canary (CI)',
      'upd.warn.pre': 'Pra-rilis untuk pengujian dan mungkin ada bug.',
      'upd.warn.canary': 'Canary adalah setiap build cabang main. Bisa rusak; pakai hanya untuk menguji.',
      'upd.installed': 'Terpasang', 'upd.latest': 'Terbaru', 'upd.none': 'belum ada', 'upd.avail': 'pembaruan',
      'upd.check': 'Periksa pembaruan', 'upd.checking': 'Memeriksa…', 'upd.failed': 'Gagal memeriksa ({err})',
      'upd.uptodate': 'Sudah terbaru', 'upd.found': 'Pembaruan ditemukan: {tag}',
      'upd.install': 'Perbarui ke {tag}', 'upd.open': 'Buka halaman rilis',
      'upd.progress': 'Memperbarui', 'upd.doneHot': 'Diperbarui ke {tag}, langsung aktif', 'upd.doneReboot': 'Diperbarui ke {tag}, reboot untuk menyelesaikan',
      'upd.fail': 'Pembaruan gagal: {why}', 'upd.reload': 'Muat ulang WebUI', 'upd.reboot': 'Reboot sekarang', 'upd.confirm': 'Ketuk lagi untuk konfirmasi',
      'help.title': 'Bantuan', 'help.desc': 'Baca dokumentasi dulu; sebagian besar pertanyaan terjawab di sana.',
      'help.docs': 'Dokumentasi', 'help.report': 'Laporkan masalah', 'help.repo': 'Repositori', 'help.morphe': 'Morphe',
      'help.tgChannel': 'Channel Telegram', 'help.tgChat': 'Chat Telegram',
      'help.reportNote': 'Membuka issue GitHub dengan perangkat dan versi modul sudah terisi.',
    },
  };
  let mode = 'system';
  let lang = 'en';
  function detectSystemLang() {
    const list = [];
    if (navigator.languages && navigator.languages.length) list.push(...navigator.languages);
    if (navigator.language) list.push(navigator.language);
    for (const raw of list) {
      const v = String(raw).toLowerCase();
      if (v.indexOf('zh') === 0) return 'zh';
      if (v.indexOf('id') === 0 || v.indexOf('in') === 0) return 'id';
      if (v.indexOf('en') === 0) return 'en';
    }
    return 'en';
  }
  function resolve() { return SUPPORTED.includes(mode) ? mode : detectSystemLang(); }
  function t(key, vars) {
    let s = (I18N[lang] || I18N.en)[key];
    if (s === undefined) s = I18N.en[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));
    return s;
  }
  function setMode(m) {
    mode = (m === 'system' || SUPPORTED.includes(m)) ? m : 'system';
    try { localStorage.setItem(LANG_KEY, mode); } catch (e) { /* storage can be unavailable */ }
    lang = resolve();
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
      document.title = t('app.title');
    }
    return lang;
  }
  function init() {
    let stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
    setMode(stored || 'system');
  }
  const api = { I18N, SUPPORTED, t, setMode, init, getMode: () => mode, getLang: () => lang };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.I18n = api;
})(typeof window !== 'undefined' ? window : globalThis);
