/* Spelling drill: hear the word (and see the Chinese if needed), type the English. Examiners do not give marks for a term spelt so badly it could be another word. */
(function () {
  'use strict';
  var C = window.C;
  var EXTRA = { 'oesophagus': '食道', 'hydrochloric acid': '盐酸', 'sulfuric acid': '硫酸', 'ammonia': '氨', 'nucleus': '原子核 / 细胞核', 'conduction': '传导',
    'chromatography': '色谱法', 'polymerisation': '聚合', 'gravitational': '引力的', 'electromagnetic': '电磁的', 'radioactive': '放射性的', 'carbohydrase': '碳水化合物酶',
    'thermometer': '温度计', 'measuring cylinder': '量筒', 'conical flask': '锥形瓶', 'evaporating basin': '蒸发皿', 'ventricle': '心室', 'cytoplasm': '细胞质', 'precipitate': '沉淀', 'catalyst': '催化剂' };
  var WORDS = ['haemoglobin', 'chlorophyll', 'photosynthesis', 'mitochondria', 'diffusion', 'osmosis', 'peristalsis', 'glomerulus', 'oesophagus', 'ventricle',
    'capillaries', 'phloem', 'xylem', 'stomata', 'transpiration', 'emulsification', 'cytoplasm', 'ribosomes', 'vacuole', 'magnification', 'adrenaline', 'homeostasis',
    'chromosome', 'heterozygous', 'homozygous', 'phenotype', 'genotype', 'eutrophication', 'deforestation', 'biodiversity', 'antibodies', 'pathogen', 'vaccination',
    'accommodation', 'ultrafiltration', 'deamination', 'fertilisation', 'germination', 'meiosis', 'mitosis',
    'hydrochloric acid', 'sulfuric acid', 'electrolysis', 'electrolyte', 'precipitate', 'crystallisation', 'chromatography', 'fermentation', 'polymerisation', 'hydrocarbon',
    'ammonia', 'neutralisation', 'exothermic', 'endothermic', 'catalyst', 'equilibrium', 'oxidation', 'amphoteric', 'isotope', 'anhydrous', 'effervescence', 'conical flask', 'evaporating basin',
    'acceleration', 'velocity', 'momentum', 'efficiency', 'refraction', 'diffraction', 'frequency', 'wavelength', 'amplitude', 'resistance', 'thermistor', 'transformer',
    'solenoid', 'radioactive', 'ionisation', 'nucleus', 'galaxy', 'gravitational', 'density', 'conduction', 'convection', 'evaporation', 'potential difference',
    'electromagnetic', 'longitudinal', 'transverse', 'thermometer', 'measuring cylinder'];
  function zhFor(w) { return (C.GLOSS && C.GLOSS[w]) || EXTRA[w] || ''; }
  var R = null;
  function newRound() {
    var stats = C.state.spell || {};
    var sorted = C.shuffle(WORDS).sort(function (a, b) { var sa = stats[a] || { m: 0, ok: 0 }, sb = stats[b] || { m: 0, ok: 0 }; return (sb.m * 2 - sb.ok) - (sa.m * 2 - sa.ok); });
    var weak = sorted.slice(0, 4), rest = C.shuffle(sorted.slice(4)).slice(0, 6);
    R = { list: C.shuffle(weak.concat(rest)), i: 0, ok: 0, showZh: false, answered: false };
  }
  C.renderSpell = function (view) {
    if (!R) newRound();
    var E = C.esc;
    if (R.i >= R.list.length) {
      view.innerHTML = '<a class="back" href="#/">← Desk</a><h1>Spelling</h1><section class="card center"><h1 class="big">' + R.ok + ' / ' + R.list.length + '</h1><p>Words you miss come back more often.</p><button class="primary" data-sp="again">Another 10</button></section>';
      return;
    }
    var w = R.list[R.i];
    var h = '<a class="back" href="#/">← Desk</a><h1>Spelling</h1><p class="lead">Listen, then type the English term. British spelling, as Cambridge uses it.</p>';
    h += '<section class="qcard"><p class="muted">' + (R.i + 1) + ' / ' + R.list.length + '</p><div class="row"><button class="primary" data-sp="say">🔊 Play the word</button><button class="ghost" data-sp="zh">Show Chinese</button></div>' +
      (R.showZh ? '<p class="hint zh">' + E(zhFor(w)) + '</p>' : '') +
      '<input id="spin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the word">' +
      '<div id="spfb"></div><button class="primary" data-sp="check">Check</button></section>';
    view.innerHTML = h;
    var inp = view.querySelector('#spin');
    inp.focus();
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); (R.answered ? next : check)(view); } });
    setTimeout(function () { C.speak(w); }, 250);
  };
  function check(view) {
    var w = R.list[R.i], v = view.querySelector('#spin').value.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!v) return;
    var ok = v === w || v === w.replace(/isation/, 'ization').replace(/ise$/, 'ize');
    var st = C.state.spell = C.state.spell || {};
    st[w] = st[w] || { m: 0, ok: 0 };
    if (ok) { st[w].ok++; R.ok++; } else st[w].m++;
    var d = C.today(); C.state.days[d] = (C.state.days[d] || 0) + 1;
    C.save();
    R.answered = true;
    var note = ok && v !== w ? ' Cambridge accepts this, but the papers use ' + w + '.' : '';
    view.querySelector('#spfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><p class="verdict">' + (ok ? '✓ Correct' : '✗ ' + C.esc(v)) + '</p><p><b style="font-size:22px;letter-spacing:.04em">' + C.esc(w) + '</b> · ' + C.esc(zhFor(w)) + C.esc(note) + '</p></div>';
    var btn = view.querySelector('[data-sp="check"]'); btn.textContent = 'Next'; btn.dataset.sp = 'next';
  }
  function next(view) { R.i++; R.showZh = false; R.answered = false; C.renderSpell(view); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sp]'); if (!t) return;
    var view = document.getElementById('view'), a = t.dataset.sp;
    if (a === 'say') C.speak(R.list[R.i]);
    if (a === 'zh') { R.showZh = true; var v = view.querySelector('#spin').value; C.renderSpell(view); view.querySelector('#spin').value = v; }
    if (a === 'check') check(view);
    if (a === 'next') next(view);
    if (a === 'again') { newRound(); C.renderSpell(view); }
  });
})();
