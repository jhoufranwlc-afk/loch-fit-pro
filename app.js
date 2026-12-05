(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var FIG = window.LochFig, D = window.LochData;
  var FD = D.FD, QUICK = D.QUICK, PRESETS = D.PRESETS, TIPS = D.TIPS, SIDE = D.SIDE, PROGS = D.PROGS;

  var KEY = 'loch-fit-pro-v1', KEY1 = 'loch-timer-v1', KEY_RUN = 'loch-fit-pro-run-v1';
  var st = {
    cfg: { prep: 5, work: 30, rest: 15, sets: 5, emom: 60, rounds: 10, amrap: 600 },
    qmode: 'int', sound: true, sex: 'm', tab: 'h', rsub: 'mine', qkMode: 'time', tempo: 'norm', repVoice: true, routines: null, custom: null, hist: {}, dur: 30,
    profile: { name: '', goal: 'Salud y energía', plan: 'free' },
    goal: 4, voice: true, warm: true, stretch: true, logs: {}, prog: null,
    eq: { dumbbells: false, chair: false, wheel: false, rope: false, bar: false, grip: false, mat: false, kb: false, bands: false, step: false, vest: false, bench: false, parallettes: false, medball: false },
    plates: [2, 2, 3, 3, 5, 5]
  };

  var ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5l10 7-10 7V5zm11 0h3v14h-3z"/></svg>',
    exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l4.5 5M21.5 9.5l-4.5 5"/></svg>'
  };
  var SEXHTML =
    '<button type="button" data-sex="f" aria-pressed="false" aria-label="Figura de mujer"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><path d="M12 14v8M8.5 18.5h7"/></svg></button>' +
    '<button type="button" data-sex="m" aria-pressed="false" aria-label="Figura de hombre"><svg viewBox="0 0 24 24"><circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/></svg></button>';

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(sec) { sec = Math.max(0, Math.round(sec)); return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60); }
  function short(sec) { return sec >= 60 ? Math.floor(sec / 60) + ':' + pad(sec % 60) : String(sec); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function exName(id) { return FIG.byId[id] ? FIG.byId[id].name : 'Trabajo'; }

  function sanitize(r) {
    r.name = String(r.name || 'Rutina').slice(0, 28);
    r.prep = clamp(Math.round(+r.prep || 0), 0, 60);
    r.rounds = clamp(Math.round(+r.rounds || 1), 1, 30);
    r.pre = clamp(Math.round(+r.pre || 0), 0, 99);
    r.steps = (Array.isArray(r.steps) ? r.steps : []).filter(function (s) { return s && FIG.byId[s.ex]; }).map(function (s) {
      return { ex: s.ex, mode: s.mode === 'reps' ? 'reps' : 'time', reps: clamp(Math.round(+s.reps || 12), 1, 100), work: clamp(Math.round(+s.work || 30), 5, 600), rest: clamp(Math.round(+s.rest || 0), 0, 600), sets: clamp(Math.round(+s.sets || 1), 1, 99) };
    });
    return r;
  }
  function cleanCustom(c) {
    var out = {};
    for (var d = 0; d < 7; d++) {
      var src = c && c[d] ? c[d] : {};
      var tmp = sanitize({ name: 'Día', prep: typeof src.prep === 'number' ? src.prep : 5, rounds: 1, pre: 0, steps: src.steps });
      out[d] = { rest: !!src.rest, prep: tmp.prep, steps: tmp.steps };
    }
    return out;
  }
  function cleanLog(a) {
    if (!Array.isArray(a)) return [];
    return a.filter(function (x) { return x && typeof x.w === 'number' && typeof x.r === 'number' && typeof x.t === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && x.w >= 0 && x.w <= 500 && x.r >= 1 && x.r <= 999; })
      .map(function (x) { return { d: x.d, w: Math.round(x.w * 10) / 10, r: Math.round(x.r), t: x.t }; }).sort(function (p, q) { return p.t - q.t; }).slice(-300);
  }
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s) { try { var o = JSON.parse(localStorage.getItem(KEY1) || 'null'); if (o) s = { cfg: o.cfg, sound: o.sound }; } catch (e) {} }
    if (s) {
      if (s.cfg) Object.keys(st.cfg).forEach(function (k) { if (typeof s.cfg[k] === 'number' && FD[k]) st.cfg[k] = clamp(Math.round(s.cfg[k]), FD[k].min, FD[k].max); });
      if (s.qmode === 'int' || s.qmode === 'emom' || s.qmode === 'amrap' || s.qmode === 'fortime') st.qmode = s.qmode;
      if (typeof s.sound === 'boolean') st.sound = s.sound;
      if (s.sex === 'm' || s.sex === 'f') st.sex = s.sex;
      if (s.tab === 'h' || s.tab === 'q' || s.tab === 'r' || s.tab === 'p') st.tab = s.tab;
      if (s.rsub === 'custom' || s.rsub === 'mine' || s.rsub === 'prog') st.rsub = s.rsub;
      if (Array.isArray(s.routines)) st.routines = s.routines.map(sanitize);
      if (s.custom && typeof s.custom === 'object') st.custom = cleanCustom(s.custom);
      if (s.hist && typeof s.hist === 'object') st.hist = s.hist;
      if ([10, 20, 30, 45].indexOf(s.dur) >= 0) st.dur = s.dur;
      if (typeof s.goal === 'number') st.goal = clamp(Math.round(s.goal), 1, 7);
      if (typeof s.voice === 'boolean') st.voice = s.voice;
      if (s.logs && typeof s.logs === 'object') Object.keys(s.logs).forEach(function (k) { var a = cleanLog(s.logs[k]); if (a.length) st.logs[k] = a; });
      if (typeof s.warm === 'boolean') st.warm = s.warm;
      if (typeof s.stretch === 'boolean') st.stretch = s.stretch;
      if (s.prog && typeof s.prog.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.prog.start || '')) st.prog = { id: s.prog.id, start: s.prog.start, done: (s.prog.done && typeof s.prog.done === 'object') ? s.prog.done : {}, completed: s.prog.completed ? 1 : 0 };
      if (s.eq && typeof s.eq === 'object') Object.keys(st.eq).forEach(function (k) { if (typeof s.eq[k] === 'boolean') st.eq[k] = s.eq[k]; });
      if (Array.isArray(s.plates)) st.plates = s.plates.filter(function (n) { return typeof n === 'number' && n > 0 && n <= 50; }).slice(0, 20);
      if (s.qkMode === 'reps' || s.qkMode === 'time') st.qkMode = s.qkMode;
      if (s.tempo === 'slow' || s.tempo === 'norm' || s.tempo === 'fast') st.tempo = s.tempo;
      if (typeof s.repVoice === 'boolean') st.repVoice = s.repVoice;
      if (s.profile && typeof s.profile === 'object') st.profile = { name: String(s.profile.name || '').slice(0, 24), goal: String(s.profile.goal || 'Salud y energía'), plan: s.profile.plan === 'pro' ? 'pro' : 'free' };
    }
    if (!st.routines) st.routines = D.defaults();
    if (!st.custom) st.custom = cleanCustom({});
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  load();

  /* ---------- Línea de tiempo ---------- */
  function repDurationMs(exId) {
    var base = exId ? FIG.T(exId) : 2400;
    if (st.tempo === 'slow') return Math.max(3200, Math.round(base * 1.65));
    if (st.tempo === 'fast') return Math.max(1800, Math.round(base * 1.0));
    return Math.max(2600, Math.round(base * 1.35));
  }
  function tlOf(r) {
    if (r.qmode === 'emom') {
      var tlE = [];
      if (r.prep > 0) tlE.push({ k: 'prep', dur: r.prep * 1000 });
      for (var rd = 1; rd <= r.rounds; rd++) {
        tlE.push({ k: 'work', dur: r.emom * 1000, ex: null, name: 'EMOM · Ronda ' + rd, set: rd, sets: r.rounds, wi: rd - 1 });
      }
      return tlE;
    }
    if (r.qmode === 'amrap') {
      var tlA = [];
      if (r.prep > 0) tlA.push({ k: 'prep', dur: r.prep * 1000 });
      tlA.push({ k: 'work', dur: r.amrap * 1000, ex: null, name: 'AMRAP', set: 1, sets: 1, wi: 0 });
      return tlA;
    }
    if (r.qmode === 'fortime') {
      var tlF = [];
      if (r.prep > 0) tlF.push({ k: 'prep', dur: r.prep * 1000 });
      tlF.push({ k: 'work', dur: 3600000, ex: null, name: 'For Time', set: 1, sets: 1, wi: 0, fortime: true });
      return tlF;
    }
    var tl = [], en = 0, wi = 0, pre = Math.min(r.pre || 0, r.steps.length), rest = r.steps.slice(pre);
    var seq = [], ntot = pre + rest.length * r.rounds;
    r.steps.slice(0, pre).forEach(function (s) { seq.push({ s: s, rd: 1, rds: 1 }); });
    for (var rd2 = 1; rd2 <= r.rounds; rd2++) rest.forEach(function (s) { seq.push({ s: s, rd: rd2, rds: r.rounds }); });
    if (r.prep > 0) tl.push({ k: 'prep', dur: r.prep * 1000 });
    seq.forEach(function (q, qi) {
      var s = q.s; en++;
      for (var set = 1; set <= s.sets; set++) {
        var isReps = s.mode === 'reps' && s.ex;
        var repMs = isReps ? repDurationMs(s.ex) : 0;
        var repsN = isReps ? (s.reps || 12) : 0;
        tl.push({ k: 'work', dur: isReps ? repsN * repMs : s.work * 1000, mode: isReps ? 'reps' : 'time', reps: repsN, repMs: repMs, ex: s.ex, name: s.ex ? exName(s.ex) : 'Trabajo', set: set, sets: s.sets, en: en, ntot: ntot, round: q.rd, rounds: q.rds, wi: wi++ });
        var last = qi === seq.length - 1 && set === s.sets;
        if (!last && s.rest > 0) tl.push({ k: 'rest', dur: s.rest * 1000, ex: s.ex, set: set, sets: s.sets, en: en, ntot: ntot, round: q.rd, rounds: q.rds });
      }
    });
    return tl;
  }
  function totalSec(r) { var t = 0; tlOf(r).forEach(function (e) { t += e.dur; }); return t / 1000; }
  function quickR() {
    if (st.qmode === 'emom') return { name: 'EMOM', qmode: 'emom', prep: st.cfg.prep, rounds: st.cfg.rounds, emom: st.cfg.emom, steps: [{ ex: null, work: st.cfg.emom, rest: 0, sets: st.cfg.rounds }] };
    if (st.qmode === 'amrap') return { name: 'AMRAP', qmode: 'amrap', prep: st.cfg.prep, rounds: 1, amrap: st.cfg.amrap, steps: [{ ex: null, work: st.cfg.amrap, rest: 0, sets: 1 }] };
    if (st.qmode === 'fortime') return { name: 'For Time', qmode: 'fortime', prep: st.cfg.prep, rounds: 1, steps: [{ ex: null, work: 3600, rest: 0, sets: 1 }] };
    return { name: 'Rápido', prep: st.cfg.prep, rounds: 1, steps: [{ ex: null, work: st.cfg.work, rest: st.cfg.rest, sets: st.cfg.sets }] };
  }

  /* ---------- Pasos +/- (rápido y editor) ---------- */
  var ed = null, openIdx = -1;
  function stepHTML(sc, si, k, val) {
    var f = FD[k], id = 'in-' + sc + '-' + si + '-' + k;
    return '<div class="step" data-sc="' + sc + '" data-si="' + si + '" data-k="' + k + '" style="--dot:' + f.dot + '">' +
      '<label class="lab" for="' + id + '">' + f.t + '</label>' +
      '<div class="ctl"><button class="sbtn" type="button" data-d="-1" aria-label="Menos ' + f.t.toLowerCase() + '">' + ICON.minus + '</button>' +
      '<div class="valwrap"><input id="' + id + '" class="val" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" value="' + val + '"><span class="unit">' + f.unit + '</span></div>' +
      '<button class="sbtn" type="button" data-d="1" aria-label="Más ' + f.t.toLowerCase() + '">' + ICON.plus + '</button></div></div>';
  }
  function objOf(el) {
    var sc = el.getAttribute('data-sc');
    if (sc === 'q') return st.cfg;
    if (sc === 't') return ed;
    if (sc === 'c') return st.custom && st.custom[custDay] ? st.custom[custDay].steps[+el.getAttribute('data-si')] : null;
    return ed ? ed.steps[+el.getAttribute('data-si')] : null;
  }
  function refresh(el) {
    var sc = el.getAttribute('data-sc');
    if (sc === 'q') paintSetup(); else if (sc === 'c') paintCustomValues(); else paintEditorValues();
  }
  function bump(el, d) {
    var o = objOf(el); if (!o) return;
    var k = el.getAttribute('data-k'), f = FD[k], v = o[k];
    v = d > 0 ? (Math.floor(v / f.step) + 1) * f.step : (Math.ceil(v / f.step) - 1) * f.step;
    o[k] = clamp(v, f.min, f.max);
    save(); refresh(el);
  }
  var holdT = null, holdI = null;
  function stopHold() { clearTimeout(holdT); clearInterval(holdI); holdT = holdI = null; }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.sbtn'); if (!b) return;
    var el = b.closest('.step'); if (!el) return;
    e.preventDefault(); stopHold();
    var d = +b.getAttribute('data-d');
    bump(el, d);
    holdT = setTimeout(function () { holdI = setInterval(function () { bump(el, d); }, 80); }, 380);
  });
  window.addEventListener('pointerup', stopHold);
  window.addEventListener('pointercancel', stopHold);
  window.addEventListener('blur', stopHold);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.sbtn')) e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.sbtn');
    if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bump(b.closest('.step'), +b.getAttribute('data-d')); }
  });
  document.addEventListener('input', function (e) {
    var inp = e.target; if (!inp.classList || !inp.classList.contains('val')) return;
    var el = inp.closest('.step'), o = objOf(el), k = el.getAttribute('data-k'), f = FD[k];
    inp.value = inp.value.replace(/\D/g, '');
    if (inp.value === '' || !o) return;
    o[k] = clamp(parseInt(inp.value, 10), f.min, f.max);
    save();
    var sc = el.getAttribute('data-sc');
    if (sc === 'q') paintSetup(true); else if (sc === 'c') paintCustomValues(true); else paintEditorValues(true);
  });
  document.addEventListener('focusout', function (e) { if (e.target.classList && e.target.classList.contains('val')) refresh(e.target.closest('.step')); });
  document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('val')) e.target.select(); });

  /* ---------- Inicio: rápido (Intervalos / EMOM / AMRAP) ---------- */
  $('presets').innerHTML = PRESETS.map(function (p, i) { return '<button class="chip" type="button" data-i="' + i + '" aria-pressed="false">' + p.n + '</button>'; }).join('');
  document.querySelectorAll('.sexsw').forEach(function (n) { n.innerHTML = SEXHTML; });

  function quickFields() {
    if (st.qmode === 'emom') return ['emom', 'rounds', 'prep'];
    if (st.qmode === 'amrap') return ['amrap', 'prep'];
    if (st.qmode === 'fortime') return ['prep'];
    return QUICK;
  }
  function buildQuickGrid() {
    $('grid').innerHTML = quickFields().map(function (k) { return stepHTML('q', '', k, st.cfg[k]); }).join('');
    $('presets').hidden = st.qmode !== 'int';
  }
  function paintSetup(skipInputs) {
    var c = st.cfg, fields = quickFields();
    if (!skipInputs) {
      if (!$('in-q--' + fields[0])) buildQuickGrid();
      fields.forEach(function (k) { var inp = $('in-q--' + k); if (inp) inp.value = c[k]; });
    }
    ['int', 'emom', 'amrap', 'fortime'].forEach(function (m) {
      var btn = $('qm-' + m);
      if (btn) {
        btn.setAttribute('aria-selected', String(st.qmode === m));
        var lbl = m === 'fortime' ? 'For Time' : m === 'int' ? 'Intervalos' : m.toUpperCase();
        if (m !== 'int') btn.textContent = lbl + (isPro() ? '' : ' 🔒');
      }
    });
    if (st.qmode === 'emom') {
      $('total').textContent = clock(c.prep + c.emom * c.rounds);
      $('summary').textContent = c.rounds + (c.rounds === 1 ? ' ronda' : ' rondas') + ' · cada ' + c.emom + ' s' + (c.prep > 0 ? ' · ' + c.prep + ' s prep' : '');
    } else if (st.qmode === 'amrap') {
      $('total').textContent = clock(c.prep + c.amrap);
      $('summary').textContent = Math.round(c.amrap / 60) + ' min continuos · cuenta tus rondas' + (c.prep > 0 ? ' · ' + c.prep + ' s prep' : '');
    } else if (st.qmode === 'fortime') {
      $('total').textContent = '00:00 ↑';
      $('summary').textContent = 'Cronómetro ascendente · cuenta tus rondas' + (c.prep > 0 ? ' · ' + c.prep + ' s prep' : '');
    } else {
      $('total').textContent = clock(c.prep + c.work * c.sets + c.rest * (c.sets - 1));
      $('summary').textContent = c.sets + (c.sets === 1 ? ' serie' : ' series') + ' · ' + c.work + ' s trabajo · ' + (c.rest > 0 ? c.rest + ' s descanso' : 'sin descanso') + (c.prep > 0 ? ' · ' + c.prep + ' s preparación' : '');
    }
    document.querySelectorAll('.chip[data-i]').forEach(function (b) {
      var v = PRESETS[+b.getAttribute('data-i')].v;
      b.setAttribute('aria-pressed', String(QUICK.every(function (k) { return v[k] === c[k]; })));
    });
    $('sound').innerHTML = st.sound ? ICON.on : ICON.off;
    $('sound').setAttribute('aria-pressed', String(st.sound));
    $('sound').setAttribute('aria-label', 'Sonido y vibración: ' + (st.sound ? 'activados' : 'desactivados'));
  }
  $('qmodes').addEventListener('click', function (e) {
    var b = e.target.closest('[data-qm]'); if (!b) return;
    var m = b.getAttribute('data-qm');
    if (m !== 'int' && !requirePro('Modos EMOM, AMRAP y For Time')) return;
    st.qmode = m; save(); buildQuickGrid(); paintSetup();
  });
  $('presets').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var v = PRESETS[+b.getAttribute('data-i')].v;
    QUICK.forEach(function (k) { st.cfg[k] = v[k]; });
    save(); paintSetup();
  });
  $('sound').addEventListener('click', function () {
    st.sound = !st.sound; save(); paintSetup();
    if (st.sound) { initAudio(); tone(880, 0, 0.12, 0.25); }
  });
  buildQuickGrid();

  /* ---------- Equipo en casa y discos ---------- */
  function plateCombos() {
    var sums = { 0: 1 }, list = st.plates || [];
    list.forEach(function (p) {
      Object.keys(sums).forEach(function (k) { sums[Number(k) + p] = 1; });
    });
    return Object.keys(sums).map(Number).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; }).slice(0, 12);
  }
  var FREE_EQ = { dumbbells: 1, chair: 1, mat: 1 };
  function paintEq() {
    var box = $('eqBox'); if (!box) return;
    var pro = isPro();
    var chips = D.EQ_LIST.map(function (eq) {
      var lock = !pro && !FREE_EQ[eq.id];
      return '<button class="chip' + (lock ? ' pro-lock' : '') + '" type="button" data-eq="' + eq.id + '" aria-pressed="' + (!!st.eq[eq.id]) + '">' + eq.name + (lock ? ' 🔒' : '') + '</button>';
    }).join('');
    var plHtml = '';
    if (st.eq.dumbbells) {
      var tags = st.plates.map(function (p, i) {
        return '<span class="plate-tag">' + p + ' kg <button type="button" data-pr="' + i + '" aria-label="Quitar disco de ' + p + ' kg">×</button></span>';
      }).join('');
      var adds = [1, 2, 3, 5, 10].map(function (w) {
        return '<button type="button" data-pa="' + w + '">+' + w + ' kg</button>';
      }).join('');
      var combos = plateCombos();
      plHtml = '<div class="plates"><span class="k">Discos disponibles</span><div class="prow">' + (tags || '<span class="eqsum">Sin discos</span>') + '</div>' +
        '<div class="plate-add">' + adds + '</div>' +
        '<div class="eqsum">' + (combos.length ? 'Pesos armables: ' + combos.join(', ') + ' kg' : 'Agrega tus discos para atajos rápidos al registrar.') + '</div></div>';
    }
    box.innerHTML = '<div class="eqchips">' + chips + '</div>' + plHtml;
  }
  $('eqBox').addEventListener('click', function (e) {
    var eq = e.target.closest('[data-eq]'), pr = e.target.closest('[data-pr]'), pa = e.target.closest('[data-pa]');
    if (eq) { var id = eq.getAttribute('data-eq'); if (!FREE_EQ[id] && !requirePro('Equipo avanzado en casa')) return; st.eq[id] = !st.eq[id]; save(); paintEq(); paintToday(); return; }
    if (pr) { st.plates.splice(+pr.getAttribute('data-pr'), 1); save(); paintEq(); return; }
    if (pa && st.plates.length < 20) { st.plates.push(+pa.getAttribute('data-pa')); st.plates.sort(function (a, b) { return a - b; }); save(); paintEq(); }
  });

  /* ---------- Figura: hombre / mujer ---------- */
  function paintSex() {
    document.querySelectorAll('.sexsw button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sex') === st.sex)); });
  }
  function setSex(x) {
    if (x === st.sex) return;
    st.sex = x; save(); paintSex();
    var scr = document.body.getAttribute('data-screen');
    if (scr === 'editor') paintRows();
    if (scr === 'picker') paintPicker();
    if (scr === 'run' && figState.id) { var id = figState.id; figState.id = null; setFig(id); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sexsw button'); if (b) setSex(b.getAttribute('data-sex'));
  });
  $('fig').addEventListener('click', function () { setSex(st.sex === 'f' ? 'm' : 'f'); });

  var figState = { id: null, p: 0, last: 0, raf: 0 };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function drawFig() {
    var ph = document.body.getAttribute('data-phase');
    $('figG').innerHTML = FIG.render(figState.id, st.sex, figState.p, false, ph === 'work' ? 'effort' : ph === 'rest' ? 'smile' : 'neutral', ph === 'work' || ph === 'rest');
  }

  var tipState = { id: null, i: 0, tm: 0 }, modalPaused = false;
  function pauseForModal() {
    if (run && !run.finished && !run.paused) { modalPaused = true; togglePause(); }
  }
  function resumeFromModal() {
    if (modalPaused && $('tipModal').hidden && $('logModal').hidden && $('prevModal').hidden && document.body.getAttribute('data-screen') === 'run') {
      modalPaused = false;
      if (run && !run.finished && run.paused) togglePause();
    }
  }
  function paintTip() {
    var T = TIPS[tipState.id], box = $('tipBox');
    if (!T) { box.hidden = true; return; }
    box.hidden = false;
    $('tipTxt').textContent = T.t[tipState.i % 3];
    $('tipNum').textContent = (tipState.i % 3 + 1) + '/3';
  }
  function setTip(id) {
    if (tipState.id === id) return;
    tipState.id = id; tipState.i = 0; paintTip();
    if (!tipState.tm) tipState.tm = setInterval(function () {
      if (document.body.getAttribute('data-screen') !== 'run') return;
      tipState.i++; paintTip();
    }, 6000);
  }
  function openTip() {
    var T = TIPS[tipState.id]; if (!T) return;
    pauseForModal();
    $('tipTitle').textContent = exName(tipState.id);
    var h = ''; T.t.forEach(function (x) { h += '<li>' + x + '</li>'; });
    $('tipList').innerHTML = h;
    $('tipErr').textContent = T.e;
    $('tipModal').hidden = false;
  }
  function closeTip() { $('tipModal').hidden = true; resumeFromModal(); }
  $('tipBox').addEventListener('click', openTip);
  $('tipClose').addEventListener('click', closeTip);
  $('tipModal').addEventListener('click', function (e) { if (e.target === this) closeTip(); });

  function setFig(id) {
    if (!id || figState.id === id) return;
    var prevId = figState.id; figState.id = id; figState.p = reduce ? 0.5 : 0; figState.last = 0;
    $('figSvg').setAttribute('viewBox', FIG.viewBox(id, st.sex));
    $('fig').setAttribute('aria-label', exName(id));
    var mm = FIG.muscles(id); $('mus').textContent = mm.length ? '🎯 ' + mm.join(' · ') : '';
    setTip(id);
    drawFig();
    if (prevId && !reduce && $('figG').animate) {
      try { $('figG').style.transformOrigin = '50% 100%'; $('figG').style.transformBox = 'fill-box';
        $('figG').animate([{ opacity: 0, transform: 'translateY(8px) scale(0.9)' }, { opacity: 1, transform: 'translateY(-1px) scale(1.04)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); } catch (e) {}
    }
  }
  function tempoP(frac) {
    if (frac < 0.35) return (frac / 0.35) * 0.5;
    if (frac < 0.65) return 0.5;
    return 0.5 + ((frac - 0.65) / 0.35) * 0.5;
  }
  function figLoop(now) {
    if (document.body.getAttribute('data-screen') !== 'run') { figState.raf = 0; return; }
    figState.raf = requestAnimationFrame(figLoop);
    if (now - figState.last < 33) return;
    var dt = figState.last ? now - figState.last : 0; figState.last = now;
    if (!run || run.paused || run.mode !== 'routine' || !figState.id || reduce) return;
    var e = cur();
    if (e && e.k === 'work' && e.mode === 'reps' && e.repMs > 0) {
      var elapsed = Math.max(0, run.dur - remainingMs(Date.now()));
      figState.p = tempoP((elapsed % e.repMs) / e.repMs);
    } else {
      figState.p = (figState.p + dt / FIG.T(figState.id)) % 1;
    }
    drawFig();
  }
  function startFigLoop() { if (!figState.raf) { figState.last = 0; figState.raf = requestAnimationFrame(figLoop); } }

  /* ---------- Rutinas: lista ---------- */
  function rMeta(r) {
    var n = r.steps.length, m = Math.round(totalSec(r) / 60);
    return n + (n === 1 ? ' ejercicio' : ' ejercicios') + (r.rounds > 1 ? ' · ' + r.rounds + ' rondas' : '') + ' · ' + (m < 1 && n ? '<1' : m) + ' min';
  }
  function paintRoutines() {
    $('rlist').innerHTML = st.routines.map(function (r) {
      return '<div class="rcard"><button class="rmain" type="button" data-open="' + r.id + '"><span class="rname">' + esc(r.name) + '</span><span class="rmeta">' + rMeta(r) + '</span></button>' +
        '<button class="rplay" type="button" data-play="' + r.id + '" aria-label="Empezar ' + esc(r.name) + '"' + (r.steps.length ? '' : ' disabled') + '>' + ICON.play + '</button></div>';
    }).join('');
  }
  function byId(id) { return st.routines.filter(function (r) { return r.id === id; })[0]; }
  $('rlist').addEventListener('click', function (e) {
    var p = e.target.closest('[data-play]'), o = e.target.closest('[data-open]');
    if (p) { var r = byId(p.getAttribute('data-play')); if (r && r.steps.length) begin(r, 'setup'); }
    else if (o) openEditor(byId(o.getAttribute('data-open')));
  });
  $('newR').addEventListener('click', function () {
    var customCount = st.routines.filter(function (r) { return !r.std; }).length;
    if (customCount >= 2 && !requirePro('Rutinas personalizadas ilimitadas')) return;
    var r = { id: 'r' + Date.now().toString(36), name: 'Mi rutina', prep: 5, rounds: 1, pre: 0, steps: [] };
    st.routines.push(r); save(); openEditor(r);
  });
  var restoreT = null;
  $('restore').addEventListener('click', function () {
    var b = $('restore');
    if (!b.classList.contains('armed')) {
      b.classList.add('armed'); b.textContent = 'Toca otra vez para restaurar';
      restoreT = setTimeout(function () { b.classList.remove('armed'); b.textContent = 'Restaurar rutinas de la semana'; }, 3500);
      return;
    }
    clearTimeout(restoreT); b.classList.remove('armed'); b.textContent = 'Restaurar rutinas de la semana';
    var d = D.defaults(), keep = st.routines.filter(function (r) { return !r.std; });
    st.routines = d.concat(keep); save(); paintRoutines(); paintToday();
  });
  var CUST_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var CUST_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  var CUST_ORDER = [1, 2, 3, 4, 5, 6, 0];
  var custDay = new Date().getDay(), custOpen = -1, custCopying = false;
  function customRoutineOf(d) {
    var day = st.custom[d];
    return { id: 'custom-' + d, name: 'Personalizado · ' + CUST_NAMES[d], prep: day.prep || 5, rounds: 1, pre: 0, steps: day.steps };
  }
  function paintCustomValues(skipInputs) {
    var day = st.custom[custDay], n = day.steps.length;
    if (!skipInputs) {
      document.querySelectorAll('#custRows .step').forEach(function (el) {
        var o = objOf(el), inp = el.querySelector('.val');
        if (o && inp && document.activeElement !== inp) inp.value = o[el.getAttribute('data-k')];
      });
    }
    day.steps.forEach(function (s, i) { var rm = $('crm-' + i); if (rm) rm.textContent = rowMeta(s); });
    $('custDayLbl').textContent = CUST_NAMES[custDay] + ' · Tiempo estimado';
    if (day.rest) {
      $('custTotal').textContent = 'Descanso';
      $('custSum').textContent = 'Día marcado como descanso';
    } else {
      var t = totalSec(customRoutineOf(custDay));
      $('custTotal').textContent = clock(t);
      $('custSum').textContent = n + (n === 1 ? ' ejercicio' : ' ejercicios') + (n ? ' · incluye descansos automáticos' : '');
    }
    $('custRest').setAttribute('aria-pressed', String(day.rest));
    $('custCopy').disabled = !n;
    $('custStart').disabled = day.rest || !n;
    paintCustomHome();
  }
  function paintCustomHome() {
    var card = $('custHomeCard'); if (!card) return;
    var d = new Date().getDay(), day = st.custom && st.custom[d];
    if (!day || day.rest || !day.steps.length) { card.hidden = true; return; }
    card.hidden = false;
    $('custHomeTitle').textContent = 'Personalizado · ' + CUST_NAMES[d];
    $('custHomeMeta').textContent = day.steps.length + (day.steps.length === 1 ? ' ejercicio' : ' ejercicios') + ' · ' + Math.round(totalSec(customRoutineOf(d)) / 60) + ' min';
  }
  $('custHomeCard').addEventListener('click', function () {
    var d = new Date().getDay(), day = st.custom[d];
    if (day && !day.rest && day.steps.length) begin(customRoutineOf(d), 'setup');
  });
  function paintCustom() {
    var today = new Date().getDay(), day = st.custom[custDay];
    $('custDays').innerHTML = CUST_ORDER.map(function (d) {
      var dd = st.custom[d], cls = (dd.rest ? 'rest ' : dd.steps.length ? 'has ' : '') + (d === today ? 'today' : '');
      return '<button type="button" role="tab" data-cd="' + d + '" aria-selected="' + (d === custDay) + '" class="' + cls + '"><span>' + CUST_SHORT[d] + '</span><i></i></button>';
    }).join('');
    if (custCopying) {
      $('custCopyRow').hidden = false;
      $('custCopyRow').innerHTML = CUST_ORDER.map(function (d) {
        return '<button type="button" data-cp="' + d + '"' + (d === custDay ? ' disabled' : '') + '><span>' + CUST_SHORT[d] + '</span></button>';
      }).join('');
    } else { $('custCopyRow').hidden = true; }
    if (day.rest) {
      $('custRows').innerHTML = '<div class="empty">Día marcado como descanso.<br>Toca «Día de descanso» para volver a activarlo.</div>';
    } else if (!day.steps.length) {
      $('custRows').innerHTML = '<div class="empty">No hay ejercicios para el ' + CUST_NAMES[custDay].toLowerCase() + '.<br>Toca «Añadir ejercicio» para armar este día.</div>';
    } else {
      $('custRows').innerHTML = day.steps.map(function (s, i) {
        var open = i === custOpen, ex = FIG.byId[s.ex], recR = ex ? ex.d[1] : s.rest, isR = s.mode === 'reps';
        var modeSw = '<div class="modesw"><button type="button" data-cmode="time" data-ci="' + i + '" aria-pressed="' + (!isR) + '">Por tiempo</button><button type="button" data-cmode="reps" data-ci="' + i + '" aria-pressed="' + isR + '">Por repeticiones</button></div>';
        var recBar = '<div class="rowrec"><span>Descanso automático rec.: <b>' + recR + ' s</b></span>' +
          (s.rest !== recR ? '<button type="button" data-crec="' + i + '">Usar ' + recR + ' s</button>' : '') + '</div>';
        return '<div class="row' + (open ? ' open' : '') + '" data-si="' + i + '">' +
          '<div class="rowtop"><button class="rowmain" type="button" data-ctog="' + i + '" aria-expanded="' + open + '">' +
          '<span class="th">' + FIG.thumb(s.ex, st.sex) + '</span>' +
          '<span class="rt"><b>' + esc(exName(s.ex)) + '</b><i id="crm-' + i + '">' + rowMeta(s) + '</i></span></button>' +
          '<div class="rowact"><button type="button" data-cup="' + i + '" aria-label="Subir"' + (i === 0 ? ' disabled' : '') + '>' + ICON.up + '</button>' +
          '<button type="button" data-cdn="' + i + '" aria-label="Bajar"' + (i === day.steps.length - 1 ? ' disabled' : '') + '>' + ICON.down + '</button>' +
          '<button type="button" data-crm="' + i + '" aria-label="Quitar">' + ICON.x + '</button></div></div>' +
          (open ? '<div class="rowset">' + modeSw + stepHTML('c', i, isR ? 'reps' : 'work', isR ? (s.reps || 12) : s.work) + stepHTML('c', i, 'rest', s.rest) + stepHTML('c', i, 'sets', s.sets) + recBar + '</div>' : '') +
          '</div>';
      }).join('');
    }
    paintCustomValues();
  }
  $('custDays').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cd]'); if (!b) return;
    custDay = +b.getAttribute('data-cd'); custOpen = -1; custCopying = false; paintCustom();
  });
  $('custRest').addEventListener('click', function () {
    st.custom[custDay].rest = !st.custom[custDay].rest; custCopying = false; save(); paintCustom();
  });
  $('custCopy').addEventListener('click', function () {
    if (!st.custom[custDay].steps.length) return;
    custCopying = !custCopying; paintCustom();
  });
  $('custCopyRow').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cp]'); if (!b) return;
    var dest = +b.getAttribute('data-cp');
    st.custom[dest].rest = false;
    st.custom[dest].steps = JSON.parse(JSON.stringify(st.custom[custDay].steps));
    custDay = dest; custOpen = -1; custCopying = false; save(); paintCustom();
  });
  $('custRows').addEventListener('click', function (e) {
    var day = st.custom[custDay]; if (!day) return;
    var t = e.target.closest('[data-ctog]'), u = e.target.closest('[data-cup]'), d = e.target.closest('[data-cdn]'), x = e.target.closest('[data-crm]'), rc = e.target.closest('[data-crec]'), cm = e.target.closest('[data-cmode]');
    if (t) { var i = +t.getAttribute('data-ctog'); custOpen = custOpen === i ? -1 : i; paintCustom(); }
    else if (cm) { var ci = +cm.getAttribute('data-ci'); day.steps[ci].mode = cm.getAttribute('data-cmode'); if (!day.steps[ci].reps) day.steps[ci].reps = 12; save(); paintCustom(); }
    else if (u) { var a = +u.getAttribute('data-cup'); if (a > 0) { var tmp = day.steps[a]; day.steps[a] = day.steps[a - 1]; day.steps[a - 1] = tmp; if (custOpen === a) custOpen = a - 1; else if (custOpen === a - 1) custOpen = a; save(); paintCustom(); } }
    else if (d) { var b = +d.getAttribute('data-cdn'); if (b < day.steps.length - 1) { var tmp2 = day.steps[b]; day.steps[b] = day.steps[b + 1]; day.steps[b + 1] = tmp2; if (custOpen === b) custOpen = b + 1; else if (custOpen === b + 1) custOpen = b; save(); paintCustom(); } }
    else if (x) { day.steps.splice(+x.getAttribute('data-crm'), 1); custOpen = -1; save(); paintCustom(); }
    else if (rc) { var j = +rc.getAttribute('data-crec'), ex = FIG.byId[day.steps[j].ex]; if (ex) { day.steps[j].rest = ex.d[1]; save(); paintCustom(); } }
  });
  $('custAdd').addEventListener('click', function () { if (!requirePro('Planificador semanal Personalizado')) return; openPicker('custom'); });
  $('custStart').addEventListener('click', function () {
    if (!requirePro('Planificador semanal Personalizado')) return;
    var day = st.custom[custDay];
    if (!day.rest && day.steps.length) begin(customRoutineOf(custDay), 'setup');
  });
  function setRsub(sub) {
    if (sub !== 'custom' && sub !== 'mine' && sub !== 'prog') sub = 'custom';
    st.rsub = sub; save();
    ['custom', 'mine', 'prog'].forEach(function (k) {
      var b = $('rs-' + k);
      b.setAttribute('aria-selected', String(sub === k));
      if (k === 'custom') b.textContent = 'Personalizado' + (isPro() ? '' : ' 🔒');
      else if (k === 'prog') b.textContent = 'Programas' + (isPro() ? '' : ' 🔒');
    });
    $('rsubCustom').hidden = sub !== 'custom';
    $('rsubMine').hidden = sub !== 'mine';
    $('rsubProg').hidden = sub !== 'prog';
    if (sub === 'custom') paintCustom();
    else if (sub === 'mine') paintRoutines();
    else paintProg();
  }
  $('rsub').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rs]'); if (b) setRsub(b.getAttribute('data-rs'));
  });
  function setTab(t) {
    st.tab = t; save();
    ['h', 'q', 'r', 'p'].forEach(function (k) {
      $('nav' + k.toUpperCase()).setAttribute('aria-selected', String(t === k));
      $('pane' + k.toUpperCase()).hidden = t !== k;
    });
    if (t === 'h') { paintStreak(); paintToday(); paintCustomHome(); }
    else if (t === 'q') { paintSetup(); }
    else if (t === 'r') { setRsub(st.rsub); }
    else if (t === 'p') { paintEq(); paintHist(); }
    window.scrollTo(0, 0);
  }
  $('bnav').addEventListener('click', function (e) {
    var b = e.target.closest('[data-nav]'); if (b) setTab(b.getAttribute('data-nav'));
  });

  /* ---------- Editor ---------- */
  function openEditor(r) {
    if (!r) return;
    ed = r; openIdx = -1;
    $('rname').value = r.name;
    $('top2').innerHTML = stepHTML('t', '', 'rounds', r.rounds) + stepHTML('t', '', 'prep', r.prep);
    var d = $('del'); d.classList.remove('armed'); d.textContent = 'Eliminar rutina';
    show('editor'); paintRows(); paintEditorValues();
  }
  function rowMeta(s) {
    var amt = s.mode === 'reps' ? ((s.reps || 12) + ' reps') : (s.work + ' s');
    return s.sets + (s.sets === 1 ? ' serie' : ' × ') + (s.sets === 1 ? ' · ' : '') + amt + (s.rest > 0 ? ' · desc. ' + s.rest + ' s' : '');
  }
  function paintRows() {
    if (!ed) return;
    var pre = ed.pre || 0;
    var h = ed.steps.map(function (s, i) {
      var open = i === openIdx, isPre = ed.rounds > 1 && i < pre, ex = FIG.byId[s.ex], isR = s.mode === 'reps';
      var recR = ex ? ex.d[1] : s.rest;
      var modeSw = '<div class="modesw"><button type="button" data-emode="time" data-ei="' + i + '" aria-pressed="' + (!isR) + '">Por tiempo</button><button type="button" data-emode="reps" data-ei="' + i + '" aria-pressed="' + isR + '">Por repeticiones</button></div>';
      var recBar = '<div class="rowrec"><span>Descanso rec.: <b>' + recR + ' s</b>' +
        (ed.rounds > 1 ? ' · ' + (isPre ? 'Calentamiento (1 vez)' : 'Dentro de rondas') : '') + '</span>' +
        '<span style="display:flex;gap:4px">' +
        (s.rest !== recR ? '<button type="button" data-rec="' + i + '">Usar ' + recR + ' s</button>' : '') +
        (ed.rounds > 1 ? '<button type="button" data-pre="' + i + '">' + (isPre ? 'Pasar a rondas' : 'Marcar calent.') + '</button>' : '') +
        '</span></div>';
      return '<div class="row' + (open ? ' open' : '') + '" data-si="' + i + '">' +
        '<div class="rowtop"><button class="rowmain" type="button" data-tog="' + i + '" aria-expanded="' + open + '">' +
        '<span class="th">' + FIG.thumb(s.ex, st.sex) + '</span>' +
        '<span class="rt"><b>' + esc(exName(s.ex)) + (isPre ? '<span class="pretag">Calent.</span>' : '') + '</b><i id="rm-' + i + '">' + rowMeta(s) + '</i></span></button>' +
        '<div class="rowact"><button type="button" data-up="' + i + '" aria-label="Subir"' + (i === 0 ? ' disabled' : '') + '>' + ICON.up + '</button>' +
        '<button type="button" data-dn="' + i + '" aria-label="Bajar"' + (i === ed.steps.length - 1 ? ' disabled' : '') + '>' + ICON.down + '</button>' +
        '<button type="button" data-rm="' + i + '" aria-label="Quitar">' + ICON.x + '</button></div></div>' +
        (open ? '<div class="rowset">' + modeSw + stepHTML('s', i, isR ? 'reps' : 'work', isR ? (s.reps || 12) : s.work) + stepHTML('s', i, 'rest', s.rest) + stepHTML('s', i, 'sets', s.sets) + recBar + '</div>' : '') +
        '</div>';
    }).join('');
    $('rows').innerHTML = h || '<div class="empty">Aún no hay ejercicios.<br>Toca «Añadir ejercicio» para armar tu rutina.</div>';
  }
  function paintEditorValues(skipInputs) {
    if (!ed) return;
    if (!skipInputs) {
      document.querySelectorAll('#editor .step').forEach(function (el) {
        var o = objOf(el), inp = el.querySelector('.val');
        if (o && inp && document.activeElement !== inp) inp.value = o[el.getAttribute('data-k')];
      });
    }
    ed.steps.forEach(function (s, i) { var n = $('rm-' + i); if (n) n.textContent = rowMeta(s); });
    var t = totalSec(ed), n = ed.steps.length;
    $('edTotal').textContent = clock(t);
    $('edSum').textContent = n + (n === 1 ? ' ejercicio' : ' ejercicios') + (ed.rounds > 1 ? ' · ' + ed.rounds + ' rondas' : '');
    $('edStart').disabled = !n;
  }
  $('rname').addEventListener('input', function () { if (ed) { ed.name = $('rname').value.slice(0, 28) || 'Rutina'; save(); } });
  $('edBack').addEventListener('click', function () { ed = null; setTab('r'); show('setup'); });
  $('rows').addEventListener('click', function (e) {
    if (!ed) return;
    var t = e.target.closest('[data-tog]'), u = e.target.closest('[data-up]'), d = e.target.closest('[data-dn]'), x = e.target.closest('[data-rm]'), rc = e.target.closest('[data-rec]'), pr = e.target.closest('[data-pre]'), em = e.target.closest('[data-emode]');
    if (t) { var i = +t.getAttribute('data-tog'); openIdx = openIdx === i ? -1 : i; paintRows(); }
    else if (em) { var ei = +em.getAttribute('data-ei'); ed.steps[ei].mode = em.getAttribute('data-emode'); if (!ed.steps[ei].reps) ed.steps[ei].reps = 12; save(); paintRows(); paintEditorValues(); }
    else if (u) { swap(+u.getAttribute('data-up'), +u.getAttribute('data-up') - 1); }
    else if (d) { swap(+d.getAttribute('data-dn'), +d.getAttribute('data-dn') + 1); }
    else if (x) { var r = +x.getAttribute('data-rm'); ed.steps.splice(r, 1); if (r < (ed.pre || 0)) ed.pre--; openIdx = -1; save(); paintRows(); paintEditorValues(); }
    else if (rc) { var j = +rc.getAttribute('data-rec'), ex = FIG.byId[ed.steps[j].ex]; if (ex) { ed.steps[j].rest = ex.d[1]; save(); paintRows(); paintEditorValues(); } }
    else if (pr) {
      var k = +pr.getAttribute('data-pre'), p = ed.pre || 0;
      if (k < p) { var item = ed.steps.splice(k, 1)[0]; ed.steps.splice(p - 1, 0, item); ed.pre = p - 1; openIdx = p - 1; }
      else { var item2 = ed.steps.splice(k, 1)[0]; ed.steps.splice(p, 0, item2); ed.pre = p + 1; openIdx = p; }
      save(); paintRows(); paintEditorValues();
    }
  });
  function swap(a, b) {
    if (b < 0 || b >= ed.steps.length) return;
    var t = ed.steps[a]; ed.steps[a] = ed.steps[b]; ed.steps[b] = t;
    if (openIdx === a) openIdx = b; else if (openIdx === b) openIdx = a;
    save(); paintRows();
  }
  $('addEx').addEventListener('click', function () { openPicker('add'); });
  $('edStart').addEventListener('click', function () { if (ed && ed.steps.length) begin(ed, 'editor'); });
  $('dup').addEventListener('click', function () {
    if (!ed) return;
    var c = JSON.parse(JSON.stringify(ed)); c.id = 'r' + Date.now().toString(36); c.name = ('Copia ' + ed.name).slice(0, 28); delete c.std;
    st.routines.push(c); save(); openEditor(c);
  });
  $('shareR').addEventListener('click', function () {
    if (!ed) return;
    try {
      var payload = btoa(unescape(encodeURIComponent(JSON.stringify({ name: ed.name, prep: ed.prep, rounds: ed.rounds, pre: ed.pre || 0, steps: ed.steps }))));
      var url = location.href.split('#')[0] + '#r=' + payload;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { $('shareR').textContent = '¡Enlace copiado!'; setTimeout(function () { $('shareR').textContent = 'Compartir'; }, 2500); }, function () { downloadRoutine(ed); });
      } else downloadRoutine(ed);
    } catch (e) { downloadRoutine(ed); }
  });
  function downloadRoutine(r) {
    try {
      var url = URL.createObjectURL(new Blob([JSON.stringify(r)], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = 'rutina-' + r.id + '.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (e) {}
  }
  var delT = null;
  $('del').addEventListener('click', function () {
    var b = $('del');
    if (!b.classList.contains('armed')) {
      b.classList.add('armed'); b.textContent = 'Toca otra vez para eliminar';
      delT = setTimeout(function () { b.classList.remove('armed'); b.textContent = 'Eliminar rutina'; }, 3500);
      return;
    }
    clearTimeout(delT);
    st.routines = st.routines.filter(function (r) { return r !== ed; }); save(); ed = null; setTab('r'); show('setup');
  });

  /* ---------- Selector y previsualización ---------- */
  var pkGroup = 'Todos', pkQuery = '', pkOnlyEq = false, pickerMode = 'add';
  function openPicker(mode) {
    pickerMode = mode || 'add';
    pkGroup = 'Todos'; pkQuery = '';
    $('pkSearch').value = '';
    $('pkTitle').textContent = pickerMode === 'swap' ? 'Cambiar ejercicio' : 'Elegir ejercicio';
    show('picker'); paintPicker();
  }
  function paintPicker() {
    var gs = ['Todos'].concat(FIG.groups);
    $('groups').innerHTML = '<button class="chip" type="button" data-eqf="1" aria-pressed="' + pkOnlyEq + '">Mi equipo</button>' +
      gs.map(function (g) { return '<button class="chip" type="button" data-g="' + g + '" aria-pressed="' + (g === pkGroup) + '">' + g + '</button>'; }).join('');
    var q = pkQuery.trim().toLowerCase();
    var list = FIG.list.filter(function (e) {
      if (e.hide) return false;
      if (pkGroup !== 'Todos' && e.grp !== pkGroup) return false;
      if (pkOnlyEq && !D.hasEq(st.eq, e.id)) return false;
      if (q && e.name.toLowerCase().indexOf(q) < 0 && e.grp.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    $('pgrid').innerHTML = list.length ? list.map(function (e) {
      var eqKey = D.EX_EQ[e.id] || 'none', eqLbl = eqKey === 'none' ? '' : ' · ' + D.EQ_NAMES[eqKey];
      return '<div class="pcardwrap"><button class="pcard" type="button" data-ex="' + e.id + '"><span class="th">' + FIG.thumb(e.id, st.sex) + '</span><b>' + e.name + '</b><span class="g">' + e.grp + eqLbl + '</span><span class="rec">' + D.recRestText(e) + '</span></button>' +
        '<button class="pprev" type="button" data-prev="' + e.id + '" aria-label="Ver animación de ' + esc(e.name) + '">👁</button></div>';
    }).join('') : '<div class="empty" style="grid-column:1/-1">No hay ejercicios con ese filtro.</div>';
  }
  $('pkSearch').addEventListener('input', function () { pkQuery = this.value; paintPicker(); });
  $('groups').addEventListener('click', function (e) {
    var eqf = e.target.closest('[data-eqf]'), b = e.target.closest('[data-g]');
    if (eqf) { pkOnlyEq = !pkOnlyEq; paintPicker(); return; }
    if (b) { pkGroup = b.getAttribute('data-g'); paintPicker(); }
  });
  function pickExercise(exId) {
    var x = FIG.byId[exId]; if (!x) return;
    if (pickerMode === 'swap' && run) {
      var oldEx = cur().ex;
      for (var i = run.i; i < run.tl.length; i++) {
        if (run.tl[i].ex === oldEx) { run.tl[i].ex = x.id; if (run.tl[i].k === 'work') run.tl[i].name = x.name; }
      }
      figState.id = null; show('run'); phaseStarted(false, true); resumeFromModal(); saveRun();
      return;
    }
    if (pickerMode === 'custom') {
      var day = st.custom[custDay]; day.rest = false;
      day.steps.push({ ex: x.id, work: x.d[0], rest: x.d[1], sets: x.d[2] });
      custOpen = day.steps.length - 1; save(); show('setup'); setTab('r'); setRsub('custom');
      var crow = document.querySelector('#custRows .row.open'); if (crow && crow.scrollIntoView) crow.scrollIntoView({ block: 'center' });
      return;
    }
    if (!ed) return;
    ed.steps.push({ ex: x.id, work: x.d[0], rest: x.d[1], sets: x.d[2] });
    openIdx = ed.steps.length - 1; save(); show('editor'); paintRows(); paintEditorValues();
    var row = document.querySelector('#rows .row.open'); if (row && row.scrollIntoView) row.scrollIntoView({ block: 'center' });
  }
  $('pgrid').addEventListener('click', function (e) {
    var pv = e.target.closest('[data-prev]'), b = e.target.closest('[data-ex]');
    if (pv) { openPreview(pv.getAttribute('data-prev')); return; }
    if (b) pickExercise(b.getAttribute('data-ex'));
  });
  $('pkBack').addEventListener('click', function () {
    if (pickerMode === 'swap' && run) { show('run'); resumeFromModal(); }
    else if (pickerMode === 'custom') { show('setup'); setTab('r'); setRsub('custom'); }
    else show('editor');
  });

  var prevState = { id: null, raf: 0, last: 0, p: 0 };
  function openPreview(id) {
    var ex = FIG.byId[id]; if (!ex) return;
    prevState.id = id; prevState.p = 0; prevState.last = 0;
    $('prevTitle').textContent = ex.name;
    var eqKey = D.EX_EQ[id] || 'none';
    $('prevMeta').textContent = ex.grp + ' · ' + D.EQ_NAMES[eqKey] + ' · ' + D.recRestText(ex);
    var mm = FIG.muscles(id);
    $('prevMus').textContent = mm.length ? '🎯 ' + mm.join(' · ') : '';
    var T = TIPS[id];
    $('prevTips').innerHTML = T ? '<ol>' + T.t.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' : '';
    $('prevAdd').textContent = pickerMode === 'swap' ? 'Usar este ejercicio' : 'Añadir a la rutina';
    $('prevSvg').setAttribute('viewBox', FIG.viewBox(id, st.sex));
    $('prevModal').hidden = false;
    cancelAnimationFrame(prevState.raf);
    (function loopP(now) {
      if ($('prevModal').hidden || !prevState.id) { prevState.raf = 0; return; }
      prevState.raf = requestAnimationFrame(loopP);
      if (now - prevState.last < 33) return;
      var dt = prevState.last ? now - prevState.last : 0; prevState.last = now;
      prevState.p = reduce ? 0.5 : (prevState.p + dt / FIG.T(prevState.id)) % 1;
      $('prevG').innerHTML = FIG.render(prevState.id, st.sex, prevState.p, false, 'effort', true);
    })(performance.now());
  }
  function closePreview() { $('prevModal').hidden = true; cancelAnimationFrame(prevState.raf); prevState.id = null; }
  $('prevClose').addEventListener('click', closePreview);
  $('prevModal').addEventListener('click', function (e) { if (e.target === this) closePreview(); });
  $('prevAdd').addEventListener('click', function () { var id = prevState.id; closePreview(); if (id) pickExercise(id); });

  /* ---------- Audio y vibración ---------- */
  var ac = null;
  function initAudio() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {}
  }
  function tone(freq, t0, dur, vol, type) {
    if (!ac || !st.sound) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(vol || 0.3, s + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + dur + 0.03);
    } catch (e) {}
  }
  function buzz(p) { if (st.sound && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  var SND = {
    tick: function () { tone(880, 0, 0.09, 0.28); },
    work: function () { tone(1175, 0, 0.55, 0.38, 'triangle'); buzz(220); },
    rest: function () { tone(587, 0, 0.16, 0.34); tone(587, 0.22, 0.16, 0.34); buzz([110, 70, 110]); },
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.16, 0.4, 0.36, 'triangle'); }); buzz([200, 100, 200, 100, 400]); }
  };

  /* ---------- Voz ---------- */
  var vz = null;
  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices().filter(function (v) { return /^es/i.test(v.lang); });
      vz = vs.filter(function (v) { return /es[-_](MX|US|419)/i.test(v.lang); })[0] || vs[0] || null;
    } catch (e) {}
  }
  if ('speechSynthesis' in window) { pickVoice(); try { window.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
  function speak(t) {
    if (!st.voice || !t || !('speechSynthesis' in window)) return;
    try {
      var u = new SpeechSynthesisUtterance(t);
      u.lang = vz ? vz.lang : 'es-MX'; if (vz) u.voice = vz; u.rate = 1.05;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function unlockVoice() {
    if (!st.voice || !('speechSynthesis' in window)) return;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); } catch (e) {}
  }
  function paintVoice() {
    $('voice').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="' + (st.voice ? 'currentColor' : 'none') + '"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>' + (st.voice ? '' : '<path d="M4 4l16 16"/>') + '</svg>';
    $('voice').setAttribute('aria-pressed', String(st.voice));
    $('voice').setAttribute('aria-label', 'Voz: ' + (st.voice ? 'activada' : 'desactivada'));
  }
  $('voice').addEventListener('click', function () {
    st.voice = !st.voice; save(); paintVoice();
    if (st.voice) { unlockVoice(); speak('Voz activada'); } else { try { window.speechSynthesis.cancel(); } catch (e) {} }
  });
  paintVoice();

  /* ---------- Pantalla siempre encendida ---------- */
  var wl = null;
  function acquireWake() {
    try {
      if ('wakeLock' in navigator) {
        navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }, function () {});
      }
    } catch (e) {}
  }
  function releaseWake() { try { if (wl) wl.release(); } catch (e) {} wl = null; }

  /* ---------- Motor del temporizador ---------- */
  var spoken = {}, run = null, loop = null, lastTick = 0, lastSec = -1, origin = 'setup', lastR = null;
  var sessPR = [], bigVic = false, locked = false, amrapRounds = 0;
  function cur() { return run.tl[run.i]; }
  function startIdx(i, t0) {
    var e = run.tl[i]; run.i = i; run.dur = e.dur; run.t0 = t0; run.endAt = t0 + e.dur; lastTick = 0;
  }
  function remainingMs(now) { return run.paused ? run.remaining : Math.max(0, run.endAt - now); }
  function canLogEx(id) {
    var ex = FIG.byId[id];
    return !!(ex && ex.grp !== 'Calentamiento' && ex.grp !== 'Estiramiento');
  }
  function usesWeight(id) {
    var ex = FIG.byId[id];
    return !!(ex && ex.db && ex.db !== 'g');
  }
  function clearRun() { try { localStorage.removeItem(KEY_RUN); } catch (e) {} }
  function saveRun() {
    if (!run || run.finished) { clearRun(); return; }
    try {
      localStorage.setItem(KEY_RUN, JSON.stringify({ r: lastR, origin: origin, i: run.i, rem: remainingMs(Date.now()), paused: run.paused, sessPR: sessPR, amrapRounds: amrapRounds, ts: Date.now() }));
    } catch (e) {}
  }
  function loadSavedRun() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY_RUN) || 'null');
      if (!d || !d.r || !Array.isArray(d.r.steps) || Date.now() - (d.ts || 0) > 6 * 3600 * 1000) { clearRun(); return null; }
      var tl = tlOf(d.r);
      if (!tl.length || typeof d.i !== 'number' || d.i < 0 || d.i >= tl.length) { clearRun(); return null; }
      return d;
    } catch (e) { return null; }
  }
  function paintResume() {
    var d = loadSavedRun(), bar = $('resumeBar');
    if (!bar) return;
    if (!d) { bar.hidden = true; return; }
    $('resumeTitle').textContent = d.r.name || 'Entrenamiento';
    bar.hidden = false;
  }
  function resumeSavedRun() {
    var d = loadSavedRun(); if (!d) { paintResume(); return; }
    initAudio(); acquireWake(); unlockVoice();
    origin = d.origin || 'setup'; lastR = d.r; sessPR = Array.isArray(d.sessPR) ? d.sessPR : [];
    amrapRounds = d.amrapRounds || 0; locked = false;
    var tl = tlOf(d.r), suf = [], acc = 0, i;
    for (i = tl.length - 1; i >= 0; i--) { suf[i] = acc; acc += tl[i].dur; }
    var routine = d.r.steps.some(function (s) { return !!s.ex; });
    run = { tl: tl, suf: suf, mode: routine ? 'routine' : (d.r.qmode || 'quick'), i: d.i, paused: true, remaining: clamp(Math.round(d.rem || tl[d.i].dur), 1000, tl[d.i].dur), finished: false, dur: tl[d.i].dur, t0: 0, endAt: 0 };
    $('run').setAttribute('data-mode', run.mode); $('fig').hidden = !routine;
    figState.id = null; buildSegs(); show('run'); phaseStarted(false, true); render(Date.now());
    clearInterval(loop); loop = setInterval(step, 100);
    $('exit').classList.remove('armed'); paintControls(); paintLock();
  }
  $('resumeGo').addEventListener('click', resumeSavedRun);
  $('resumeDrop').addEventListener('click', function () { clearRun(); paintResume(); });

  function paintLock() {
    $('run').setAttribute('data-locked', locked ? '1' : '0');
    $('lockBtn').setAttribute('aria-pressed', String(locked));
    $('lockBtn').textContent = locked ? '🔒 Bloqueado' : '🔓';
  }
  $('lockBtn').addEventListener('click', function () { if (!requirePro('Candado táctil')) return; locked = !locked; paintLock(); });
  $('swapBtn').addEventListener('click', function () {
    if (!run || run.mode !== 'routine' || !cur().ex || locked) return;
    if (!requirePro('Cambio de ejercicio al vuelo')) return;
    pauseForModal(); openPicker('swap');
  });
  $('amrapBtn').addEventListener('click', function () {
    if (!run || (run.mode !== 'amrap' && run.mode !== 'fortime') || run.paused || locked) return;
    amrapRounds++;
    $('amrapBtn').textContent = '+1 Ronda (' + amrapRounds + ')';
    saveRun();
  });

  function begin(r, from) {
    var tl = tlOf(r); if (!tl.length) return;
    initAudio(); acquireWake(); unlockVoice();
    if (from) origin = from;
    lastR = r; sessPR = []; modalPaused = false; locked = false; amrapRounds = 0;
    var suf = [], acc = 0, i;
    for (i = tl.length - 1; i >= 0; i--) { suf[i] = acc; acc += tl[i].dur; }
    var routine = r.steps.some(function (s) { return !!s.ex; });
    run = { tl: tl, suf: suf, mode: routine ? 'routine' : (r.qmode || 'quick'), i: 0, paused: false, remaining: 0, finished: false, dur: 0, t0: 0, endAt: 0 };
    var now = Date.now(); startIdx(0, now);
    $('run').setAttribute('data-mode', run.mode); $('fig').hidden = !routine;
    figState.id = null;
    buildSegs(); show('run'); phaseStarted(true, true); render(now);
    clearInterval(loop); loop = setInterval(step, 100);
    $('exit').classList.remove('armed'); paintControls(); paintLock(); saveRun();
  }
  function step() {
    if (!run || run.paused || run.finished) return;
    var now = Date.now(), changed = false, guard = 0;
    while (now >= run.endAt && guard++ < 500) {
      if (run.i + 1 >= run.tl.length) { finish(); return; }
      startIdx(run.i + 1, run.endAt); changed = true;
    }
    if (changed) phaseStarted(now - run.t0 < 1500, false);
    var sec = Math.ceil((run.endAt - now) / 1000);
    if (sec >= 1 && sec <= 3 && sec !== lastTick && run.dur >= 4000) { lastTick = sec; SND.tick(); }
    if (cur().k === 'work' && !run.paused) {
      if (sec === 10 && run.dur >= 25000 && !spoken.t10) { spoken.t10 = 1; speak('Diez segundos'); }
      else if (run.dur >= 40000 && Math.abs(sec * 1000 - run.dur / 2) < 600 && !spoken.half && sec > 12) { spoken.half = 1; speak('Mitad'); }
    }
    if (cur().k === 'rest' && !run.paused && run.mode === 'routine' && run.dur >= 8000 && sec === 4 && !spoken.preNext) {
      var nw = nextWork();
      if (nw) { spoken.preNext = 1; speak('Prepárate, ' + nw.name); }
    }
    render(now);
  }
  function nextWork() {
    for (var j = run.i + 1; j < run.tl.length; j++) if (run.tl[j].k === 'work') return run.tl[j];
    return null;
  }
  var lastRep = -1;
  function nextText() {
    var e = cur(), nx = run.tl[run.i + 1];
    if (run.paused) return 'En pausa';
    if (e && e.k === 'work' && e.mode === 'reps') return 'Sigue el ritmo de la figura · mantén 1 s';
    if (!nx) return (run.mode === 'amrap' || run.mode === 'fortime') ? 'Rondas completadas: ' + amrapRounds : 'Última serie';
    return 'Siguiente · ' + (nx.k === 'work' ? 'Trabajo ' : nx.k === 'rest' ? 'Descanso ' : 'Prep ') + clock(nx.dur / 1000);
  }
  function phaseStarted(audible, first) {
    var e = cur(), ph = e.k, nw = nextWork(), routine = run.mode === 'routine';
    lastRep = -1;
    $('run').setAttribute('data-exmode', ph === 'work' && e.mode === 'reps' ? 'reps' : 'time');
    document.body.setAttribute('data-phase', ph);
    $('themeColor').setAttribute('content', ph === 'work' ? '#ff5a1f' : ph === 'rest' ? '#2f6bff' : '#ffc61a');
    var title = ph === 'prep' ? 'Prepárate' : ph === 'work' ? (routine || run.mode === 'emom' || run.mode === 'amrap' || run.mode === 'fortime' ? e.name : 'Trabajo') : 'Descanso';
    $('phaseName').textContent = title;
    if (routine) {
      $('lblA').textContent = 'Ejercicio';
      $('setTxt').textContent = ph === 'prep' ? '—' : e.en + '/' + e.ntot;
      var sub = '';
      if (ph === 'prep') sub = nw ? 'Primero · ' + nw.name : '';
      else if (ph === 'work') sub = (e.sets > 1 ? 'Serie ' + e.set + ' de ' + e.sets : '') + (e.rounds > 1 ? (e.sets > 1 ? ' · ' : '') + 'Ronda ' + e.round + '/' + e.rounds : '');
      else sub = nw ? 'Siguiente · ' + nw.name + (nw.set > 1 ? ' (serie ' + nw.set + ')' : '') : '';
      $('subTxt').textContent = sub;
      var pv = ph === 'work' ? e.ex : (nw ? nw.ex : e.ex);
      setFig(pv);
      $('fig').classList.toggle('dim', ph !== 'work');
    } else {
      $('lblA').textContent = run.mode === 'emom' ? 'Ronda' : 'Serie';
      $('setTxt').textContent = ph === 'prep' ? '—' : e.set + '/' + e.sets;
    }
    $('swapBtn').hidden = !(routine && e.ex && ph !== 'prep');
    $('amrapBtn').hidden = !((run.mode === 'amrap' || run.mode === 'fortime') && ph === 'work');
    if (run.mode === 'amrap' || run.mode === 'fortime') $('amrapBtn').textContent = '+1 Ronda (' + amrapRounds + ')';
    if (run) paintControls();
    var loggable = routine && e.ex && ph !== 'prep' && canLogEx(e.ex);
    $('logBtn').hidden = !loggable;
    if (loggable) $('logBtn').textContent = usesWeight(e.ex) ? '📝 Registrar peso y reps' : '📝 Registrar reps';
    $('announce').textContent = title + (ph === 'work' ? ', serie ' + e.set + ' de ' + e.sets : '');
    $('nextTxt').textContent = nextText();
    var wi = ph === 'work' ? e.wi : (nw ? nw.wi : 1e9), segs = $('segs').children;
    for (var i = 0; i < segs.length; i++) segs[i].className = i < wi ? 'done' : i === wi ? 'cur' : '';
    lastSec = -1;
    if (audible && !first) { if (ph === 'work') SND.work(); else if (ph === 'rest') SND.rest(); }
    if (audible) {
      if (ph === 'prep') speak(routine && nw ? 'Prepárate. Primero, ' + nw.name : 'Prepárate');
      else if (ph === 'work') speak(routine ? e.name + (SIDE[e.ex] && e.set > 1 ? '. Cambia de lado' : e.sets > 1 && e.set === e.sets ? '. Última serie' : '') : (run.mode === 'emom' ? 'Ronda ' + e.set : 'Trabajo'));
      else if (ph === 'rest') speak(routine && nw ? 'Descanso. Siguiente, ' + nw.name : 'Descanso');
    }
    spoken = {};
    if (first && ph === 'work') SND.work();
    saveRun();
  }
  function buildSegs() {
    var n = 0; run.tl.forEach(function (e) { if (e.k === 'work') n++; });
    var h = ''; for (var i = 0; i < n; i++) h += '<span></span>'; $('segs').innerHTML = h;
  }
  function render(now) {
    var rem = remainingMs(now), sec = Math.ceil(rem / 1000), e = cur();
    if (e && e.k === 'work' && e.fortime) {
      var elSec = Math.floor(Math.max(0, run.dur - rem) / 1000);
      if (elSec !== lastSec) {
        lastSec = elSec;
        var ft = clock(elSec);
        $('num').textContent = ft;
        $('num').classList.add('long');
        $('leftTxt').textContent = '↑ ' + ft;
      }
      var foff = ((Math.max(0, run.dur - rem) % 60000) / 60000) * 100;
      $('arc').setAttribute('stroke-dashoffset', (100 - foff).toFixed(2));
      $('arc').style.opacity = 1;
      return;
    }
    if (e && e.k === 'work' && e.mode === 'reps' && e.repMs > 0) {
      var elapsed = Math.max(0, run.dur - rem);
      var repIdx = Math.min(e.reps, Math.floor(elapsed / e.repMs) + 1);
      if (repIdx !== lastRep) {
        if (lastRep !== -1 && !run.paused) {
          SND.tick();
          if (st.voice && st.repVoice && repIdx >= 2) speak(String(repIdx));
        }
        lastRep = repIdx;
        var rtxt = repIdx + '/' + e.reps;
        $('num').textContent = rtxt;
        $('num').classList.add('long');
      }
      if (sec !== lastSec) {
        lastSec = sec;
        $('leftTxt').textContent = clock(Math.ceil((rem + run.suf[run.i]) / 1000));
      }
    } else if (sec !== lastSec) {
      lastSec = sec;
      var txt = short(sec); $('num').textContent = txt;
      $('num').classList.toggle('long', txt.length > 2);
      $('leftTxt').textContent = clock(Math.ceil((rem + run.suf[run.i]) / 1000));
    }
    var prog = run.dur > 0 ? 1 - rem / run.dur : 1, off = clamp(prog, 0, 1) * 100;
    $('arc').setAttribute('stroke-dashoffset', off.toFixed(2));
    $('arc').style.opacity = off >= 99.6 ? 0 : 1;
  }
  function paintControls() {
    $('pause').innerHTML = run.paused ? ICON.play : ICON.pause;
    $('pause').setAttribute('aria-label', run.paused ? 'Seguir' : 'Pausar');
    $('dial').classList.toggle('paused', run.paused);
    $('skip').innerHTML = ICON.skip + (run.mode === 'fortime' && cur().k === 'work' ? 'Terminar' : 'Saltar');
    if (!$('exit').classList.contains('armed')) $('exit').innerHTML = ICON.exit + 'Salir';
  }
  function togglePause() {
    if (!run || run.finished) return;
    var now = Date.now();
    if (run.paused) { run.endAt = now + run.remaining; run.paused = false; run.t0 = run.endAt - run.dur; acquireWake(); initAudio(); }
    else { run.remaining = Math.max(0, run.endAt - now); run.paused = true; try { window.speechSynthesis.cancel(); } catch (e) {} }
    $('nextTxt').textContent = nextText();
    paintControls(); render(now); saveRun();
  }
  function skip() {
    if (!run || run.finished) return;
    if (run.i + 1 >= run.tl.length) { finish(); return; }
    var now = Date.now(); startIdx(run.i + 1, now);
    if (run.paused) run.remaining = run.dur;
    phaseStarted(true, false);
    render(now); saveRun();
  }
  function finish() {
    var ftWorkMs = run && run.mode === 'fortime' && cur().k === 'work' ? Math.max(1000, run.dur - remainingMs(Date.now())) : 0;
    run.finished = true; clearInterval(loop); releaseWake(); clearRun();
    modalPaused = false; locked = false; $('tipModal').hidden = true; $('logModal').hidden = true;
    var tot = 0, wk = 0, n = 0;
    if (run.mode === 'fortime') {
      var prepMs = run.tl[0] && run.tl[0].k === 'prep' ? run.tl[0].dur : 0;
      wk = ftWorkMs || 0; tot = prepMs + wk; n = amrapRounds;
    } else {
      run.tl.forEach(function (e) { tot += e.dur; if (e.k === 'work') { wk += e.dur; n++; } });
    }
    $('stTotal').textContent = clock(tot / 1000);
    $('stSetsLbl').textContent = (run.mode === 'amrap' || run.mode === 'fortime') ? 'Rondas' : 'Series';
    $('stSets').textContent = (run.mode === 'amrap' || run.mode === 'fortime') ? amrapRounds : n;
    $('stWork').textContent = clock(wk / 1000);
    document.querySelectorAll('#rpeRow [data-rpe]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    record(tot / 1000, lastR ? lastR.name : 'Entrenamiento');
    if (lastR && lastR.prog && st.prog) { st.prog.done[dkey(new Date())] = 1; save(); }
    var wk_ = 0, ws_ = weekStart(new Date()); for (var q = 0; q < 7; q++) if (st.hist[dkey(new Date(ws_.getFullYear(), ws_.getMonth(), ws_.getDate() + q))]) wk_++;
    $('stStreak').textContent = '🔥 Racha: ' + streaks().cur + (streaks().cur === 1 ? ' día' : ' días') + ' · Semana ' + wk_ + '/' + st.goal + (wk_ >= st.goal ? ' 🎯' : '');
    var bd = [], say = 'Entrenamiento completado. Buen trabajo', cs = streaks().cur;
    if (sessPR.length) { bd.push('🏆 ' + (sessPR.length === 1 ? 'Nuevo récord' : sessPR.length + ' récords nuevos') + ': ' + sessPR.slice(0, 3).join(', ')); say = sessPR.length === 1 ? '¡Nuevo récord! Excelente' : '¡Récords nuevos! Excelente'; }
    if ([7, 14, 30, 60, 100].indexOf(cs) >= 0) { bd.push('🔥 ¡' + cs + ' días seguidos!'); say = '¡' + cs + ' días seguidos! Increíble'; }
    var hk = st.hist[dkey(new Date())]; if (wk_ === st.goal && hk && !hk.goalSaid) { bd.push('🎯 Meta semanal cumplida'); hk.goalSaid = 1; save(); }
    if (lastR && lastR.prog && st.prog && PROGS[st.prog.id]) {
      var P = PROGS[st.prog.id], nd = Object.keys(st.prog.done).length, daysSince = dnum(new Date()) - knum(st.prog.start);
      if (!st.prog.completed && (nd >= P.weeks * 6 || (progWeek() >= P.weeks && (daysSince >= P.weeks * 7 - 2 || new Date().getDay() === 6)))) {
        st.prog.completed = 1; save();
        bd.push('🎉 ¡Programa ' + P.name + ' completado!'); say = '¡Programa completado! Felicidades';
      }
    }
    $('stBadge').hidden = !bd.length; $('stBadge').innerHTML = bd.map(esc).join('<br>');
    bigVic = bd.length > 0;
    show('done'); playVictory(); SND.done(); speak(say);
    $('announce').textContent = 'Entrenamiento completado';
  }
  function stopAll() {
    clearInterval(loop); releaseWake(); clearRun(); run = null;
    modalPaused = false; locked = false; $('tipModal').hidden = true; $('logModal').hidden = true;
    if (origin === 'editor' && ed) { show('editor'); paintRows(); paintEditorValues(); } else if (origin === 'quick') { show('quick'); } else { show('setup'); }
  }

  var armTimer = null;
  $('exit').addEventListener('click', function () {
    var b = $('exit');
    if (b.classList.contains('armed')) { clearTimeout(armTimer); b.classList.remove('armed'); stopAll(); return; }
    b.classList.add('armed'); b.innerHTML = ICON.exit + '¿Seguro?';
    armTimer = setTimeout(function () { b.classList.remove('armed'); if (run) paintControls(); }, 3000);
  });
  $('pause').addEventListener('click', togglePause);
  $('skip').addEventListener('click', skip);
  $('start').addEventListener('click', function () { begin(quickR(), 'setup'); });
  $('again').addEventListener('click', function () { if (lastR) begin(lastR); });
  $('change').addEventListener('click', stopAll);
  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space' && run && !run.finished && document.body.getAttribute('data-screen') === 'run' && !locked) { e.preventDefault(); togglePause(); }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && run && !run.finished) {
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      if (!wl && !run.paused) acquireWake();
      step();
    }
  });

  var vic = { raf: 0, t0: 0 };
  function playVictory() {
    var svg = $('vicSvg'); svg.setAttribute('viewBox', FIG.viewBox('victory', st.sex));
    cancelAnimationFrame(vic.raf); vic.t0 = 0; vic.again = 0;
    if (reduce) { $('vicG').innerHTML = FIG.render('victory', st.sex, 1, false, 'smile'); return; }
    (function f(now) {
      if (document.body.getAttribute('data-screen') !== 'done') { vic.raf = 0; return; }
      if (!vic.t0) vic.t0 = now;
      var p = Math.min(1, (now - vic.t0) / FIG.T('victory'));
      $('vicG').innerHTML = FIG.render('victory', st.sex, p);
      if (p < 1) vic.raf = requestAnimationFrame(f); else if (bigVic && !vic.again) { vic.again = 1; vic.t0 = 0; vic.raf = requestAnimationFrame(f); } else vic.raf = 0;
    })(performance.now());
  }
  $('vic').addEventListener('click', playVictory);

  function show(screen) {
    ['setup', 'editor', 'picker', 'quick', 'run', 'done'].forEach(function (id) { $(id).hidden = id !== screen; });
    $('bnav').hidden = screen !== 'setup';
    document.body.setAttribute('data-screen', screen);
    if (screen === 'run') startFigLoop();
    if (screen === 'run' || screen === 'done') {
      if (screen === 'done') $('themeColor').setAttribute('content', '#1fbf75');
    } else {
      document.body.removeAttribute('data-phase');
      var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      $('themeColor').setAttribute('content', dark ? '#0f1218' : '#e8eaed');
    }
    if (screen === 'setup') { paintSetup(); paintRoutines(); paintCustom(); paintStreak(); paintToday(); paintProg(); paintPacks(); paintEq(); paintHist(); paintResume(); }
    if (screen === 'quick') { paintEq(); paintToday(); }
    paintSex();
    window.scrollTo(0, 0);
  }

  /* ---------- Historial y racha ---------- */
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dnum(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function knum(k) { var a = k.split('-'); return Math.round(Date.UTC(+a[0], +a[1] - 1, +a[2]) / 86400000); }
  var lastHistEntry = null;
  function record(sec, name) {
    var k = dkey(new Date()), h = st.hist[k] || (st.hist[k] = { n: 0, sec: 0, list: [] });
    h.n += 1; h.sec += Math.round(sec);
    if (!Array.isArray(h.list)) h.list = [];
    h.list.push({ name: String(name || 'Entrenamiento').slice(0, 28), min: Math.max(1, Math.round(sec / 60)) });
    h.list = h.list.slice(-10);
    lastHistEntry = { k: k, idx: h.list.length - 1 };
    save();
  }
  $('rpeRow').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rpe]'); if (!b) return;
    var val = b.getAttribute('data-rpe');
    document.querySelectorAll('#rpeRow [data-rpe]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    if (lastHistEntry && st.hist[lastHistEntry.k] && st.hist[lastHistEntry.k].list && st.hist[lastHistEntry.k].list[lastHistEntry.idx]) {
      st.hist[lastHistEntry.k].list[lastHistEntry.idx].rpe = val;
      save();
    }
  });
  function streaks() {
    var nums = Object.keys(st.hist).map(knum).sort(function (a, b) { return a - b; });
    var best = 0, run_ = 0, prev = null;
    nums.forEach(function (n) { run_ = prev !== null && n === prev + 1 ? run_ + 1 : 1; if (run_ > best) best = run_; prev = n; });
    var set = {}; nums.forEach(function (n) { set[n] = 1; });
    var t = dnum(new Date()), cur_ = 0, d = set[t] ? t : t - 1;
    while (set[d]) { cur_++; d--; }
    return { cur: cur_, best: best };
  }
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function streakHTML(full) {
    var s = streaks(), ws = weekStart(new Date()), today = dkey(new Date()), cnt = 0, days = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i), k = dkey(d), on = !!st.hist[k];
      if (on) cnt++;
      days += '<span class="' + (on ? 'on ' : '') + (k === today ? 'today' : '') + '">' + DIAS[i] + '</span>';
    }
    var left = '<span><small>' + (full ? 'Racha actual' : 'Racha') + '</small><b>🔥 ' + s.cur + (s.cur === 1 ? ' día' : ' días') + '</b></span>';
    var right = full ? '<span><small>Mejor racha</small><b>' + s.best + '</b></span>' : '<span><small>Esta semana</small><b>' + cnt + '/' + st.goal + '</b></span>';
    return '<span class="top">' + left + right + '</span><span class="days">' + days + '</span>';
  }
  function paintStreak() {
    var s = streaks(), ws = weekStart(new Date()), cnt = 0;
    for (var i = 0; i < 7; i++) if (st.hist[dkey(new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i))]) cnt++;
    $('streakCard').textContent = '🔥 ' + s.cur + (s.cur === 1 ? ' día' : ' días') + ' · ' + cnt + '/' + st.goal;
  }
  $('streakCard').addEventListener('click', function () { var n = new Date(); calM = { y: n.getFullYear(), m: n.getMonth() }; selDay = null; setTab('p'); });
  var calM = { y: new Date().getFullYear(), m: new Date().getMonth() }, selDay = null;

  /* ---------- Registro de peso y repeticiones + gráfica PR ---------- */
  var logEx = null, logCloseT = null;
  function keyOf(x) { return x.w * 1000 + x.r; }
  function bestOf(a) { var b = null; (a || []).forEach(function (x) { if (!b || keyOf(x) > keyOf(b)) b = x; }); return b; }
  function fmtSet(x) { return (x.w > 0 ? String(x.w).replace('.', ',') + ' kg × ' : 'Peso corporal × ') + x.r; }
  function openLog() {
    var e = cur(); if (!e || !e.ex) return;
    clearTimeout(logCloseT); pauseForModal();
    logEx = e.ex;
    var a = st.logs[logEx] || [], last = a[a.length - 1], best = bestOf(a), hasW = usesWeight(logEx);
    $('logTitle').textContent = exName(logEx);
    $('logInfo').innerHTML = last ? 'Última vez: <b>' + fmtSet(last) + '</b><br>Récord: <b>' + fmtSet(best) + '</b>' : 'Primer registro de este ejercicio.';
    $('logWeightRow').hidden = !hasW;
    var wc = $('wChips');
    if (hasW && st.eq.dumbbells && st.plates.length) {
      var combos = plateCombos();
      wc.innerHTML = combos.map(function (w) { return '<button type="button" data-wc="' + w + '">' + w + ' kg</button>'; }).join('');
      wc.hidden = !combos.length;
    } else { wc.hidden = true; wc.innerHTML = ''; }
    $('lw').value = hasW && last ? last.w : 0; $('lr').value = last ? last.r : 10;
    $('logMsg').textContent = ''; $('logSave').disabled = false;
    $('logModal').hidden = false;
  }
  function closeLog() { clearTimeout(logCloseT); $('logModal').hidden = true; resumeFromModal(); }
  function stepIn(id, d, mn, mx, dec) {
    var v = parseFloat(String($(id).value).replace(',', '.')); if (isNaN(v)) v = 0;
    v = clamp(Math.round((v + d) * 10) / 10, mn, mx); $(id).value = dec ? v : Math.round(v);
  }
  $('wChips').addEventListener('click', function (e) { var b = e.target.closest('[data-wc]'); if (b) $('lw').value = b.getAttribute('data-wc'); });
  $('lwM').addEventListener('click', function () { stepIn('lw', -0.5, 0, 500, 1); });
  $('lwP').addEventListener('click', function () { stepIn('lw', 0.5, 0, 500, 1); });
  $('lrM').addEventListener('click', function () { stepIn('lr', -1, 1, 999, 0); });
  $('lrP').addEventListener('click', function () { stepIn('lr', 1, 1, 999, 0); });
  $('logBtn').addEventListener('click', openLog);
  $('logClose').addEventListener('click', closeLog);
  $('logModal').addEventListener('click', function (e) { if (e.target === this) closeLog(); });
  $('logSave').addEventListener('click', function () {
    var w = usesWeight(logEx) ? parseFloat(String($('lw').value).replace(',', '.')) : 0, r = parseInt($('lr').value, 10);
    if (isNaN(w) || w < 0 || w > 500 || isNaN(r) || r < 1 || r > 999) { $('logMsg').textContent = 'Revisa peso y repeticiones.'; return; }
    var a = st.logs[logEx] || [], prev = bestOf(a), x = { d: dkey(new Date()), w: Math.round(w * 10) / 10, r: r, t: Date.now() };
    a.push(x); st.logs[logEx] = a.slice(-300); save();
    var pr = prev && keyOf(x) > keyOf(prev);
    if (pr && sessPR.indexOf(exName(logEx)) < 0) sessPR.push(exName(logEx));
    $('logMsg').textContent = pr ? '🏆 ¡Nuevo récord! ' + fmtSet(x) : 'Guardado ✓ ' + fmtSet(x);
    $('logSave').disabled = true; $('logBtn').textContent = '✓ Registrado';
    logCloseT = setTimeout(closeLog, pr ? 1600 : 900);
  });

  function paintPR() {
    var ids = Object.keys(st.logs).filter(function (k) { return FIG.byId[k] && st.logs[k].length; });
    ids.sort(function (a, b) { return st.logs[b][st.logs[b].length - 1].t - st.logs[a][st.logs[a].length - 1].t; });
    $('hsPR').innerHTML = ids.length ? ids.slice(0, 40).map(function (k) {
      var b = bestOf(st.logs[k]);
      return '<button class="pr" type="button" data-prid="' + k + '"><b>' + esc(exName(k)) + '</b><span>🏆 ' + esc(fmtSet(b)) + '<br>' + st.logs[k].length + (st.logs[k].length === 1 ? ' serie' : ' series') + '</span></button>';
    }).join('') : '<div class="none">Aún no hay registros. En el entreno toca «Registrar peso y reps».</div>';
  }
  function openPRChart(id) {
    var a = (st.logs[id] || []).slice(-16); if (!a.length) return;
    $('prTitle').textContent = exName(id);
    var useW = a.some(function (x) { return x.w > 0; });
    var vals = a.map(function (x) { return useW ? x.w : x.r; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var span = Math.max(1, mx - mn), W = 300, H = 100, padX = 14, padY = 14;
    var pts = vals.map(function (v, i) {
      var x = vals.length === 1 ? W / 2 : padX + (i / (vals.length - 1)) * (W - padX * 2);
      var y = H - padY - ((v - mn) / span) * (H - padY * 2);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    var line = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    var dots = pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#ff5a1f"/>'; }).join('');
    $('prSvg').innerHTML = '<polyline points="' + line + '" fill="none" stroke="#ff5a1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + dots;
    $('prSub').textContent = (useW ? 'Peso máximo: ' + mx + ' kg' : 'Máximo: ' + mx + ' reps') + ' · Últimas ' + a.length + ' series';
    $('prList').innerHTML = a.slice().reverse().slice(0, 6).map(function (x) {
      return '<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #fff1;font-size:0.88rem"><span>' + x.d + '</span><b>' + esc(fmtSet(x)) + '</b></div>';
    }).join('');
    $('prModal').hidden = false;
  }
  $('hsPR').addEventListener('click', function (e) { var b = e.target.closest('[data-prid]'); if (b && requirePro('Gráficas de progresión PR')) openPRChart(b.getAttribute('data-prid')); });
  $('prClose').addEventListener('click', function () { $('prModal').hidden = true; });
  $('prModal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });

  function paintCalDetail() {
    var box = $('calDetail'); if (!box) return;
    if (!selDay || !st.hist[selDay]) { box.hidden = true; return; }
    var h = st.hist[selDay], list = Array.isArray(h.list) ? h.list : [];
    var items = list.length ? '<ul style="margin:6px 0 0;padding-left:18px">' + list.map(function (x) { return '<li>' + esc(x.name) + ' (' + x.min + ' min' + (x.rpe ? ' · ' + esc(x.rpe) : '') + ')</li>'; }).join('') + '</ul>' : '';
    box.innerHTML = '<b>' + selDay + '</b> · ' + h.n + (h.n === 1 ? ' entreno' : ' entrenos') + ' · ' + Math.round(h.sec / 60) + ' min' + items;
    box.hidden = false;
  }
  function paintHist() {
    paintPR();
    $('hsStreak').innerHTML = streakHTML(true); paintGoal();
    $('calTitle').textContent = MESES[calM.m] + ' ' + calM.y;
    var first = new Date(calM.y, calM.m, 1), nd = new Date(calM.y, calM.m + 1, 0).getDate(), off = (first.getDay() + 6) % 7, today = dkey(new Date());
    var h = DIAS.map(function (d) { return '<i class="h">' + d + '</i>'; }).join('') + new Array(off + 1).join('<i class="e"></i>');
    var ent = 0, sec = 0, act = 0;
    for (var d = 1; d <= nd; d++) {
      var k = calM.y + '-' + pad(calM.m + 1) + '-' + pad(d), e = st.hist[k];
      if (e) { ent += e.n; sec += e.sec; act++; }
      h += '<button type="button" data-day="' + k + '" class="cd ' + (e ? 'on ' : '') + (k === today ? 't ' : '') + (k === selDay ? 'sel' : '') + '">' + d + '</button>';
    }
    $('cal').innerHTML = h;
    paintCalDetail();
    $('hsStats').innerHTML = '<div><span class="k">Entrenos</span><b>' + ent + '</b></div><div><span class="k">Minutos</span><b>' + Math.round(sec / 60) + '</b></div><div><span class="k">Días activos</span><b>' + act + '</b></div>';
    var ws = weekStart(new Date()), mins = [], lbl = [];
    for (var w = 3; w >= 0; w--) {
      var tot = 0;
      for (var i = 0; i < 7; i++) { var dd = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() - w * 7 + i), e2 = st.hist[dkey(dd)]; if (e2) tot += e2.sec; }
      mins.push(Math.round(tot / 60)); lbl.push(w === 0 ? 'Esta' : w === 1 ? 'Pasada' : 'Hace ' + w);
    }
    var mx = Math.max.apply(null, mins.concat([1]));
    $('hsBars').innerHTML = mins.map(function (m) { return '<div style="height:' + Math.max(4, Math.round(m / mx * 100)) + '%" title="' + m + ' min"></div>'; }).join('');
    $('hsLbl').innerHTML = lbl.map(function (l, i) { return '<span>' + l + '<br><b>' + mins[i] + ' min</b></span>'; }).join('');
  }
  $('cal').addEventListener('click', function (e) {
    var b = e.target.closest('[data-day]'); if (!b) return;
    var k = b.getAttribute('data-day');
    selDay = st.hist[k] ? (selDay === k ? null : k) : null;
    paintHist();
  });
  $('calPrev').addEventListener('click', function () { calM.m--; if (calM.m < 0) { calM.m = 11; calM.y--; } selDay = null; paintHist(); });
  $('calNext').addEventListener('click', function () { calM.m++; if (calM.m > 11) { calM.m = 0; calM.y++; } selDay = null; paintHist(); });

  /* ---------- Meta semanal y respaldo ---------- */
  function paintGoal() { $('goalV').textContent = st.goal + (st.goal === 1 ? ' día' : ' días'); }
  $('goalM').addEventListener('click', function () { st.goal = clamp(st.goal - 1, 1, 7); save(); paintGoal(); $('hsStreak').innerHTML = streakHTML(true); });
  $('goalP').addEventListener('click', function () { st.goal = clamp(st.goal + 1, 1, 7); save(); paintGoal(); $('hsStreak').innerHTML = streakHTML(true); });
  $('bkOut').addEventListener('click', function () {
    if (!requirePro('Exportar respaldo JSON')) return;
    try {
      var data = { app: 'loch-fit-pro', v: 3, fecha: dkey(new Date()), hist: st.hist, routines: st.routines, custom: st.custom, profile: st.profile, goal: st.goal, dur: st.dur, qkMode: st.qkMode, tempo: st.tempo, repVoice: st.repVoice, cfg: st.cfg, logs: st.logs, prog: st.prog, sound: st.sound, voice: st.voice, sex: st.sex, warm: st.warm, stretch: st.stretch, eq: st.eq, plates: st.plates };
      var url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = 'loch-fit-pro-respaldo-' + dkey(new Date()) + '.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      $('bkNote').textContent = 'Respaldo creado.';
    } catch (e) { $('bkNote').textContent = 'No se pudo crear el respaldo.'; }
  });
  $('bkIn').addEventListener('click', function () { if (!requirePro('Importar respaldo JSON')) return; $('bkFile').click(); });
  $('bkFile').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var d = JSON.parse(rd.result);
        if (!d || d.app !== 'loch-fit-pro' || typeof d.hist !== 'object') throw 0;
        Object.keys(d.hist).forEach(function (k) {
          var h = d.hist[k], c = st.hist[k];
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && h && typeof h.n === 'number' && typeof h.sec === 'number') {
            var lst = Array.isArray(h.list) ? h.list : (c && Array.isArray(c.list) ? c.list : []);
            st.hist[k] = c ? { n: Math.max(c.n, h.n), sec: Math.max(c.sec, h.sec), list: lst } : { n: h.n, sec: h.sec, list: lst };
          }
        });
        if (d.logs && typeof d.logs === 'object') Object.keys(d.logs).forEach(function (k) {
          if (!FIG.byId[k]) return;
          var have = {}, cur_ = st.logs[k] || [];
          cur_.forEach(function (x) { have[x.t] = 1; });
          cleanLog(d.logs[k]).forEach(function (x) { if (!have[x.t]) cur_.push(x); });
          cur_.sort(function (p, q) { return p.t - q.t; }); st.logs[k] = cur_.slice(-300);
        });
        if (Array.isArray(d.routines)) st.routines = d.routines.map(sanitize);
        if (d.custom && typeof d.custom === 'object') st.custom = cleanCustom(d.custom);
        if (d.cfg && typeof d.cfg === 'object') Object.keys(st.cfg).forEach(function (k) { if (typeof d.cfg[k] === 'number' && FD[k]) st.cfg[k] = clamp(Math.round(d.cfg[k]), FD[k].min, FD[k].max); });
        if ([10, 20, 30, 45].indexOf(d.dur) >= 0) st.dur = d.dur;
        if (d.qkMode === 'reps' || d.qkMode === 'time') st.qkMode = d.qkMode;
        if (d.tempo === 'slow' || d.tempo === 'norm' || d.tempo === 'fast') st.tempo = d.tempo;
        if (typeof d.repVoice === 'boolean') st.repVoice = d.repVoice;
        if (typeof d.goal === 'number') st.goal = clamp(Math.round(d.goal), 1, 7);
        if (typeof d.sound === 'boolean') st.sound = d.sound;
        if (typeof d.voice === 'boolean') st.voice = d.voice;
        if (d.sex === 'm' || d.sex === 'f') st.sex = d.sex;
        if (typeof d.warm === 'boolean') st.warm = d.warm;
        if (typeof d.stretch === 'boolean') st.stretch = d.stretch;
        if (d.eq && typeof d.eq === 'object') Object.keys(st.eq).forEach(function (k) { if (typeof d.eq[k] === 'boolean') st.eq[k] = d.eq[k]; });
        if (Array.isArray(d.plates)) st.plates = d.plates.filter(function (n) { return typeof n === 'number' && n > 0 && n <= 50; }).slice(0, 20);
        if (d.prog && PROGS[d.prog.id] && /^\d{4}-\d{2}-\d{2}$/.test(d.prog.start || '')) st.prog = { id: d.prog.id, start: d.prog.start, done: (d.prog.done && typeof d.prog.done === 'object') ? d.prog.done : {}, completed: d.prog.completed ? 1 : 0 };
        if (d.profile && typeof d.profile === 'object') st.profile = { name: String(d.profile.name || '').slice(0, 24), goal: String(d.profile.goal || 'Salud y energía'), plan: d.profile.plan === 'pro' ? 'pro' : 'free' };
        save(); paintSetup(); paintVoice(); paintSex(); paintProfile(); paintToday(); paintEq(); paintCustom(); paintHist(); paintGoal(); paintProg();
        $('bkNote').textContent = 'Respaldo importado.';
      } catch (e) { $('bkNote').textContent = 'El archivo no es un respaldo válido.'; }
    };
    rd.readAsText(f); this.value = '';
  });

  /* ---------- Rutina de hoy y paquetes ---------- */
  function stepsMin(arr) {
    var sec = 0;
    arr.forEach(function (x) { sec += (x.work + x.rest) * x.sets; });
    return Math.max(1, Math.round(sec / 60));
  }
  function eqSummary() {
    var names = D.EQ_LIST.filter(function (eq) { return !!st.eq[eq.id]; }).map(function (eq) { return eq.name; });
    if (!names.length) return 'Sin equipo';
    if (names.length <= 2) return names.join(', ');
    return names.slice(0, 2).join(', ') + ' +' + (names.length - 2);
  }
  function paintToday() {
    var pro = isPro();
    $('durs').innerHTML = [10, 20, 30, 45].map(function (m) {
      var lock = !pro && m === 45;
      return '<button class="chip' + (lock ? ' pro-lock' : '') + '" type="button" data-dur="' + m + '" aria-pressed="' + (st.dur === m) + '">' + m + ' min' + (lock ? ' 🔒' : '') + '</button>';
    }).join('');
    if ($('qk-time')) $('qk-time').setAttribute('aria-selected', String(st.qkMode !== 'reps'));
    if ($('qk-reps')) { $('qk-reps').setAttribute('aria-selected', String(st.qkMode === 'reps')); $('qk-reps').textContent = 'Por repeticiones' + (pro ? '' : ' 🔒'); }
    if ($('qkTempoBox')) $('qkTempoBox').hidden = st.qkMode !== 'reps';
    document.querySelectorAll('#qkTempos [data-tempo]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tempo') === st.tempo)); });
    if ($('repVoiceBtn')) {
      $('repVoiceBtn').setAttribute('aria-pressed', String(st.repVoice));
      $('repVoiceBtn').textContent = st.repVoice ? '✓ Conteo por voz: 1, 2, 3...' : 'Conteo por voz: desactivado';
    }
    var r = D.todayRoutine(st.dur, st), seen = {}, uniq = 0;
    r.steps.forEach(function (x) { if (!seen[x.ex]) { seen[x.ex] = 1; uniq++; } });
    var wMin = stepsMin(D.warmSteps(st.dur)), sMin = stepsMin(D.stretchSteps(st.dur));
    $('wsRow').innerHTML =
      '<button class="chip" type="button" data-ws="warm" aria-pressed="' + st.warm + '">' + (st.warm ? '✓ Calentamiento añadido · ' + wMin + ' min' : '+ Añadir calentamiento') + '</button>' +
      '<button class="chip" type="button" data-ws="stretch" aria-pressed="' + st.stretch + '">' + (st.stretch ? '✓ Estiramiento añadido · ' + sMin + ' min' : '+ Añadir estiramiento') + '</button>';
    $('todayList').innerHTML = '<div class="rcard"><div class="rmain"><span class="rname">' + esc(r.name) + '</span><span class="rmeta">' + uniq + (uniq === 1 ? ' ejercicio' : ' ejercicios') + (st.qkMode === 'reps' ? ' · Por reps' : '') + ' · ' + Math.round(totalSec(r) / 60) + ' min</span></div>' +
      '<button class="rplay" type="button" data-today="1" aria-label="Empezar ' + esc(r.name) + '">' + ICON.play + '</button></div>';
    if ($('qkCardMeta')) $('qkCardMeta').textContent = Math.round(totalSec(r) / 60) + ' min · ' + eqSummary() + (st.qkMode === 'reps' ? ' · Por reps' : '');
  }
  $('qkModes').addEventListener('click', function (e) {
    var b = e.target.closest('[data-qkm]'); if (!b) return;
    var m = b.getAttribute('data-qkm');
    if (m === 'reps' && !requirePro('Modo por repeticiones')) return;
    st.qkMode = m; save(); paintToday();
  });
  $('qkTempos').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tempo]'); if (!b) return;
    st.tempo = b.getAttribute('data-tempo'); save(); paintToday();
  });
  $('repVoiceBtn').addEventListener('click', function () {
    st.repVoice = !st.repVoice; save(); paintToday();
  });
  function paintPacks() {
    if ($('caliCardMeta')) $('caliCardMeta').textContent = 'Peso corporal, 3 rondas · ' + Math.round(totalSec(D.packR('cali')) / 60) + ' min';
    if ($('boxCardMeta')) $('boxCardMeta').textContent = 'Golpes en el aire, 3 rondas · ' + Math.round(totalSec(D.packR('box')) / 60) + ' min';
  }
  $('openQuick').addEventListener('click', function () { show('quick'); });
  $('qkBack').addEventListener('click', function () { show('setup'); });
  $('packCali').addEventListener('click', function () { begin(D.packR('cali'), 'setup'); });
  $('packBox').addEventListener('click', function () { begin(D.packR('box'), 'setup'); });
  $('wsRow').addEventListener('click', function (e) { var b = e.target.closest('[data-ws]'); if (!b) return; var k = b.getAttribute('data-ws'); st[k] = !st[k]; save(); paintToday(); });

  /* ---------- Programas de varias semanas ---------- */
  function progWeek() { return Math.floor((dnum(new Date()) - knum(st.prog.start)) / 7) + 1; }
  function progRoutine(pid, wk, dow) {
    var P = PROGS[pid], d = P.days[dow]; if (!d) return null;
    var w = Math.min(wk, P.weeks) - 1, work = d.light ? 40 : 35 + 5 * w, rest = d.light ? 20 : Math.max(10, 25 - 5 * w), rounds = d.light ? 2 : [2, 3, 3, 4][w] || 3;
    var steps = st.warm ? D.warmSteps(10).slice() : [], i;
    for (i = 0; i < rounds; i++) d.ex.forEach(function (e) { steps.push({ ex: e, work: work, rest: rest, sets: 1 }); });
    if (st.stretch) steps = steps.concat(D.stretchSteps(10));
    return { id: 'prog-' + pid, prog: true, name: P.name + ' · S' + (w + 1) + ' ' + d.n, prep: 5, rounds: 1, pre: 0, steps: steps };
  }
  function paintProg() {
    var box = $('progBox'), h = '';
    if (!st.prog || !PROGS[st.prog.id]) {
      Object.keys(PROGS).forEach(function (k) {
        h += '<div class="rcard"><div class="rmain"><span class="rname">' + PROGS[k].name + '</span><span class="rmeta">' + PROGS[k].sub + '</span></div><button class="rplay" type="button" data-pstart="' + k + '" aria-label="Empezar programa ' + PROGS[k].name + '">' + ICON.play + '</button></div>';
      });
      box.innerHTML = h; return;
    }
    var P = PROGS[st.prog.id], wk = progWeek(), total = P.weeks * 6, nd = Object.keys(st.prog.done).length;
    if (st.prog.completed || wk > P.weeks) {
      box.innerHTML = '<div class="rcard"><div class="rmain"><span class="rname">¡Programa completado! 🎉</span><span class="rmeta">' + P.name + ' · ' + nd + ' de ' + total + ' días</span></div></div>' +
        '<div class="durs"><button class="chip" type="button" data-pstart="' + st.prog.id + '">Repetir programa</button><button class="chip" type="button" data-pquit="1">Cerrar programa</button></div>';
      return;
    }
    var dow = new Date().getDay(), r = progRoutine(st.prog.id, wk, dow), ws = weekStart(new Date()), line = '';
    for (var q = 0; q < 7; q++) {
      var dd = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + q), dw = dd.getDay(), k = dkey(dd), on = st.prog.done[k];
      line += '<span class="chip" style="min-width:0;padding:0 10px;white-space:nowrap" aria-pressed="' + (dw === dow) + '">' + 'DLMXJVS'.charAt(dw) + (on ? ' ✓' : P.days[dw] ? '' : ' ·') + '</span>';
    }
    var doneToday = !!st.prog.done[dkey(new Date())];
    h += '<div class="rcard"><div class="rmain"><span class="rname">' + P.name + ' · Semana ' + wk + ' de ' + P.weeks + '</span><span class="rmeta">' + nd + ' de ' + total + ' días hechos' + (doneToday ? ' · hoy listo ✓' : '') + '</span></div></div>';
    h += '<div class="durs" aria-label="Semana">' + line + '</div>';
    if (r) h += '<div class="rcard"><div class="rmain"><span class="rname">Hoy · ' + esc(P.days[dow].n) + '</span><span class="rmeta">' + Math.round(totalSec(r) / 60) + ' min · ' + P.days[dow].ex.length + ' ejercicios</span></div><button class="rplay" type="button" data-pgo="1" aria-label="Empezar sesión del programa">' + ICON.play + '</button></div>';
    else h += '<div class="rcard"><div class="rmain"><span class="rname">Hoy descansas</span><span class="rmeta">Un estiramiento suave ayuda</span></div><button class="rplay" type="button" data-solo="str" aria-label="Estirar">' + ICON.play + '</button></div>';
    h += '<div class="durs"><button class="chip" type="button" data-pquit="1">Dejar programa</button></div>';
    box.innerHTML = h;
  }
  var pqTimer = null;
  $('progBox').addEventListener('click', function (e) {
    var a = e.target.closest('[data-pstart]'), g = e.target.closest('[data-pgo]'), qt = e.target.closest('[data-pquit]'), so = e.target.closest('[data-solo]');
    if (a) { if (!requirePro('Programas de 4 semanas')) return; st.prog = { id: a.getAttribute('data-pstart'), start: dkey(new Date()), done: {} }; save(); paintProg(); return; }
    if (g) { if (!requirePro('Programas de 4 semanas')) return; var r = progRoutine(st.prog.id, progWeek(), new Date().getDay()); if (r) begin(r, 'setup'); return; }
    if (so) { begin(soloR(so.getAttribute('data-solo') === 'warm' ? 'warm' : 'str'), 'setup'); return; }
    if (qt) {
      if (qt.getAttribute('data-armed')) { clearTimeout(pqTimer); st.prog = null; save(); paintProg(); return; }
      qt.setAttribute('data-armed', '1'); qt.textContent = '¿Seguro? Se pierde el avance';
      pqTimer = setTimeout(paintProg, 3500);
    }
  });

  function soloR(kind) {
    if (kind === 'warm') return { id: 'solo-warm', name: 'Calentamiento', prep: 5, rounds: 1, steps: D.warmSteps(20) };
    return { id: 'solo-str', name: 'Estiramiento', prep: 5, rounds: 1, steps: D.stretchSteps(20) };
  }
  $('soloRow').addEventListener('click', function (e) { var b = e.target.closest('[data-solo]'); if (b) begin(soloR(b.getAttribute('data-solo')), 'setup'); });
  $('durs').addEventListener('click', function (e) { var b = e.target.closest('[data-dur]'); if (!b) return; var d = +b.getAttribute('data-dur'); if (d === 45 && !requirePro('Sesiones de 45 min')) return; st.dur = d; save(); paintToday(); });
  $('todayList').addEventListener('click', function (e) { if (e.target.closest('[data-today]')) begin(D.todayRoutine(st.dur, st), 'quick'); });
  $('qkStart').addEventListener('click', function () { begin(D.todayRoutine(st.dur, st), 'quick'); });

  function checkShareHash() {
    if (!location.hash || location.hash.indexOf('#r=') !== 0) return;
    try {
      var raw = decodeURIComponent(escape(atob(location.hash.slice(3))));
      var r = sanitize(JSON.parse(raw));
      if (r && r.steps.length) {
        r.id = 'r' + Date.now().toString(36);
        st.routines.push(r); save();
        history.replaceState(null, '', location.pathname + location.search);
        openEditor(r);
      }
    } catch (e) {}
  }

  function isPro() { return !!(st.profile && st.profile.plan === 'pro'); }
  function requirePro(feat) {
    if (isPro()) return true;
    pauseForModal();
    var p = st.profile || { name: '', goal: 'Salud y energía', plan: 'free' };
    $('profName').value = p.name || '';
    $('profGoal').value = p.goal || 'Salud y energía';
    if ($('profBanner')) { $('profBanner').textContent = '🔒 ' + feat + ' es parte de LOCH Fit PRO. Toca el botón de abajo para activarlo.'; $('profBanner').hidden = false; }
    paintProfile();
    $('profileModal').hidden = false;
    return false;
  }
  function refreshAllPlanUI() {
    paintProfile(); paintSetup(); paintToday(); paintEq(); paintCustom(); paintProg(); paintRoutines(); paintHist(); setRsub(st.rsub);
  }
  function paintProfile() {
    var p = st.profile || { name: '', goal: 'Salud y energía', plan: 'free' };
    if ($('heroSub')) $('heroSub').textContent = p.name ? ('Hola, ' + p.name + ' · Elige cómo entrenar hoy') : 'Elige cómo quieres entrenar hoy';
    if ($('profPlan')) {
      $('profPlan').textContent = p.plan === 'pro' ? '✓ PRO activo (volver a Gratis)' : 'Gratis (activar PRO)';
      $('profPlan').classList.toggle('active', p.plan === 'pro');
    }
  }
  $('profileBtn').addEventListener('click', function () {
    var p = st.profile || { name: '', goal: 'Salud y energía', plan: 'free' };
    $('profName').value = p.name || '';
    $('profGoal').value = p.goal || 'Salud y energía';
    if ($('profBanner')) $('profBanner').hidden = true;
    paintProfile();
    $('profileModal').hidden = false;
  });
  $('profPlan').addEventListener('click', function () {
    st.profile.plan = st.profile.plan === 'pro' ? 'free' : 'pro';
    if ($('profBanner') && isPro()) $('profBanner').hidden = true;
    save(); refreshAllPlanUI();
  });
  $('profSave').addEventListener('click', function () {
    st.profile.name = $('profName').value.trim().slice(0, 24);
    st.profile.goal = $('profGoal').value;
    save(); paintProfile(); $('profileModal').hidden = true; resumeFromModal();
  });
  $('profClose').addEventListener('click', function () { $('profileModal').hidden = true; resumeFromModal(); });
  $('profileModal').addEventListener('click', function (e) { if (e.target === this) { this.hidden = true; resumeFromModal(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('tipModal').hidden) closeTip();
    else if (!$('logModal').hidden) closeLog();
    else if (!$('prevModal').hidden) closePreview();
    else if (!$('prModal').hidden) $('prModal').hidden = true;
    else if (!$('profileModal').hidden) { $('profileModal').hidden = true; resumeFromModal(); }
  });

  paintSetup(); paintSex(); paintProfile(); paintRoutines(); paintStreak(); paintToday(); paintPacks(); paintProg(); paintEq(); paintHist(); paintResume(); setRsub(st.rsub); setTab(st.tab);
  checkShareHash();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
