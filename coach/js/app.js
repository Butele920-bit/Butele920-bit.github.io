/* Coach app: views and the practice engine. */
(function () {
  'use strict';
  var C = window.C, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view');
  var E = C.esc, SUBJ = C.SUBJECTS;
  var subjectKeys = ['biology', 'chemistry', 'physics'];

  /* ---------- question pool ---------- */
  function allItems() {
    var gens = C.GENS.map(function (g) { return { kind: 'gen', g: g, s: g.s, t: g.t, tier: g.tier, calc: true, data: !!g.data }; });
    var bank = C.BANK.map(function (b) { return { kind: 'bank', b: b, s: b.s, t: b.t, tier: b.tier, calc: false, p6: !!b.p6 }; });
    return gens.concat(bank);
  }
  function materialise(it) { return it.kind === 'gen' ? C.genQ(it.g) : JSON.parse(JSON.stringify(it.b)); }
  function recentFull(id) {
    var l = C.state.log;
    for (var i = l.length - 1, n = 0; i >= 0 && n < 400; i--, n++) if (l[i].id === id) return l[i].got >= l[i].max;
    return false;
  }
  C.buildSet = function (o) {
    var items = allItems().filter(function (it) {
      if (o.subjects && o.subjects.indexOf(it.s) < 0) return false;
      if (o.topics && o.topics.length && o.topics.indexOf(it.s + ':' + it.t) < 0) return false;
      if (o.tiers && o.tiers.indexOf(it.tier) < 0) return false;
      if (o.kind === 'calc' && !it.calc) return false;
      if (o.kind === 'written' && it.calc) return false;
      if (o.kind === 'p6' && !it.p6) return false;
      if (o.kind === 'data' && !it.data) return false;
      if (o.kind === 'order' && !(it.b && it.b.type === 'order')) return false;
      if (o.kind === 'daybook' && !(it.b && it.b.src === 'daybook')) return false;
      return true;
    });
    if (!items.length) return [];
    /* bank items answered fully right recently go to the back */
    var fresh = C.shuffle(items.filter(function (it) { return it.kind === 'gen' || !recentFull(it.b.id); }));
    var stale = C.shuffle(items.filter(function (it) { return it.kind === 'bank' && recentFull(it.b.id); }));
    var pool = fresh.concat(stale), out = [], used = {};
    var n = o.n || 10, guard = 0;
    while (out.length < n && guard++ < n * 20) {
      var it = pool[out.length % pool.length];
      if (out.length >= pool.length) it = C.pick(items.filter(function (x) { return x.kind === 'gen'; }).length ? items.filter(function (x) { return x.kind === 'gen'; }) : items);
      var key = it.kind === 'gen' ? it.g.key + ':' + out.length : it.b.id;
      if (it.kind === 'bank' && used[key]) { pool.push(pool.splice(out.length % pool.length, 1)[0]); continue; }
      used[key] = 1;
      out.push(materialise(it));
    }
    return out;
  };
  function fromError(e) {
    if (e.gen) { var g = C.genByKey(e.gen); if (g) { var q = C.genQ(g); q.review = true; return q; } return null; }
    for (var i = 0; i < C.BANK.length; i++) if (C.BANK[i].id === e.id) { var b = JSON.parse(JSON.stringify(C.BANK[i])); b.review = true; return b; }
    return null;
  }
  C.warmupSet = function () {
    var out = [];
    C.dueErrors().slice(0, 4).forEach(function (e) { var q = fromError(e); if (q) out.push(q); });
    C.weakest(3).forEach(function (w) { var s = C.buildSet({ subjects: [w.s], topics: [w.s + ':' + w.t], n: 1 }); if (s[0]) out.push(s[0]); });
    var rest = 10 - out.length;
    if (rest > 0) {
      var per = Math.ceil(rest / 3);
      subjectKeys.forEach(function (s) { out = out.concat(C.buildSet({ subjects: [s], n: per })); });
    }
    return out.slice(0, 10);
  };

  /* ---------- exam simulations ---------- */
  function examSim(subj, kind) {
    var name = SUBJ[subj].name, qsArr = [];
    if (kind === 'p2') {
      var mcq = C.shuffle(C.BANK.filter(function (b) { return b.s === subj && b.type === 'mcq' && b.tier <= 2; })).slice(0, 13).map(function (b) { return JSON.parse(JSON.stringify(b)); });
      var gens = C.shuffle(C.GENS.filter(function (g) { return g.s === subj; }));
      var i = 0;
      while (mcq.length < 20 && gens.length) { mcq.push(C.toMCQ(C.genQ(gens[i % gens.length]))); i++; }
      qsArr = C.shuffle(mcq).slice(0, 20);
      qsArr.forEach(function (q) { q.exam = 'p2'; });
      startSession(name + ' · Paper 2 style · 20 questions', qsArr, { total: 22 * 60, exam: subj + '-p2', from: '#/exam' });
    } else {
      var marks = 0;
      var written = C.shuffle(C.BANK.filter(function (b) { return b.s === subj && b.type === 'text'; }));
      var calcs = C.shuffle(C.GENS.filter(function (g) { return g.s === subj && g.tier >= 2; }));
      var wi = 0, ci = 0;
      while (marks < 40 && (wi < written.length || ci < calcs.length)) {
        var useCalc = (qsArr.length % 3 === 2 && ci < calcs.length) || wi >= written.length;
        var q = useCalc ? C.genQ(calcs[ci++]) : JSON.parse(JSON.stringify(written[wi++]));
        q.exam = 'p4'; qsArr.push(q); marks += q.marks;
      }
      startSession(name + ' · Paper 4 style · ' + marks + ' marks', qsArr, { total: marks * 60, exam: subj + '-p4', from: '#/exam' });
    }
  }
  function renderExam() {
    var h = '<a class="back" href="#/">← Desk</a><h1>Exam simulation</h1><p class="lead">Half-length papers at real exam pace, with one clock for the whole sitting. Paper 2 style: 20 multiple-choice in 22 minutes. Paper 4 style: about 40 marks in 40 minutes. Original questions, not past papers.</p>';
    subjectKeys.forEach(function (s) {
      var past = (C.state.sims || []).filter(function (x) { return x.kind.indexOf(s) === 0; }).slice(-4).reverse();
      h += '<section class="card"><h2>' + SUBJ[s].name + ' <span class="muted">' + SUBJ[s].code + '</span></h2><div class="row"><button class="primary" data-sim="' + s + ':p2">Paper 2 style</button><button class="primary" data-sim="' + s + ':p4">Paper 4 style</button></div>' +
        (past.length ? '<p class="muted small">Recent: ' + past.map(function (x) { return (x.kind.split('-')[1] === 'p2' ? 'P2 ' : 'P4 ') + x.got + '/' + x.max + ' (' + Math.round(x.got / x.max * 100) + '%) ' + new Date(x.at).toISOString().slice(5, 10); }).join(' · ') + '</p>' : '') + '</section>';
    });
    h += '<section class="card"><h2>Pace rules</h2><ul class="dots"><li>Paper 2: just over 1 minute per question. Skip and come back.</li><li>Paper 4: about 1 minute per mark. A [6] deserves 6 points.</li><li>When the clock goes red, finish your sentence and move on.</li></ul></section>';
    view.innerHTML = h;
  }

  /* ---------- session engine ---------- */
  var S = null; /* current session */
  function startSession(title, qs, opts) {
    if (!qs.length) { toast('No questions match. Try a wider choice.'); return; }
    S = { title: title, qs: qs, i: 0, res: [], timed: !!(opts && opts.timed), total: (opts && opts.total) || 0, exam: (opts && opts.exam) || null, t0: Date.now(), qt0: Date.now(), done: false, from: (opts && opts.from) || '#/' };
    saveS();
    location.hash = '#/session';
    render();
  }
  C.startSession = startSession;
  function saveS() {
    try {
      if (!S || S.done) { localStorage.removeItem('coach-session'); return; }
      S.elapsed = Date.now() - S.t0;
      localStorage.setItem('coach-session', JSON.stringify(S));
    } catch (e) {}
  }
  function savedSession() { try { var x = JSON.parse(localStorage.getItem('coach-session') || 'null'); return x && !x.done && x.qs && x.i < x.qs.length ? x : null; } catch (e) { return null; } }
  function resume() {
    var x = savedSession(); if (!x) return;
    S = x; S.t0 = Date.now() - (S.elapsed || 0); S.qt0 = Date.now();
    var q = S.qs[S.i]; if (q && q._answered && q.type !== 'mcq' && q.type !== 'order') { delete q._answered; }
    if (q && q._answered) { S.i = Math.min(S.i + 1, S.qs.length - 1); }
    location.hash = '#/session'; render();
  }

  function qhtml(text) {
    return String(text).split(/\n\n/).map(function (blk) {
      if (blk.indexOf('  |  ') < 0) return '<p class="qtext">' + C.glossed(blk) + '</p>';
      var rows = blk.trim().split('\n').map(function (r) { return r.split('  |  '); });
      return '<table class="dtab"><thead><tr>' + rows[0].map(function (c) { return '<th>' + C.rich(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + C.rich(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }).join('');
  }
  function tierChip(t) { return '<span class="chip tier' + t + '">' + C.TIERS[t] + '</span>'; }
  function subjChip(s) { return '<span class="chip subj ' + s + '">' + SUBJ[s].name + '</span>'; }

  function renderSession() {
    if (!S) { location.hash = '#/'; return; }
    if (S.done) return renderSummary();
    var q = S.qs[S.i];
    var pct = Math.round(S.i / S.qs.length * 100);
    var budget = Math.round((q.type === 'mcq' ? 1.1 : 1.0) * (q.marks || 1) * 60);
    var h = '<div class="sess-top"><a class="back" href="' + S.from + '">✕ End</a><div class="bar"><i style="width:' + pct + '%"></i></div><span class="muted">' + (S.i + 1) + ' / ' + S.qs.length + '</span>' +
      (S.total ? '<span class="timer" id="timer" data-total="' + S.total + '"></span>' : S.timed ? '<span class="timer" id="timer" data-budget="' + budget + '"></span>' : '') + '</div>';
    h += '<article class="qcard">';
    h += '<div class="qmeta">' + subjChip(q.s) + '<span class="chip">' + q.s.charAt(0).toUpperCase() + ' ' + q.t + ' · ' + E(C.topicName(q.s, q.t)) + '</span>' + tierChip(q.tier || 1) +
      (q.review ? '<span class="chip warn">Error review</span>' : '') + '</div>';
    h += '<div class="cmdline">' + C.glossed(q.cmd || '') + '<span class="marks">[' + (q.marks || 1) + ']</span></div>';
    h += qhtml(q.q);
    h += '<div class="tools"><button class="ghost sm" data-act="speak">🔊 Read aloud</button>' +
      (q.hint ? '<button class="ghost sm" data-act="hint">Hint</button>' : '') +
      (q.zh && C.state.settings.hints ? '<button class="ghost sm zhbtn" data-act="zh">中文提示</button>' : '') + '</div>';
    h += '<div id="hintbox"></div>';
    if (q.type === 'mcq') {
      if (!q._order) q._order = C.shuffle(q.choices.map(function (_, i) { return i; }));
      h += '<div class="choices">' + q._order.map(function (ci, k) { return '<button class="choice" data-ci="' + ci + '"><b>' + 'ABCD'[k] + '</b> ' + C.rich(q.choices[ci]) + '</button>'; }).join('') + '</div>';
    } else if (q.type === 'order') {
      if (!q._order) q._order = C.shuffle(q.steps.map(function (_, i) { return i; }));
      q._picked = q._picked || [];
      h += '<p class="muted small">Tap the steps in the right order.</p><ol class="picked">' + q._picked.map(function (i) { return '<li>' + C.glossed(q.steps[i]) + '</li>'; }).join('') + '</ol>' +
        '<div class="choices">' + q._order.filter(function (i) { return q._picked.indexOf(i) < 0; }).map(function (i) { return '<button class="choice" data-step="' + i + '">' + C.rich(q.steps[i]) + '</button>'; }).join('') + '</div>' +
        '<div class="row"><button class="ghost" data-act="undo"' + (q._picked.length ? '' : ' disabled') + '>Undo</button>' + (q._picked.length === q.steps.length ? '<button class="primary" data-act="checkorder">Check order</button>' : '') + '</div>';
    } else if (q.type === 'num') {
      h += '<div class="numrow"><input id="ans" inputmode="decimal" autocomplete="off" placeholder="Your answer"><span class="unit">' + C.rich(q.unit || '') + '</span></div>' +
        '<textarea id="work" rows="2" placeholder="Working (optional, but write it in the exam)"></textarea>' +
        '<button class="primary" data-act="check">Check</button>';
    } else {
      h += '<textarea id="ans" rows="7" placeholder="Write your answer in English. Make ' + q.marks + ' separate points."></textarea>' +
        '<div class="wc muted" id="wc"></div><button class="primary" data-act="check">Mark my answer</button>';
    }
    h += '<div id="fb"></div></article>';
    view.innerHTML = h;
    S.qt0 = Date.now();
    var ta = $('#ans');
    if (ta && q.type === 'text') ta.addEventListener('input', function () { $('#wc').textContent = ta.value.trim() ? ta.value.trim().split(/\s+/).length + ' words' : ''; });
    if (ta && q.type === 'num') ta.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    tick();
  }
  var timerH = null;
  function tick() {
    clearInterval(timerH);
    var el = $('#timer');
    if (!el) return;
    var b = +el.dataset.budget, tot = +el.dataset.total;
    var f = function () {
      var left = tot ? Math.round(tot - (Date.now() - S.t0) / 1000) : b - Math.round((Date.now() - S.qt0) / 1000);
      el.textContent = (left < 0 ? '+' : '') + Math.floor(Math.abs(left) / 60) + ':' + ('0' + Math.abs(left) % 60).slice(-2);
      el.className = 'timer' + (left < 0 ? ' over' : left < 20 ? ' low' : '');
    };
    f(); timerH = setInterval(f, 1000);
  }

  function feedbackBlock(q, got, extra) {
    var rev = got < q.marks ? '<p class="small"><a href="../#/' + q.s + '/' + q.t + '" target="_blank" rel="noopener">📖 Revise ' + E(C.topicName(q.s, q.t)) + ' in Daybook ↗</a></p>' : '';
    return '<div class="fb ' + (got >= q.marks ? 'ok' : got > 0 ? 'part' : 'no') + '">' + extra + rev + '</div>';
  }
  function keepButtons(q, suggested) {
    var h = '<div class="keep"><span>Marks you keep:</span>';
    for (var i = 0; i <= q.marks; i++) h += '<button class="mk' + (i === suggested ? ' on' : '') + '" data-mk="' + i + '">' + i + '</button>';
    return h + '</div>';
  }
  var REASONS = ['Did not know it', 'Misread the question', 'Calculation slip', 'Units or conversion', 'Exam English / wording', 'Missed points (too short)', 'Ran out of time'];
  C.REASONS = REASONS;
  function reasonBlock() {
    return '<div class="reasons"><span class="muted small">Why did you lose marks? (helps your report)</span><div class="pills">' + REASONS.map(function (r) { return '<button class="pill sm" data-reason="' + E(r) + '">' + E(r) + '</button>'; }).join('') + '</div></div>';
  }
  function nextButton() { return '<button class="primary" data-act="next">' + (S.i + 1 < S.qs.length ? 'Next question →' : 'Finish') + '</button>'; }

  function check(choiceIdx) {
    var q = S.qs[S.i];
    if (q._answered) return;
    clearInterval(timerH);
    var secs = Math.round((Date.now() - S.qt0) / 1000);
    var fb = $('#fb'), h = '', got = 0, given = '';
    if (q.type === 'mcq') {
      got = choiceIdx === q.ans ? 1 : 0;
      given = q.choices[choiceIdx];
      $$('.choice').forEach(function (b) {
        var ci = +b.dataset.ci; b.disabled = true;
        if (ci === q.ans) b.classList.add('right'); else if (ci === choiceIdx) b.classList.add('wrong');
      });
      h = feedbackBlock(q, got, '<p class="verdict">' + (got ? '✓ Correct' : '✗ Not this one') + '</p><p>' + C.glossed(q.why || '') + '</p>');
      q._answered = true;
      finishQ(q, got, given, secs);
      fb.innerHTML = h + (got ? '' : reasonBlock()) + nextButton();
      return;
    }
    var ans = $('#ans').value;
    if (!ans.trim()) { toast('Write an answer first.'); return; }
    given = ans;
    if (q.type === 'num') {
      var ok = C.numOk(ans, q.ans, q.tol);
      got = ok ? q.marks : 0;
      var unitNote = '';
      var w = ($('#work').value || '');
      h = '<p class="verdict">' + (ok ? '✓ Correct' : '✗ Not quite') + '</p><p>Answer: <b>' + E(C.fmt(q.ans, 3)) + ' ' + C.rich(q.unit || '') + '</b></p>' +
        '<ol class="work">' + (q.work || []).map(function (x) { return '<li>' + C.rich(x) + '</li>'; }).join('') + '</ol>';
      if (!ok && w.trim()) unitNote = '<p class="muted">You wrote working. In the exam, correct working often earns marks even with a wrong final answer: compare it with the steps above and keep the marks you think it earns.</p>';
      h = feedbackBlock(q, got, h + unitNote) + keepButtons(q, got);
    } else {
      var m = C.markText(ans, q.points, q.marks);
      got = m.got;
      var vag = C.vagueCheck(ans, q.s);
      h = '<p class="verdict">Suggested: ' + got + ' / ' + q.marks + '</p><p class="muted small">' + (q.auto ? 'Mark-scheme points from Daybook. Tap a point to tick or untick it.' : 'Tap a point to tick or untick it if the checker got it wrong.') + '</p><ul class="pts">' + m.res.map(function (r, i) {
        return '<li class="' + (r.hit ? 'hit' : 'miss') + '" data-pt="' + i + '"><span class="tick">' + (r.hit ? '✓' : '✗') + '</span> ' + C.rich(r.t) + '</li>';
      }).join('') + '</ul>' + (q.points.length > q.marks ? '<p class="muted small">Any ' + q.marks + ' of these points score full marks.</p>' : '');
      if (vag.length) h += '<div class="vague"><b>Exam English check</b><ul>' + vag.map(function (v) { return '<li>' + E(v) + '</li>'; }).join('') + '</ul></div>';
      h += '<details open><summary>Model answer</summary><p class="model">' + C.glossed(q.model || q.points.map(function (p) { return p.t; }).join(' ')) + '</p><button class="ghost sm" data-act="speakmodel">🔊 Read model answer</button></details>';
      h += '<p class="muted small">The checker looks for key ideas, not exact words. If you said the same idea another way, give yourself the mark.</p>';
      h = feedbackBlock(q, got, h) + keepButtons(q, got);
    }
    q._answered = true;
    q._given = given; q._secs = secs; q._got = got;
    $$('textarea, input', view).forEach(function (x) { x.readOnly = true; });
    var btn = $('[data-act="check"]'); if (btn) btn.remove();
    fb.innerHTML = h + (got < q.marks ? reasonBlock() : '') + nextButton();
  }
  function checkOrder() {
    var q = S.qs[S.i];
    if (q._answered) return;
    clearInterval(timerH);
    var right = 0;
    q._picked.forEach(function (v, i) { if (v === i) right++; });
    var n = q.steps.length, got = right === n ? 2 : right >= n - 2 ? 1 : 0;
    q._answered = true;
    var h = '<p class="verdict">' + (got === 2 ? '✓ All in order' : right + ' of ' + n + ' in the right place') + '</p><ol class="work">' + q.steps.map(function (st, i) { return '<li' + (q._picked[i] === i ? '' : ' class="miss"') + '>' + C.glossed(st) + '</li>'; }).join('') + '</ol><p>' + C.glossed(q.why || '') + '</p>' +
      '<button class="ghost sm" data-act="speakorder">🔊 Read the chain</button>';
    finishQ(q, got, q._picked.map(function (i) { return i + 1; }).join(','), Math.round((Date.now() - S.qt0) / 1000));
    $('.row', view) && $$('[data-act="undo"], [data-act="checkorder"]').forEach(function (b) { b.remove(); });
    $$('[data-step]').forEach(function (b) { b.disabled = true; });
    $('#fb').innerHTML = feedbackBlock(q, got, h) + (got < 2 ? reasonBlock() : '') + nextButton();
  }
  function finishQ(q, got, given, secs) {
    S.res[S.i] = { q: q, got: got, max: q.marks, secs: secs };
    C.record(q, got, q.marks, given, q._reason);
    saveS();
  }
  function next() {
    var q = S.qs[S.i];
    if (q.type !== 'mcq' && q.type !== 'order') {
      var on = $('.mk.on');
      var got = on ? +on.dataset.mk : q._got;
      finishQ(q, got, q._given, q._secs);
    }
    if (S.i + 1 >= S.qs.length) { S.done = true; S.t1 = Date.now(); }
    else S.i++;
    saveS();
    render();
    window.scrollTo(0, 0);
  }
  function renderSummary() {
    var got = 0, max = 0;
    S.res.forEach(function (r) { if (r) { got += r.got; max += r.max; } });
    var mins = Math.round((S.t1 - S.t0) / 60000);
    var pct = max ? Math.round(got / max * 100) : 0;
    var wrong = S.res.filter(function (r) { return r && r.got < r.max; });
    var h = '<section class="card center"><p class="eyebrow">' + E(S.title) + '</p><h1 class="big">' + got + ' / ' + max + '</h1><p class="lead">' + pct + ' % · ' + mins + ' min</p>' +
      '<p>' + (pct >= 80 ? 'Strong. Push up a tier next time.' : pct >= 55 ? 'Solid. The errors below are now in your notebook.' : 'Keep going. Every miss is saved and will come back in 1, 3 and 7 days.') + '</p></section>';
    if (S.exam) {
      var bt = {};
      S.res.forEach(function (r) { if (!r) return; var k = r.q.s + ':' + r.q.t; bt[k] = bt[k] || [0, 0]; bt[k][0] += r.got; bt[k][1] += r.max; });
      var keys = Object.keys(bt).sort(function (a, b) { return bt[a][0] / bt[a][1] - bt[b][0] / bt[b][1]; });
      var over = S.total && (S.t1 - S.t0) / 1000 > S.total;
      h += '<section class="card"><h2>By topic, weakest first</h2>' + (over ? '<p class="vague">You went over the time limit. In the real paper, unanswered questions score zero: practise moving on.</p>' : '') + '<div class="bars">' + keys.map(function (k) {
        var p = k.split(':'), r = bt[k][0] / bt[k][1];
        return '<div class="brow"><span>' + p[1] + ' ' + E(C.topicName(p[0], p[1])).slice(0, 22) + '</span><div class="bar"><i class="' + p[0] + '" style="width:' + Math.round(r * 100) + '%"></i></div><span class="muted">' + bt[k][0] + '/' + bt[k][1] + '</span></div>';
      }).join('') + '</div></section>';
      C.state.sims = (C.state.sims || []).concat([{ at: Date.now(), kind: S.exam, got: got, max: max, secs: Math.round((S.t1 - S.t0) / 1000) }]).slice(-100);
      C.save();
    }
    if (wrong.length) {
      h += '<section class="card"><h2>Went to the error notebook</h2><ul class="list">' + wrong.map(function (r) {
        return '<li>' + subjChip(r.q.s) + ' <span class="muted">' + r.q.t + ' ' + E(C.topicName(r.q.s, r.q.t)) + '</span><br>' + C.rich((r.q.q || '').slice(0, 160)) + '… <b>' + r.got + '/' + r.max + '</b></li>';
      }).join('') + '</ul></section>';
    }
    h += '<div class="row"><a class="btn primary" href="#/">Back to the desk</a><a class="btn" href="#/practice">Practise more</a><a class="btn" href="#/errors">Error notebook</a></div>';
    view.innerHTML = h;
  }

  /* ---------- home ---------- */
  function renderHome() {
    var ed = C.examDate(), dl = C.daysTo(ed), due = C.dueErrors().length, st = C.streak();
    var today = C.state.days[C.today()] || 0;
    var totalErr = Object.keys(C.state.errors).length;
    var weak = C.weakest(5);
    var h = '<section class="hero"><div><p class="eyebrow">IGCSE 0610 · 0620 · 0625 · Extended</p><h1>Coach</h1><p class="lead">Practice that keeps coming. Every wrong answer returns until you get it right three times.</p></div>' +
      '<div class="count"><span class="num">' + dl + '</span><span class="lbl">days to the first theory paper<br><span class="muted">' + ed + '</span></span></div></section>';
    h += '<section class="stats"><div><b>' + today + '</b><span>answered today</span></div><div><b>' + st + '</b><span>day streak</span></div><div><b>' + due + '</b><span>errors due</span></div><div><b>' + (C.state.cleared || 0) + '</b><span>errors cleared</span></div></section>';
    var sv = savedSession();
    if (sv) h += '<section class="card"><div class="spread"><div><h2>Carry on</h2><p class="muted">' + E(sv.title) + ' · question ' + (sv.i + 1) + ' of ' + sv.qs.length + '</p></div><button class="primary" data-act="resume">Resume</button></div></section>';
    if (!C.state.log.length) h += '<section class="card"><h2>Start here</h2><ol class="dots"><li>Do <b>today’s warm-up</b> below. Answer in English, in full sentences.</li><li>Tap any dotted word to see its Chinese. Use <b>中文提示</b> only when the logic is really stuck.</li><li>Anything you miss goes to the <b>error notebook</b> and comes back in 1, 3 and 7 days.</li><li>Every past paper you do: log it in the <b>past paper tracker</b>.</li><li>Every Sunday: send the <b>weekly report</b>.</li></ol><a href="#/plan">The plan to April →</a></section>';
    h += '<section class="card accent"><div class="spread"><div><h2>Today’s warm-up</h2><p class="muted">10 questions, about 15 minutes: due errors first, then your weakest topics, then a mix of all three sciences.</p></div>' +
      '<button class="primary" data-go="warmup">Start</button></div></section>';
    if (due) h += '<section class="card"><div class="spread"><div><h2>' + due + ' error' + (due > 1 ? 's' : '') + ' due</h2><p class="muted">Get each one right three times in a row to clear it. ' + totalErr + ' in the notebook.</p></div><button class="primary" data-go="errors-due">Review</button></div></section>';
    var cdue = C.cardsDue ? C.cardsDue() : 0;
    h += '<section class="card"><div class="spread"><div><h2>Definitions' + (cdue ? ': ' + cdue + ' due' : '') + '</h2><p class="muted">' + C.DEFS.length + ' exam definitions on spaced cards. Five minutes a day.</p></div><button class="primary" onclick="location.hash=\'#/cards\'">' + (cdue ? 'Review' : 'Open') + '</button></div></section>';
    h += '<section class="card"><h2>Practise by subject</h2><div class="subjgrid">' + subjectKeys.map(function (s) {
      var n = C.BANK.filter(function (b) { return b.s === s; }).length, g = C.GENS.filter(function (x) { return x.s === s; }).length;
      return '<a class="subj ' + s + '" href="#/practice?s=' + s + '"><b>' + SUBJ[s].name + '</b><span>' + SUBJ[s].code + '</span><small>' + n + ' written · ' + g + ' calculation generators</small></a>';
    }).join('') + '</div></section>';
    h += '<section class="card"><div class="spread"><h2>Weakest topics</h2><a href="#/map">Full map →</a></div>';
    if (weak.length) h += '<ul class="weak">' + weak.map(function (w) {
      return '<li><span>' + subjChip(w.s) + ' ' + w.t + ' ' + E(C.topicName(w.s, w.t)) + '</span><span class="muted">' + Math.round(w.ratio * 100) + ' %' + (w.errs ? ' · ' + w.errs + (w.errs > 1 ? ' errors' : ' error') : '') + '</span><span><a class="small" href="../#/' + w.s + '/' + w.t + '" target="_blank" rel="noopener">Notes ↗</a> <button class="ghost sm" data-drill="' + w.s + ':' + w.t + '">Drill</button></span></li>';
    }).join('') + '</ul>';
    else h += '<p class="muted">Answer some questions and the weakest topics appear here. Daybook topic scores and its error notebook are counted too.</p>';
    h += '</section>';
    h += '<section class="tiles">' +
      tile('#/practice', 'Custom practice', 'Pick subject, topics, tier and length. Timed mode at exam pace.') +
      tile('#/exam', 'Exam simulation', 'Paper 2 and Paper 4 style sittings on one clock, with a topic breakdown.') +
      tile('#/practice?tier=3', 'A* stretch', 'Multi-step and unfamiliar questions for the top grade.') +
      tile('#/practice?kind=p6', 'Paper 6 skills', 'Variables, method, improvements, safety, tables: the Alternative to Practical.') +
      tile('#/practice?kind=data', 'Tables and graphs', 'Fresh data every time: read, calculate, describe the trend.') +
      tile('#/practice?kind=daybook', 'Daybook bank (606)', 'Every Daybook question, now with the error notebook, spaced review and the topic map.') +
      tile('#/practice?kind=order', 'Explanation chains', 'Put the steps in order. Trains the logic of 6-mark answers.') +
      tile('#/print', 'Print a worksheet', 'For days with no screen: paper practice with a mark scheme at the back.') +
      tile('#/spell', 'Spelling', 'Hear the term, type it. Misspelt terms can lose the mark.') +
      tile('#/papers', 'Past paper tracker', 'Log every real past paper, the score and the topics you dropped.') +
      tile('#/errors', 'Error notebook', 'Spaced review: 1, 3, 7, 14 days. Cleared after three in a row.') +
      tile('#/map', 'Topic heat map', 'Every syllabus topic coloured by your recent scores.') +
      tile('#/guide', 'Exam playbook', 'Command words, traps that lose marks, phrases that score.') +
      tile('#/plan', 'Plan to April', 'Four phases from now to the exam, with a normal day for each.') +
      tile('#/report', 'Weekly report', 'One card to screenshot and send.') +
      tile('#/sync', 'Backup and settings', 'Move progress to another device. Timer and reading options.') +
      tile('../', 'Daybook', 'Notes, sheets, definitions, mocks and the plan.') +
      '</section>';
    view.innerHTML = h;
  }
  function tile(href, t, d) { return '<a class="tile" href="' + href + '"><b>' + t + '</b><span>' + d + '</span></a>'; }

  /* ---------- practice setup ---------- */
  function qs() {
    var out = {}, i = location.hash.indexOf('?');
    if (i < 0) return out;
    location.hash.slice(i + 1).split('&').forEach(function (p) { var kv = p.split('='); out[kv[0]] = decodeURIComponent(kv[1] || ''); });
    return out;
  }
  var setup = { subjects: ['biology', 'chemistry', 'physics'], topics: [], tiers: [1, 2, 3], kind: 'mix', n: 10 };
  function renderPractice() {
    var p = qs();
    if (p.s) { setup.subjects = [p.s]; setup.topics = []; }
    if (p.t) setup.topics = [p.t];
    if (p.tier) setup.tiers = [+p.tier];
    if (p.kind) { setup.kind = p.kind; setup.topics = []; setup.subjects = ['biology', 'chemistry', 'physics']; }
    var h = '<a class="back" href="#/">← Desk</a><h1>Custom practice</h1>';
    h += '<section class="card"><h3>Subjects</h3><div class="pills">' + subjectKeys.map(function (s) { return pill('subj', s, SUBJ[s].name, setup.subjects.indexOf(s) >= 0); }).join('') + '</div>';
    h += '<h3>Tier</h3><div class="pills">' + [1, 2, 3].map(function (t) { return pill('tier', t, C.TIERS[t], setup.tiers.indexOf(t) >= 0); }).join('') + '</div>';
    h += '<h3>Question type</h3><div class="pills">' + [['mix', 'Mixed'], ['calc', 'Calculations'], ['data', 'Tables and graphs'], ['written', 'Written and multiple choice'], ['p6', 'Paper 6 practical skills'], ['order', 'Put the steps in order'], ['daybook', 'Daybook question bank']].map(function (k) { return pill('kind', k[0], k[1], setup.kind === k[0]); }).join('') + '</div>';
    h += '<h3>Length</h3><div class="pills">' + [5, 10, 20, 30].map(function (n) { return pill('n', n, n + ' questions', setup.n === n); }).join('') + '</div>';
    h += '<h3>Timed</h3><div class="pills">' + pill('timed', 1, 'Exam pace: about 1 minute per mark', C.state.settings.timer) + '</div></section>';
    h += '<section class="card"><div class="spread"><h3>Topics</h3><button class="ghost sm" data-act="cleartopics">All topics</button></div><p class="muted small">Leave all off to practise every topic.</p>';
    setup.subjects.forEach(function (s) {
      h += '<p class="sublabel">' + SUBJ[s].name + '</p><div class="pills wrap">' + C.TOPICS[s].map(function (t) {
        var k = s + ':' + t[0], n = C.BANK.filter(function (b) { return b.s === s && b.t === t[0]; }).length + C.GENS.filter(function (g) { return g.s === s && g.t === t[0]; }).length;
        return pill('topic', k, t[0] + ' ' + t[1] + (n ? '' : ' (Daybook only)'), setup.topics.indexOf(k) >= 0, !n);
      }).join('') + '</div>';
    });
    h += '</section><div class="sticky"><button class="primary wide" data-act="startcustom">Start</button></div>';
    view.innerHTML = h;
  }
  function pill(group, val, label, on, dis) { return '<button class="pill' + (on ? ' on' : '') + (dis ? ' dis' : '') + '" data-pill="' + group + '" data-val="' + val + '"' + (dis ? ' disabled' : '') + '>' + E(label) + '</button>'; }
  function togglePill(group, val) {
    if (group === 'subj') { var i = setup.subjects.indexOf(val); if (i >= 0 && setup.subjects.length > 1) setup.subjects.splice(i, 1); else if (i < 0) setup.subjects.push(val); setup.topics = setup.topics.filter(function (k) { return setup.subjects.indexOf(k.split(':')[0]) >= 0; }); }
    if (group === 'tier') { var t = +val, j = setup.tiers.indexOf(t); if (j >= 0 && setup.tiers.length > 1) setup.tiers.splice(j, 1); else if (j < 0) setup.tiers.push(t); }
    if (group === 'kind') setup.kind = val;
    if (group === 'n') setup.n = +val;
    if (group === 'timed') { C.state.settings.timer = !C.state.settings.timer; C.save(); }
    if (group === 'topic') { var k = setup.topics.indexOf(val); if (k >= 0) setup.topics.splice(k, 1); else setup.topics.push(val); }
    history.replaceState(null, '', '#/practice');
    renderPractice();
  }

  /* ---------- error notebook ---------- */
  function renderErrors() {
    var all = Object.keys(C.state.errors).map(function (k) { return C.state.errors[k]; });
    var d = C.today(), due = all.filter(function (e) { return e.due <= d; });
    var h = '<a class="back" href="#/">← Desk</a><h1>Error notebook</h1><p class="lead">Wrong or part-marked answers land here. Each comes back after 1, 3, 7 and 14 days. Three correct in a row clears it.</p>';
    h += '<section class="stats"><div><b>' + due.length + '</b><span>due now</span></div><div><b>' + all.length + '</b><span>in the notebook</span></div><div><b>' + (C.state.cleared || 0) + '</b><span>cleared</span></div></section>';
    if (due.length) h += '<button class="primary wide" data-go="errors-due">Review ' + due.length + ' due now</button>';
    subjectKeys.forEach(function (s) {
      var list = all.filter(function (e) { return e.s === s; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      if (!list.length) return;
      h += '<section class="card"><h2>' + SUBJ[s].name + ' <span class="muted">' + list.length + '</span></h2><ul class="list">' + list.map(function (e) {
        return '<li><div class="spread"><span class="muted small">' + e.t + ' ' + E(C.topicName(s, e.t)) + ' · wrong ' + e.wrong + '× · streak ' + e.streak + '/3' + (e.why ? ' · ' + E(e.why) : '') + ' · due ' + (e.due <= d ? '<b>now</b>' : e.due) + '</span><button class="ghost sm" data-del="' + E(e.key) + '">Remove</button></div>' +
          '<p>' + C.rich(e.title) + (e.gen ? ' <span class="chip">new numbers each time</span>' : '') + '</p>' + (e.given ? '<p class="muted small">You wrote: ' + E(e.given.slice(0, 160)) + '</p>' : '') + '</li>';
      }).join('') + '</ul></section>';
    });
    var db = C.daybook();
    if (db && db.mistakes && db.mistakes.length) {
      h += '<section class="card"><h2>From Daybook</h2><p class="muted">Daybook keeps ' + db.mistakes.length + ' wrong answers of its own. They count towards your weakest topics here. Open them in Daybook’s error notebook.</p><a class="btn" href="../#/mistakes">Open Daybook errors</a></section>';
    }
    if (!all.length) h += '<section class="card"><p>Empty. Do the warm-up and anything you miss will appear here.</p></section>';
    view.innerHTML = h;
  }

  /* ---------- heat map ---------- */
  function colour(r) {
    if (r === null) return 'var(--none)';
    if (r < 0.4) return 'var(--bad)';
    if (r < 0.6) return 'var(--mid)';
    if (r < 0.8) return 'var(--okish)';
    return 'var(--good)';
  }
  function renderMap() {
    var h = '<a class="back" href="#/">← Desk</a><h1>Topic heat map</h1><p class="lead">Recent marks on each syllabus topic (Coach and Daybook together). Tap a topic to drill it.</p>' +
      '<div class="legend"><span style="background:var(--bad)"></span>under 40 %<span style="background:var(--mid)"></span>40–59<span style="background:var(--okish)"></span>60–79<span style="background:var(--good)"></span>80+<span style="background:var(--none)"></span>no data</div>';
    subjectKeys.forEach(function (s) {
      var st = C.topicStats(s);
      h += '<section class="card"><h2>' + SUBJ[s].name + '</h2><div class="heat">' + C.TOPICS[s].map(function (t) {
        var o = st[t[0]], errs = Object.keys(C.state.errors).filter(function (k) { var e = C.state.errors[k]; return e.s === s && e.t === t[0]; }).length;
        return '<button class="cell" style="background:' + colour(o.ratio) + '" data-drill="' + s + ':' + t[0] + '"><b>' + t[0] + '</b><span>' + E(t[1]) + '</span><small>' + (o.ratio === null ? '—' : Math.round(o.ratio * 100) + ' %') + (o.n ? ' · ' + o.n + ' q' : '') + (errs + o.dbMistakes ? ' · ' + (errs + o.dbMistakes) + ' err' : '') + '</small></button>';
      }).join('') + '</div></section>';
    });
    view.innerHTML = h;
  }

  /* ---------- past papers ---------- */
  var PAPERS = { 2: ['Paper 2', 40, 'Multiple choice (Extended)'], 4: ['Paper 4', 80, 'Theory (Extended)'], 6: ['Paper 6', 40, 'Alternative to Practical'] };
  function seriesList() {
    var out = [];
    for (var y = 2026; y >= 2019; y--) {
      var yy = String(y).slice(2);
      if (y <= 2026) [1, 2, 3].forEach(function (v) { out.push({ id: 's' + yy + '-' + v, label: 'May/June ' + y + ' · variant ' + v, code: 's' + yy, v: v, y: y }); });
      if (y <= 2025) [1, 2, 3].forEach(function (v) { out.push({ id: 'w' + yy + '-' + v, label: 'Oct/Nov ' + y + ' · variant ' + v, code: 'w' + yy, v: v, y: y }); });
      out.push({ id: 'm' + yy + '-2', label: 'Feb/March ' + y + ' · variant 2', code: 'm' + yy, v: 2, y: y });
    }
    return out;
  }
  var paperSubj = 'biology', paperOpen = null, paperAll = false;
  function renderPapers() {
    var p = qs(); if (p.s) paperSubj = p.s;
    var sc = SUBJ[paperSubj].code, P = C.state.papers;
    var done = Object.keys(P).filter(function (k) { return k.indexOf(sc) === 0; });
    var h = '<a class="back" href="#/">← Desk</a><h1>Past paper tracker</h1><p class="lead">Past papers are the best practice there is. Get them from your school (Cambridge School Support Hub) or the syllabus page. Do them timed, mark with the mark scheme, then log the score and the topics you lost marks on. Those topics feed the heat map and the warm-up.</p>';
    h += '<div class="pills">' + subjectKeys.map(function (s) { return '<a class="pill' + (s === paperSubj ? ' on' : '') + '" href="#/papers?s=' + s + '">' + SUBJ[s].name + '</a>'; }).join('') + '</div>';
    var tot = 0, totMax = 0; done.forEach(function (k) { tot += P[k].score; totMax += P[k].max; });
    var est = gradeEstimate(done.map(function (k) { return [k, P[k]]; }));
    h += '<section class="stats"><div><b>' + done.length + '</b><span>papers logged</span></div><div><b>' + (totMax ? Math.round(tot / totMax * 100) + ' %' : '—') + '</b><span>average</span></div><div><b>' + (est ? est.g : '—') + '</b><span>rough grade' + (est ? ' (' + est.pct + ' %)' : '') + '</span></div></section>';
    if (est) h += '<p class="muted small">Rough grade = the last three of each paper, weighted P2 30 %, P4 50 %, P6 20 %' + (est.missing.length ? ' (no ' + est.missing.join(', ') + ' logged yet, so it uses the others)' : '') + '. Real grade thresholds change every series: check the Cambridge grade threshold tables for the series you sat. ' + (est.next ? 'About <b>' + est.next[1] + ' more percentage points</b> for ' + est.next[0] + '.' : '') + '</p>';
    h += '<p class="muted small">Cambridge file names look like ' + sc + '_s24_qp_42 (question paper) and ' + sc + '_s24_ms_42 (mark scheme): s = May/June, w = Oct/Nov, m = Feb/March, then the year, then paper and variant. <a href="' + ({ biology: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-biology-0610/', chemistry: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-0620/', physics: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-0625/' })[paperSubj] + '" target="_blank" rel="noopener">Official syllabus page</a>. Start with the newest papers: they match the current syllabus best.</p>';
    if (paperOpen) h += paperForm(paperOpen);
    h += '<div class="ptable"><div class="phead"><span>Series</span><span>P2</span><span>P4</span><span>P6</span></div>';
    seriesList().filter(function (se) { return paperAll || se.y >= 2022 || Object.keys(P).some(function (k) { return k.indexOf('_' + se.code + '_') > 0; }); }).forEach(function (se) {
      h += '<div class="prow"><span>' + se.label + '</span>' + [2, 4, 6].map(function (pn) {
        var code = sc + '_' + se.code + '_' + pn + se.v, r = P[code];
        var cls = r ? (r.score / r.max >= 0.8 ? 'good' : r.score / r.max >= 0.6 ? 'okish' : r.score / r.max >= 0.4 ? 'mid' : 'bad') : '';
        return '<button class="pcell ' + cls + '" data-paper="' + code + '" title="' + code + '">' + (r ? r.score + '/' + r.max : pn + '' + se.v) + '</button>';
      }).join('') + '</div>';
    });
    h += '</div>' + (paperAll ? '' : '<button class="ghost wide" data-act="olderpapers">Show 2019–2021</button>');
    view.innerHTML = h;
  }
  var BANDS = [['A*', 78], ['A', 67], ['B', 56], ['C', 45], ['D', 36], ['E', 27]];
  function gradeEstimate(list) {
    var W = { 2: 0.3, 4: 0.5, 6: 0.2 }, by = { 2: [], 4: [], 6: [] };
    list.sort(function (a, b) { return String(a[1].date || '') < String(b[1].date || '') ? -1 : 1; }).forEach(function (x) { var pn = +x[0].split('_')[2].charAt(0); if (by[pn] && x[1].max) by[pn].push(x[1].score / x[1].max); });
    var sum = 0, w = 0, missing = [];
    [2, 4, 6].forEach(function (pn) { var l = by[pn].slice(-3); if (!l.length) { missing.push('P' + pn); return; } sum += W[pn] * l.reduce(function (s, v) { return s + v; }, 0) / l.length; w += W[pn]; });
    if (!w) return null;
    var pct = Math.round(sum / w * 100), g = 'U', next = null;
    for (var i = 0; i < BANDS.length; i++) if (pct >= BANDS[i][1]) { g = BANDS[i][0]; if (i > 0) next = [BANDS[i - 1][0], BANDS[i - 1][1] - pct]; break; }
    if (g === 'U') next = ['E', BANDS[BANDS.length - 1][1] - pct];
    return { pct: pct, g: g, next: next, missing: missing };
  }
  C.gradeEstimate = gradeEstimate;
  function paperForm(code) {
    var r = C.state.papers[code] || {}, pn = +code.split('_')[2].charAt(0), max = PAPERS[pn][1];
    var s = paperSubj;
    var h = '<section class="card accent" id="pform"><div class="spread"><h2>' + code.replace(/_/g, ' ') + '</h2><button class="ghost sm" data-act="closepaper">Close</button></div><p class="muted">' + PAPERS[pn][0] + ' · ' + PAPERS[pn][2] + ' · out of ' + max + '. Files: ' + code.replace('_' + pn, '_qp_' + pn) + ' and ' + code.replace('_' + pn, '_ms_' + pn) + '.</p>' +
      '<div class="formrow"><label>Score <input id="pscore" inputmode="numeric" value="' + (r.score !== undefined ? r.score : '') + '"> / <input id="pmax" inputmode="numeric" value="' + (r.max || max) + '"></label><label>Date <input id="pdate" type="date" value="' + (r.date || C.today()) + '"></label></div>' +
      '<p class="sublabel">Topics where you lost marks (tap all that apply)</p><div class="pills wrap">' + C.TOPICS[s].map(function (t) {
        var k = s + ':' + t[0]; return '<button class="pill' + ((r.topics || []).indexOf(k) >= 0 ? ' on' : '') + '" data-ptopic="' + k + '">' + t[0] + ' ' + E(t[1]) + '</button>';
      }).join('') + '</div><textarea id="pnote" rows="3" placeholder="Notes: questions to redo, words you did not know, timing">' + E(r.note || '') + '</textarea>' +
      '<div class="row"><button class="primary" data-act="savepaper" data-code="' + code + '">Save</button>' + (r.score !== undefined ? '<button class="ghost" data-act="delpaper" data-code="' + code + '">Delete</button>' : '') + '</div></section>';
    return h;
  }
  function savePaper(code) {
    var sc = C.parseNum($('#pscore').value), mx = C.parseNum($('#pmax').value);
    if (isNaN(sc) || isNaN(mx) || mx <= 0 || sc < 0 || sc > mx) { toast('Enter a score between 0 and the maximum.'); return; }
    var topics = $$('[data-ptopic].on').map(function (b) { return b.dataset.ptopic; });
    C.state.papers[code] = { score: sc, max: mx, date: $('#pdate').value || C.today(), topics: topics, note: $('#pnote').value };
    /* lost topics count as weak signals */
    topics.forEach(function (k) {
      var p = k.split(':');
      C.state.log.push({ at: Date.now(), id: 'paper:' + code, g: null, s: p[0], t: p[1], tier: 2, got: 0, max: 2, cmd: 'paper' });
    });
    var d = C.today(); C.state.days[d] = (C.state.days[d] || 0) + 1;
    C.save(); paperOpen = null; toast('Saved. Those topics now count as weak.'); renderPapers();
  }

  /* ---------- weekly report ---------- */
  function renderReport() {
    var since = Date.now() - 7 * 86400000;
    var L = C.state.log.filter(function (l) { return l.at >= since && l.cmd !== 'paper'; });
    var got = 0, max = 0, per = {};
    L.forEach(function (l) { got += l.got; max += l.max; per[l.s] = per[l.s] || [0, 0, 0]; per[l.s][0] += l.got; per[l.s][1] += l.max; per[l.s][2]++; });
    var days = 0; for (var i = 0; i < 7; i++) if (C.state.days[C.addDays(C.today(), -i)]) days++;
    var cleared = (C.state.clearedLog || []).filter(function (c) { return c.at >= since; }).length;
    var papers = Object.keys(C.state.papers).filter(function (k) { var p = C.state.papers[k]; return p.date >= C.addDays(C.today(), -6); });
    var weak = C.weakest(3);
    var lines = [];
    lines.push('Coach weekly report · ' + C.addDays(C.today(), -6) + ' to ' + C.today());
    lines.push('Days studied: ' + days + '/7 · streak ' + C.streak());
    lines.push('Questions: ' + L.length + ' · marks ' + got + '/' + max + (max ? ' (' + Math.round(got / max * 100) + '%)' : ''));
    subjectKeys.forEach(function (s) { if (per[s]) lines.push('  ' + SUBJ[s].name + ': ' + per[s][2] + ' q, ' + Math.round(per[s][0] / Math.max(1, per[s][1]) * 100) + '%'); });
    lines.push('Errors cleared: ' + cleared + ' · still in notebook: ' + Object.keys(C.state.errors).length);
    lines.push('Past papers logged: ' + papers.length + (papers.length ? ' (' + papers.map(function (k) { return k + ' ' + C.state.papers[k].score + '/' + C.state.papers[k].max; }).join(', ') + ')' : ''));
    if (weak.length) lines.push('Weakest: ' + weak.map(function (w) { return SUBJ[w.s].name + ' ' + w.t + ' ' + C.topicName(w.s, w.t); }).join('; '));
    lines.push('Days to first theory paper: ' + C.daysTo(C.examDate()));
    var h = '<a class="back" href="#/">← Desk</a><h1>Weekly report</h1><p class="lead">Screenshot this card or copy the text, and send it every Sunday.</p>';
    h += '<section class="card report"><p class="eyebrow">Last 7 days · ' + C.today() + '</p><div class="stats"><div><b>' + days + '/7</b><span>days studied</span></div><div><b>' + L.length + '</b><span>questions</span></div><div><b>' + (max ? Math.round(got / max * 100) + '%' : '—') + '</b><span>marks</span></div><div><b>' + cleared + '</b><span>errors cleared</span></div></div>';
    h += '<div class="bars">' + subjectKeys.map(function (s) {
      var r = per[s] ? per[s][0] / Math.max(1, per[s][1]) : 0;
      return '<div class="brow"><span>' + SUBJ[s].name + '</span><div class="bar"><i class="' + s + '" style="width:' + Math.round(r * 100) + '%"></i></div><span class="muted">' + (per[s] ? per[s][2] + ' q · ' + Math.round(r * 100) + '%' : 'none') + '</span></div>';
    }).join('') + '</div>';
    h += '<p><b>Past papers:</b> ' + (papers.length ? papers.map(function (k) { return k + ' ' + C.state.papers[k].score + '/' + C.state.papers[k].max; }).join(', ') : 'none this week') + '</p>';
    h += '<p><b>Weakest now:</b> ' + (weak.length ? weak.map(function (w) { return SUBJ[w.s].name + ' ' + w.t + ' ' + E(C.topicName(w.s, w.t)); }).join(' · ') : 'not enough data yet') + '</p>';
    var rc = C.reasonCounts(since), rk = Object.keys(rc).sort(function (a, b) { return rc[b] - rc[a]; });
    if (rk.length) {
      h += '<p><b>Why marks were lost:</b></p><div class="bars">' + rk.map(function (k) { return '<div class="brow"><span class="small">' + E(k) + '</span><div class="bar"><i style="width:' + Math.round(rc[k] / rc[rk[0]] * 100) + '%"></i></div><span class="muted">' + rc[k] + '</span></div>'; }).join('') + '</div>';
      lines.push('Why marks were lost: ' + rk.map(function (k) { return k + ' ' + rc[k]; }).join(', '));
    }
    h += '<p class="muted">' + C.daysTo(C.examDate()) + ' days to the first theory paper · streak ' + C.streak() + '</p></section>';
    h += '<button class="primary" data-act="copyreport">Copy as text</button><pre class="small" id="reptext">' + E(lines.join('\n')) + '</pre>';
    view.innerHTML = h;
  }

  /* ---------- guide ---------- */
  var guideTab = 'playbook';
  function renderGuide() {
    var p = qs(); if (p.tab) guideTab = p.tab;
    var tabs = [['playbook', 'Playbook'], ['commands', 'Command words'], ['traps', 'Traps'], ['phrases', 'Phrases that score']];
    var h = '<a class="back" href="#/">← Desk</a><h1>Exam playbook</h1><div class="pills">' + tabs.map(function (t) { return '<a class="pill' + (guideTab === t[0] ? ' on' : '') + '" href="#/guide?tab=' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</div>';
    if (guideTab === 'playbook') {
      C.PLAYBOOK.forEach(function (sec) { h += '<section class="card"><h2>' + sec[0] + '</h2><ul class="dots">' + sec[1].map(function (x) { return '<li>' + C.glossed(x) + '</li>'; }).join('') + '</ul></section>'; });
    } else if (guideTab === 'commands') {
      h += '<p class="muted">The command word tells you what the examiner wants. Tap a word for the Chinese.</p>';
      h += C.COMMANDS.map(function (c) { return '<section class="card"><h2>' + C.glossed(c[0]) + '</h2><p>' + E(c[1]) + '</p><p class="ex">' + E(c[2]) + '</p><p class="muted small">' + E(c[3]) + '</p></section>'; }).join('');
      h += '<button class="primary" data-act="cmddrill">Drill: what does this question want?</button>';
    } else if (guideTab === 'traps') {
      subjectKeys.forEach(function (s) { h += '<section class="card"><h2>' + SUBJ[s].name + '</h2><dl class="traps">' + C.TRAPS[s].map(function (t) { return '<dt>✗ ' + C.rich(t[0]) + '</dt><dd>✓ ' + C.glossed(t[1]) + '</dd>'; }).join('') + '</dl></section>'; });
    } else {
      h += '<p class="muted">Sentences that collect marks. Read them aloud until they feel natural.</p>';
      subjectKeys.forEach(function (s) {
        h += '<section class="card"><h2>' + SUBJ[s].name + '</h2><ul class="phr">' + C.PHRASES.filter(function (x) { return x[0] === s; }).map(function (x) { return '<li><span>' + C.glossed(x[1]) + '</span><button class="ghost sm" data-say="' + E(x[1]) + '">🔊</button></li>'; }).join('') + '</ul></section>';
      });
    }
    view.innerHTML = h;
  }
  function commandDrill() {
    var items = C.BANK.filter(function (b) { return b.type === 'text'; });
    var cmds = ['Describe', 'Explain', 'Compare', 'State', 'Evaluate'];
    var qsArr = C.shuffle(items).slice(0, 8).map(function (b) {
      var right = b.cmd;
      var wrongs = C.shuffle(cmds.filter(function (c) { return c !== right; })).slice(0, 3);
      var ch = [right].concat(wrongs);
      var desc = {};
      C.COMMANDS.forEach(function (c) { desc[c[0]] = c[1]; });
      return { id: 'cmd-' + b.id, s: b.s, t: b.t, tier: 1, cmd: 'Choose', type: 'mcq', marks: 1, q: 'What is this question asking you to do?\n\n"' + b.q + '"', choices: ch.map(function (c) { return c + ': ' + (desc[c] || ''); }), ans: 0, why: 'The command word is ' + right + '. ' + (desc[right] || '') };
    });
    startSession('Command word drill', qsArr, { from: '#/guide?tab=commands' });
  }

  /* ---------- plan ---------- */
  function renderPlan() {
    var ed = C.examDate(), p = ed.split('-');
    var exam = new Date(+p[0], +p[1] - 1, +p[2]);
    var d = function (days) { var x = new Date(exam); x.setDate(x.getDate() - days); return C.today(x); };
    var phases = [
      ['Build', C.today(), d(85), 'Finish every topic in Daybook. In Coach: the warm-up every day, then drill the topic you studied. Calculations and Paper 6 skills twice a week.', ['Daybook section, then Coach topic drill (8 questions)', 'Warm-up (10 questions)', 'Error notebook: everything due', 'Saturday: one Paper 2 style simulation per subject']],
      ['Past papers', d(84), d(29), 'Now the past papers carry the work. Two per week per subject, alternating Paper 4 and Paper 2, plus one Paper 6 a week. Mark strictly and log every one.', ['Past paper (timed) or exam simulation', 'Log score and lost topics in the tracker', 'Drill the two weakest topics on the heat map', 'Error notebook every day']],
      ['Exam mode', d(28), d(4), 'Daybook’s last-month sprint plus full timed papers. Fix weaknesses; do not start new material.', ['Daybook sprint set', 'Paper 4 style simulation for one subject', 'Error notebook', 'Playbook: one subject’s traps each day']],
      ['Final days', d(3), ed, 'Light and calm. Definitions, traps, phrases that score. Sleep.', ['Definitions (Daybook)', 'Playbook traps and phrases', 'Ten-question warm-up only']]
    ];
    var today = C.today();
    var h = '<a class="back" href="#/">← Desk</a><h1>The plan to April</h1><p class="lead">Four phases, counted back from your first theory paper on ' + ed + ' (change it in Daybook’s plan). About 60–90 minutes a day in Coach on top of Daybook.</p>';
    phases.forEach(function (ph) {
      var now = today >= ph[1] && today <= ph[2];
      h += '<section class="card' + (now ? ' accent' : '') + '"><div class="spread"><h2>' + ph[0] + (now ? ' <span class="chip tier2">now</span>' : '') + '</h2><span class="muted small">' + ph[1] + ' → ' + ph[2] + '</span></div><p>' + E(ph[3]) + '</p><p class="sublabel">A normal day</p><ol class="dots">' + ph[4].map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ol></section>';
    });
    h += '<section class="card"><h2>Targets that predict an A</h2><ul class="dots"><li>Error notebook under 30 items, and cleared faster than it grows.</li><li>Every heat-map topic green or light green by the end of February.</li><li>Past paper scores above 75 % in March, marked strictly.</li><li>No blank answers: in timed sittings, every question attempted.</li></ul></section>';
    view.innerHTML = h;
  }

  /* ---------- sync and settings ---------- */
  function renderSync() {
    var st = C.state.settings;
    var h = '<a class="back" href="#/">← Desk</a><h1>Backup and settings</h1>';
    h += '<section class="card"><h2>Settings</h2><div class="pills">' + pill('set', 'timer', 'Timed mode by default', st.timer) + pill('set', 'hints', 'Show 中文提示 on hard questions', st.hints) + '</div><p class="muted small">Tap any underlined subject term in a question to see its Chinese. Everything else stays in English.</p></section>';
    h += '<section class="card"><h2>Move progress to another device</h2><p class="muted">Progress is saved in this browser only. Copy the code, send it to yourself, paste it on the other device and press Merge. Nothing is deleted: the two are combined.</p>' +
      '<button class="primary" data-act="export">Copy my code</button><textarea id="synccode" rows="4" placeholder="Paste a code here"></textarea><button class="ghost" data-act="import">Merge this code</button></section>';
    h += '<section class="card"><h2>Use it offline</h2><p class="muted">On iPad or iPhone: open this page in Safari, tap Share, then <b>Add to Home Screen</b>. After one visit with internet, Coach and Daybook open without a connection.</p></section>';
    h += '<section class="card"><h2>Question bank</h2><p class="muted">' + C.BANK.length + ' written and multiple-choice questions, ' + C.GENS.length + ' calculation generators with fresh numbers every time. All original, written in the style of the Extended papers; no past-paper questions are copied.</p></section>';
    view.innerHTML = h;
  }
  function exportCode() {
    var s = JSON.stringify(C.state);
    var code = 'COACH1:' + btoa(unescape(encodeURIComponent(s)));
    copy(code);
    $('#synccode').value = code;
    toast('Code copied.');
  }
  function importCode() {
    var raw = $('#synccode').value.trim();
    try {
      var d = JSON.parse(decodeURIComponent(escape(atob(raw.replace(/^COACH1:/, '')))));
      var st = C.state, seen = {};
      st.log.forEach(function (l) { seen[l.at + l.id] = 1; });
      (d.log || []).forEach(function (l) { if (!seen[l.at + l.id]) st.log.push(l); });
      st.log.sort(function (a, b) { return a.at - b.at; });
      Object.keys(d.errors || {}).forEach(function (k) { var a = st.errors[k], b = d.errors[k]; if (!a || b.last > a.last) st.errors[k] = b; });
      Object.keys(d.papers || {}).forEach(function (k) { var a = st.papers[k], b = d.papers[k]; if (!a || (b.date || '') >= (a.date || '')) st.papers[k] = b; });
      Object.keys(d.days || {}).forEach(function (k) { st.days[k] = Math.max(st.days[k] || 0, d.days[k]); });
      st.cleared = Math.max(st.cleared || 0, d.cleared || 0);
      C.save(); toast('Merged.'); render();
    } catch (e) { toast('That code could not be read.'); }
  }
  function copy(t) {
    try { navigator.clipboard.writeText(t); } catch (e) {
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove();
    }
  }

  /* ---------- toast, popover ---------- */
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function showTerm(btn) {
    var pop = $('#pop');
    pop.innerHTML = '<b>' + E(btn.dataset.en) + '</b><span>' + E(btn.dataset.zh) + '</span><button class="ghost sm" data-say="' + E(btn.dataset.en) + '">🔊</button>';
    var r = btn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(window.innerWidth - 260, r.left + window.scrollX)) + 'px';
    pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
    pop.classList.add('show');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-pt]');
    if (li && S) {
      li.classList.toggle('hit'); li.classList.toggle('miss');
      li.querySelector('.tick').textContent = li.classList.contains('hit') ? '✓' : '✗';
      var cq = S.qs[S.i], n = Math.min($$('li[data-pt].hit').length, cq.marks);
      $$('.mk').forEach(function (b) { b.classList.toggle('on', +b.dataset.mk === n); });
      return;
    }
    var t = e.target.closest('button, a');
    if (!e.target.closest('#pop') && !(t && t.classList.contains('term'))) $('#pop').classList.remove('show');
    if (!t) return;
    if (t.classList.contains('term')) { e.preventDefault(); showTerm(t); return; }
    if (t.dataset.say) { C.speak(t.dataset.say); return; }
    if (t.dataset.ci !== undefined && S) { check(+t.dataset.ci); return; }
    if (t.dataset.step !== undefined && S) { var oq = S.qs[S.i]; if (!oq._answered) { oq._picked.push(+t.dataset.step); var keepT = S.qt0; renderSession(); S.qt0 = keepT; tick(); } return; }
    if (t.dataset.reason) {
      $$('[data-reason]').forEach(function (b) { b.classList.remove('on'); }); t.classList.add('on');
      var cq = S && S.qs[S.i]; if (cq) { cq._reason = t.dataset.reason; if (cq.type === 'mcq' || cq.type === 'order') C.setReason(cq, t.dataset.reason); }
      return;
    }
    if (t.dataset.mk !== undefined) { $$('.mk').forEach(function (b) { b.classList.remove('on'); }); t.classList.add('on'); return; }
    if (t.dataset.pill) {
      if (t.dataset.pill === 'set') { var k = t.dataset.val; C.state.settings[k] = !C.state.settings[k]; C.save(); renderSync(); return; }
      togglePill(t.dataset.pill, t.dataset.val); return;
    }
    if (t.dataset.sim) { var sp = t.dataset.sim.split(':'); examSim(sp[0], sp[1]); return; }
    if (t.dataset.drill) { var p = t.dataset.drill.split(':'); startSession(SUBJ[p[0]].name + ' ' + p[1] + ' · ' + C.topicName(p[0], p[1]), C.buildSet({ subjects: [p[0]], topics: [t.dataset.drill], n: 8 }), { timed: C.state.settings.timer, from: location.hash || '#/' }); return; }
    if (t.dataset.del) { delete C.state.errors[t.dataset.del]; C.save(); renderErrors(); return; }
    if (t.dataset.paper) { paperOpen = t.dataset.paper; renderPapers(); var f = $('#pform'); if (f) f.scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.dataset.ptopic) { t.classList.toggle('on'); return; }
    var go = t.dataset.go, act = t.dataset.act;
    if (go === 'warmup') { startSession('Today’s warm-up', C.warmupSet(), { timed: C.state.settings.timer }); return; }
    if (go === 'errors-due') { var qsArr = C.dueErrors().slice(0, 20).map(fromError).filter(Boolean); startSession('Error review', qsArr, { from: '#/errors' }); return; }
    if (!act) return;
    var q = S && S.qs[S.i];
    if (act === 'speak' && q) C.speak(q.q);
    if (act === 'speakmodel' && q) C.speak(q.model || (q.points || []).map(function (p) { return p.t; }).join(' '));
    if (act === 'hint' && q) $('#hintbox').innerHTML = '<p class="hint">' + C.glossed(q.hint) + '</p>';
    if (act === 'zh' && q) $('#hintbox').innerHTML = '<p class="hint zh">' + E(q.zh) + '</p>';
    if (act === 'check') check();
    if (act === 'resume') resume();
    if (act === 'checkorder') checkOrder();
    if (act === 'undo' && q && !q._answered) { q._picked.pop(); var kt = S.qt0; renderSession(); S.qt0 = kt; tick(); }
    if (act === 'speakorder' && q) C.speak(q.steps.join('. '));
    if (act === 'mcqmode') { }
    if (act === 'next') next();
    if (act === 'cleartopics') { setup.topics = []; renderPractice(); }
    if (act === 'startcustom') startSession('Custom practice', C.buildSet(setup), { timed: C.state.settings.timer, from: '#/practice' });
    if (act === 'olderpapers') { paperAll = true; renderPapers(); }
    if (act === 'closepaper') { paperOpen = null; renderPapers(); }
    if (act === 'savepaper') savePaper(t.dataset.code);
    if (act === 'delpaper') { delete C.state.papers[t.dataset.code]; C.save(); paperOpen = null; renderPapers(); }
    if (act === 'copyreport') { copy($('#reptext').textContent); toast('Report copied.'); }
    if (act === 'cmddrill') commandDrill();
    if (act === 'export') exportCode();
    if (act === 'import') importCode();
  });

  /* ---------- router ---------- */
  function render() {
    clearInterval(timerH);
    var h = (location.hash || '#/').split('?')[0];
    var routes = { '#/': renderHome, '#/session': renderSession, '#/practice': renderPractice, '#/errors': renderErrors, '#/map': renderMap, '#/papers': renderPapers, '#/report': renderReport, '#/guide': renderGuide, '#/sync': renderSync, '#/exam': renderExam, '#/plan': renderPlan, '#/spell': function () { C.renderSpell(view); }, '#/print': function () { C.renderPrint(view); }, '#/cards': function () { C.renderCards(view); } };
    (routes[h] || renderHome)();
    $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === h); });
    document.title = 'Coach · IGCSE sciences';
  }
  window.addEventListener('hashchange', function () { if (location.hash.split('?')[0] !== '#/session' && S && !S.done) S = S; render(); window.scrollTo(0, 0); });
  render();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('../sw.js').catch(function () {});
})();
