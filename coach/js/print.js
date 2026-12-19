/* Printable worksheets: practise on paper (no device), mark with the answer pages. */
(function () {
  'use strict';
  var C = window.C, E = C.esc;
  var P = { subjects: ['biology', 'chemistry', 'physics'], focus: 'mix', n: 20, tiers: [1, 2, 3], formulas: true, sheet: null };

  var FORMULAS = {
    physics: ['speed = distance ÷ time', 'a = (v − u) ÷ t', 'F = ma', 'W = mg  (g = 9.8 N/kg)', 'ρ = m ÷ V', 'moment = F × d', 'F = kx', 'p = mv', 'impulse = FΔt = Δp',
      'E_k = ½mv^2', 'ΔE_p = mgΔh', 'W = Fd = ΔE', 'P = W ÷ t = ΔE ÷ t', 'efficiency = useful output ÷ total input × 100%', 'p = F ÷ A', 'Δp = ρgΔh',
      'ΔE = mcΔθ', 'pV = constant', 'v = fλ', 'n = sin i ÷ sin r', 'n = 1 ÷ sin c', 'Q = It', 'V = IR', 'P = IV', 'E = IVt', 'R = R_1 + R_2 (series)', '1/R = 1/R_1 + 1/R_2 (parallel)',
      'V_p ÷ V_s = N_p ÷ N_s', 'V_pI_p = V_sI_s', 'orbital speed v = 2πr ÷ T', 'd = v × t (age of Universe: d ÷ v)'],
    chemistry: ['moles = mass ÷ M_r', 'moles of gas = volume (dm^3) ÷ 24', 'concentration (mol/dm^3) = moles ÷ volume (dm^3)', 'percentage yield = actual ÷ theoretical × 100',
      'percentage purity = pure mass ÷ sample mass × 100', '% by mass = (A_r × number of atoms) ÷ M_r × 100', 'energy change = bonds broken − bonds made', 'R_f = spot distance ÷ solvent distance', '1 dm^3 = 1000 cm^3'],
    biology: ['magnification = image size ÷ actual size', '1 mm = 1000 µm', 'rate = 1 ÷ time', 'percentage change = (final − initial) ÷ initial × 100', 'mean = total ÷ number of values', 'energy passed on ≈ 10% per trophic level']
  };

  function pill(group, val, label, on) { return '<button class="pill' + (on ? ' on' : '') + '" data-ppill="' + group + '" data-val="' + val + '">' + E(label) + '</button>'; }

  function table(text) {
    return String(text).split(/\n\n/).map(function (blk) {
      if (blk.indexOf('  |  ') < 0) return '<p>' + C.rich(blk) + '</p>';
      var rows = blk.trim().split('\n').map(function (r) { return r.split('  |  '); });
      return '<table class="dtab"><thead><tr>' + rows[0].map(function (c) { return '<th>' + C.rich(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + C.rich(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }).join('');
  }

  function fromError(e) {
    if (e.gen) { var g = C.genByKey(e.gen); return g ? C.genQ(g) : null; }
    for (var i = 0; i < C.BANK.length; i++) if (C.BANK[i].id === e.id) return JSON.parse(JSON.stringify(C.BANK[i]));
    return null;
  }

  function build() {
    var qs = [], n = P.n;
    var subs = P.subjects.length ? P.subjects : ['biology', 'chemistry', 'physics'];
    if (P.focus === 'errors') {
      Object.keys(C.state.errors || {}).map(function (k) { return C.state.errors[k]; }).filter(function (e) { return subs.indexOf(e.s) >= 0; }).slice(0, n).forEach(function (e) { var q = fromError(e); if (q) qs.push(q); });
    } else if (P.focus === 'weak') {
      C.weakest(8).filter(function (w) { return subs.indexOf(w.s) >= 0; }).forEach(function (w) {
        qs = qs.concat(C.buildSet({ subjects: [w.s], topics: [w.s + ':' + w.t], tiers: P.tiers, n: Math.ceil(n / 5) }));
      });
    }
    if (qs.length < n) {
      var per = Math.ceil((n - qs.length) / subs.length);
      subs.forEach(function (s) { qs = qs.concat(C.buildSet({ subjects: [s], tiers: P.tiers, kind: P.focus === 'calc' ? 'calc' : P.focus === 'written' ? 'written' : 'mix', n: per })); });
    }
    /* order types do not print well as a list to tap; keep them but as "number the steps" */
    var seen = {};
    qs = qs.filter(function (q) { var k = q.id || q.q; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, n);
    qs.forEach(function (q) {
      if (q.type === 'mcq') q._order = C.shuffle(q.choices.map(function (_, i) { return i; }));
      if (q.type === 'order') q._order = C.shuffle(q.steps.map(function (_, i) { return i; }));
    });
    P.sheet = { qs: qs, at: Date.now() };
  }

  function lines(k) { var h = ''; for (var i = 0; i < k; i++) h += '<div class="wline"></div>'; return h; }

  function questionHTML(q, i) {
    var head = '<div class="pq"><div class="pqh"><b>' + (i + 1) + '.</b> <span class="muted small">' + C.SUBJECTS[q.s].name + ' · ' + E(q.t + ' ' + C.topicName(q.s, q.t)) + '</span><span class="pmk">[' + (q.marks || 1) + ']</span></div>';
    if (q.cmd) head += '<p class="small"><b>' + E(q.cmd) + '</b></p>';
    var body = table(q.q);
    if (q.type === 'mcq') body += '<ol class="pch" type="A">' + q._order.map(function (ci) { return '<li>' + C.rich(q.choices[ci]) + '</li>'; }).join('') + '</ol><p class="small">Answer: ______</p>';
    else if (q.type === 'num') body += lines(3) + '<p class="small">Answer: ____________________ ' + C.rich(q.unit || '') + '</p>';
    else if (q.type === 'order') body += '<p class="small">Number the steps 1–' + q.steps.length + ' in the right order.</p><ul class="pord">' + q._order.map(function (si) { return '<li><span class="box"></span> ' + C.rich(q.steps[si]) + '</li>'; }).join('') + '</ul>';
    else body += lines(Math.max(2, Math.min(10, (q.marks || 2) * 2)));
    return head + body + '</div>';
  }

  function answerHTML(q, i) {
    var a = '';
    if (q.type === 'mcq') a = '<b>' + 'ABCD'[q._order.indexOf(q.ans)] + '</b>: ' + C.rich(q.choices[q.ans]) + (q.why ? ' <span class="muted">' + C.rich(q.why) + '</span>' : '');
    else if (q.type === 'num') a = '<b>' + E(C.fmt(q.ans, 3)) + ' ' + C.rich(q.unit || '') + '</b>' + ((q.work || []).length ? '<ol class="work">' + q.work.map(function (x) { return '<li>' + C.rich(x) + '</li>'; }).join('') + '</ol>' : '');
    else if (q.type === 'order') a = q.steps.map(function (st, k) { return (k + 1) + ') ' + C.rich(st); }).join('<br>');
    else {
      a = '<ul class="pts">' + q.points.map(function (p) { return '<li>☐ ' + C.rich(p.t) + '</li>'; }).join('') + '</ul>' +
        (q.points.length > q.marks ? '<p class="small muted">Any ' + q.marks + ' points.</p>' : '') +
        (q.model ? '<p class="small"><i>Model:</i> ' + C.rich(q.model) + '</p>' : '');
    }
    return '<div class="pa"><b>' + (i + 1) + '.</b> <span class="pmk">[' + (q.marks || 1) + ']</span> ' + a + '</div>';
  }

  function sheetHTML() {
    var qs = P.sheet.qs, total = qs.reduce(function (t, q) { return t + (q.marks || 1); }, 0);
    var subs = P.subjects.map(function (s) { return C.SUBJECTS[s].name; }).join(', ');
    var h = '<div class="sheet"><div class="wshead"><h2>IGCSE practice sheet</h2><p>' + E(subs) + ' · ' + qs.length + ' questions · ' + total + ' marks · aim for about ' + Math.round(total * 1.2) + ' minutes</p>' +
      '<p>Date: ______________ &nbsp; Score: ______ / ' + total + '</p><p class="small">Use black pen. Show your working. Use exam words. Mark it with the answer pages, then redo every question you dropped marks on the next day.</p></div>';
    h += qs.map(questionHTML).join('');
    if (P.formulas) {
      h += '<div class="pbreak"></div><h2>Formula and fact sheet</h2><p class="small">Learn these. IGCSE gives you no formula sheet.</p>';
      P.subjects.forEach(function (s) { h += '<h3>' + C.SUBJECTS[s].name + '</h3><ul class="fsheet">' + FORMULAS[s].map(function (f) { return '<li>' + C.rich(f) + '</li>'; }).join('') + '</ul>'; });
    }
    h += '<div class="pbreak"></div><h2>Answers and mark scheme</h2><p class="small">Tick each mark-scheme point you made. Same idea in different words counts; vague words (it, more, affects) do not.</p>' + qs.map(answerHTML).join('');
    return h + '</div>';
  }

  C.renderPrint = function (view) {
    var h = '<section class="card noprint"><h2>Print a worksheet</h2><p class="muted">For days without a screen: print or save as PDF, do it on paper, then mark it with the answer pages at the end. On iPad: Share → Print → pinch out to save a PDF.</p>' +
      '<h3>Subjects</h3><div class="pills">' + ['biology', 'chemistry', 'physics'].map(function (s) { return pill('s', s, C.SUBJECTS[s].name, P.subjects.indexOf(s) >= 0); }).join('') + '</div>' +
      '<h3>Focus</h3><div class="pills">' + [['mix', 'Mixed'], ['weak', 'My weakest topics'], ['errors', 'My error notebook'], ['calc', 'Calculations'], ['written', 'Written']].map(function (f) { return pill('f', f[0], f[1], P.focus === f[0]); }).join('') + '</div>' +
      '<h3>Level</h3><div class="pills">' + [1, 2, 3].map(function (t) { return pill('t', t, C.TIERS[t], P.tiers.indexOf(t) >= 0); }).join('') + '</div>' +
      '<h3>Questions</h3><div class="pills">' + [10, 20, 30, 40].map(function (n) { return pill('n', n, n + '', P.n === n); }).join('') + '</div>' +
      '<div class="pills">' + pill('fm', 1, 'Add formula sheet', P.formulas) + '</div>' +
      '<div class="row"><button class="primary" data-pact="make">Make sheet</button>' + (P.sheet ? '<button class="primary" data-pact="print">🖨 Print / save PDF</button><button class="ghost" data-pact="make">New questions</button>' : '') + '</div></section>';
    if (P.sheet) h += P.sheet.qs.length ? sheetHTML() : '<p class="muted">No questions for this choice yet. Try Mixed.</p>';
    view.innerHTML = h;
  };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ppill],[data-pact]');
    if (!t || (location.hash || '').indexOf('#/print') !== 0) return;
    var view = document.getElementById('view');
    if (t.dataset.ppill) {
      var g = t.dataset.ppill, v = t.dataset.val;
      if (g === 's') { var i = P.subjects.indexOf(v); if (i >= 0) { if (P.subjects.length > 1) P.subjects.splice(i, 1); } else P.subjects.push(v); }
      if (g === 'f') P.focus = v;
      if (g === 't') { var tv = +v, j = P.tiers.indexOf(tv); if (j >= 0) { if (P.tiers.length > 1) P.tiers.splice(j, 1); } else P.tiers.push(tv); }
      if (g === 'n') P.n = +v;
      if (g === 'fm') P.formulas = !P.formulas;
      P.sheet = null; C.renderPrint(view); return;
    }
    if (t.dataset.pact === 'make') { build(); C.renderPrint(view); }
    if (t.dataset.pact === 'print') window.print();
  });
})();
