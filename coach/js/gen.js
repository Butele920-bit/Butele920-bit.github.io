/* Question generators. Each make() returns a fresh question with new numbers.
   Physics uses g = 9.8 N/kg. Chemistry uses molar gas volume 24 dm^3 at r.t.p. */
(function () {
  'use strict';
  var C = window.C, R = C.rnd, P = C.pick, F = C.fmt, S = C.sf;
  var G = (C.GENS = []);
  function add(key, s, t, tier, cmd, title, make) { G.push({ key: key, s: s, t: t, tier: tier, cmd: cmd, title: title, make: make }); }
  function num(o) {
    o.type = 'num';
    o.marks = o.marks || 2;
    return o;
  }

  /* ================= CHEMISTRY ================= */
  var AR = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 64, Zn: 65, Br: 80 };
  var CMP = [
    ['water', 'H_2O', 18], ['carbon dioxide', 'CO_2', 44], ['sodium chloride', 'NaCl', 58.5], ['magnesium oxide', 'MgO', 40],
    ['calcium carbonate', 'CaCO_3', 100], ['sodium hydroxide', 'NaOH', 40], ['sulfuric acid', 'H_2SO_4', 98], ['ammonia', 'NH_3', 17],
    ['methane', 'CH_4', 16], ['copper(II) sulfate', 'CuSO_4', 160], ['iron(III) oxide', 'Fe_2O_3', 160], ['ethanol', 'C_2H_5OH', 46],
    ['glucose', 'C_6H_12O_6', 180], ['aluminium oxide', 'Al_2O_3', 102], ['potassium chloride', 'KCl', 74.5], ['nitric acid', 'HNO_3', 63],
    ['calcium hydroxide', 'Ca(OH)_2', 74], ['magnesium chloride', 'MgCl_2', 95], ['sodium carbonate', 'Na_2CO_3', 106], ['zinc oxide', 'ZnO', 81]
  ];
  var MR_HINT = 'A_r values: H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, Al = 27, S = 32, Cl = 35.5, K = 39, Ca = 40, Fe = 56, Cu = 64, Zn = 65';

  add('c-mr', 'chemistry', '3', 1, 'Calculate', 'Relative formula mass', function () {
    var c = P(CMP);
    return num({ q: 'Calculate the relative formula mass, M_r, of ' + c[0] + ', ' + c[1] + '. ' + MR_HINT + '.', ans: c[2], unit: '', tol: { abs: 0.01 }, marks: 1,
      work: ['Add the A_r of every atom in the formula. Brackets multiply everything inside.', 'M_r = ' + c[2] + ' (no unit).'] });
  });
  add('c-mol', 'chemistry', '3', 1, 'Calculate', 'Moles from mass', function () {
    var c = P(CMP), n = P([0.1, 0.2, 0.25, 0.4, 0.5, 1.5, 2, 0.05, 0.3, 0.75]), m = S(n * c[2], 4);
    return num({ q: 'How many moles are in ' + m + ' g of ' + c[0] + ' (M_r = ' + c[2] + ')?', ans: n, unit: 'mol',
      work: ['moles = mass ÷ M_r', '= ' + m + ' ÷ ' + c[2] + ' = ' + n + ' mol'] });
  });
  add('c-mass', 'chemistry', '3', 1, 'Calculate', 'Mass from moles', function () {
    var c = P(CMP), n = P([0.1, 0.15, 0.2, 0.25, 0.4, 0.6, 1.2, 0.02, 0.035]);
    return num({ q: 'Calculate the mass of ' + n + ' mol of ' + c[0] + ' (M_r = ' + c[2] + ').', ans: n * c[2], unit: 'g',
      work: ['mass = moles × M_r', '= ' + n + ' × ' + c[2] + ' = ' + F(n * c[2], 4) + ' g'] });
  });
  add('c-conc', 'chemistry', '3', 2, 'Calculate', 'Concentration', function () {
    var c = P([['sodium hydroxide', 40], ['sodium chloride', 58.5], ['copper(II) sulfate', 160], ['potassium chloride', 74.5]]);
    var vol = P([100, 125, 200, 250, 500]), conc = P([0.1, 0.2, 0.4, 0.5, 0.8, 1.0, 0.25]);
    var n = conc * vol / 1000, m = S(n * c[1], 4);
    var mode = R(0, 1);
    if (mode === 0)
      return num({ q: m + ' g of ' + c[0] + ' (M_r = ' + c[1] + ') is dissolved in water and made up to ' + vol + ' cm^3. Calculate the concentration in mol/dm^3.', ans: conc, unit: 'mol/dm^3', marks: 3,
        work: ['moles = ' + m + ' ÷ ' + c[1] + ' = ' + F(n, 4) + ' mol', 'volume = ' + vol + ' ÷ 1000 = ' + vol / 1000 + ' dm^3', 'concentration = moles ÷ volume = ' + conc + ' mol/dm^3'],
        hint: 'Change cm^3 to dm^3 first: divide by 1000.' });
    return num({ q: 'What mass of ' + c[0] + ' (M_r = ' + c[1] + ') is needed to make ' + vol + ' cm^3 of a ' + conc + ' mol/dm^3 solution?', ans: n * c[1], unit: 'g', marks: 3,
      work: ['moles = concentration × volume in dm^3 = ' + conc + ' × ' + vol / 1000 + ' = ' + F(n, 4) + ' mol', 'mass = moles × M_r = ' + F(n * c[1], 4) + ' g'] });
  });
  add('c-titr', 'chemistry', '3', 2, 'Calculate', 'Titration', function () {
    var acid = P([['hydrochloric acid', 'HCl', 1], ['sulfuric acid', 'H_2SO_4', 2]]);
    var vb = P([20.0, 25.0]), cb = P([0.1, 0.2, 0.15, 0.08]), va = S(R(180, 280) / 10, 3);
    var nb = cb * vb / 1000, na = nb / acid[2], ca = na / (va / 1000);
    var eq = acid[2] === 1 ? 'NaOH + HCl → NaCl + H_2O' : '2NaOH + H_2SO_4 → Na_2SO_4 + 2H_2O';
    return num({ q: vb.toFixed(1) + ' cm^3 of ' + cb + ' mol/dm^3 sodium hydroxide is neutralised by ' + va.toFixed(2) + ' cm^3 of ' + acid[0] + '. ' + eq + '. Calculate the concentration of the acid in mol/dm^3.',
      ans: ca, unit: 'mol/dm^3', marks: 3, tol: { rel: 0.015 },
      work: ['moles NaOH = ' + cb + ' × ' + vb / 1000 + ' = ' + F(nb, 4) + ' mol', 'mole ratio NaOH : acid = ' + acid[2] + ' : 1, so moles acid = ' + F(na, 4) + ' mol', 'concentration = ' + F(na, 4) + ' ÷ ' + F(va / 1000, 4) + ' = ' + F(ca, 3) + ' mol/dm^3'],
      hint: 'Use the balanced equation for the mole ratio. Sulfuric acid reacts with two NaOH.' });
  });
  add('c-gas', 'chemistry', '3', 2, 'Calculate', 'Gas volume at r.t.p.', function () {
    var mode = R(0, 2);
    if (mode === 0) {
      var n = P([0.05, 0.1, 0.125, 0.2, 0.25, 0.5, 1.5]);
      return num({ q: 'Calculate the volume, in cm^3, of ' + n + ' mol of oxygen gas at room temperature and pressure. (1 mol of gas occupies 24 dm^3 at r.t.p.)', ans: n * 24000, unit: 'cm^3',
        work: ['volume = moles × 24 dm^3 = ' + n * 24 + ' dm^3', '= ' + n * 24000 + ' cm^3'] });
    }
    if (mode === 1) {
      var v = P([60, 120, 240, 360, 480, 600, 1200, 72]);
      return num({ q: 'A reaction produces ' + v + ' cm^3 of carbon dioxide at r.t.p. How many moles is this? (24 dm^3 per mole)', ans: v / 24000, unit: 'mol',
        work: ['moles = volume in dm^3 ÷ 24', '= ' + v / 1000 + ' ÷ 24 = ' + F(v / 24000, 3) + ' mol'] });
    }
    var m = P([2.5, 5.0, 10.0, 7.5, 1.25, 20.0]);
    return num({ q: m.toFixed(2) + ' g of calcium carbonate reacts with excess hydrochloric acid. CaCO_3 + 2HCl → CaCl_2 + H_2O + CO_2. Calculate the volume of carbon dioxide made at r.t.p., in dm^3. (M_r CaCO_3 = 100)', ans: m / 100 * 24, unit: 'dm^3', marks: 3,
      work: ['moles CaCO_3 = ' + m + ' ÷ 100 = ' + m / 100, '1 CaCO_3 : 1 CO_2, so moles CO_2 = ' + m / 100, 'volume = ' + m / 100 + ' × 24 = ' + F(m / 100 * 24, 3) + ' dm^3'] });
  });
  add('c-react', 'chemistry', '3', 2, 'Calculate', 'Reacting masses', function () {
    var r = P([
      { eq: '2Mg + O_2 → 2MgO', a: 'magnesium', am: 24, b: 'magnesium oxide', bm: 40, ra: 2, rb: 2 },
      { eq: 'CaCO_3 → CaO + CO_2', a: 'calcium carbonate', am: 100, b: 'calcium oxide', bm: 56, ra: 1, rb: 1 },
      { eq: 'Fe_2O_3 + 3CO → 2Fe + 3CO_2', a: 'iron(III) oxide', am: 160, b: 'iron', bm: 56, ra: 1, rb: 2 },
      { eq: '2Al_2O_3 → 4Al + 3O_2', a: 'aluminium oxide', am: 102, b: 'aluminium', bm: 27, ra: 2, rb: 4 },
      { eq: 'CuCO_3 → CuO + CO_2', a: 'copper(II) carbonate', am: 124, b: 'copper(II) oxide', bm: 80, ra: 1, rb: 1 },
      { eq: 'Zn + H_2SO_4 → ZnSO_4 + H_2', a: 'zinc', am: 65, b: 'zinc sulfate', bm: 161, ra: 1, rb: 1 }
    ]);
    var ma = S(P([0.5, 1, 2, 4, 5, 8, 10, 0.25, 0.1]) * r.am * r.ra / 2, 3);
    var na = ma / r.am, nb = na * r.rb / r.ra, mb = nb * r.bm;
    return num({ q: r.eq + '. Calculate the maximum mass of ' + r.b + ' that can be made from ' + ma + ' g of ' + r.a + '. (M_r or A_r: ' + r.a + ' = ' + r.am + ', ' + r.b + ' = ' + r.bm + ')', ans: mb, unit: 'g', marks: 3,
      work: ['moles ' + r.a + ' = ' + ma + ' ÷ ' + r.am + ' = ' + F(na, 4), 'ratio ' + r.ra + ' : ' + r.rb + ', so moles ' + r.b + ' = ' + F(nb, 4), 'mass = ' + F(nb, 4) + ' × ' + r.bm + ' = ' + F(mb, 3) + ' g'] });
  });
  add('c-yield', 'chemistry', '3', 2, 'Calculate', 'Percentage yield and purity', function () {
    if (R(0, 1)) {
      var th = S(R(20, 120) / 10, 3), y = R(45, 92), act = S(th * y / 100, 3);
      return num({ q: 'The theoretical yield of a salt is ' + th + ' g. A student collects ' + act + ' g of dry crystals. Calculate the percentage yield.', ans: act / th * 100, unit: '%', tol: { rel: 0.01 },
        work: ['percentage yield = actual ÷ theoretical × 100', '= ' + act + ' ÷ ' + th + ' × 100 = ' + F(act / th * 100, 3) + ' %'] });
    }
    var tot = S(R(40, 100) / 10, 2), pur = R(70, 98), pure = S(tot * pur / 100, 3);
    return num({ q: 'A sample of impure aspirin has a mass of ' + tot + ' g and contains ' + pure + ' g of pure aspirin. Calculate the percentage purity.', ans: pure / tot * 100, unit: '%', tol: { rel: 0.01 },
      work: ['percentage purity = mass of pure substance ÷ mass of sample × 100', '= ' + F(pure / tot * 100, 3) + ' %'] });
  });
  add('c-emp', 'chemistry', '3', 2, 'Deduce', 'Empirical formula', function () {
    var f = P([
      { e: ['C', 'H'], k: [1, 2], name: 'CH_2' }, { e: ['C', 'H'], k: [1, 3], name: 'CH_3' }, { e: ['Mg', 'O'], k: [1, 1], name: 'MgO' },
      { e: ['Fe', 'O'], k: [2, 3], name: 'Fe_2O_3' }, { e: ['Cu', 'O'], k: [1, 1], name: 'CuO' }, { e: ['Al', 'Cl'], k: [1, 3], name: 'AlCl_3' },
      { e: ['Na', 'O'], k: [2, 1], name: 'Na_2O' }, { e: ['C', 'H', 'O'], k: [1, 2, 1], name: 'CH_2O' }, { e: ['N', 'O'], k: [1, 2], name: 'NO_2' }, { e: ['S', 'O'], k: [1, 3], name: 'SO_3' }
    ]);
    var scale = P([0.05, 0.1, 0.2, 0.15, 0.25]);
    var parts = f.e.map(function (el, i) { return S(f.k[i] * AR[el] * scale, 3) + ' g of ' + el; });
    var ans = f.name.replace(/_/g, '');
    var fm = function (k) { return f.e.map(function (el, i) { return el + (k[i] > 1 ? '_' + k[i] : ''); }).join(''); };
    var cands = [f.k.slice().reverse(), f.k.map(function (x, i) { return i === 0 ? x + 1 : x; }), f.k.map(function (x, i) { return i === f.k.length - 1 ? x + 1 : x; }), f.k.map(function (x) { return x * 2; }), f.k.map(function () { return 1; }), f.k.map(function (x, i) { return i === 0 ? x : x + 2; })];
    var ch = [f.name];
    cands.forEach(function (k) { var n = fm(k); if (ch.length < 4 && ch.indexOf(n) < 0) ch.push(n); });
    ch = C.shuffle(ch);
    return { type: 'mcq', marks: 2, q: 'A compound contains ' + parts.join(', ') + '. What is its empirical formula? (' + f.e.map(function (el) { return el + ' = ' + AR[el]; }).join(', ') + ')',
      choices: ch, ans: ch.indexOf(f.name), why: 'Divide each mass by A_r, then divide by the smallest number of moles. Ratio = ' + f.k.join(' : ') + ', so the empirical formula is ' + f.name + '.' };
  });
  add('c-pct', 'chemistry', '3', 1, 'Calculate', 'Percentage by mass', function () {
    var c = P([['N', 'ammonium nitrate, NH_4NO_3', 28, 80], ['O', 'water, H_2O', 16, 18], ['Fe', 'iron(III) oxide, Fe_2O_3', 112, 160], ['Cu', 'copper(II) sulfate, CuSO_4', 64, 160], ['C', 'carbon dioxide, CO_2', 12, 44], ['N', 'urea, CO(NH_2)_2', 28, 60], ['Ca', 'calcium carbonate, CaCO_3', 40, 100], ['Mg', 'magnesium oxide, MgO', 24, 40]]);
    return num({ q: 'Calculate the percentage by mass of ' + c[0] + ' in ' + c[1] + '. (M_r = ' + c[3] + ')', ans: c[2] / c[3] * 100, unit: '%', tol: { rel: 0.01 },
      work: ['% = (A_r × number of atoms) ÷ M_r × 100', '= ' + c[2] + ' ÷ ' + c[3] + ' × 100 = ' + F(c[2] / c[3] * 100, 3) + ' %'] });
  });
  add('c-rf', 'chemistry', '12', 1, 'Calculate', 'R_f value', function () {
    var sf = S(R(60, 95) / 10, 2), d = S(sf * R(20, 85) / 100, 2);
    return num({ q: 'On a chromatogram the solvent front moved ' + sf + ' cm from the baseline. A spot moved ' + d + ' cm. Calculate the R_f value.', ans: d / sf, unit: '', tol: { abs: 0.015 }, marks: 1,
      work: ['R_f = distance moved by spot ÷ distance moved by solvent', '= ' + d + ' ÷ ' + sf + ' = ' + F(d / sf, 2) + '. R_f has no unit and is always less than 1.'] });
  });
  add('c-atom', 'chemistry', '2', 1, 'Deduce', 'Protons, neutrons, electrons', function () {
    var a = P([['Na', 11, 23, 1], ['Mg', 12, 24, 2], ['Al', 13, 27, 3], ['O', 8, 16, -2], ['Cl', 17, 37, -1], ['K', 19, 39, 1], ['Ca', 20, 40, 2], ['S', 16, 32, -2], ['F', 9, 19, -1], ['Li', 3, 7, 1]]);
    var ion = R(0, 1) === 1;
    var what = P(['neutrons', 'electrons']);
    var e = a[1] - (ion ? a[3] : 0);
    var ans = what === 'neutrons' ? a[2] - a[1] : e;
    var label = ion ? a[0] + '^{' + (Math.abs(a[3]) > 1 ? Math.abs(a[3]) : '') + (a[3] > 0 ? '+' : '−') + '}' : 'an atom of ' + a[0];
    return num({ q: a[0] + ' has proton number ' + a[1] + ' and nucleon number ' + a[2] + '. How many ' + what + ' are in ' + label + '?', ans: ans, unit: '', tol: { abs: 0 }, marks: 1,
      work: what === 'neutrons' ? ['neutrons = nucleon number − proton number = ' + a[2] + ' − ' + a[1] + ' = ' + ans] : ['electrons = protons − charge. A positive ion has lost electrons; a negative ion has gained them.', '= ' + ans] });
  });
  add('c-bond', 'chemistry', '5', 3, 'Calculate', 'Bond energy calculation', function () {
    var r = P([
      { eq: 'H_2 + Cl_2 → 2HCl', br: [['H–H', 436, 1], ['Cl–Cl', 242, 1]], mk: [['H–Cl', 431, 2]] },
      { eq: 'H_2 + Br_2 → 2HBr', br: [['H–H', 436, 1], ['Br–Br', 193, 1]], mk: [['H–Br', 366, 2]] },
      { eq: 'CH_4 + 2O_2 → CO_2 + 2H_2O', br: [['C–H', 413, 4], ['O=O', 498, 2]], mk: [['C=O', 805, 2], ['O–H', 464, 4]] },
      { eq: '2H_2 + O_2 → 2H_2O', br: [['H–H', 436, 2], ['O=O', 498, 1]], mk: [['O–H', 464, 4]] },
      { eq: 'N_2 + 3H_2 → 2NH_3', br: [['N≡N', 945, 1], ['H–H', 436, 3]], mk: [['N–H', 391, 6]] }
    ]);
    var inE = r.br.reduce(function (a, b) { return a + b[1] * b[2]; }, 0), outE = r.mk.reduce(function (a, b) { return a + b[1] * b[2]; }, 0);
    var all = r.br.concat(r.mk).map(function (b) { return b[0] + ' = ' + b[1]; }).join(', ');
    return num({ q: 'Use bond energies (kJ/mol) to calculate the energy change for ' + r.eq + '. Bond energies: ' + all + '. Give a sign: negative means exothermic.', ans: inE - outE, unit: 'kJ/mol', tol: { abs: 1 }, marks: 3,
      work: ['energy in to break bonds = ' + r.br.map(function (b) { return b[2] + ' × ' + b[1]; }).join(' + ') + ' = ' + inE, 'energy out when bonds form = ' + r.mk.map(function (b) { return b[2] + ' × ' + b[1]; }).join(' + ') + ' = ' + outE, 'ΔH = in − out = ' + (inE - outE) + ' kJ/mol, so it is ' + (inE - outE < 0 ? 'exothermic' : 'endothermic') + '.'],
      hint: 'Breaking bonds takes energy in. Making bonds gives energy out. ΔH = broken − made.', zh: '断键吸热，成键放热。ΔH = 断键总能量 − 成键总能量，负数就是放热。' });
  });
  add('c-rate', 'chemistry', '6', 1, 'Calculate', 'Mean rate from gas volume', function () {
    var v = R(18, 96), t = P([20, 30, 40, 60, 90, 120]);
    return num({ q: 'In the first ' + t + ' s of a reaction, ' + v + ' cm^3 of gas is collected in a gas syringe. Calculate the mean rate of reaction in cm^3/s.', ans: v / t, unit: 'cm^3/s', marks: 1,
      work: ['mean rate = volume of gas ÷ time = ' + v + ' ÷ ' + t + ' = ' + F(v / t, 3) + ' cm^3/s'] });
  });
  add('c-elec', 'chemistry', '4', 2, 'Predict', 'Electrolysis products', function () {
    var e = P([
      ['molten lead(II) bromide', 'lead', 'bromine'], ['concentrated aqueous sodium chloride', 'hydrogen', 'chlorine'], ['dilute sulfuric acid', 'hydrogen', 'oxygen'],
      ['aqueous copper(II) sulfate with inert electrodes', 'copper', 'oxygen'], ['molten aluminium oxide', 'aluminium', 'oxygen'], ['dilute aqueous sodium chloride', 'hydrogen', 'oxygen'],
      ['concentrated hydrochloric acid', 'hydrogen', 'chlorine'], ['aqueous copper(II) chloride', 'copper', 'chlorine']
    ]);
    var opts = ['hydrogen', 'oxygen', 'chlorine', 'bromine', 'copper', 'sodium', 'lead', 'aluminium'];
    var right = e[1] + ' at the cathode, ' + e[2] + ' at the anode';
    var wrong = [e[2] + ' at the cathode, ' + e[1] + ' at the anode'];
    while (wrong.length < 3) {
      var a = P(opts), b = P(opts), w = a + ' at the cathode, ' + b + ' at the anode';
      if (a !== b && w !== right && wrong.indexOf(w) < 0) wrong.push(w);
    }
    var ch = C.shuffle([right].concat(wrong));
    return { type: 'mcq', marks: 1, q: 'What forms at each electrode in the electrolysis of ' + e[0] + '?', choices: ch, ans: ch.indexOf(right),
      why: 'Cathode (negative): a metal less reactive than hydrogen is deposited, otherwise hydrogen forms. Anode (positive): a concentrated halide gives the halogen, otherwise oxygen forms. A molten salt gives its metal and its non-metal.',
      zh: '阴极：比氢不活泼的金属析出，否则放出氢气。阳极：浓的卤化物放出卤素，否则放出氧气。熔融盐直接得到金属和非金属。' };
  });

  add('c-formula', 'chemistry', '2', 1, 'Deduce', 'Ionic formula from ions', function () {
    var cat = P([['sodium', 'Na', 1], ['potassium', 'K', 1], ['lithium', 'Li', 1], ['silver', 'Ag', 1], ['ammonium', 'NH_4', 1, true], ['magnesium', 'Mg', 2], ['calcium', 'Ca', 2], ['copper(II)', 'Cu', 2], ['zinc', 'Zn', 2], ['iron(II)', 'Fe', 2], ['aluminium', 'Al', 3], ['iron(III)', 'Fe', 3]]);
    var an = P([['chloride', 'Cl', 1], ['bromide', 'Br', 1], ['hydroxide', 'OH', 1, true], ['nitrate', 'NO_3', 1, true], ['oxide', 'O', 2], ['sulfide', 'S', 2], ['sulfate', 'SO_4', 2, true], ['carbonate', 'CO_3', 2, true]]);
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function part(sym, n, poly) { return n === 1 ? sym : (poly ? '(' + sym + ')_' + n : sym + '_' + n); }
    function f(nc, na) { return part(cat[1], nc, cat[3]) + part(an[1], na, an[3]); }
    var g = gcd(cat[2], an[2]), nc = an[2] / g, na = cat[2] / g;
    var right = f(nc, na), cands = [f(1, 1), f(na, nc), f(nc + 1, na), f(nc, na + 1), cat[1] + (nc > 1 ? nc : '') + an[1] + (na > 1 ? na : '')].filter(function (x, i, arr) { return x !== right && arr.indexOf(x) === i; });
    var ch = C.shuffle([right].concat(C.shuffle(cands).slice(0, 3)));
    var chg = function (n, sgn) { return (n > 1 ? n : '') + sgn; };
    return { type: 'mcq', marks: 1, q: 'What is the formula of ' + cat[0] + ' ' + an[0] + '? The ions are ' + cat[1] + '^{' + chg(cat[2], '+') + '} and ' + an[1] + '^{' + chg(an[2], '−') + '}.', choices: ch, ans: ch.indexOf(right),
      why: 'Balance the charges: ' + nc + ' × (+' + cat[2] + ') = +' + nc * cat[2] + ' and ' + na + ' × (−' + an[2] + ') = −' + na * an[2] + '. Use brackets when there is more than one of a group ion such as SO_4 or OH.' };
  });

  /* ================= PHYSICS ================= */
  add('p-speed', 'physics', '1', 1, 'Calculate', 'Speed', function () {
    var mode = R(0, 2), d = R(12, 960), t = R(4, 120), v = d / t;
    if (mode === 0) return num({ q: 'A cyclist travels ' + d + ' m in ' + t + ' s. Calculate the average speed.', ans: v, unit: 'm/s', work: ['speed = distance ÷ time = ' + d + ' ÷ ' + t + ' = ' + F(v) + ' m/s'] });
    var sp = R(2, 30), tt = R(5, 90);
    if (mode === 1) return num({ q: 'A car moves at a constant ' + sp + ' m/s for ' + tt + ' s. How far does it travel?', ans: sp * tt, unit: 'm', work: ['distance = speed × time = ' + sp + ' × ' + tt + ' = ' + sp * tt + ' m'] });
    var km = R(36, 144);
    return num({ q: 'Convert a speed of ' + km + ' km/h into m/s.', ans: km / 3.6, unit: 'm/s', marks: 1, work: ['1 km/h = 1000 m ÷ 3600 s', km + ' ÷ 3.6 = ' + F(km / 3.6) + ' m/s'] });
  });
  add('p-acc', 'physics', '1', 1, 'Calculate', 'Acceleration', function () {
    var u = R(0, 10), v = u + R(4, 30), t = R(2, 12), a = (v - u) / t;
    if (R(0, 1)) return num({ q: 'A runner speeds up from ' + u + ' m/s to ' + v + ' m/s in ' + t + ' s. Calculate the acceleration.', ans: a, unit: 'm/s^2', work: ['a = change in velocity ÷ time = (' + v + ' − ' + u + ') ÷ ' + t + ' = ' + F(a) + ' m/s^2'] });
    return num({ q: 'A train slows from ' + v + ' m/s to ' + u + ' m/s in ' + t + ' s. Calculate its deceleration (give a positive value).', ans: a, unit: 'm/s^2', work: ['deceleration = (' + v + ' − ' + u + ') ÷ ' + t + ' = ' + F(a) + ' m/s^2'] });
  });
  add('p-vt', 'physics', '1', 2, 'Determine', 'Distance from a speed–time graph', function () {
    var v = R(4, 24), t1 = R(3, 10), t2 = R(4, 20), d = 0.5 * v * t1 + v * t2;
    return num({ q: 'A car accelerates uniformly from rest to ' + v + ' m/s in ' + t1 + ' s, then travels at ' + v + ' m/s for a further ' + t2 + ' s. Use the area under the speed–time graph to find the total distance.', ans: d, unit: 'm', marks: 3,
      work: ['triangle: ½ × ' + t1 + ' × ' + v + ' = ' + 0.5 * v * t1 + ' m', 'rectangle: ' + t2 + ' × ' + v + ' = ' + v * t2 + ' m', 'total = ' + d + ' m'], hint: 'Distance = area under a speed–time graph.' });
  });
  add('p-fma', 'physics', '1', 1, 'Calculate', 'F = ma', function () {
    var m = R(2, 1500), a = S(R(5, 60) / 10, 2), mode = R(0, 2);
    if (mode === 0) return num({ q: 'A resultant force accelerates a ' + m + ' kg object at ' + a + ' m/s^2. Calculate the force.', ans: m * a, unit: 'N', work: ['F = ma = ' + m + ' × ' + a + ' = ' + F(m * a) + ' N'] });
    if (mode === 1) { var f = R(20, 6000); return num({ q: 'A resultant force of ' + f + ' N acts on a mass of ' + m + ' kg. Calculate the acceleration.', ans: f / m, unit: 'm/s^2', work: ['a = F ÷ m = ' + f + ' ÷ ' + m + ' = ' + F(f / m) + ' m/s^2'] }); }
    var drive = R(200, 3000), fr = R(50, drive - 50), mm = R(200, 1500);
    return num({ q: 'A car of mass ' + mm + ' kg has a driving force of ' + drive + ' N and friction plus air resistance of ' + fr + ' N. Calculate the acceleration.', ans: (drive - fr) / mm, unit: 'm/s^2', marks: 3,
      work: ['resultant force = ' + drive + ' − ' + fr + ' = ' + (drive - fr) + ' N', 'a = F ÷ m = ' + (drive - fr) + ' ÷ ' + mm + ' = ' + F((drive - fr) / mm) + ' m/s^2'], hint: 'Find the resultant force first.' });
  });
  add('p-weight', 'physics', '1', 1, 'Calculate', 'Weight', function () {
    var m = S(R(5, 900) / 10, 3);
    if (R(0, 1)) return num({ q: 'Calculate the weight of a ' + m + ' kg object on Earth. (g = 9.8 N/kg)', ans: m * 9.8, unit: 'N', marks: 1, work: ['W = mg = ' + m + ' × 9.8 = ' + F(m * 9.8) + ' N'] });
    var g = P([1.6, 3.7, 24.8]);
    return num({ q: 'An astronaut of mass ' + m + ' kg stands on a planet where g = ' + g + ' N/kg. Calculate their weight there.', ans: m * g, unit: 'N', marks: 1, work: ['W = mg = ' + m + ' × ' + g + ' = ' + F(m * g) + ' N. The mass does not change.'] });
  });
  add('p-dens', 'physics', '1', 1, 'Calculate', 'Density', function () {
    var mode = R(0, 1);
    if (mode === 0) {
      var m = R(20, 900), v = R(5, 300);
      return num({ q: 'A block has mass ' + m + ' g and volume ' + v + ' cm^3. Calculate its density in g/cm^3.', ans: m / v, unit: 'g/cm^3', work: ['ρ = m ÷ V = ' + m + ' ÷ ' + v + ' = ' + F(m / v) + ' g/cm^3'] });
    }
    var v1 = R(30, 60), v2 = v1 + R(5, 25), mm = S((v2 - v1) * P([2.7, 7.9, 8.9, 11.3, 1.2]), 3);
    return num({ q: 'A stone of mass ' + mm + ' g is lowered into a measuring cylinder. The water level rises from ' + v1 + ' cm^3 to ' + v2 + ' cm^3. Calculate the density of the stone.', ans: mm / (v2 - v1), unit: 'g/cm^3', marks: 3,
      work: ['volume of stone = ' + v2 + ' − ' + v1 + ' = ' + (v2 - v1) + ' cm^3', 'ρ = ' + mm + ' ÷ ' + (v2 - v1) + ' = ' + F(mm / (v2 - v1)) + ' g/cm^3'] });
  });
  add('p-mom', 'physics', '1', 2, 'Calculate', 'Moments', function () {
    var f1 = R(2, 30) * 10, d1 = R(10, 80), d2 = R(10, 90), f2 = f1 * d1 / d2;
    return num({ q: 'A uniform beam is balanced at its centre. A ' + f1 + ' N load hangs ' + d1 + ' cm to the left of the pivot. What force, ' + d2 + ' cm to the right of the pivot, balances it?', ans: f2, unit: 'N', marks: 2,
      work: ['principle of moments: clockwise moment = anticlockwise moment', 'F × ' + d2 + ' = ' + f1 + ' × ' + d1, 'F = ' + F(f2) + ' N'] });
  });
  add('p-momentum', 'physics', '1', 2, 'Calculate', 'Momentum and impulse', function () {
    var mode = R(0, 2), m = R(2, 90) / 10 * 10, v = R(2, 25);
    if (mode === 0) return num({ q: 'Calculate the momentum of a ' + m + ' kg object moving at ' + v + ' m/s.', ans: m * v, unit: 'kg m/s', marks: 1, work: ['p = mv = ' + m + ' × ' + v + ' = ' + m * v + ' kg m/s'] });
    if (mode === 1) {
      var m1 = R(1, 4) * 500, v1 = R(4, 15), m2 = R(1, 4) * 500;
      return num({ q: 'A ' + m1 + ' kg truck moving at ' + v1 + ' m/s hits a stationary ' + m2 + ' kg car. They stick together. Calculate their speed just after the collision.', ans: m1 * v1 / (m1 + m2), unit: 'm/s', marks: 3,
        work: ['momentum before = ' + m1 + ' × ' + v1 + ' = ' + m1 * v1 + ' kg m/s', 'momentum is conserved: (' + m1 + ' + ' + m2 + ') × v = ' + m1 * v1, 'v = ' + F(m1 * v1 / (m1 + m2)) + ' m/s'] });
    }
    var mb = S(R(4, 45) / 100, 2), vb = R(10, 40), t = S(R(2, 20) / 1000, 2);
    return num({ q: 'A ' + mb + ' kg ball moving at ' + vb + ' m/s is stopped by a goalkeeper in ' + t + ' s. Calculate the average force on the ball.', ans: mb * vb / t, unit: 'N', marks: 3,
      work: ['change in momentum = ' + mb + ' × ' + vb + ' = ' + F(mb * vb) + ' kg m/s', 'force = change in momentum ÷ time = ' + F(mb * vb) + ' ÷ ' + t + ' = ' + F(mb * vb / t) + ' N'], hint: 'Impulse = FΔt = Δ(mv).' });
  });
  add('p-ke', 'physics', '1', 1, 'Calculate', 'Kinetic and potential energy', function () {
    var mode = R(0, 2), m = R(1, 80), v = R(2, 30), h = R(2, 60);
    if (mode === 0) return num({ q: 'Calculate the kinetic energy of a ' + m + ' kg object moving at ' + v + ' m/s.', ans: 0.5 * m * v * v, unit: 'J', work: ['E_k = ½mv^2 = 0.5 × ' + m + ' × ' + v + '^2 = ' + F(0.5 * m * v * v) + ' J'] });
    if (mode === 1) return num({ q: 'A ' + m + ' kg box is lifted through ' + h + ' m. Calculate the gain in gravitational potential energy. (g = 9.8 N/kg)', ans: m * 9.8 * h, unit: 'J', work: ['ΔE_p = mgΔh = ' + m + ' × 9.8 × ' + h + ' = ' + F(m * 9.8 * h) + ' J'] });
    return num({ q: 'A ball is dropped from a height of ' + h + ' m. Ignoring air resistance, calculate its speed just before it hits the ground. (g = 9.8 N/kg)', ans: Math.sqrt(2 * 9.8 * h), unit: 'm/s', marks: 3,
      work: ['loss of E_p = gain of E_k, so mgh = ½mv^2', 'v = √(2gh) = √(2 × 9.8 × ' + h + ')', '= ' + F(Math.sqrt(2 * 9.8 * h)) + ' m/s. The mass cancels.'], hint: 'Set mgh equal to ½mv^2. The mass cancels.' });
  });
  add('p-work', 'physics', '1', 1, 'Calculate', 'Work, power and efficiency', function () {
    var mode = R(0, 2);
    if (mode === 0) { var f = R(10, 500), d = R(2, 50); return num({ q: 'A force of ' + f + ' N pushes a box ' + d + ' m along the floor in the direction of the force. Calculate the work done.', ans: f * d, unit: 'J', marks: 1, work: ['W = Fd = ' + f + ' × ' + d + ' = ' + f * d + ' J'] }); }
    if (mode === 1) { var e = R(200, 90000), t = R(5, 300); return num({ q: 'A motor transfers ' + e + ' J of energy in ' + t + ' s. Calculate its power.', ans: e / t, unit: 'W', marks: 1, work: ['P = E ÷ t = ' + e + ' ÷ ' + t + ' = ' + F(e / t) + ' W'] }); }
    var inp = R(4, 40) * 50, eff = C.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 85, 90]), out = inp * eff / 100;
    return num({ q: 'A lamp is supplied with ' + inp + ' J of electrical energy and gives out ' + out + ' J of light. Calculate its efficiency as a percentage.', ans: eff, unit: '%', tol: { rel: 0.01 },
      work: ['efficiency = useful energy output ÷ total energy input × 100', '= ' + out + ' ÷ ' + inp + ' × 100 = ' + eff + ' %'] });
  });
  add('p-press', 'physics', '1', 2, 'Calculate', 'Pressure', function () {
    if (R(0, 1)) {
      var f = R(50, 900), a = S(R(2, 400) / 1000, 2);
      return num({ q: 'A force of ' + f + ' N acts on an area of ' + a + ' m^2. Calculate the pressure.', ans: f / a, unit: 'Pa', marks: 1, work: ['p = F ÷ A = ' + f + ' ÷ ' + a + ' = ' + F(f / a) + ' Pa'] });
    }
    var h = R(2, 80), rho = P([1000, 1030, 800, 13600]);
    return num({ q: 'Calculate the pressure due to a liquid of density ' + rho + ' kg/m^3 at a depth of ' + h + ' m. (g = 9.8 N/kg)', ans: rho * 9.8 * h, unit: 'Pa', work: ['Δp = ρgΔh = ' + rho + ' × 9.8 × ' + h + ' = ' + F(rho * 9.8 * h) + ' Pa'] });
  });
  add('p-shc', 'physics', '2', 2, 'Calculate', 'Specific heat capacity', function () {
    var mat = P([['water', 4200], ['aluminium', 900], ['copper', 390], ['oil', 2000]]), m = S(R(2, 50) / 10, 2), dt = R(4, 60);
    if (R(0, 1)) return num({ q: 'Calculate the energy needed to raise the temperature of ' + m + ' kg of ' + mat[0] + ' by ' + dt + ' °C. (c = ' + mat[1] + ' J/(kg °C))', ans: m * mat[1] * dt, unit: 'J',
      work: ['ΔE = mcΔθ = ' + m + ' × ' + mat[1] + ' × ' + dt + ' = ' + F(m * mat[1] * dt) + ' J'] });
    var e = m * mat[1] * dt;
    return num({ q: 'A ' + m + ' kg block is given ' + F(e) + ' J of energy and its temperature rises by ' + dt + ' °C. Calculate the specific heat capacity of the material.', ans: mat[1], unit: 'J/(kg °C)', tol: { rel: 0.01 },
      work: ['c = ΔE ÷ (mΔθ) = ' + F(e) + ' ÷ (' + m + ' × ' + dt + ') = ' + mat[1] + ' J/(kg °C)'] });
  });
  add('p-gas', 'physics', '2', 2, 'Calculate', 'Gas pressure and volume', function () {
    var p1 = R(80, 200), v1 = R(20, 200), k = P([0.5, 0.25, 0.4, 2, 1.5, 0.8]), v2 = S(v1 * k, 3);
    return num({ q: 'A gas at ' + p1 + ' kPa occupies ' + v1 + ' cm^3. It is compressed to ' + v2 + ' cm^3 at constant temperature. Calculate the new pressure.', ans: p1 * v1 / v2, unit: 'kPa',
      work: ['pV = constant, so p_1V_1 = p_2V_2', 'p_2 = ' + p1 + ' × ' + v1 + ' ÷ ' + v2 + ' = ' + F(p1 * v1 / v2) + ' kPa'] });
  });
  add('p-wave', 'physics', '3', 1, 'Calculate', 'Wave equation', function () {
    var mode = R(0, 2);
    if (mode === 0) { var f = R(2, 900), l = S(R(5, 500) / 100, 2); return num({ q: 'A wave has frequency ' + f + ' Hz and wavelength ' + l + ' m. Calculate its speed.', ans: f * l, unit: 'm/s', marks: 1, work: ['v = fλ = ' + f + ' × ' + l + ' = ' + F(f * l) + ' m/s'] }); }
    if (mode === 1) { var ff = R(100, 2000); return num({ q: 'Sound travels at 340 m/s in air. Calculate the wavelength of a ' + ff + ' Hz note.', ans: 340 / ff, unit: 'm', marks: 1, work: ['λ = v ÷ f = 340 ÷ ' + ff + ' = ' + F(340 / ff) + ' m'] }); }
    var d = R(17, 340), t = 2 * d / 340;
    return num({ q: 'A student claps ' + d + ' m from a large wall and hears the echo after ' + F(t, 3) + ' s. Calculate the speed of sound.', ans: 340, unit: 'm/s', tol: { rel: 0.03 }, marks: 2,
      work: ['the sound travels to the wall and back: distance = 2 × ' + d + ' = ' + 2 * d + ' m', 'v = ' + 2 * d + ' ÷ ' + F(t, 3) + ' ≈ 340 m/s'], hint: 'An echo goes there and back.' });
  });
  add('p-refr', 'physics', '3', 2, 'Calculate', 'Refraction and critical angle', function () {
    var n = P([1.33, 1.5, 1.52, 1.6, 2.42]);
    if (R(0, 1)) {
      var i = R(20, 70), r = Math.asin(Math.sin(i * Math.PI / 180) / n) * 180 / Math.PI;
      return num({ q: 'Light enters a material of refractive index ' + n + ' from air at an angle of incidence of ' + i + '°. Calculate the angle of refraction.', ans: r, unit: '°', tol: { abs: 0.6 }, marks: 2,
        work: ['n = sin i ÷ sin r, so sin r = sin ' + i + '° ÷ ' + n + ' = ' + F(Math.sin(i * Math.PI / 180) / n, 3), 'r = ' + F(r, 3) + '°'] });
    }
    var c = Math.asin(1 / n) * 180 / Math.PI;
    return num({ q: 'Calculate the critical angle for a material with refractive index ' + n + '.', ans: c, unit: '°', tol: { abs: 0.6 }, marks: 2,
      work: ['sin c = 1 ÷ n = 1 ÷ ' + n + ' = ' + F(1 / n, 3), 'c = ' + F(c, 3) + '°'] });
  });
  add('p-ohm', 'physics', '4', 1, 'Calculate', 'V = IR', function () {
    var mode = R(0, 2), I = S(R(1, 60) / 10, 2), Rr = R(2, 120);
    if (mode === 0) return num({ q: 'A current of ' + I + ' A flows through a ' + Rr + ' Ω resistor. Calculate the potential difference across it.', ans: I * Rr, unit: 'V', marks: 1, work: ['V = IR = ' + I + ' × ' + Rr + ' = ' + F(I * Rr) + ' V'] });
    if (mode === 1) { var V = R(2, 24); return num({ q: 'A ' + V + ' V supply is connected across a ' + Rr + ' Ω resistor. Calculate the current.', ans: V / Rr, unit: 'A', marks: 1, work: ['I = V ÷ R = ' + V + ' ÷ ' + Rr + ' = ' + F(V / Rr) + ' A'] }); }
    var VV = R(3, 230), II = S(R(2, 100) / 10, 2);
    return num({ q: 'The p.d. across a lamp is ' + VV + ' V and the current is ' + II + ' A. Calculate the resistance of the lamp.', ans: VV / II, unit: 'Ω', marks: 1, work: ['R = V ÷ I = ' + VV + ' ÷ ' + II + ' = ' + F(VV / II) + ' Ω'] });
  });
  add('p-circ', 'physics', '4', 2, 'Calculate', 'Series and parallel resistors', function () {
    var r1 = R(2, 60), r2 = R(2, 60), V = R(3, 24);
    if (R(0, 1)) {
      var tot = r1 + r2;
      return num({ q: 'Resistors of ' + r1 + ' Ω and ' + r2 + ' Ω are in series with a ' + V + ' V battery. Calculate the current in the circuit.', ans: V / tot, unit: 'A', marks: 3,
        work: ['series: R = ' + r1 + ' + ' + r2 + ' = ' + tot + ' Ω', 'I = V ÷ R = ' + V + ' ÷ ' + tot + ' = ' + F(V / tot) + ' A'] });
    }
    var rp = r1 * r2 / (r1 + r2);
    return num({ q: 'Resistors of ' + r1 + ' Ω and ' + r2 + ' Ω are connected in parallel. Calculate their combined resistance.', ans: rp, unit: 'Ω', marks: 2,
      work: ['1/R = 1/' + r1 + ' + 1/' + r2, 'R = ' + F(rp) + ' Ω. It must be less than the smaller resistor.'], hint: 'For two in parallel, R = (R1 × R2) ÷ (R1 + R2).' });
  });
  add('p-power', 'physics', '4', 2, 'Calculate', 'Electrical power, energy and charge', function () {
    var mode = R(0, 3), V = P([12, 230, 6, 9, 110]), I = S(R(2, 130) / 10, 2), t = R(10, 600);
    if (mode === 0) return num({ q: 'A heater draws ' + I + ' A from a ' + V + ' V supply. Calculate its power.', ans: V * I, unit: 'W', marks: 1, work: ['P = IV = ' + I + ' × ' + V + ' = ' + F(V * I) + ' W'] });
    if (mode === 1) return num({ q: 'A ' + V + ' V device draws ' + I + ' A for ' + t + ' s. Calculate the electrical energy transferred.', ans: V * I * t, unit: 'J', work: ['E = IVt = ' + I + ' × ' + V + ' × ' + t + ' = ' + F(V * I * t) + ' J'] });
    if (mode === 2) return num({ q: 'A current of ' + I + ' A flows for ' + t + ' s. Calculate the charge that passes.', ans: I * t, unit: 'C', marks: 1, work: ['Q = It = ' + I + ' × ' + t + ' = ' + F(I * t) + ' C'] });
    var kw = S(R(5, 30) / 10, 2), hrs = R(1, 8), price = R(12, 40);
    return num({ q: 'A ' + kw + ' kW kettle is used for ' + hrs + ' hours in a week. Electricity costs ' + price + ' cents per kW h. Calculate the cost in cents.', ans: kw * hrs * price, unit: 'cents', marks: 2,
      work: ['energy = power × time = ' + kw + ' × ' + hrs + ' = ' + F(kw * hrs) + ' kW h', 'cost = ' + F(kw * hrs) + ' × ' + price + ' = ' + F(kw * hrs * price) + ' cents'] });
  });
  add('p-trans', 'physics', '4', 2, 'Calculate', 'Transformers', function () {
    var np = R(2, 40) * 50, ns = R(1, 40) * 25, vp = P([230, 120, 11000, 12]), vs = vp * ns / np;
    if (R(0, 1)) return num({ q: 'A transformer has ' + np + ' turns on the primary coil and ' + ns + ' turns on the secondary coil. The input voltage is ' + vp + ' V. Calculate the output voltage.', ans: vs, unit: 'V',
      work: ['V_p ÷ V_s = N_p ÷ N_s', 'V_s = ' + vp + ' × ' + ns + ' ÷ ' + np + ' = ' + F(vs) + ' V. This is a ' + (ns > np ? 'step-up' : 'step-down') + ' transformer.'] });
    var Ip = S(R(1, 50) / 10, 2);
    return num({ q: 'An ideal transformer steps ' + vp + ' V down to ' + F(vs) + ' V. The primary current is ' + Ip + ' A. Calculate the secondary current.', ans: vp * Ip / vs, unit: 'A', marks: 3,
      work: ['ideal: power in = power out, so I_pV_p = I_sV_s', 'I_s = ' + Ip + ' × ' + vp + ' ÷ ' + F(vs) + ' = ' + F(vp * Ip / vs) + ' A'] });
  });
  add('p-half', 'physics', '5', 1, 'Calculate', 'Half-life', function () {
    var hl = P([2, 5, 8, 15, 30, 6, 24]), n = R(1, 4), c0 = P([800, 1600, 640, 1200, 3200, 960]);
    var unit = P(['minutes', 'hours', 'days']);
    if (R(0, 1)) return num({ q: 'A sample has a count rate of ' + c0 + ' counts/min. Its half-life is ' + hl + ' ' + unit + '. What is the count rate after ' + hl * n + ' ' + unit + '? (Ignore background radiation.)', ans: c0 / Math.pow(2, n), unit: 'counts/min',
      work: [hl * n + ' ÷ ' + hl + ' = ' + n + ' half-lives', c0 + ' halved ' + n + ' times = ' + c0 / Math.pow(2, n)] });
    return num({ q: 'The count rate of a sample falls from ' + c0 + ' to ' + c0 / Math.pow(2, n) + ' counts/min in ' + hl * n + ' ' + unit + '. Calculate the half-life.', ans: hl, unit: unit,
      work: [c0 + ' → ' + c0 / Math.pow(2, n) + ' is ' + n + ' halvings', 'half-life = ' + hl * n + ' ÷ ' + n + ' = ' + hl + ' ' + unit] });
  });
  add('p-decay', 'physics', '5', 2, 'Deduce', 'Nuclide notation after decay', function () {
    var n = P([['U', 238, 92], ['Ra', 226, 88], ['Po', 210, 84], ['C', 14, 6], ['Sr', 90, 38], ['I', 131, 53], ['Th', 234, 90]]);
    var alpha = n[1] > 200 ? R(0, 1) === 0 : false;
    var A = alpha ? n[1] - 4 : n[1], Z = alpha ? n[2] - 2 : n[2] + 1;
    var ask = R(0, 1) ? 'nucleon' : 'proton';
    return num({ q: 'A nucleus of ' + n[0] + ' with nucleon number ' + n[1] + ' and proton number ' + n[2] + ' emits ' + (alpha ? 'an alpha particle' : 'a beta particle') + '. What is the ' + ask + ' number of the new nucleus?', ans: ask === 'nucleon' ? A : Z, unit: '', tol: { abs: 0 }, marks: 1,
      work: alpha ? ['alpha = helium nucleus: nucleon number −4, proton number −2', 'new nucleus: A = ' + A + ', Z = ' + Z] : ['beta: a neutron becomes a proton and an electron is emitted. Nucleon number stays the same, proton number +1', 'new nucleus: A = ' + A + ', Z = ' + Z],
      zh: alpha ? 'α 衰变：质量数减 4，质子数减 2。' : 'β 衰变：一个中子变成质子并放出电子，质量数不变，质子数加 1。' });
  });
  add('p-orbit', 'physics', '6', 2, 'Calculate', 'Orbital speed', function () {
    var b = P([['the Moon around the Earth', 3.84e8, 27.3 * 24 * 3600], ['the Earth around the Sun', 1.5e11, 365 * 24 * 3600], ['a satellite', 4.2e7, 24 * 3600]]);
    var v = 2 * Math.PI * b[1] / b[2];
    return num({ q: 'Calculate the orbital speed of ' + b[0] + '. Orbital radius = ' + F(b[1], 3) + ' m, period = ' + F(b[2], 3) + ' s.', ans: v, unit: 'm/s', tol: { rel: 0.03 },
      work: ['v = 2πr ÷ T', '= 2 × π × ' + F(b[1], 3) + ' ÷ ' + F(b[2], 3) + ' = ' + F(v) + ' m/s'] });
  });
  add('p-light', 'physics', '6', 2, 'Calculate', 'Light-year and Hubble', function () {
    if (R(0, 1)) {
      var ly = R(2, 40);
      return num({ q: 'Light travels at 3.0 × 10^8 m/s. A year is 3.15 × 10^7 s. Calculate the distance, in m, to a star ' + ly + ' light-years away.', ans: ly * 3e8 * 3.15e7, unit: 'm', tol: { rel: 0.02 },
        work: ['1 light-year = 3.0 × 10^8 × 3.15 × 10^7 = 9.45 × 10^15 m', ly + ' × 9.45 × 10^15 = ' + F(ly * 9.45e15) + ' m'] });
    }
    var v = R(2, 60) * 1e6, H = 2.2e-18;
    return num({ q: 'A galaxy is moving away at ' + F(v) + ' m/s. Using H_0 = 2.2 × 10^-18 per second, estimate its distance in m.', ans: v / H, unit: 'm', tol: { rel: 0.02 },
      work: ['H_0 = v ÷ d, so d = v ÷ H_0', '= ' + F(v) + ' ÷ 2.2 × 10^-18 = ' + F(v / H) + ' m'] });
  });

  /* ================= BIOLOGY ================= */
  add('b-mag', 'biology', '2', 1, 'Calculate', 'Magnification', function () {
    var mode = R(0, 2);
    if (mode === 0) {
      var img = R(20, 90), act = S(R(5, 200) / 1000, 2);
      return num({ q: 'A drawing of a cell is ' + img + ' mm long. The real cell is ' + act + ' mm long. Calculate the magnification.', ans: img / act, unit: '×', marks: 2, work: ['magnification = image size ÷ actual size', '= ' + img + ' ÷ ' + act + ' = ×' + F(img / act)] });
    }
    if (mode === 1) {
      var im = R(30, 120), um = R(10, 120);
      return num({ q: 'An image of a cell is ' + im + ' mm long. The actual cell is ' + um + ' µm long. Calculate the magnification. (1 mm = 1000 µm)', ans: im * 1000 / um, unit: '×', marks: 3,
        work: ['convert: ' + im + ' mm = ' + im * 1000 + ' µm', 'magnification = ' + im * 1000 + ' ÷ ' + um + ' = ×' + F(im * 1000 / um)], hint: 'Same units first. mm × 1000 = µm.', zh: '先统一单位：毫米乘以 1000 变成微米，再相除。' });
    }
    var mg = P([40, 100, 400, 250, 1500, 2000]), imm = R(12, 80);
    return num({ q: 'A photograph at ×' + mg + ' shows a structure ' + imm + ' mm long. Calculate its actual length in µm.', ans: imm / mg * 1000, unit: 'µm', marks: 3,
      work: ['actual size = image size ÷ magnification = ' + imm + ' ÷ ' + mg + ' = ' + F(imm / mg) + ' mm', '× 1000 = ' + F(imm / mg * 1000) + ' µm'] });
  });
  add('b-pct', 'biology', '3', 1, 'Calculate', 'Percentage change in mass', function () {
    var a = S(R(20, 80) / 10, 2), ch = R(-25, 25) || 8, b = S(a * (1 + ch / 100), 3);
    var sol = ch > 0 ? 'distilled water' : 'a concentrated sucrose solution';
    return num({ q: 'A potato cylinder of mass ' + a + ' g is left in ' + sol + '. Its final mass is ' + b + ' g. Calculate the percentage change in mass (use a minus sign for a loss).', ans: (b - a) / a * 100, unit: '%', tol: { abs: 0.3 },
      work: ['% change = (final − initial) ÷ initial × 100', '= (' + b + ' − ' + a + ') ÷ ' + a + ' × 100 = ' + F((b - a) / a * 100) + ' %', ch > 0 ? 'It gained water by osmosis: the solution had a higher water potential.' : 'It lost water by osmosis: the solution had a lower water potential.'] });
  });
  add('b-rate', 'biology', '6', 1, 'Calculate', 'Rate of photosynthesis', function () {
    var b = R(8, 90), t = P([2, 3, 4, 5]);
    return num({ q: 'A pondweed releases ' + b + ' bubbles in ' + t + ' minutes. Calculate the rate in bubbles per minute.', ans: b / t, unit: 'bubbles/min', marks: 1, work: ['rate = ' + b + ' ÷ ' + t + ' = ' + F(b / t) + ' bubbles per minute'] });
  });
  add('b-cross', 'biology', '17', 2, 'Calculate', 'Monohybrid cross probability', function () {
    var crosses = [
      ['Tt', 'Tt', 'short (tt)', 0.25], ['Tt', 'tt', 'short (tt)', 0.5], ['TT', 'tt', 'short (tt)', 0], ['Tt', 'Tt', 'tall (TT or Tt)', 0.75],
      ['Tt', 'tt', 'tall (Tt)', 0.5], ['Tt', 'Tt', 'heterozygous (Tt)', 0.5], ['TT', 'Tt', 'tall', 1]
    ];
    var c = P(crosses);
    var pct = c[3] * 100;
    return num({ q: 'In pea plants the allele for tall (T) is dominant to short (t). Two plants, ' + c[0] + ' and ' + c[1] + ', are crossed. What percentage of the offspring are expected to be ' + c[2] + '?', ans: pct, unit: '%', tol: { abs: 0.5 }, marks: 2,
      work: ['gametes: ' + c[0].split('').join(' or ') + ' × ' + c[1].split('').join(' or '), 'draw the 2 × 2 Punnett square and count the boxes: ' + pct + ' %'] });
  });
  add('b-eff', 'biology', '19', 2, 'Calculate', 'Energy transfer efficiency', function () {
    var a = R(5, 90) * 1000, pct = R(5, 20), b = a * pct / 100;
    return num({ q: 'Producers in a food chain contain ' + a + ' kJ/m^2. The primary consumers contain ' + b + ' kJ/m^2. Calculate the efficiency of energy transfer.', ans: pct, unit: '%', tol: { rel: 0.01 },
      work: ['efficiency = energy in next level ÷ energy in previous level × 100', '= ' + b + ' ÷ ' + a + ' × 100 = ' + pct + ' %', 'Energy is lost as heat from respiration, in movement, and in parts not eaten or not digested.'] });
  });
  add('b-pulse', 'biology', '9', 1, 'Calculate', 'Heart rate', function () {
    var t = P([10, 15, 20, 30]), beats = R(12, 45);
    return num({ q: 'A student counts ' + beats + ' pulse beats in ' + t + ' seconds. Calculate the heart rate in beats per minute.', ans: beats * 60 / t, unit: 'beats/min', marks: 1, work: ['beats per minute = ' + beats + ' × (60 ÷ ' + t + ') = ' + F(beats * 60 / t)] });
  });
  add('b-mean', 'biology', '5', 1, 'Calculate', 'Mean, excluding an anomaly', function () {
    var base = R(20, 60), r = [base + R(-2, 2), base + R(-2, 2), base + R(-2, 2)];
    var anom = base + P([-1, 1]) * R(12, 20);
    var all = C.shuffle(r.concat([anom]));
    var mean = (r[0] + r[1] + r[2]) / 3;
    return num({ q: 'Four repeat readings of time for an enzyme to digest starch (s): ' + all.join(', ') + '. Identify the anomaly, leave it out, and calculate the mean.', ans: mean, unit: 's', tol: { abs: 0.06 }, marks: 2,
      work: ['the anomaly is ' + anom + ': it is far from the other three', 'mean = (' + r.join(' + ') + ') ÷ 3 = ' + F(mean)] });
  });
  add('b-bmi', 'biology', '8', 2, 'Calculate', 'Transpiration rate from a potometer', function () {
    var d = R(15, 60), t = P([2, 4, 5, 10]), r = S(R(5, 15) / 10, 2);
    var vol = Math.PI * r * r * d / 1;
    return num({ q: 'In a potometer, an air bubble moves ' + d + ' mm in ' + t + ' minutes along a capillary tube of radius ' + r + ' mm. Calculate the rate of water uptake in mm^3 per minute. (volume = πr^2 × distance)', ans: vol / t, unit: 'mm^3/min', tol: { rel: 0.02 }, marks: 3,
      work: ['volume = π × ' + r + '^2 × ' + d + ' = ' + F(vol) + ' mm^3', 'rate = ' + F(vol) + ' ÷ ' + t + ' = ' + F(vol / t) + ' mm^3/min', 'A potometer measures water uptake, which is close to the transpiration rate.'] });
  });

  /* build a question from a generator */
  var counter = 0;
  C.genQ = function (g) {
    var q = g.make();
    q.id = g.key + '-' + Date.now().toString(36) + (counter++);
    q.gen = g.key;
    q.s = g.s; q.t = g.t; q.tier = q.tier || g.tier; q.cmd = q.cmd || g.cmd; q.title = g.title;
    return q;
  };
  /* Turn a numerical question into multiple choice, with distractors built from common slips. */
  C.toMCQ = function (q) {
    if (q.type !== 'num') return q;
    var a = q.ans, u = q.unit ? ' ' + q.unit : '';
    var cands = [a * 10, a / 10, a * 1000, a / 1000, a * 2, a / 2, a * 4, a * 0.25, a + Math.abs(a) * 0.5, a * 1.5, a * 100, a / 100];
    var seen = {}, list = [];
    var key = function (x) { return C.fmt(x, 3); };
    seen[key(a)] = 1;
    C.shuffle(cands).forEach(function (x) { if (list.length < 3 && isFinite(x) && x !== 0 && !seen[key(x)]) { seen[key(x)] = 1; list.push(x); } });
    var ch = C.shuffle([a].concat(list));
    var m = JSON.parse(JSON.stringify(q));
    m.type = 'mcq'; m.marks = 1;
    m.choices = ch.map(function (x) { return key(x) + u; });
    m.ans = ch.indexOf(a);
    m.why = (q.work || []).join(' · ');
    return m;
  };
  C.genByKey = function (k) { for (var i = 0; i < G.length; i++) if (G[i].key === k) return G[i]; return null; };
})();
