/* Definition cards with spaced review (Leitner boxes). */
(function () {
  'use strict';
  var C = window.C, E = C.esc;
  var GAPS = [0, 1, 3, 7, 16, 35, 70];
  var R = null, subj = 'all', mode = 'write';

  function st() { C.state.cards = C.state.cards || {}; return C.state.cards; }
  function key(d) { return d[0] + ':' + d[2]; }
  var ZH = {"Species": "物种", "Organ": "器官", "Organ system": "器官系统", "Ingestion": "摄食", "Mechanical digestion": "物理性消化", "Chemical digestion": "化学性消化", "Egestion": "排遗", "Transmissible disease": "传染病", "Excretion": "排泄", "Drug": "药物", "Asexual reproduction": "无性生殖", "Sexual reproduction": "有性生殖", "Dominant allele": "显性等位基因", "Recessive allele": "隐性等位基因", "Adaptive feature": "适应性特征", "Food chain": "食物链", "Decomposer": "分解者", "Population": "种群", "Community": "群落", "Ecosystem": "生态系统", "Sustainable resource": "可持续资源", "Element": "元素", "Compound": "化合物", "Mixture": "混合物", "Mass number (nucleon number)": "质量数", "Exothermic reaction": "放热反应", "Endothermic reaction": "吸热反应", "Redox reaction": "氧化还原反应", "Base": "碱", "Amphoteric oxide": "两性氧化物", "Hydrated substance": "水合物", "Saturated compound": "饱和化合物", "Unsaturated compound": "不饱和化合物", "Pure substance": "纯净物", "Solvent": "溶剂", "Speed": "速率", "Mass": "质量", "Weight": "重力", "Moment of a force": "力矩", "Principle of conservation of energy": "能量守恒定律", "Melting point": "熔点", "Transverse wave": "横波", "Longitudinal wave": "纵波", "Electric current": "电流"};
  function zh(term) {
    if (ZH[term]) return ZH[term];
    var t = term.toLowerCase().replace(/\s*\(.*\)/, '');
    return (C.GLOSS && (C.GLOSS[t] || C.GLOSS[t.replace(/s$/, '')])) || '';
  }
  C.cardsDue = function () {
    var s = st(), d = C.today();
    return C.DEFS.filter(function (x) { var c = s[key(x)]; return c && c.due <= d; }).length;
  };
  function deckCounts(sub) {
    var s = st(), d = C.today(), list = C.DEFS.filter(function (x) { return sub === 'all' || x[0] === sub; });
    var due = 0, fresh = 0, known = 0;
    list.forEach(function (x) { var c = s[key(x)]; if (!c) fresh++; else { if (c.due <= d) due++; if (c.box >= 3) known++; } });
    return { total: list.length, due: due, fresh: fresh, known: known };
  }
  function newRound() {
    var s = st(), d = C.today();
    var list = C.DEFS.filter(function (x) { return subj === 'all' || x[0] === subj; });
    var due = C.shuffle(list.filter(function (x) { var c = s[key(x)]; return c && c.due <= d; }));
    var fresh = list.filter(function (x) { return !s[key(x)]; });
    if (subj === 'all') { /* take new cards from all three sciences in turn */
      var by = { biology: [], chemistry: [], physics: [] }, mix = [];
      fresh.forEach(function (x) { by[x[0]].push(x); });
      for (var k = 0; mix.length < fresh.length; k++) ['biology', 'chemistry', 'physics'].forEach(function (sb) { if (by[sb][k]) mix.push(by[sb][k]); });
      fresh = mix;
    }
    R = { list: due.slice(0, 20).concat(fresh.slice(0, Math.max(0, 12 - Math.min(due.length, 20)))), i: 0, shown: false, ok: 0, typed: '' };
    if (!R.list.length) R.list = C.shuffle(list).slice(0, 10);
  }
  function rate(q) {
    var d = R.list[R.i], s = st(), c = s[key(d)] || { box: 0, seen: 0, lapses: 0 };
    c.seen++;
    if (q === 0) { c.box = 0; c.lapses++; } else if (q === 1) c.box = Math.max(1, c.box); else { c.box = Math.min(GAPS.length - 1, c.box + (q === 3 ? 2 : 1)); R.ok++; }
    c.due = C.addDays(C.today(), q === 0 ? 0 : GAPS[c.box] || 1);
    s[key(d)] = c; C.save();
    if (q === 0) R.list.push(d); /* see it again this round */
    R.i++; R.shown = false; R.typed = '';
  }

  C.renderCards = function (view) {
    if (!R) newRound();
    var h = '<a class="back" href="#/">← Desk</a><h1>Definitions</h1><p class="lead">“Define …” questions are free marks if you know the exact wording. Cards you miss come back sooner.</p>';
    h += '<div class="pills">' + [['all', 'All'], ['biology', 'Biology'], ['chemistry', 'Chemistry'], ['physics', 'Physics']].map(function (x) { var n = deckCounts(x[0]); return '<button class="pill' + (subj === x[0] ? ' on' : '') + '" data-cd-s="' + x[0] + '">' + x[1] + ' <small style="opacity:.7">' + n.known + '/' + n.total + '</small></button>'; }).join('') +
      '</div><div class="pills"><button class="pill' + (mode === 'write' ? ' on' : '') + '" data-cd-m="write">Write it</button><button class="pill' + (mode === 'flip' ? ' on' : '') + '" data-cd-m="flip">Say it, then flip</button></div>';
    if (R.i >= R.list.length) {
      var n = deckCounts(subj);
      h += '<section class="card center"><h1 class="big">' + R.ok + ' / ' + R.list.length + '</h1><p>Known well: ' + n.known + ' of ' + n.total + '. Due now: ' + n.due + '. Not seen yet: ' + n.fresh + '.</p><button class="primary" data-cd="again">Next round</button></section>';
      view.innerHTML = h; return;
    }
    var d = R.list[R.i], c = st()[key(d)], z = zh(d[2]);
    h += '<section class="qcard"><div class="qmeta"><span class="chip subj ' + d[0] + '">' + C.SUBJECTS[d[0]].name + '</span><span class="chip">' + d[1] + ' · ' + E(C.topicName(d[0], d[1])) + '</span>' + (c ? '<span class="chip">box ' + c.box + '</span>' : '<span class="chip">new</span>') + '<span class="muted small" style="margin-left:auto">' + (R.i + 1) + ' / ' + R.list.length + '</span></div>' +
      '<p class="cmd">Define</p><h2 class="cardterm">' + C.rich(d[2]) + (z ? ' <span class="zh small">' + E(z) + '</span>' : '') + '</h2>';
    if (!R.shown) {
      h += mode === 'write' ? '<textarea id="cdin" rows="3" placeholder="Write the definition in your own exam English">' + E(R.typed) + '</textarea><div class="row"><button class="primary" data-cd="show">Check</button><button class="ghost" data-cd="say">🔊</button></div>'
        : '<p class="muted">Say the definition out loud first. Then flip.</p><div class="row"><button class="primary" data-cd="show">Flip</button><button class="ghost" data-cd="say">🔊</button></div>';
    } else {
      var hit = null;
      if (mode === 'write' && R.typed.trim()) hit = C.markText(R.typed, [{ t: d[3] }], 1).got;
      h += (mode === 'write' ? '<p class="muted small">You wrote: ' + E(R.typed || '(nothing)') + '</p>' : '') +
        '<div class="feedback ' + (hit === 1 ? 'ok' : hit === 0 ? 'bad' : '') + '"><p class="model">' + C.glossed(d[3]) + '</p>' +
        (hit === null ? '' : '<p class="small">' + (hit ? 'Key words match. Check the details too.' : 'Key words missing. Compare word by word.') + '</p>') +
        '<button class="ghost sm" data-cd="saydef">🔊 Hear it</button></div>' +
        '<p class="muted small">How well did you know it?</p><div class="row"><button class="ghost" data-cd-r="0">Again</button><button class="ghost" data-cd-r="1">Partly</button><button class="primary" data-cd-r="2">Got it</button><button class="ghost" data-cd-r="3">Easy</button></div>';
    }
    h += '</section>';
    view.innerHTML = h;
    var inp = view.querySelector('#cdin'); if (inp) { inp.focus(); inp.addEventListener('input', function () { R.typed = inp.value; }); }
  };

  document.addEventListener('click', function (e) {
    if ((location.hash || '').indexOf('#/cards') !== 0) return;
    var t = e.target.closest('[data-cd],[data-cd-r],[data-cd-s],[data-cd-m]'); if (!t) return;
    var view = document.getElementById('view'), d = R && R.list[R.i];
    if (t.dataset.cdS) { subj = t.dataset.cdS; newRound(); }
    else if (t.dataset.cdM) { mode = t.dataset.cdM; R.shown = false; }
    else if (t.dataset.cdR !== undefined) rate(+t.dataset.cdR);
    else if (t.dataset.cd === 'show') R.shown = true;
    else if (t.dataset.cd === 'again') newRound();
    else if (t.dataset.cd === 'say' && d) { C.speak(d[2]); return; }
    else if (t.dataset.cd === 'saydef' && d) { C.speak(d[2] + '. ' + d[3]); return; }
    C.renderCards(view);
  });
})();
