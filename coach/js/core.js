/* Coach core: topics, storage, helpers, marking. Classic script, global C. */
(function () {
  'use strict';
  var C = (window.C = window.C || {});

  C.SUBJECTS = {
    biology: { name: 'Biology', zh: '生物', code: '0610', accent: '#2f6f56' },
    chemistry: { name: 'Chemistry', zh: '化学', code: '0620', accent: '#a2541f' },
    physics: { name: 'Physics', zh: '物理', code: '0625', accent: '#2c4f8f' }
  };

  C.TOPICS = {
    biology: [
      ['1', 'Characteristics and classification'], ['2', 'Organisation of the organism'],
      ['3', 'Movement into and out of cells'], ['4', 'Biological molecules'], ['5', 'Enzymes'],
      ['6', 'Plant nutrition'], ['7', 'Human nutrition'], ['8', 'Transport in plants'],
      ['9', 'Transport in animals'], ['10', 'Diseases and immunity'], ['11', 'Gas exchange in humans'],
      ['12', 'Respiration'], ['13', 'Excretion in humans'], ['14', 'Coordination and response'],
      ['15', 'Drugs'], ['16', 'Reproduction'], ['17', 'Inheritance'], ['18', 'Variation and selection'],
      ['19', 'Organisms and their environment'], ['20', 'Human influences on ecosystems'],
      ['21', 'Biotechnology and genetic modification']
    ],
    chemistry: [
      ['1', 'States of matter'], ['2', 'Atoms, elements and compounds'], ['3', 'Stoichiometry'],
      ['4', 'Electrochemistry'], ['5', 'Chemical energetics'], ['6', 'Chemical reactions'],
      ['7', 'Acids, bases and salts'], ['8', 'The Periodic Table'], ['9', 'Metals'],
      ['10', 'Chemistry of the environment'], ['11', 'Organic chemistry'],
      ['12', 'Experimental techniques and analysis']
    ],
    physics: [
      ['1', 'Motion, forces and energy'], ['2', 'Thermal physics'], ['3', 'Waves'],
      ['4', 'Electricity and magnetism'], ['5', 'Nuclear physics'], ['6', 'Space physics']
    ]
  };
  C.topicName = function (s, t) {
    var l = C.TOPICS[s] || [];
    for (var i = 0; i < l.length; i++) if (l[i][0] === String(t)) return l[i][1];
    return 'Topic ' + t;
  };

  C.TIERS = { 1: 'Core', 2: 'Extended', 3: 'A* stretch' };

  /* ---------- storage ---------- */
  var KEY = 'coach-v1';
  var blank = function () {
    return { log: [], errors: {}, papers: {}, days: {}, settings: { timer: false, speak: true, hints: true }, created: Date.now() };
  };
  C.load = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var d = JSON.parse(raw), b = blank();
      for (var k in b) if (d[k] === undefined) d[k] = b[k];
      for (var k2 in b.settings) if (d.settings[k2] === undefined) d.settings[k2] = b.settings[k2];
      return d;
    } catch (e) { return blank(); }
  };
  C.state = C.load();
  C.save = function () {
    try {
      if (C.state.log.length > 4000) C.state.log = C.state.log.slice(-4000);
      localStorage.setItem(KEY, JSON.stringify(C.state));
    } catch (e) {}
  };
  C.daybook = function () {
    try { return JSON.parse(localStorage.getItem('daybook-progress-v1') || 'null'); } catch (e) { return null; }
  };

  /* ---------- dates ---------- */
  C.today = function (d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };
  C.addDays = function (iso, n) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return C.today(d);
  };
  C.examDate = function () {
    var db = C.daybook();
    return (db && db.examDate) || '2027-04-26';
  };
  C.daysTo = function (iso) {
    var p = iso.split('-'), t = new Date(+p[0], +p[1] - 1, +p[2]);
    return Math.floor((t - new Date()) / 86400000);
  };

  /* ---------- random ---------- */
  C.rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  C.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  C.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  C.step = function (a, b, s) { return a + s * C.rnd(0, Math.round((b - a) / s)); };
  /* round to n significant figures, return number */
  C.sf = function (x, n) {
    if (x === 0) return 0;
    var p = Math.pow(10, n - Math.ceil(Math.log10(Math.abs(x))));
    return Math.round(x * p) / p;
  };
  C.fmt = function (x, n) {
    n = n || 3;
    var v = C.sf(x, n);
    var s = String(v);
    if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-3 && v !== 0)) s = v.toExponential(n - 1).replace('e+', ' × 10^').replace('e', ' × 10^');
    return s;
  };

  /* ---------- escaping and glossary rendering ---------- */
  C.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };
  /* text may use ^ for superscript groups like cm^3 and _ for subscripts like H_2O */
  C.rich = function (s) {
    var h = C.esc(s);
    h = h.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^(-?[0-9]+[+-]?|[+-])/g, '<sup>$1</sup>');
    h = h.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/([A-Za-z)\]])_([0-9]+)/g, '$1<sub>$2</sub>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    return h;
  };
  var glossRe = null;
  C.glossed = function (s) {
    var h = C.rich(s);
    var G = C.GLOSS || {};
    if (!glossRe) {
      var keys = Object.keys(G).sort(function (a, b) { return b.length - a.length; });
      if (!keys.length) return h;
      glossRe = new RegExp('\\b(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\b', 'gi');
    }
    var seen = {};
    /* do not touch inside tags */
    return h.split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') return part;
      return part.replace(glossRe, function (m) {
        var k = m.toLowerCase();
        if (seen[k]) return m;
        seen[k] = 1;
        var zh = G[k] || G[m];
        if (!zh) return m;
        return '<button type="button" class="term" data-zh="' + C.esc(zh) + '" data-en="' + C.esc(m) + '">' + m + '</button>';
      });
    }).join('');
  };

  /* ---------- marking ---------- */
  var SUBS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁺': '+', '⁻': '-', '÷': '/', '−': '-', '–': '-', '×': ' x ', 'µ': 'u', '→': ' -> ' };
  C.charmap = function (s) { return String(s || '').toLowerCase().replace(/[₀-₉⁰¹²³⁴⁺⁻÷−–×µ→]/g, function (c) { return SUBS[c] || c; }).replace(/[’']/g, "'"); };
  C.norm = function (s) {
    return ' ' + C.charmap(s).replace(/[^a-z0-9.%+\-'/=:<> ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  };
  /* point: {t: text shown, k: [alternative, ...]} each alternative is a string of words joined by '+', all required; a word may end with * for prefix */
  function altHit(answer, alt) {
    var words = alt.split('+');
    for (var i = 0; i < words.length; i++) {
      var w = C.charmap(words[i]).trim().replace(/\s+/g, ' ');
      if (!w) continue;
      if (w.charAt(0) === '!') { if (answer.indexOf(w.slice(1)) >= 0) return false; continue; }
      var star = w.slice(-1) === '*';
      var core = star ? w.slice(0, -1) : w;
      var body = core.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*/g, '[a-z]*');
      var re = new RegExp('[^a-z0-9]' + body + (star ? '' : "(s|es|'s|d|ed)?[^a-z0-9]"));
      if (!re.test(answer)) return false;
    }
    return true;
  }
  var STOP = ' that this with from have they their there then than when what which into onto also only each will would should could about because while where these those been being were does done more most less such some many much very must make made used uses using give gives given show shows shown other same both between after before over under your them it\'s its the and for are was not but can use per one two three four five '.split(' ');
  function fuzzyHit(a, text) {
    var words = C.norm(text).trim().split(' ').filter(function (w) { return (w.length >= 4 || /\d/.test(w)) && STOP.indexOf(w) < 0; });
    if (!words.length) return false;
    var hit = 0;
    words.forEach(function (w) {
      if (/\d/.test(w)) { if (a.indexOf(' ' + w.replace(/[.,]$/, '')) >= 0) hit++; return; }
      var stem = w.length > 6 ? w.slice(0, Math.max(5, w.length - 3)) : w.replace(/(es|s|ed|ing)$/, '');
      if (a.indexOf(' ' + stem) >= 0 || a.indexOf(stem) >= 0 && stem.length >= 6) hit++;
    });
    return hit / words.length >= 0.6;
  }
  C.markText = function (answer, points, max) {
    var a = C.norm(answer);
    var res = points.map(function (p) {
      var hit = p.k ? p.k.some(function (alt) { return altHit(a, alt); }) : fuzzyHit(a, p.t);
      return { t: p.t, hit: hit };
    });
    var got = res.filter(function (r) { return r.hit; }).length;
    return { got: Math.min(got, max || points.length), res: res };
  };

  /* vague words: pattern -> advice */
  C.VAGUE = [
    [/\b(dies|died|die|killed)\b/i, 'Enzymes and proteins are not alive. Write "denatured" (the active site changes shape).', 'enzyme|protein|active site|temperature'],
    [/\bgoes? up\b|\bgo up\b/i, 'Write "increases" or "rises", and say by how much if a value is given.'],
    [/\bgoes? down\b|\bgo down\b/i, 'Write "decreases" or "falls", and quote the numbers.'],
    [/\b(makes?|made|creates?|produces?) (energy|heat)\b/i, 'Energy is never made. Write "releases energy" (respiration) or "transfers energy".'],
    [/\bgerms?\b/i, 'Write "pathogens" or name the type: bacteria, viruses, fungi.'],
    [/\bfood\b/i, 'Name the nutrient or substance: glucose, starch, protein, amino acids, sucrose.', null, 'biology'],
    [/\bheat\b(?! capacity| energy| exchanger)/i, 'In Physics, say "thermal energy" or "energy transferred by heating".', null, 'physics'],
    [/\belectricity\b/i, 'Say "current", "charge", "voltage (p.d.)" or "electrical energy". "Electricity" scores nothing.', null, 'physics'],
    [/\bamount\b/i, 'Name the quantity: mass, volume, concentration, number of moles, number of particles.'],
    [/\bantibodies (kill|eat|destroy)\b/i, 'Antibodies bind to antigens and mark pathogens. Phagocytes engulf and digest them.'],
    [/\bbreath(e|ing)? (in|out)? ?oxygen to make energy\b|\bbreathing is respiration\b/i, 'Breathing is ventilation. Respiration is a chemical reaction in cells that releases energy.'],
    [/\bweight\b/i, 'Check: weight is a force in N. Mass is in kg. Use the right one.', null, 'physics'],
    [/\bit\b/i, 'Check every "it". Name the thing: "the enzyme", "the current", "the solution".', 'soft'],
    [/\bthings?\b|\bstuff\b/i, 'Name the particle or substance: atoms, ions, molecules, electrons, cells.'],
    [/\bmore (faster|quicker)\b/i, 'Write "faster", or "the rate increases".'],
    [/\bmolecules? of (sodium|magnesium|iron|copper|zinc|calcium) chloride\b|\bionic molecule/i, 'Ionic compounds are a lattice of ions, not molecules.'],
    [/\bsound travels? in (a )?vacuum\b/i, 'Sound cannot travel in a vacuum. It needs a medium.'],
    [/\bparticles (expand|get bigger|melt)\b/i, 'Particles do not expand or melt. They move faster or further apart.'],
    [/\bcold (moves|flows|goes)\b/i, 'Cold does not flow. Thermal energy moves from hotter to colder.']
  ];
  C.vagueCheck = function (answer, subject) {
    var out = [];
    C.VAGUE.forEach(function (v) {
      if (v[3] && subject && v[3] !== subject) return;
      if (v[2] === 'soft') {
        var n = (String(answer).match(/\bit\b/gi) || []).length;
        if (n >= 3) out.push(v[1]);
        return;
      }
      if (v[0].test(answer)) {
        if (v[2] && v[2] !== 'soft' && !new RegExp(v[2], 'i').test(answer)) return;
        out.push(v[1]);
      }
    });
    return out;
  };

  /* numeric check: tolerance relative 2% by default, or abs tol */
  C.parseNum = function (s) {
    if (s === null || s === undefined) return NaN;
    var t = String(s).replace(/,/g, '').replace(/×\s*10\^?\s*/g, 'e').replace(/x\s*10\^\s*/gi, 'e').replace(/\s+/g, '');
    var m = t.match(/-?\d*\.?\d+(e-?\d+)?/i);
    return m ? parseFloat(m[0]) : NaN;
  };
  C.numOk = function (given, ans, tol) {
    var g = C.parseNum(given);
    if (isNaN(g)) return false;
    if (tol && tol.abs !== undefined) return Math.abs(g - ans) <= tol.abs + 1e-9;
    var rel = (tol && tol.rel) || 0.02;
    if (ans === 0) return Math.abs(g) < 1e-9;
    return Math.abs(g - ans) / Math.abs(ans) <= rel;
  };

  /* ---------- logging, streaks, spaced errors ---------- */
  C.record = function (q, got, max, given, reason) {
    var st = C.state;
    var now = Date.now();
    st.log.push({ at: now, id: q.id, g: q.gen || null, s: q.s, t: String(q.t), tier: q.tier || 1, got: got, max: max, cmd: q.cmd || '', why: got < max ? (reason || null) : null, ex: q.exam || null });
    var d = C.today();
    st.days[d] = (st.days[d] || 0) + 1;
    var key = q.gen ? 'g:' + q.gen : q.id;
    var e = st.errors[key];
    var full = got >= max;
    if (!full) {
      st.errors[key] = {
        key: key, s: q.s, t: String(q.t), gen: q.gen || null, id: q.id, snap: q.gen ? q : null,
        title: (q.q || '').slice(0, 140), given: String(given || '').slice(0, 300),
        why: reason || (e && e.why) || null, box: 0, streak: 0, added: e ? e.added : now, wrong: (e ? e.wrong : 0) + 1, last: now,
        due: C.addDays(d, 1)
      };
    } else if (e) {
      e.streak += 1;
      e.box = Math.min(e.box + 1, 3);
      e.last = now;
      var gaps = [1, 3, 7, 14];
      e.due = C.addDays(d, gaps[e.box]);
      if (e.streak >= 3) { delete st.errors[key]; st.cleared = (st.cleared || 0) + 1; st.clearedLog = (st.clearedLog || []).concat([{ at: now, s: e.s, t: e.t }]).slice(-300); }
    }
    C.save();
  };
  C.setReason = function (q, reason) {
    for (var i = C.state.log.length - 1; i >= 0; i--) if (C.state.log[i].id === q.id) { C.state.log[i].why = reason; break; }
    var e = C.state.errors[q.gen ? 'g:' + q.gen : q.id]; if (e) e.why = reason;
    C.save();
  };
  C.reasonCounts = function (since) {
    var out = {};
    C.state.log.forEach(function (l) { if (l.why && (!since || l.at >= since)) out[l.why] = (out[l.why] || 0) + 1; });
    return out;
  };
  C.dueErrors = function () {
    var d = C.today();
    return Object.keys(C.state.errors).map(function (k) { return C.state.errors[k]; })
      .filter(function (e) { return e.due <= d; })
      .sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  };
  C.streak = function () {
    var n = 0, d = C.today();
    if (!C.state.days[d]) d = C.addDays(d, -1);
    while (C.state.days[d]) { n++; d = C.addDays(d, -1); }
    return n;
  };

  /* accuracy per topic from coach log (last 30 attempts per topic) plus Daybook topic practice */
  C.topicStats = function (s) {
    var out = {};
    C.TOPICS[s].forEach(function (t) { out[t[0]] = { got: 0, max: 0, n: 0, db: null, dbMistakes: 0 }; });
    var per = {};
    C.state.log.forEach(function (l) { if (l.s === s) (per[l.t] = per[l.t] || []).push(l); });
    Object.keys(per).forEach(function (t) {
      if (!out[t]) return;
      per[t].slice(-30).forEach(function (l) { out[t].got += l.got; out[t].max += l.max; out[t].n++; });
    });
    var db = C.daybook();
    if (db) {
      var tp = db.topicPractice || {};
      Object.keys(tp).forEach(function (k) {
        var m = k.match(/(biology|chemistry|physics)\D+(\d+)/);
        if (m && m[1] === s && out[m[2]] && tp[k] && tp[k].possible) {
          out[m[2]].db = tp[k].earned / tp[k].possible;
        }
      });
      (db.mistakes || []).forEach(function (m) { if (m.subject === s && out[String(m.topic)]) out[String(m.topic)].dbMistakes++; });
    }
    Object.keys(out).forEach(function (t) {
      var o = out[t];
      var r = o.max ? o.got / o.max : null;
      if (r !== null && o.db !== null) r = (r * o.max + o.db * 6) / (o.max + 6);
      else if (r === null) r = o.db;
      o.ratio = r;
    });
    return out;
  };
  C.weakest = function (n) {
    var all = [];
    Object.keys(C.SUBJECTS).forEach(function (s) {
      var st = C.topicStats(s);
      Object.keys(st).forEach(function (t) {
        var o = st[t];
        var errs = Object.keys(C.state.errors).filter(function (k) { var e = C.state.errors[k]; return e.s === s && e.t === t; }).length;
        if (o.ratio !== null || errs || o.dbMistakes) all.push({ s: s, t: t, ratio: o.ratio === null ? 0.5 : o.ratio, errs: errs + o.dbMistakes, n: o.n });
      });
    });
    all.sort(function (a, b) { return (a.ratio - a.errs * 0.04) - (b.ratio - b.errs * 0.04); });
    return all.slice(0, n || 5);
  };

  /* ---------- speech ---------- */
  C.speak = function (text) {
    try {
      if (!window.speechSynthesis) return false;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/\^|_/g, ''));
      u.lang = 'en-GB';
      u.rate = 0.92;
      var vs = speechSynthesis.getVoices().filter(function (v) { return /^en(-|_)GB/i.test(v.lang); });
      if (vs.length) u.voice = vs[0];
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  };
})();
