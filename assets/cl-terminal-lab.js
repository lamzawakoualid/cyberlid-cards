(function () {
  'use strict';

  var d = document;
  var en = d.documentElement.lang === 'en';
  function t(ar, enText) { return en ? enText : ar; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var FALLBACK_DATA = {
    stages: [
      { id: 'kali', name: 'أول خطواتك في كالي', desc: 'البداية الصحيحة مع Kali Linux', color: '#22d3c8', commands: [
        { cmd: 'whoami', desc: 'معرفة اسم المستخدم الحالي الذي أنت مسجل دخولك به' },
        { cmd: 'id', desc: 'عرض معرف المستخدم UID والمجموعات التي ينتمي إليها' },
        { cmd: 'uname -a', desc: 'عرض معلومات كاملة عن نظام التشغيل وإصدار النواة kernel' },
        { cmd: 'cat /etc/os-release', desc: 'معرفة إصدار Kali Linux المثبت بالتفصيل' }
      ]},
      { id: 'files', name: 'نظام الملفات', desc: 'إدارة الملفات والمجلدات', color: '#0ea5e9', commands: [
        { cmd: 'ls -la', desc: 'عرض جميع الملفات بما فيها المخفية مع الصلاحيات' },
        { cmd: 'find / -perm -4000 -type f 2>/dev/null', desc: 'البحث عن ملفات SUID لرفع الصلاحيات' }
      ]},
      { id: 'net', name: 'الشبكات والفحص', desc: 'فحص وتحليل الشبكات', color: '#10b981', commands: [
        { cmd: 'nmap -sS -sV -O 10.10.10.5', desc: 'فحص المنافذ مع كشف الخدمات ونظام التشغيل' },
        { cmd: 'nc -lvnp 4444', desc: 'فتح مستمع Netcat لاستقبال الاتصال العكسي' },
        { cmd: 'ss -tulnp', desc: 'عرض المنافذ المفتوحة والعمليات المرتبطة بها' }
      ]},
      { id: 'web', name: 'أدوات الويب', desc: 'اختبار اختراق تطبيقات الويب', color: '#f59e0b', commands: [
        { cmd: 'gobuster dir -u http://target.local -w /usr/share/wordlists/dirb/common.txt', desc: 'تخمين المجلدات المخفية في الويب' },
        { cmd: 'sqlmap -u "http://site.com/item?id=1" --dbs --batch', desc: 'فحص واستخراج قواعد البيانات عبر SQLi' }
      ]},
      { id: 'pass', name: 'كلمات المرور', desc: 'هجمات القاموس وكسر الهاش', color: '#ec4899', commands: [
        { cmd: 'hydra -l admin -P rockyou.txt ssh://10.10.10.5', desc: 'اختبار قوة كلمة مرور SSH' },
        { cmd: 'hashcat -m 0 -a 0 md5.txt rockyou.txt', desc: 'كسر تجزئات MD5 عبر Hashcat' }
      ]}
    ],
    kaliSections: [{ id: 'info-gathering', name: 'جمع المعلومات', sub: 'Information Gathering', color: '#22d3c4' }],
    kaliTools: [{ id: 'nmap', sec: 'info-gathering', name: 'Nmap', desc: 'أداة فحص الشبكات واكتشاف المنافذ والخدمات.', cmds: [{ cmd: 'nmap -sS -sV 10.10.10.5', desc: 'فحص المنافذ والخدمات' }] }],
    linuxSections: [{ id: 'file-system', name: 'إدارة الملفات', sub: 'File System Management', color: '#22d3c4' }],
    linuxTools: [{ id: 'ls', sec: 'file-system', name: 'ls — سرد الملفات', desc: 'عرض محتويات المجلد الحالي.', cmds: [{ cmd: 'ls -la', desc: 'عرض كل الملفات بالتفصيل' }] }]
  };

  var DATA = FALLBACK_DATA;
  var DATA_LOADED = false;
  var STORE_KEY = 'cl-tlab-stats-v2';
  var LEGACY_KEY = 'cl-tlab-stats';
  function loadStats() {
    var base = { bestWpm: 0, bestAcc: 0, done: 0, bestQuiz: 0, xp: 0, sound: true, autoAdv: false, stageDone: {}, speedHistory: [] };
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        for (var k in base) { if (parsed[k] !== undefined) base[k] = parsed[k]; }
        return base;
      }
      var old = localStorage.getItem(LEGACY_KEY);
      if (old) {
        var o = JSON.parse(old);
        base.bestWpm = o.bestWpm || 0;
        base.done = o.done || 0;
        base.bestQuiz = o.bestQuiz || 0;
        base.xp = (o.done || 0) * 10;
      }
    } catch (e) {}
    return base;
  }
  function saveStats(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function playTone(freq, dur, type) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = playTone._ctx || (playTone._ctx = new AC());
      if (ctx.state === 'suspended') ctx.resume();
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  function getRank(xp, t) {
    var ranks = [
      [0, 'مبتدئ', 'Novice'],
      [100, 'متدرب', 'Apprentice'],
      [350, 'محلل', 'Analyst'],
      [800, 'صياد ثغرات', 'Bug Hunter'],
      [1600, 'خبير كالي', 'Kali Specialist'],
      [3000, 'سيد الطرفية', 'Terminal Master']
    ];
    var cur = ranks[0], next = ranks[ranks.length - 1];
    for (var i = 0; i < ranks.length; i++) {
      if (xp >= ranks[i][0]) { cur = ranks[i]; next = ranks[i + 1] || ranks[i]; }
    }
    var span = Math.max(1, next[0] - cur[0]);
    var pct = next === cur ? 100 : Math.min(100, Math.round(((xp - cur[0]) / span) * 100));
    return { name: t(cur[1], cur[2]), nextXp: next[0], pct: pct, isMax: next === cur };
  }

  function normCmd(s) {
    return String(s || '').trim().replace(/\s+/g, ' ');
  }

  function renderTerminalLab(root) {
    var isEn = !!en;
    root.setAttribute('dir', isEn ? 'ltr' : 'rtl');
    root.classList.add('tlab-root');
    var bc = document.querySelector('.breadcrumbs [aria-current="page"]');
    if (bc && !isEn && /^terminal lab$/i.test((bc.textContent || '').trim())) bc.textContent = 'مختبر الأوامر';

    var bdi = function (s) { return "<span dir='ltr' style='unicode-bidi:isolate'>" + esc(s) + "</span>"; };
    var isoEn = function (txt) {
      return esc(txt).replace(/([A-Za-z][A-Za-z0-9._/\-+]*)/g, "<span dir='ltr' style='unicode-bidi:isolate'>$1</span>");
    };
    var copyVal = function (txt, btn) {
      var doneLbl = t('تم النسخ ✓', 'Copied ✓');
      if (CL && CL.copyText) {
        CL.copyText(txt, btn, doneLbl);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
        if (btn) {
          var prev = btn.textContent;
          btn.textContent = doneLbl;
          setTimeout(function () { btn.textContent = prev; }, 1200);
        }
      }
      if (CL && CL.toast) CL.toast(t('تم النسخ إلى الحافظة ✓', 'Copied to clipboard'));
    };

    var stats = loadStats();
    var qs = new URLSearchParams(location.search);
    var initMode = qs.get('mode') || '';
    var view = 'modes';
    if (initMode === 'speed') view = 'speed-pick';
    else if (initMode === 'free') view = 'free-pick';
    else if (initMode === 'quiz') view = 'quiz-pick';
    else if (initMode === 'library') view = 'library';

    var pracMode = initMode === 'speed' ? 'speed' : 'free';
    var speedDuration = 60;
    var selectedStageId = 'all';
    var libSource = 'kali';
    var libSec = 'all';
    var libQuery = '';
    var libLimit = 30;
    var libExpanded = {};
    var isLoadingData = !DATA_LOADED;

    var queue = [];
    var qIdx = 0;
    var typed = '';
    var typedKeys = 0;
    var rightKeys = 0;
    var streak = 0;
    var maxStreak = 0;
    var completed = 0;
    var runXp = 0;
    var startTime = 0;
    var timerId = 0;
    var timeLeft = 60;
    var speedEnded = false;
    var lastDesc = '';
    var lastErr = '';
    var termState = '';
    var showStageList = false;

    // Quiz state
    var quizType = 'mcq';
    var quizCount = 15;
    var quizSelectedIds = {};
    var quizQuestions = [];
    var quizWrong = [];
    var quizIdx = 0;
    var quizScore = 0;
    var quizAnswered = -1;
    var quizWarn = '';
    var recallInput = '';
    var recallChecked = false;
    var recallCorrect = false;
    var recallHintLvl = 0;

    function beep(kind) {
      if (!stats.sound) return;
      if (kind === 'ok') playTone(660, 0.08, 'sine');
      else if (kind === 'err') playTone(190, 0.14, 'sawtooth');
      else if (kind === 'win') { playTone(523, 0.10, 'sine'); setTimeout(function () { playTone(659, 0.10, 'sine'); }, 90); setTimeout(function () { playTone(784, 0.18, 'sine'); }, 180); }
    }

    function initQuizSelection() {
      quizSelectedIds = {};
      for (var i = 0; i < DATA.stages.length; i++) quizSelectedIds[DATA.stages[i].id] = true;
    }
    initQuizSelection();

    function totalCmdCount() {
      var n = 0;
      for (var i = 0; i < DATA.stages.length; i++) n += DATA.stages[i].commands.length;
      return n;
    }

    function secLabel(id, source) {
      var arr = source === 'kali' ? DATA.kaliSections : DATA.linuxSections;
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].id === id) return t(arr[i].name, arr[i].sub || arr[i].name);
      }
      return id;
    }

    function buildQueue(stageId) {
      var list = [];
      for (var i = 0; i < DATA.stages.length; i++) {
        var st = DATA.stages[i];
        if (stageId === 'all' || st.id === stageId) {
          for (var j = 0; j < st.commands.length; j++) {
            list.push({ cmd: st.commands[j].cmd, desc: st.commands[j].desc, stage: st.name, stageId: st.id });
          }
        }
      }
      if (!list.length && DATA.stages.length) {
        var s0 = DATA.stages[0];
        for (var k = 0; k < s0.commands.length; k++) {
          list.push({ cmd: s0.commands[k].cmd, desc: s0.commands[k].desc, stage: s0.name, stageId: s0.id });
        }
      }
      return list;
    }

    function startPractice(mode, stageId, customQueue) {
      if (timerId) { clearInterval(timerId); timerId = 0; }
      pracMode = mode;
      selectedStageId = stageId || selectedStageId;
      queue = customQueue ? customQueue.slice() : buildQueue(selectedStageId);
      if (mode === 'speed' && !customQueue) {
        queue = queue.slice().sort(function () { return Math.random() - 0.5; });
      }
      qIdx = 0; typed = ''; typedKeys = 0; rightKeys = 0;
      streak = 0; maxStreak = 0; completed = 0; runXp = 0;
      startTime = 0; timeLeft = speedDuration || 0;
      speedEnded = false; lastDesc = ''; lastErr = ''; termState = '';
      showStageList = (mode === 'free' && queue.length > 1 && queue.length <= 150);
      view = 'practice';
      draw();
    }

    function startDailyChallenge() {
      if (!DATA.stages.length) return;
      var daySeed = Math.floor(Date.now() / 86400000);
      var st = DATA.stages[daySeed % DATA.stages.length];
      speedDuration = 60;
      startPractice('speed', st.id);
    }

    function calcWpm() {
      if (!startTime) return 0;
      var mins = Math.max((Date.now() - startTime) / 60000, 0.05);
      return Math.round((rightKeys / 5) / mins);
    }
    function calcAcc() {
      if (!typedKeys) return 100;
      return Math.max(0, Math.min(100, Math.round((rightKeys / typedKeys) * 100)));
    }

    function completeCurrentCommand(cur) {
      completed++;
      streak++;
      if (streak > maxStreak) maxStreak = streak;
      var gained = pracMode === 'speed' ? 12 : 8;
      runXp += gained;
      stats.done++;
      stats.xp += gained;
      if (cur.stageId) {
        stats.stageDone[cur.stageId] = stats.stageDone[cur.stageId] || {};
        stats.stageDone[cur.stageId][cur.cmd] = 1;
      }
      saveStats(stats);
      beep('ok');
      lastDesc = cur.desc;
      lastErr = '';
      termState = 'ok-flash';
      typed = '';
      qIdx = (qIdx + 1) % queue.length;
      draw();
      setTimeout(function () {
        var tm = root.querySelector('.tlab-term');
        if (tm) tm.classList.remove('ok-flash');
      }, 320);
    }

    function startSpeedTimer() {
      if (timerId || pracMode !== 'speed' || speedDuration === 0 || speedEnded) return;
      timerId = setInterval(function () {
        timeLeft--;
        var tEl = root.querySelector('#tlab-time');
        if (tEl) tEl.textContent = timeLeft + 's';
        var wEl = root.querySelector('#tlab-wpm');
        if (wEl) wEl.textContent = calcWpm();
        var tb = root.querySelector('#tlab-tbar');
        if (tb) {
          var pct = Math.max(0, Math.round((timeLeft / speedDuration) * 100));
          tb.style.width = pct + '%';
          tb.className = pct <= 12 ? 'crit' : (pct <= 28 ? 'warn' : '');
        }
        if (timeLeft <= 0) {
          clearInterval(timerId); timerId = 0;
          speedEnded = true;
          var fw = calcWpm(), fa = calcAcc();
          if (fw > stats.bestWpm) stats.bestWpm = fw;
          if (fa > stats.bestAcc) stats.bestAcc = fa;
          stats.speedHistory = stats.speedHistory || [];
          stats.speedHistory.unshift({ wpm: fw, acc: fa, done: completed, dur: speedDuration, at: new Date().toLocaleDateString() });
          if (stats.speedHistory.length > 5) stats.speedHistory.pop();
          saveStats(stats);
          beep('win');
          draw();
        }
      }, 1000);
    }

    function startQuizRun() {
      var selectedStages = [];
      var allPool = [];
      for (var i = 0; i < DATA.stages.length; i++) {
        var st = DATA.stages[i];
        var sc = st.commands.map(function (c) { return { cmd: c.cmd, desc: c.desc, stage: st.name, stageId: st.id }; });
        allPool = allPool.concat(sc);
        if (quizSelectedIds[st.id]) selectedStages.push({ id: st.id, cmds: sc });
      }
      var pool = [];
      selectedStages.forEach(function (s) { pool = pool.concat(s.cmds); });
      if (!pool.length) {
        quizWarn = t('اختر قسماً واحداً على الأقل لبدء الاختبار.', 'Please select at least one section to start.');
        draw();
        return;
      }
      quizWarn = '';
      var stageMap = {};
      selectedStages.forEach(function (s) { stageMap[s.id] = s.cmds; });
      pool = pool.slice().sort(function () { return Math.random() - 0.5; });
      var picked = pool.slice(0, Math.min(quizCount, pool.length));
      quizQuestions = picked.map(function (item) {
        // Smart distractors: pull from SAME stage first for realistic challenge!
        var sameStage = (stageMap[item.stageId] || []).slice().sort(function () { return Math.random() - 0.5; });
        var distractors = [];
        for (var a = 0; a < sameStage.length && distractors.length < 3; a++) {
          if (sameStage[a].cmd !== item.cmd && distractors.indexOf(sameStage[a].cmd) === -1) distractors.push(sameStage[a].cmd);
        }
        var tries = 0;
        while (distractors.length < 3 && tries < 60 && allPool.length > 3) {
          tries++;
          var cand = allPool[Math.floor(Math.random() * allPool.length)];
          if (cand && cand.cmd !== item.cmd && distractors.indexOf(cand.cmd) === -1) distractors.push(cand.cmd);
        }
        var opts = [item.cmd].concat(distractors).sort(function () { return Math.random() - 0.5; });
        return { cmd: item.cmd, desc: item.desc, stage: item.stage, stageId: item.stageId, opts: opts, ans: opts.indexOf(item.cmd) };
      });
      quizWrong = [];
      quizIdx = 0; quizScore = 0; quizAnswered = -1;
      recallInput = ''; recallChecked = false; recallCorrect = false; recallHintLvl = 0;
      view = 'quiz-run';
      draw();
    }

    function renderModes() {
      return (
        "<div class='tlab-cards'>" +
          "<button type='button' class='tlab-mode-card gold' data-go='speed-pick'>" +
            "<div class='tlab-mc-top'><span class='tlab-mc-ic'>&#9889;</span><span class='tlab-pill gold'>60 SEC</span></div>" +
            "<h3>" + esc(t('تحدي السرعة', 'Speed Challenge')) + "</h3>" +
            "<p>" + (isEn ? 'Type as many commands as possible in 60 seconds with live WPM, accuracy, timer bar & auto-advance.' : 'اكتب أكبر عدد من الأوامر في 60 ثانية مع شريط وقت حي وقياس ' + bdi('WPM') + ' والدقة والتقدم التلقائي.') + "</p>" +
          "</button>" +
          "<button type='button' class='tlab-mode-card cyan' data-go='free-pick'>" +
            "<div class='tlab-mc-top'><span class='tlab-mc-ic'>&#128214;</span><span class='tlab-pill cyan'>FREE</span></div>" +
            "<h3>" + esc(t('التدريب العملي — تعلّم بحرية', 'Practical Lab — Learn Freely')) + "</h3>" +
            "<p>" + (isEn ? '60 stages with full command list, Copy, Tab autocomplete, Previous/Next navigation, and per-stage progress.' : '60 مرحلة منظمة مع قائمة أوامر المرحلة، نسخ فوري، إكمال تلقائي ' + bdi('Tab') + '، وتتبع التقدم بدون توقيت.') + "</p>" +
          "</button>" +
          "<button type='button' class='tlab-mode-card pink' data-go='library'>" +
            "<div class='tlab-mc-top'><span class='tlab-mc-ic'>&#128187;</span><span class='tlab-pill pink'>LIBRARY</span></div>" +
            "<h3>" + (isEn ? 'Kali & Linux Command Library' : 'مكتبة أوامر ' + bdi('Kali') + ' و ' + bdi('Linux')) + "</h3>" +
            "<p>" + (isEn ? '130 Kali tools & 60 Linux tools with detailed Arabic explanations, all sub-commands, instant search & practice launch.' : '130 أداة ' + bdi('Kali') + ' و 60 أداة ' + bdi('Linux') + ' مع الشرح التفصيلي وجميع الأوامر الفرعية ونسخ وتدريب فوري.') + "</p>" +
          "</button>" +
          "<button type='button' class='tlab-mode-card purple' data-go='quiz-pick'>" +
            "<div class='tlab-mc-top'><span class='tlab-mc-ic'>&#10067;</span><span class='tlab-pill purple'>QUIZ</span></div>" +
            "<h3>" + esc(t('الاختبارات والتحديات', 'Quizzes & Syntax Recall')) + "</h3>" +
            "<p>" + (isEn ? 'Smart same-stage MCQ distractors, keyboard shortcuts (1–4), multi-level syntax hints, and end-of-quiz mistake review.' : 'اختبارات ذكية من نفس المرحلة، اختصارات لوحة المفاتيح، تلميحات متدرجة، ومراجعة الأخطاء للتدريب عليها مباشرة.') + "</p>" +
          "</button>" +
        "</div>"
      );
    }

    function renderStageGrid(modeKind) {
      var stages = DATA.stages;
      var totalCmds = totalCmdCount();
      var topCards = modeKind === 'speed'
        ? "<button type='button' class='tlab-all-stage" + (selectedStageId === 'all' ? " active" : "") + "' data-sel-stage='all'>" +
            "<span class='tlab-pill gold'>" + esc(t('الكل', 'ALL')) + "</span>" +
            "<div><strong>" + esc(t('جميع الأقسام', 'All Stages')) + "</strong><small>" + stages.length + " " + esc(t('قسم', 'stages')) + " &middot; " + totalCmds + " " + esc(t('أمر', 'cmds')) + "</small></div>" +
          "</button>"
        : "<div class='tlab-top-libs'>" +
            "<button type='button' class='tlab-lib-banner kali' data-open-lib='kali'>" +
              "<span class='tlab-pill cyan'>KALI</span>" +
              "<div><strong>" + esc(t('أوامر كالي لينكس', 'Kali Linux Tools')) + "</strong><small>" + DATA.kaliTools.length + " " + esc(t('أداة في ', 'tools across ')) + DATA.kaliSections.length + " " + esc(t('قسم', 'sections')) + "</small></div>" +
            "</button>" +
            "<button type='button' class='tlab-lib-banner linux' data-open-lib='linux'>" +
              "<span class='tlab-pill gold'>LINUX</span>" +
              "<div><strong>" + esc(t('أوامر لينكس', 'Linux Commands')) + "</strong><small>" + DATA.linuxTools.length + " " + esc(t('أداة في ', 'tools across ')) + DATA.linuxSections.length + " " + esc(t('قسم', 'sections')) + "</small></div>" +
            "</button>" +
          "</div>";

      var cards = stages.map(function (st) {
        var act = selectedStageId === st.id ? ' active' : '';
        var doneCnt = stats.stageDone && stats.stageDone[st.id] ? Object.keys(stats.stageDone[st.id]).length : 0;
        var doneTag = doneCnt > 0 ? "<span class='tlab-sc-done'>&#10003; " + doneCnt + "/" + st.commands.length + "</span>" : "";
        return (
          "<button type='button' class='tlab-stage-card" + act + "' data-sel-stage='" + esc(st.id) + "'>" +
            "<div class='tlab-sc-top'><span class='tlab-sc-dot' style='background:" + esc(st.color || '#22d3ee') + "'></span>" + doneTag + "<span class='tlab-sc-cnt'>" + st.commands.length + " " + esc(t('أمر', 'cmds')) + "</span></div>" +
            "<h4>" + esc(st.name) + "</h4>" +
            "<p>" + (isEn ? esc(st.desc) : isoEn(st.desc)) + "</p>" +
          "</button>"
        );
      }).join('');

      var selName = t('جميع الأقسام', 'All Stages');
      if (modeKind === 'free' && selectedStageId === 'all' && stages.length) {
        selectedStageId = stages[0].id;
      }
      for (var i = 0; i < stages.length; i++) {
        if (stages[i].id === selectedStageId) { selName = stages[i].name; break; }
      }

      var durHtml = modeKind === 'speed'
        ? "<div class='tlab-durs'>" + [30, 60, 120, 0].map(function (dSec) {
            return "<button type='button' class='cl-pill" + (speedDuration === dSec ? " active" : "") + "' data-dur='" + dSec + "'>" + (dSec === 0 ? '∞' : dSec + 's') + "</button>";
          }).join('') + "</div>"
        : '';

      return (
        "<div class='tlab-pick-head'>" +
          "<div><span class='cl-badge'>" + (modeKind === 'speed' ? 'SPEED MODE' : 'LEARN FREE') + "</span><h2>" + esc(t('اختر مرحلتك', 'Choose Your Stage')) + "</h2></div>" +
          "<div class='tlab-pick-stats'><span>" + stages.length + " " + esc(t('مرحلة', 'Stages')) + "</span><span>" + totalCmds + " " + esc(t('أمر', 'Commands')) + "</span></div>" +
        "</div>" +
        topCards +
        "<div class='tlab-sticky-bar' style='position:static;margin:0 0 14px;box-shadow:none'>" +
          "<div><small style='color:var(--muted)'>" + esc(t('المرحلة المختارة:', 'Selected:')) + "</small> <strong>" + esc(selName) + "</strong></div>" +
          durHtml +
          "<button type='button' class='btn primary' id='tlab-launch'>" + esc(modeKind === 'speed' ? t('ابدأ التحدي', 'Start Challenge') : t('ابدأ التعلم', 'Start Learning')) + "</button>" +
        "</div>" +
        "<div class='tlab-stage-grid'>" + cards + "</div>"
      );
    }

    function renderQuizSetup() {
      var stages = DATA.stages;
      var selCount = 0, availCmds = 0;
      var items = stages.map(function (st) {
        var chk = !!quizSelectedIds[st.id];
        if (chk) { selCount++; availCmds += st.commands.length; }
        return (
          "<button type='button' class='tlab-qchk" + (chk ? " on" : "") + "' data-qchk='" + esc(st.id) + "'>" +
            "<span class='tlab-qmark'>" + (chk ? '&#10003;' : '') + "</span>" +
            "<div><strong>" + esc(st.name) + "</strong><small>" + st.commands.length + " " + esc(t('أمر', 'cmds')) + "</small></div>" +
          "</button>"
        );
      }).join('');

      return (
        "<div class='tlab-quiz-setup'>" +
          "<div class='tlab-qs-side'>" +
            "<span class='tlab-pill purple'>QUIZ MODE</span>" +
            "<h2>" + esc(t('اختبر نفسك', 'Test Yourself')) + "</h2>" +
            "<div class='tlab-qs-types'>" +
              "<button type='button' class='tlab-qtype" + (quizType === 'mcq' ? " on" : "") + "' data-qtype='mcq'><strong>" + esc(t('اختيار من متعدد', 'Multiple Choice')) + "</strong><small>" + esc(t('خيارات ذكية من نفس المرحلة (اختصار 1–4)', 'Smart same-stage options (keys 1–4)')) + "</small></button>" +
              "<button type='button' class='tlab-qtype" + (quizType === 'recall' ? " on" : "") + "' data-qtype='recall'><strong>" + (isEn ? 'Write Command (Syntax)' : 'كتابة الكود ' + bdi('(Syntax)')) + "</strong><small>" + esc(t('اكتب الأمر من ذاكرتك مع تلميحات متدرجة', 'Type the command with stepped hints')) + "</small></button>" +
            "</div>" +
            "<div class='tlab-qcount-row'>" + [10, 15, 25].map(function (cnt) {
              return "<button type='button' class='cl-pill" + (quizCount === cnt ? " active" : "") + "' data-qcnt='" + cnt + "'>" + cnt + " " + esc(t('سؤال', 'Q')) + "</button>";
            }).join('') + "</div>" +
            "<div class='tlab-qs-nums'>" +
              "<div><b>" + selCount + "</b><span>" + esc(t('قسم مختار', 'Sections')) + "</span></div>" +
              "<div><b>" + availCmds + "</b><span>" + esc(t('أمر متاح', 'Commands')) + "</span></div>" +
              "<div><b>" + quizCount + "</b><span>" + esc(t('سؤال عشوائي', 'Questions')) + "</span></div>" +
            "</div>" +
            (quizWarn ? "<div class='tool-alert err' style='margin:0 0 10px'>" + esc(quizWarn) + "</div>" : "") +
            "<button type='button' class='btn primary' id='tlab-start-quiz' style='width:100%;justify-content:center'>" + esc(t('ابدأ الاختبار', 'Start Quiz')) + "</button>" +
          "</div>" +
          "<div class='tlab-qs-main'>" +
            "<div class='tlab-qs-bar'><h3>" + esc(t('اختر الأقسام', 'Select Sections')) + "</h3><div><button type='button' class='cl-pill' id='tlab-qall'>" + esc(t('تحديد الكل', 'Select All')) + "</button> <button type='button' class='cl-pill' id='tlab-qnone'>" + esc(t('إلغاء الكل', 'Clear All')) + "</button></div></div>" +
            "<div class='tlab-qchk-grid'>" + items + "</div>" +
          "</div>" +
        "</div>"
      );
    }

    function renderPractice() {
      var item = queue[qIdx] || { cmd: 'whoami', desc: t('معرفة اسم المستخدم الحالي', 'Print current user'), stage: 'Kali', stageId: 'kali' };
      var target = item.cmd;
      var charsHtml = '';
      for (var i = 0; i < target.length; i++) {
        var ch = target.charAt(i);
        var cls = i < typed.length ? (typed.charAt(i) === ch ? 'ok' : 'err') : (i === typed.length ? 'cur' : 'pending');
        charsHtml += "<span class='tlab-ch " + cls + "'>" + esc(ch) + "</span>";
      }
      var hud =
        "<div class='tlab-hud'>" +
          "<div class='tlab-stat'><span>" + esc(t('الوقت', 'TIME')) + "</span><b id='tlab-time'>" + (pracMode === 'speed' && speedDuration > 0 ? timeLeft + 's' : '∞') + "</b></div>" +
          "<div class='tlab-stat'><span>WPM</span><b id='tlab-wpm'>" + calcWpm() + "</b></div>" +
          "<div class='tlab-stat'><span>" + esc(t('الدقة', 'ACCURACY')) + "</span><b id='tlab-acc'>" + calcAcc() + "%</b></div>" +
          "<div class='tlab-stat'><span>" + esc(t('السلسلة', 'STREAK')) + "</span><b id='tlab-str'>" + streak + "</b></div>" +
          "<div class='tlab-stat'><span>" + esc(t('المكتمل', 'DONE')) + "</span><b id='tlab-done'>" + completed + "</b></div>" +
        "</div>";

      if (speedEnded) {
        var histRows = (stats.speedHistory || []).map(function (h) {
          return "<div class='tlab-hist-row'><span><b>" + h.wpm + " WPM</b></span><span>" + h.acc + "% acc</span><span>" + h.done + " cmds</span><span>" + h.dur + "s</span><span>" + esc(h.at || '') + "</span></div>";
        }).join('');
        return hud +
          "<div class='tlab-result'>" +
            "<span class='tlab-pill gold'>" + esc(t('انتهى التحدي!', 'Challenge Complete!')) + "</span>" +
            "<div><h2>" + calcWpm() + " WPM</h2></div>" +
            "<p>" + esc(t('الدقة: ', 'Accuracy: ')) + bdi(calcAcc() + '%') + " &middot; " + esc(t('الأوامر: ', 'Commands: ')) + bdi(completed) + " &middot; " + esc(t('أطول سلسلة: ', 'Best Streak: ')) + bdi(maxStreak) + " &middot; " + bdi('+' + runXp + ' XP') + "</p>" +
            "<div class='tlab-res-acts'>" +
              "<button type='button' class='btn primary' id='tlab-retry'>" + esc(t('إعادة التحدي', 'Try Again')) + "</button>" +
              "<button type='button' class='btn cyan' id='tlab-share-res'>" + esc(t('نسخ النتيجة', 'Copy Result')) + "</button>" +
              "<button type='button' class='btn' data-go='speed-pick'>" + esc(t('تغيير المرحلة', 'Change Stage')) + "</button>" +
            "</div>" +
            (histRows ? "<div class='tlab-hist-list'><small style='color:var(--muted);font-weight:700'>" + esc(t('آخر المحاولات', 'Recent Runs')) + "</small>" + histRows + "</div>" : "") +
          "</div>";
      }

      var timerBar = (pracMode === 'speed' && speedDuration > 0)
        ? "<div class='tlab-timer-track'><i id='tlab-tbar' style='width:" + Math.max(0, Math.round((timeLeft / speedDuration) * 100)) + "%'></i></div>"
        : '';

      var pracOpts =
        "<div class='tlab-prac-opts'>" +
          "<label><input type='checkbox' id='tlab-autoadv'" + (stats.autoAdv ? " checked='checked'" : "") + "/> " + esc(t('تقدم تلقائي عند المطابقة الكاملة', 'Auto-advance when command matches')) + "</label>" +
          "<span style='font-size:.78rem;color:var(--muted)'>" + (isEn ? 'Shortcuts: Enter (submit) · Tab (autocomplete) · Esc (stages)' : 'اختصارات: ' + bdi('Enter') + ' إرسال · ' + bdi('Tab') + ' إكمال · ' + bdi('Esc') + ' المراحل') + "</span>" +
        "</div>";

      var stageCmdHtml = '';
      if (pracMode === 'free' && queue.length > 1) {
        stageCmdHtml = "<div class='tlab-explain'><div class='tool-card-head' style='display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'>" +
          "<strong>" + esc(t('أوامر المرحلة (' + queue.length + ')', 'Stage Commands (' + queue.length + ')')) + "</strong>" +
          "<button type='button' class='cl-pill' id='tlab-toggle-sl'>" + esc(showStageList ? t('إخفاء القائمة', 'Hide List') : t('عرض القائمة', 'Show List')) + "</button></div>" +
          (showStageList ? "<div class='tlab-stage-list'>" + queue.slice(0, 120).map(function (c, i) {
            var isDone = stats.stageDone && stats.stageDone[c.stageId] && stats.stageDone[c.stageId][c.cmd];
            return "<button type='button' class='tlab-sl-item" + (i === qIdx ? " cur" : "") + (isDone ? " done" : "") + "' data-jump='" + i + "'><code>" + (isDone ? '✓ ' : '') + esc(c.cmd) + "</code><small>" + esc(c.desc) + "</small></button>";
          }).join('') + "</div>" : "") + "</div>";
      }

      return hud + timerBar + pracOpts +
        "<div class='tlab-term " + termState + "' dir='ltr'>" +
          "<div class='tlab-term-bar'>" +
            "<div class='tlab-dots'><i></i><i></i><i></i></div>" +
            "<div class='tlab-term-title'><span>kali@cyberlid:</span><span dir='auto'>" + esc(item.stage) + "</span><span>[" + (qIdx + 1) + "/" + queue.length + "]</span></div>" +
            "<div class='tlab-term-btns'>" +
              (pracMode === 'free' ? "<button type='button' id='tlab-prev'>" + esc(t('السابق', 'Prev')) + "</button>" : "") +
              (pracMode === 'free' ? "<button type='button' id='tlab-hint'>" + esc(t('تلميح', 'Tab')) + "</button>" : "") +
              "<button type='button' id='tlab-cp-cur'>" + esc(t('نسخ', 'Copy')) + "</button>" +
              "<button type='button' id='tlab-skip'>" + esc(t('تخطي', 'Skip')) + "</button>" +
              "<button type='button' id='tlab-back-pick'>" + esc(t('المراحل', 'Stages')) + "</button>" +
            "</div>" +
          "</div>" +
          "<div class='tlab-term-body'>" +
            "<div class='tlab-prompt-line'><span class='tlab-ps1'>kali@cyberlid:~$</span> <span class='tlab-target' id='tlab-target'>" + charsHtml + "</span></div>" +
            "<div class='tlab-input-wrap'>" +
              "<span class='tlab-ps1'>&gt;</span>" +
              "<input id='tlab-input' type='text' autocomplete='off' autocapitalize='off' autocorrect='off' spellcheck='false' value='" + esc(typed) + "' placeholder='Type command above and press Enter...'/>" +
            "</div>" +
            (lastErr ? "<div class='tlab-err-inline'>" + esc(lastErr) + "</div>" : "") +
            (lastDesc ? "<pre class='tlab-out'>[OK] " + esc(lastDesc) + "</pre>" : "") +
          "</div>" +
        "</div>" +
        "<div class='tlab-explain'><div class='tlab-exp-head'><span class='cl-badge'>" + esc(item.stage) + "</span><strong dir='auto'>" + (isEn ? esc(item.desc) : isoEn(item.desc)) + "</strong></div></div>" +
        stageCmdHtml;
    }

    function buildLibCardsHtml() {
      var tools = libSource === 'kali' ? DATA.kaliTools : DATA.linuxTools;
      var q = libQuery.trim().toLowerCase();
      var filtered = tools.filter(function (tl) {
        if (libSec !== 'all' && tl.sec !== libSec) return false;
        if (!q) return true;
        var hay = (tl.name + ' ' + tl.desc + ' ' + secLabel(tl.sec, libSource) + ' ' + (tl.cmds || []).map(function (c) { return c.cmd + ' ' + c.desc + ' ' + (c.explain || ''); }).join(' ')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      var shown = filtered.slice(0, libLimit);
      var cards = shown.map(function (tl) {
        var cmds = tl.cmds || [];
        var firstCmd = cmds[0] || { cmd: tl.id, desc: tl.desc, explain: '' };
        var isExp = !!libExpanded[tl.id];
        var extraHtml = '';
        if (isExp && cmds.length > 1) {
          extraHtml = "<div class='tlab-more-cmds'>" + cmds.slice(1).map(function (c) {
            return "<div class='tlab-mc-row'><p>" + (isEn ? esc(c.desc) : isoEn(c.desc)) + "</p>" +
              (c.explain ? "<small>" + (isEn ? esc(c.explain) : isoEn(c.explain)) + "</small>" : "") +
              "<pre class='tlab-cmd-box' dir='ltr'><code>" + esc(c.cmd) + "</code></pre>" +
              "<div class='cl-card-foot'><button type='button' class='btn sm' data-copy-cmd='" + esc(c.cmd) + "'>" + esc(t('نسخ', 'Copy')) + "</button>" +
              "<button type='button' class='btn sm cyan' data-train-cmd='" + esc(c.cmd) + "' data-train-desc='" + esc(c.desc || tl.desc) + "' data-train-st='" + esc(tl.name) + "'>" + esc(t('تدرّب', 'Practice')) + "</button></div></div>";
          }).join('') + "</div>";
        }
        return (
          "<article class='cl-card tlab-lib-card'>" +
            "<div class='cl-card-head'><span class='cl-badge'>" + esc(secLabel(tl.sec, libSource)) + "</span><span class='tlab-lvl'>" + cmds.length + " " + esc(t('أمر', 'cmds')) + "</span></div>" +
            "<h3>" + esc(tl.name) + "</h3>" +
            "<p>" + (isEn ? esc(tl.desc) : isoEn(tl.desc)) + "</p>" +
            "<pre class='tlab-cmd-box' dir='ltr'><code>" + esc(firstCmd.cmd) + "</code></pre>" +
            (firstCmd.explain ? "<p class='tlab-cmd-exp'>" + (isEn ? esc(firstCmd.explain) : isoEn(firstCmd.explain)) + "</p>" : "") +
            "<div class='cl-card-foot'>" +
              "<button type='button' class='btn sm' data-copy-cmd='" + esc(firstCmd.cmd) + "'>" + esc(t('نسخ', 'Copy')) + "</button>" +
              "<button type='button' class='btn sm cyan' data-train-cmd='" + esc(firstCmd.cmd) + "' data-train-desc='" + esc(firstCmd.desc || tl.desc) + "' data-train-st='" + esc(tl.name) + "'>" + esc(t('تدرّب الآن', 'Practice')) + "</button>" +
              (cmds.length > 1 ? "<button type='button' class='btn sm' data-exp-tool='" + esc(tl.id) + "'>" + esc(isExp ? t('إخفاء', 'Hide') : t('كل الأوامر (' + cmds.length + ')', 'All (' + cmds.length + ')')) + "</button>" : "") +
            "</div>" +
            extraHtml +
          "</article>"
        );
      }).join('');
      return {
        meta: isEn ? ('Showing ' + shown.length + ' of ' + filtered.length + ' tools') : ('يعرض ' + shown.length + ' من ' + filtered.length + ' أداة'),
        html: cards || "<p style='color:var(--muted)'>" + esc(t('لا توجد نتائج مطابقة.', 'No matching tools.')) + "</p>",
        hasMore: filtered.length > libLimit,
        rem: filtered.length - libLimit
      };
    }

    function renderLibrary() {
      var secs = libSource === 'kali' ? DATA.kaliSections : DATA.linuxSections;
      var secPills = "<button type='button' class='cl-pill" + (libSec === 'all' ? " active" : "") + "' data-lsec='all'>" + esc(t('الكل', 'All')) + "</button>" +
        secs.map(function (s) {
          return "<button type='button' class='cl-pill" + (libSec === s.id ? " active" : "") + "' data-lsec='" + esc(s.id) + "'>" + esc(t(s.name, s.sub || s.name)) + "</button>";
        }).join('');
      var built = buildLibCardsHtml();
      return (
        "<div class='tlab-submodes'>" +
          "<button type='button' class='cl-pill" + (libSource === 'kali' ? " active" : "") + "' data-lsrc='kali'>" + (isEn ? 'Kali Tools (' + DATA.kaliTools.length + ')' : 'أدوات ' + bdi('Kali Linux (' + DATA.kaliTools.length + ')')) + "</button>" +
          "<button type='button' class='cl-pill" + (libSource === 'linux' ? " active" : "") + "' data-lsrc='linux'>" + (isEn ? 'Linux Tools (' + DATA.linuxTools.length + ')' : 'أوامر ' + bdi('Linux (' + DATA.linuxTools.length + ')')) + "</button>" +
        "</div>" +
        "<div class='cl-filter-bar' style='margin-bottom:14px'>" +
          "<div class='tlab-search-row'><input class='tlab-search-input' id='tlab-lib-q' type='search' value='" + esc(libQuery) + "' placeholder='" + esc(t('ابحث عن أداة أو أمر مثل nmap أو hydra أو grep...', 'Search tools or commands (nmap, hydra, grep)...')) + "'/>" +
          "<button type='button' class='btn sm' id='tlab-lib-clr'>" + esc(t('مسح', 'Clear')) + "</button></div>" +
          "<div class='cl-pills'>" + secPills + "</div>" +
        "</div>" +
        "<div class='tlab-lib-meta'><span id='tlab-lib-count'>" + esc(built.meta) + "</span></div>" +
        "<div class='cl-grid' id='tlab-lib-grid'>" + built.html + "</div>" +
        "<div id='tlab-lib-more-wrap' style='text-align:center;margin-top:18px'>" +
          (built.hasMore ? "<button type='button' class='btn cyan' id='tlab-lib-more'>" + esc(t('تحميل المزيد (' + built.rem + ' متبقية)', 'Load More (' + built.rem + ' left)')) + "</button>" : "") +
        "</div>"
      );
    }

    function renderQuizRun() {
      if (quizIdx >= quizQuestions.length) {
        var pct = Math.round((quizScore / Math.max(1, quizQuestions.length)) * 100);
        if (pct > stats.bestQuiz) { stats.bestQuiz = pct; saveStats(stats); }
        var reviewHtml = quizWrong.length
          ? "<div class='tlab-review-list'><h3 style='margin:6px 0 4px;color:var(--text)'>" + esc(t('مراجعة الأخطاء (' + quizWrong.length + ')', 'Review Mistakes (' + quizWrong.length + ')')) + "</h3>" +
            quizWrong.map(function (w) {
              return "<div class='tlab-review-item'><p>" + (isEn ? esc(w.desc) : isoEn(w.desc)) + "</p><code>" + esc(w.cmd) + "</code></div>";
            }).join('') + "</div>"
          : "<div class='tool-alert ok' style='margin-top:12px'>" + esc(t('علامة كاملة! إتقان ممتاز لجميع الأوامر.', 'Perfect score! Excellent mastery.')) + "</div>";
        return (
          "<div class='tlab-result'>" +
            "<span class='tlab-pill purple'>" + esc(t('نتيجة الاختبار', 'Quiz Complete')) + "</span>" +
            "<div><h2>" + quizScore + " / " + quizQuestions.length + " (" + pct + "%)</h2></div>" +
            "<p>" + bdi('+' + (quizScore * 15) + ' XP') + " &middot; " + esc(t('أعلى نتيجة: ', 'Best: ')) + bdi(stats.bestQuiz + '%') + "</p>" +
            "<div class='tlab-res-acts'>" +
              "<button type='button' class='btn primary' id='tlab-qretry'>" + esc(t('اختبار جديد', 'New Quiz')) + "</button>" +
              (quizWrong.length ? "<button type='button' class='btn cyan' id='tlab-qprac-wrong'>" + esc(t('تدرّب على الأخطاء (' + quizWrong.length + ')', 'Practice Mistakes (' + quizWrong.length + ')')) + "</button>" : "") +
              "<button type='button' class='btn' data-go='quiz-pick'>" + esc(t('تغيير الأقسام', 'Change Sections')) + "</button>" +
            "</div>" +
            reviewHtml +
          "</div>"
        );
      }
      var q = quizQuestions[quizIdx];
      if (quizType === 'mcq') {
        var optHtml = q.opts.map(function (o, i) {
          var cls = 'tlab-opt';
          var mark = '';
          if (quizAnswered !== -1) {
            if (i === q.ans) { cls += ' ok'; mark = ' ✓'; }
            else if (i === quizAnswered) { cls += ' err'; mark = ' ✗'; }
          }
          return "<button type='button' class='" + cls + "' data-opt='" + i + "' dir='ltr'><code><b>[" + (i + 1) + "]</b> " + esc(o) + mark + "</code></button>";
        }).join('');
        return (
          "<div class='tlab-quiz-box'>" +
            "<div class='tlab-q-meta'><span>" + esc(t('السؤال ', 'Question ')) + (quizIdx + 1) + " / " + quizQuestions.length + " &middot; " + esc(q.stage) + "</span><span>" + esc(t('النقاط: ', 'Score: ')) + quizScore + "</span></div>" +
            "<h3 dir='auto'>" + (isEn ? esc(q.desc) : isoEn(q.desc)) + "</h3>" +
            "<div class='tlab-opts'>" + optHtml + "</div>" +
            (quizAnswered !== -1
              ? "<div class='tlab-q-exp " + (quizAnswered === q.ans ? 'ok' : 'err') + "'><p>" + (quizAnswered === q.ans ? esc(t('✓ إجابة صحيحة!', '✓ Correct!')) : esc(t('✗ الصحيح هو: ', '✗ Expected: ')) + "<code dir='ltr'>" + esc(q.cmd) + "</code>") + "</p><button type='button' class='btn cyan' id='tlab-qnext'>" + esc(t('السؤال التالي (Enter)', 'Next Question (Enter)')) + "</button></div>"
              : "<p class='tlab-cmd-exp'>" + (isEn ? 'Tip: press keys 1–4 to answer quickly.' : 'تلميح: اضغط الأرقام ' + bdi('1–4') + ' للاختيار السريع.') + "</p>") +
          "</div>"
        );
      }
      var hintText = '';
      if (recallHintLvl >= 1) {
        var toks = q.cmd.split(/\s+/);
        hintText = recallHintLvl === 1
          ? toks[0] + ' ... (' + toks.length + ' tokens)'
          : toks.map(function (tk, ti) { return ti === 0 || tk.charAt(0) === '-' ? tk : '___'; }).join(' ');
      }
      return (
        "<div class='tlab-quiz-box'>" +
          "<div class='tlab-q-meta'><span>" + esc(t('المهمة ', 'Task ')) + (quizIdx + 1) + " / " + quizQuestions.length + " &middot; " + esc(q.stage) + "</span><span>" + esc(t('النقاط: ', 'Score: ')) + quizScore + "</span></div>" +
          "<h3 dir='auto'>" + (isEn ? esc(q.desc) : isoEn(q.desc)) + "</h3>" +
          "<div class='tlab-term' dir='ltr'>" +
            "<div class='tlab-term-bar'><div class='tlab-dots'><i></i><i></i><i></i></div><div class='tlab-term-title'><span>syntax-recall@cyberlid</span></div></div>" +
            "<div class='tlab-term-body'><div class='tlab-input-wrap'><span class='tlab-ps1'>kali$</span><input id='tlab-rec-input' type='text' autocomplete='off' spellcheck='false' value='" + esc(recallInput) + "' placeholder='Type the exact command...'/></div></div>" +
          "</div>" +
          (hintText ? "<div class='tlab-flags' dir='ltr' style='margin-top:10px'><code>" + esc(hintText) + "</code></div>" : "") +
          (recallChecked
            ? "<div class='tlab-q-exp " + (recallCorrect ? "ok" : "err") + "'><p>" + (recallCorrect ? esc(t('✓ صحيح! ', '✓ Correct! ')) : esc(t('✗ الصحيح: ', '✗ Expected: '))) + "<code dir='ltr'>" + esc(q.cmd) + "</code></p><button type='button' class='btn cyan' id='tlab-qnext'>" + esc(t('التالي (Enter)', 'Next (Enter)')) + "</button></div>"
            : "<div class='tlab-res-acts'><button type='button' class='btn primary' id='tlab-rec-check'>" + esc(t('تحقق (Enter)', 'Verify (Enter)')) + "</button><button type='button' class='btn' id='tlab-rec-hint'>" + esc(recallHintLvl === 0 ? t('تلميح 1', 'Hint 1') : t('تلميح أقوى', 'More Hint')) + "</button></div>") +
        "</div>"
      );
    }

    function draw() {
      var rk = getRank(stats.xp || 0, t);
      var navTabs = [
        ['modes', t('الرئيسية', 'Overview')],
        ['speed-pick', t('تحدي السرعة', 'Speed Mode')],
        ['free-pick', t('التدريب العملي', 'Learn Free')],
        ['library', t('مكتبة الأوامر', 'Library')],
        ['quiz-pick', t('اختبر نفسك', 'Quiz')]
      ].map(function (tb) {
        var act = view === tb[0] || (tb[0] === 'quiz-pick' && view === 'quiz-run') || (tb[0] === 'free-pick' && view === 'practice' && pracMode === 'free') || (tb[0] === 'speed-pick' && view === 'practice' && pracMode === 'speed');
        return "<button type='button' class='cl-pill" + (act ? " active" : "") + "' data-go='" + tb[0] + "'>" + esc(tb[1]) + "</button>";
      }).join('');

      var body = '';
      if (view === 'modes') body = renderModes();
      else if (view === 'speed-pick') body = renderStageGrid('speed');
      else if (view === 'free-pick') body = renderStageGrid('free');
      else if (view === 'quiz-pick') body = renderQuizSetup();
      else if (view === 'practice') body = renderPractice();
      else if (view === 'library') body = renderLibrary();
      else body = renderQuizRun();

      root.innerHTML =
        "<section class='cl-hero-banner tlab-hero'>" +
          "<div class='tlab-hero-top'>" +
            "<div>" +
              "<span class='cl-badge'>" + esc(t('مختبر الأوامر التفاعلي', 'TERMINAL LAB')) + "</span>" +
              "<h1>" + (isEn ? 'Kali Linux & Cybersecurity Terminal Lab' : 'مختبر ' + bdi('Kali Linux') + ' وأوامر الأمن السيبراني') + "</h1>" +
              "<p>" + (isEn ? '60 structured stages and 3,725+ Kali & Linux commands with speed runs, library explanations, and smart quizzes.' : '60 مرحلة تدريبية وأكثر من 3725 أمراً في ' + bdi('Kali Linux') + ' و ' + bdi('Linux') + ' مع تحديات السرعة ومكتبة الشرح واختبارات الذاكرة.') + "</p>" +
              "<div class='tlab-lvl-wrap'><div class='tlab-lvl-meta'><span>" + esc(rk.name) + "</span><span>" + bdi((stats.xp || 0) + (rk.isMax ? ' XP (MAX)' : ' / ' + rk.nextXp + ' XP')) + "</span></div><div class='tlab-lvl-bar'><i style='width:" + rk.pct + "%'></i></div></div>" +
              (isLoadingData ? "<div class='tlab-load-banner'>&#8987; " + esc(t('جارٍ تحميل قاعدة الـ 3725 أمراً...', 'Loading 3,725+ commands database...')) + "</div>" : "") +
            "</div>" +
            "<div class='tlab-best-box'>" +
              "<div><span>" + esc(t('أفضل سرعة', 'BEST WPM')) + "</span><b>" + stats.bestWpm + "</b></div>" +
              "<div><span>" + esc(t('أوامر مكتملة', 'COMPLETED')) + "</span><b>" + stats.done + "</b></div>" +
              "<div><span>" + esc(t('أعلى اختبار', 'BEST QUIZ')) + "</span><b>" + stats.bestQuiz + "%</b></div>" +
            "</div>" +
          "</div>" +
          "<div class='tlab-toolbar-inline'>" +
            "<div class='tlab-nav' style='margin:0;flex:1'>" + navTabs + "</div>" +
            "<button type='button' class='cl-pill' id='tlab-daily'>&#128293; " + esc(t('تحدي اليوم', 'Daily Run')) + "</button>" +
            "<button type='button' class='cl-pill' id='tlab-snd' title='Sound'>" + (stats.sound ? '&#128266; ' + esc(t('الصوت', 'SFX')) : '&#128263; ' + esc(t('مكتوم', 'Muted'))) + "</button>" +
          "</div>" +
        "</section>" +
        "<div class='tlab-stage'>" + body + "</div>";

      bindEvents();
    }

    function bindLibCards() {
      var grid = root.querySelector('#tlab-lib-grid');
      if (!grid) return;
      grid.onclick = function (e) {
        var cp = e.target.closest('[data-copy-cmd]');
        if (cp) { copyVal(cp.getAttribute('data-copy-cmd'), cp); return; }
        var tr = e.target.closest('[data-train-cmd]');
        if (tr) {
          startPractice('free', 'all', [{ cmd: tr.getAttribute('data-train-cmd'), desc: tr.getAttribute('data-train-desc'), stage: tr.getAttribute('data-train-st'), stageId: '' }]);
          return;
        }
        var ex = e.target.closest('[data-exp-tool]');
        if (ex) {
          var id = ex.getAttribute('data-exp-tool');
          libExpanded[id] = !libExpanded[id];
          refreshLibResults();
        }
      };
    }

    function refreshLibResults() {
      var built = buildLibCardsHtml();
      var g = root.querySelector('#tlab-lib-grid');
      var cnt = root.querySelector('#tlab-lib-count');
      var mw = root.querySelector('#tlab-lib-more-wrap');
      if (g) g.innerHTML = built.html;
      if (cnt) cnt.textContent = built.meta;
      if (mw) {
        mw.innerHTML = built.hasMore ? "<button type='button' class='btn cyan' id='tlab-lib-more'>" + esc(t('تحميل المزيد (' + built.rem + ' متبقية)', 'Load More (' + built.rem + ' left)')) + "</button>" : "";
        var mb = root.querySelector('#tlab-lib-more');
        if (mb) mb.onclick = function () { libLimit += 30; refreshLibResults(); };
      }
      bindLibCards();
    }

    function bindEvents() {
      var sndBtn = root.querySelector('#tlab-snd');
      if (sndBtn) sndBtn.onclick = function () { stats.sound = !stats.sound; saveStats(stats); draw(); };
      var dailyBtn = root.querySelector('#tlab-daily');
      if (dailyBtn) dailyBtn.onclick = startDailyChallenge;

      var goes = root.querySelectorAll('[data-go]');
      for (var g = 0; g < goes.length; g++) {
        goes[g].onclick = function () {
          if (timerId) { clearInterval(timerId); timerId = 0; }
          view = this.getAttribute('data-go');
          draw();
        };
      }
      var sBtns = root.querySelectorAll('[data-sel-stage]');
      for (var s = 0; s < sBtns.length; s++) {
        sBtns[s].onclick = function () { selectedStageId = this.getAttribute('data-sel-stage'); draw(); };
      }
      var dBtns = root.querySelectorAll('[data-dur]');
      for (var db = 0; db < dBtns.length; db++) {
        dBtns[db].onclick = function () { speedDuration = parseInt(this.getAttribute('data-dur'), 10); draw(); };
      }
      var oLibs = root.querySelectorAll('[data-open-lib]');
      for (var ol = 0; ol < oLibs.length; ol++) {
        oLibs[ol].onclick = function () { libSource = this.getAttribute('data-open-lib'); libSec = 'all'; libLimit = 30; view = 'library'; draw(); };
      }
      var launch = root.querySelector('#tlab-launch');
      if (launch) launch.onclick = function () { startPractice(view === 'speed-pick' ? 'speed' : 'free', selectedStageId); };

      // Practice bindings
      var autoCb = root.querySelector('#tlab-autoadv');
      if (autoCb) autoCb.onchange = function () { stats.autoAdv = autoCb.checked; saveStats(stats); };
      var togSl = root.querySelector('#tlab-toggle-sl');
      if (togSl) togSl.onclick = function () { showStageList = !showStageList; draw(); };
      var jumps = root.querySelectorAll('[data-jump]');
      for (var jp = 0; jp < jumps.length; jp++) {
        jumps[jp].onclick = function () { qIdx = parseInt(this.getAttribute('data-jump'), 10); typed = ''; lastDesc = ''; lastErr = ''; draw(); };
      }

      var inp = root.querySelector('#tlab-input');
      if (inp) {
        inp.focus();
        inp.oninput = function () {
          if (!startTime) { startTime = Date.now(); if (pracMode === 'speed') startSpeedTimer(); }
          var val = inp.value;
          var cur = queue[qIdx] || { cmd: '' };
          var target = cur.cmd;
          if (val.length > typed.length) {
            var added = val.length - typed.length;
            for (var ai = typed.length; ai < val.length; ai++) {
              if (val.charAt(ai) === target.charAt(ai)) rightKeys++;
            }
            typedKeys += added;
          }
          typed = val;
          lastErr = '';
          var tBox = root.querySelector('#tlab-target');
          if (tBox) {
            var h = '';
            for (var k = 0; k < target.length; k++) {
              var ch = target.charAt(k);
              var cls = k < typed.length ? (typed.charAt(k) === ch ? 'ok' : 'err') : (k === typed.length ? 'cur' : 'pending');
              h += "<span class='tlab-ch " + cls + "'>" + esc(ch) + "</span>";
            }
            tBox.innerHTML = h;
          }
          var wEl = root.querySelector('#tlab-wpm'), aEl = root.querySelector('#tlab-acc');
          if (wEl) wEl.textContent = calcWpm();
          if (aEl) aEl.textContent = calcAcc() + '%';
          if (stats.autoAdv && target && normCmd(typed) === normCmd(target) && typed === target) {
            completeCurrentCommand(cur);
          }
        };
        inp.onkeydown = function (e) {
          var cur = queue[qIdx];
          if (e.key === 'Escape') {
            e.preventDefault();
            if (timerId) { clearInterval(timerId); timerId = 0; }
            view = pracMode === 'speed' ? 'speed-pick' : 'free-pick'; draw(); return;
          }
          if (e.key === 'Tab' && pracMode === 'free' && cur) {
            e.preventDefault();
            var rem = cur.cmd.slice(typed.length);
            var sp = rem.indexOf(' ');
            var chunk = sp === -1 ? rem : rem.slice(0, sp + 1);
            if (!rem || cur.cmd.indexOf(typed) !== 0) {
              var words = cur.cmd.split(' '), typedWords = typed.trim() ? typed.trim().split(' ') : [];
              inp.value = words.slice(0, Math.min(words.length, typedWords.length + 1)).join(' ');
            } else {
              inp.value = typed + chunk;
            }
            typed = inp.value;
            inp.dispatchEvent(new Event('input'));
            return;
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            if (cur && normCmd(typed) === normCmd(cur.cmd)) {
              completeCurrentCommand(cur);
            } else {
              streak = 0;
              beep('err');
              lastErr = t('الأمر غير مطابق تماماً — تحقق من الأحرف المظلّلة بالأحمر.', 'Command mismatch — check the red underlined characters.');
              var tm = root.querySelector('.tlab-term');
              if (tm) { tm.classList.remove('shake'); void tm.offsetWidth; tm.classList.add('shake'); }
              var sEl = root.querySelector('#tlab-str'); if (sEl) sEl.textContent = '0';
              var er = root.querySelector('.tlab-err-inline');
              if (er) er.textContent = lastErr;
              else {
                var bd = root.querySelector('.tlab-term-body');
                if (bd) { var dErr = document.createElement('div'); dErr.className = 'tlab-err-inline'; dErr.textContent = lastErr; bd.appendChild(dErr); }
              }
            }
          }
        };
      }
      var prevBtn = root.querySelector('#tlab-prev');
      if (prevBtn) prevBtn.onclick = function () { typed = ''; lastDesc = ''; lastErr = ''; qIdx = (qIdx - 1 + queue.length) % queue.length; draw(); };
      var hintBtn = root.querySelector('#tlab-hint');
      if (hintBtn && inp) hintBtn.onclick = function () { inp.focus(); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })); };
      var cpCur = root.querySelector('#tlab-cp-cur');
      if (cpCur) cpCur.onclick = function () { if (queue[qIdx]) copyVal(queue[qIdx].cmd, cpCur); };
      var skipBtn = root.querySelector('#tlab-skip');
      if (skipBtn) skipBtn.onclick = function () { typed = ''; lastDesc = ''; lastErr = ''; qIdx = (qIdx + 1) % queue.length; draw(); };
      var backPick = root.querySelector('#tlab-back-pick');
      if (backPick) backPick.onclick = function () { if (timerId) { clearInterval(timerId); timerId = 0; } view = pracMode === 'speed' ? 'speed-pick' : 'free-pick'; draw(); };
      var retryBtn = root.querySelector('#tlab-retry');
      if (retryBtn) retryBtn.onclick = function () { startPractice('speed', selectedStageId); };
      var shareBtn = root.querySelector('#tlab-share-res');
      if (shareBtn) shareBtn.onclick = function () {
        copyVal('CYBERLID Terminal Lab — ' + calcWpm() + ' WPM | ' + calcAcc() + '% Accuracy | ' + completed + ' cmds | https://www.cyberlid.cv/p/terminal-lab.html', shareBtn);
      };

      // Library (flicker-free search + expandable all commands + load more)
      var lSrcs = root.querySelectorAll('[data-lsrc]');
      for (var ls = 0; ls < lSrcs.length; ls++) lSrcs[ls].onclick = function () { libSource = this.getAttribute('data-lsrc'); libSec = 'all'; libLimit = 30; draw(); };
      var lSecs = root.querySelectorAll('[data-lsec]');
      for (var lc = 0; lc < lSecs.length; lc++) lSecs[lc].onclick = function () { libSec = this.getAttribute('data-lsec'); libLimit = 30; draw(); };
      var lq = root.querySelector('#tlab-lib-q');
      if (lq) lq.oninput = function () { libQuery = lq.value; libLimit = 30; refreshLibResults(); };
      var lClr = root.querySelector('#tlab-lib-clr');
      if (lClr) lClr.onclick = function () { libQuery = ''; libLimit = 30; var f = root.querySelector('#tlab-lib-q'); if (f) { f.value = ''; f.focus(); } refreshLibResults(); };
      var lMore = root.querySelector('#tlab-lib-more');
      if (lMore) lMore.onclick = function () { libLimit += 30; refreshLibResults(); };
      bindLibCards();

      // Quiz setup & run
      var qChks = root.querySelectorAll('[data-qchk]');
      for (var qc = 0; qc < qChks.length; qc++) {
        qChks[qc].onclick = function () { var id = this.getAttribute('data-qchk'); quizSelectedIds[id] = !quizSelectedIds[id]; quizWarn = ''; draw(); };
      }
      var qAll = root.querySelector('#tlab-qall');
      if (qAll) qAll.onclick = function () { initQuizSelection(); quizWarn = ''; draw(); };
      var qNone = root.querySelector('#tlab-qnone');
      if (qNone) qNone.onclick = function () { quizSelectedIds = {}; draw(); };
      var qTypes = root.querySelectorAll('[data-qtype]');
      for (var qt = 0; qt < qTypes.length; qt++) {
        qTypes[qt].onclick = function () { quizType = this.getAttribute('data-qtype'); draw(); };
      }
      var qCnts = root.querySelectorAll('[data-qcnt]');
      for (var qn = 0; qn < qCnts.length; qn++) {
        qCnts[qn].onclick = function () { quizCount = parseInt(this.getAttribute('data-qcnt'), 10); draw(); };
      }
      var qStart = root.querySelector('#tlab-start-quiz');
      if (qStart) qStart.onclick = startQuizRun;
      var qRetry = root.querySelector('#tlab-qretry');
      if (qRetry) qRetry.onclick = startQuizRun;
      var qPracW = root.querySelector('#tlab-qprac-wrong');
      if (qPracW) qPracW.onclick = function () { startPractice('free', 'all', quizWrong); };

      var opts = root.querySelectorAll('[data-opt]');
      for (var op = 0; op < opts.length; op++) {
        opts[op].onclick = function () {
          if (quizAnswered !== -1) return;
          quizAnswered = parseInt(this.getAttribute('data-opt'), 10);
          var curQ = quizQuestions[quizIdx];
          if (quizAnswered === curQ.ans) {
            quizScore++; stats.xp += 15; saveStats(stats); beep('ok');
          } else {
            quizWrong.push(curQ); beep('err');
          }
          draw();
        };
      }
      var qNext = root.querySelector('#tlab-qnext');
      if (qNext) qNext.onclick = function () {
        quizIdx++; quizAnswered = -1; recallInput = ''; recallChecked = false; recallCorrect = false; recallHintLvl = 0; draw();
      };
      var rInp = root.querySelector('#tlab-rec-input');
      if (rInp) {
        rInp.focus();
        rInp.oninput = function () { recallInput = rInp.value; };
        rInp.onkeydown = function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (!recallChecked) { var c = root.querySelector('#tlab-rec-check'); if (c) c.click(); }
            else { var nx = root.querySelector('#tlab-qnext'); if (nx) nx.click(); }
          }
        };
      }
      var rChk = root.querySelector('#tlab-rec-check');
      if (rChk) rChk.onclick = function () {
        recallChecked = true;
        var curQ = quizQuestions[quizIdx];
        recallCorrect = normCmd(recallInput) === normCmd(curQ.cmd);
        if (recallCorrect) { quizScore++; stats.xp += 20; saveStats(stats); beep('ok'); }
        else { quizWrong.push(curQ); beep('err'); }
        draw();
      };
      var rHint = root.querySelector('#tlab-rec-hint');
      if (rHint) rHint.onclick = function () { recallHintLvl = Math.min(2, recallHintLvl + 1); draw(); };
    }

    // Global keyboard shortcut for MCQ (1-4 & Enter)
    if (!root._tlabKeyBound) {
      root._tlabKeyBound = true;
      document.addEventListener('keydown', function (e) {
        if (view !== 'quiz-run' || quizType !== 'mcq' || quizIdx >= quizQuestions.length) return;
        if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
        if (quizAnswered === -1 && /^[1-4]$/.test(e.key)) {
          var ob = root.querySelector('[data-opt="' + (+e.key - 1) + '"]');
          if (ob) { e.preventDefault(); ob.click(); }
        } else if (quizAnswered !== -1 && e.key === 'Enter') {
          var nb = root.querySelector('#tlab-qnext');
          if (nb) { e.preventDefault(); nb.click(); }
        }
      });
    }

    draw();

    if (!DATA_LOADED) {
      fetch('https://cdn.jsdelivr.net/gh/lamzawakoualid/cyberlid-cards@main/terminal-lab-data.json')
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (json) {
          if (json && json.stages && json.stages.length) {
            DATA = json; DATA_LOADED = true; isLoadingData = false;
            initQuizSelection();
            if (view !== 'practice' && view !== 'quiz-run') draw();
            else { var lb = root.querySelector('.tlab-load-banner'); if (lb) lb.remove(); }
          }
        }).catch(function () { isLoadingData = false; var lb = root.querySelector('.tlab-load-banner'); if (lb) lb.remove(); });
    }
  }

  window.CLTerminalLab = { render: renderTerminalLab };
})();
