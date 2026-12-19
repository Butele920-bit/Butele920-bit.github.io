/* Extra generators: equations, redox, electrolysis, salts, Periodic Table, organic names, moments, electricity cost, EM spectrum, food energy, potometer. */
(function () {
  'use strict';
  var C = window.C, R = C.rnd, P = C.pick, F = C.fmt;
  function add(key, s, t, tier, cmd, title, make, data) { C.GENS.push({ key: key, s: s, t: t, tier: tier, cmd: cmd, title: title, make: make, data: !!data }); }
  function num(o) { o.type = 'num'; o.marks = o.marks || 2; return o; }
  function mcq(q, right, wrongs, why, zh) { var ch = C.shuffle([right].concat(wrongs)); return { type: 'mcq', marks: 1, q: q, choices: ch, ans: ch.indexOf(right), why: why, zh: zh }; }
  function uniq(list, right, n) { var out = []; list.forEach(function (x) { if (x !== right && out.indexOf(x) < 0) out.push(x); }); return out.slice(0, n); }

  /* ---------- Chemistry ---------- */
  /* [reactants, products, coefficients] */
  var EQNS = [
    [['Al', 'O_2'], ['Al_2O_3'], [4, 3, 2]],
    [['Fe', 'O_2'], ['Fe_2O_3'], [4, 3, 2]],
    [['Na', 'H_2O'], ['NaOH', 'H_2'], [2, 2, 2, 1]],
    [['Mg', 'HCl'], ['MgCl_2', 'H_2'], [1, 2, 1, 1]],
    [['CH_4', 'O_2'], ['CO_2', 'H_2O'], [1, 2, 1, 2]],
    [['C_3H_8', 'O_2'], ['CO_2', 'H_2O'], [1, 5, 3, 4]],
    [['C_2H_6', 'O_2'], ['CO_2', 'H_2O'], [2, 7, 4, 6]],
    [['Fe_2O_3', 'CO'], ['Fe', 'CO_2'], [1, 3, 2, 3]],
    [['N_2', 'H_2'], ['NH_3'], [1, 3, 2]],
    [['CaCO_3', 'HCl'], ['CaCl_2', 'H_2O', 'CO_2'], [1, 2, 1, 1, 1]],
    [['H_2O_2'], ['H_2O', 'O_2'], [2, 2, 1]],
    [['KClO_3'], ['KCl', 'O_2'], [2, 2, 3]],
    [['NaOH', 'H_2SO_4'], ['Na_2SO_4', 'H_2O'], [2, 1, 1, 2]],
    [['Al', 'HCl'], ['AlCl_3', 'H_2'], [2, 6, 2, 3]],
    [['C_2H_4', 'O_2'], ['CO_2', 'H_2O'], [1, 3, 2, 2]],
    [['C_2H_5OH', 'O_2'], ['CO_2', 'H_2O'], [1, 3, 2, 3]],
    [['Pb(NO_3)_2'], ['PbO', 'NO_2', 'O_2'], [2, 2, 4, 1]],
    [['SO_2', 'O_2'], ['SO_3'], [2, 1, 2]],
    [['Fe', 'Cl_2'], ['FeCl_3'], [2, 3, 2]],
    [['Li', 'O_2'], ['Li_2O'], [4, 1, 2]],
    [['C_6H_12O_6', 'O_2'], ['CO_2', 'H_2O'], [1, 6, 6, 6]],
    [['NH_3', 'O_2'], ['NO', 'H_2O'], [4, 5, 4, 6]],
    [['Zn', 'HCl'], ['ZnCl_2', 'H_2'], [1, 2, 1, 1]],
    [['CuO', 'H_2SO_4'], ['CuSO_4', 'H_2O'], [1, 1, 1, 1]],
    [['Ca(OH)_2', 'HNO_3'], ['Ca(NO_3)_2', 'H_2O'], [1, 2, 1, 2]],
    [['C_4H_10', 'O_2'], ['CO_2', 'H_2O'], [2, 13, 8, 10]],
    [['Mg', 'O_2'], ['MgO'], [2, 1, 2]],
    [['K', 'Cl_2'], ['KCl'], [2, 1, 2]]
  ];
  C.EQNS = EQNS;
  add('c-bal', 'chemistry', '3', 1, 'Balance', 'Balance the equation', function () {
    var e = P(EQNS), sp = e[0].concat(e[1]), co = e[2];
    var right = co.join(', ');
    var cands = [];
    co.forEach(function (c, i) {
      [c + 1, c - 1, c + 2].forEach(function (v) { if (v >= 1) { var x = co.slice(); x[i] = v; cands.push(x.join(', ')); } });
    });
    var skel = e[0].join(' + ') + ' → ' + e[1].join(' + ');
    return mcq('Which coefficients balance this equation, in order?\n\n' + skel.replace(/(^|\+ |→ )/g, '$1□ '), right, uniq(C.shuffle(cands), right, 3),
      'Balanced: ' + sp.map(function (s, i) { return (co[i] > 1 ? co[i] : '') + s; }).slice(0, e[0].length).join(' + ') + ' → ' + sp.map(function (s, i) { return (co[i] > 1 ? co[i] : '') + s; }).slice(e[0].length).join(' + ') + '. Count each element on both sides. Change only the big numbers in front, never the small ones in a formula.',
      '只改化学式前面的系数，不能改下标。');
  });

  var OXN = [['KMnO_4', 'Mn', 7], ['K_2Cr_2O_7', 'Cr', 6], ['H_2SO_4', 'S', 6], ['SO_2', 'S', 4], ['NH_3', 'N', -3], ['HNO_3', 'N', 5], ['Fe_2O_3', 'Fe', 3], ['FeO', 'Fe', 2],
    ['Cu_2O', 'Cu', 1], ['CO_2', 'C', 4], ['CO', 'C', 2], ['NaClO', 'Cl', 1], ['Cl_2', 'Cl', 0], ['NO_2', 'N', 4], ['MnO_2', 'Mn', 4], ['H_2S', 'S', -2], ['SO_3', 'S', 6], ['CuCl_2', 'Cu', 2], ['NaNO_2', 'N', 3]];
  function sgn(v) { return v > 0 ? '+' + v : v === 0 ? '0' : '−' + (-v); }
  add('c-oxn', 'chemistry', '6', 2, 'Deduce', 'Oxidation number', function () {
    var o = P(OXN), right = sgn(o[2]);
    var wr = uniq(C.shuffle([o[2] + 1, o[2] - 1, o[2] + 2, -o[2], o[2] - 2].map(sgn)), right, 3);
    return mcq('What is the oxidation number of ' + o[1] + ' in ' + o[0] + '?', right, wr,
      'O is −2 (except in peroxides), H is +1, Group I metals +1, and the total for a neutral compound is 0. Solve for ' + o[1] + ': ' + right + '. Roman numerals in names show it, e.g. iron(III) = +3.',
      '化合物中各元素氧化数之和为 0。');
  });

  var ELEC = [
    ['molten lead(II) bromide', 'lead', 'bromine'], ['molten sodium chloride', 'sodium', 'chlorine'], ['concentrated aqueous sodium chloride', 'hydrogen', 'chlorine'],
    ['dilute sulfuric acid', 'hydrogen', 'oxygen'], ['aqueous copper(II) sulfate (inert electrodes)', 'copper', 'oxygen'], ['concentrated hydrochloric acid', 'hydrogen', 'chlorine'],
    ['molten aluminium oxide', 'aluminium', 'oxygen'], ['dilute aqueous sodium chloride', 'hydrogen', 'oxygen'], ['aqueous copper(II) chloride', 'copper', 'chlorine'],
    ['molten zinc chloride', 'zinc', 'chlorine'], ['aqueous potassium iodide', 'hydrogen', 'iodine'], ['aqueous sodium sulfate', 'hydrogen', 'oxygen']];
  add('c-elprod', 'chemistry', '4', 2, 'State', 'Products of electrolysis', function () {
    var e = P(ELEC), f = function (c, a) { return 'cathode: ' + c + ';  anode: ' + a; };
    var right = f(e[1], e[2]);
    var metal = /molten/.test(e[0]) ? e[1] : 'hydrogen';
    var wr = uniq([f(e[2], e[1]), f(e[1] === 'hydrogen' ? 'sodium' : 'hydrogen', e[2]), f(e[1], e[2] === 'oxygen' ? 'chlorine' : 'oxygen'), f(metal, 'hydrogen')], right, 3);
    return mcq('Name the products of the electrolysis of ' + e[0] + '.', right, wr,
      'Molten: metal at the cathode, non-metal at the anode. Aqueous: hydrogen at the cathode unless the metal is less reactive than hydrogen (e.g. copper); at the anode a halogen if the halide is concentrated, otherwise oxygen.',
      '熔融：阴极得金属；水溶液：比氢活泼的金属不析出，阴极放出氢气。');
  });

  var SALTS = [['barium sulfate', 0], ['silver chloride', 0], ['lead(II) iodide', 0], ['calcium carbonate', 0], ['lead(II) sulfate', 0],
    ['copper(II) sulfate', 1], ['zinc chloride', 1], ['magnesium sulfate', 1], ['iron(II) sulfate', 1], ['copper(II) nitrate', 1],
    ['sodium chloride', 2], ['potassium nitrate', 2], ['ammonium sulfate', 2], ['sodium sulfate', 2]];
  var METHODS = ['Precipitation: mix two solutions, filter, wash the solid with distilled water and dry it.',
    'Add an excess of the insoluble base (or metal or carbonate) to the acid, filter off the excess, then crystallise the filtrate.',
    'Titration: find the exact volumes of acid and alkali with an indicator, repeat without the indicator, then crystallise.',
    'Heat the metal strongly in air, then dissolve the oxide in water and evaporate to dryness.'];
  add('c-salt', 'chemistry', '7', 2, 'Describe', 'Choose the salt preparation method', function () {
    var s = P(SALTS), right = METHODS[s[1]];
    return mcq('Which is the best method to prepare a pure, dry sample of ' + s[0] + '?', right, METHODS.filter(function (m) { return m !== right; }),
      'Insoluble salt → precipitation. Soluble salt of a metal with an insoluble base or carbonate → excess solid, filter, crystallise. Soluble salt of sodium, potassium or ammonium → titration (the base is a soluble alkali, so the excess cannot be filtered off).',
      '不溶盐用沉淀法；钠、钾、铵盐用滴定法；其余可溶盐加过量固体再过滤。');
  });

  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  add('c-group', 'chemistry', '8', 1, 'Deduce', 'Group and period from electrons', function () {
    var z = R(3, 20), n = z, conf = [], cap = [2, 8, 8, 2];
    for (var i = 0; i < cap.length && n > 0; i++) { var k = Math.min(cap[i], n); conf.push(k); n -= k; }
    var outer = conf[conf.length - 1], per = conf.length, grp = (outer === 2 && per === 1) ? 'VIII' : ROMAN[outer - 1];
    if (outer === 8) grp = 'VIII';
    var f = function (g, p) { return 'Group ' + g + ', Period ' + p; }, right = f(grp, per);
    var gi = ROMAN.indexOf(grp);
    var wr = uniq(C.shuffle([f(grp, per + 1), f(grp, Math.max(1, per - 1)), f(ROMAN[Math.min(7, gi + 1)], per), f(ROMAN[Math.max(0, gi - 1)], per), f(ROMAN[Math.min(7, per - 1)], gi + 1 <= 4 ? gi + 1 : per + 1)]), right, 3);
    return mcq('An atom has the electronic configuration ' + conf.join(',') + '. Where is it in the Periodic Table?', right, wr,
      'Period = number of occupied shells (' + per + '). Group = number of outer-shell electrons (' + outer + (grp === 'VIII' ? ', a full outer shell: Group VIII, the noble gases' : '') + ').',
      '周期 = 电子层数；族 = 最外层电子数。');
  });

  var PRE = ['meth', 'eth', 'prop', 'but'];
  function cf(c, h, tail) { return (c > 1 ? 'C_' + c : 'C') + (h ? 'H' + (h > 1 ? '_' + h : '') : '') + (tail || ''); }
  function orgFormula(series, n) {
    if (series === 'ane') return cf(n, 2 * n + 2);
    if (series === 'ene') return cf(n, 2 * n);
    if (series === 'anol') return cf(n, 2 * n + 1, 'OH').replace(/^CH_3OH$/, 'CH_3OH');
    return n === 1 ? 'HCOOH' : cf(n - 1, 2 * n - 1, 'COOH');
  }
  function orgName(series, n) { return PRE[n - 1] + (series === 'ane' ? 'ane' : series === 'ene' ? 'ene' : series === 'anol' ? 'anol' : 'anoic acid'); }
  add('c-orgname', 'chemistry', '11', 1, 'Name', 'Name the organic compound', function () {
    var series = P(['ane', 'ene', 'anol', 'acid']), n = series === 'ene' ? R(2, 4) : R(1, 4);
    var right = orgName(series, n);
    var opts = [];
    ['ane', 'ene', 'anol', 'acid'].forEach(function (s) { if (s !== series && !(s === 'ene' && n === 1)) opts.push(orgName(s, n)); });
    if (n < 4) opts.push(orgName(series, n + 1)); if (n > (series === 'ene' ? 2 : 1)) opts.push(orgName(series, n - 1));
    return mcq('Name the compound with the formula ' + orgFormula(series, n) + '.', right, uniq(C.shuffle(opts), right, 3),
      'Count all the carbon atoms (meth 1, eth 2, prop 3, but 4) – in a carboxylic acid the C in COOH counts too. Ending: -ane C_{n}H_{2n+2}, -ene C_{n}H_{2n} (C=C), -anol has OH, -anoic acid has COOH.',
      '数所有碳原子（羧酸的 COOH 里的碳也算）。');
  });

  /* ---------- Physics ---------- */
  add('p-moment', 'physics', '1', 1, 'Calculate', 'Balancing moments', function () {
    var w1 = R(2, 9) * 50, d1 = R(2, 12) / 10, w2 = R(2, 9) * 50;
    if (w2 === w1) w2 += 100;
    var d2 = w1 * d1 / w2;
    return num({ q: 'A child of weight ' + w1 + ' N sits ' + F(d1) + ' m from the pivot of a see-saw. How far from the pivot, on the other side, must a child of weight ' + w2 + ' N sit to balance it?', ans: d2, unit: 'm', tol: { rel: 0.02 },
      work: ['In equilibrium: clockwise moments = anticlockwise moments', w1 + ' × ' + F(d1) + ' = ' + w2 + ' × d', 'd = ' + F(w1 * d1) + ' ÷ ' + w2 + ' = ' + F(d2) + ' m'] });
  });
  add('p-kwh', 'physics', '4', 1, 'Calculate', 'Cost of electricity', function () {
    var p = P([60, 100, 500, 750, 1200, 2000, 2500, 3000]), h = P([0.5, 1, 2, 3, 4, 5, 8]), d = P([7, 30]), c = P([12, 15, 18, 20, 25, 30]);
    var kwh = p / 1000 * h * d, cost = kwh * c;
    return num({ q: 'A ' + p + ' W appliance is used for ' + h + ' hours a day for ' + d + ' days. Electricity costs ' + c + ' cents per kW h. Calculate the cost in cents.', ans: cost, unit: 'cents', tol: { rel: 0.01 },
      work: ['energy = P × t = ' + F(p / 1000) + ' kW × ' + F(h * d) + ' h = ' + F(kwh) + ' kW h', 'cost = ' + F(kwh) + ' × ' + c + ' = ' + F(cost) + ' cents'], hint: 'Change W to kW first (÷ 1000).' });
  });
  add('p-charge', 'physics', '4', 1, 'Calculate', 'Charge Q = It', function () {
    var I = P([0.2, 0.25, 0.5, 1.5, 2, 3, 4.5]), m = P([2, 5, 10, 15, 30]);
    return num({ q: 'A current of ' + I + ' A flows for ' + m + ' minutes. Calculate the charge that flows.', ans: I * m * 60, unit: 'C', tol: { rel: 0.01 },
      work: ['t = ' + m + ' × 60 = ' + m * 60 + ' s', 'Q = I t = ' + I + ' × ' + m * 60 + ' = ' + F(I * m * 60) + ' C'], hint: 'Time must be in seconds.' });
  });
  var EM = ['radio waves', 'microwaves', 'infrared', 'visible light', 'ultraviolet', 'X-rays', 'gamma rays'];
  add('p-em', 'physics', '3', 1, 'State', 'Electromagnetic spectrum order', function () {
    var pick = C.shuffle(EM.map(function (_, i) { return i; })).slice(0, 4).sort(function (a, b) { return a - b; });
    var ask = P([['the longest wavelength', 0], ['the highest frequency', 1], ['the lowest frequency', 0], ['the shortest wavelength', 1], ['the most energy per photon', 1]]);
    var right = EM[ask[1] ? pick[3] : pick[0]];
    return mcq('Which of these has ' + ask[0] + '?', right, pick.map(function (i) { return EM[i]; }).filter(function (x) { return x !== right; }),
      'Order of increasing frequency (decreasing wavelength): radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma. All travel at 3.0 × 10^8 m/s in a vacuum.',
      '频率越高，波长越短，能量越大。');
  });
  add('p-liq', 'physics', '1', 2, 'Calculate', 'Pressure in a liquid', function () {
    var liq = P([['water', 1000], ['sea water', 1030], ['oil', 800], ['mercury', 13600]]), h = liq[1] > 5000 ? R(5, 76) / 100 : R(2, 60) / 2;
    var p = liq[1] * 9.8 * h;
    return num({ q: 'Calculate the pressure caused by ' + liq[0] + ' (density ' + liq[1] + ' kg/m^3) at a depth of ' + F(h) + ' m. (g = 9.8 N/kg)', ans: p, unit: 'Pa', tol: { rel: 0.01 },
      work: ['Δp = ρ g Δh', '= ' + liq[1] + ' × 9.8 × ' + F(h) + ' = ' + F(p) + ' Pa'] });
  });

  /* ---------- Biology ---------- */
  add('b-food', 'biology', '7', 2, 'Calculate', 'Energy in food', function () {
    var w = P([20, 25, 30, 40, 50]), dt = R(8, 40), m = P([0.5, 0.8, 1.0, 1.2, 1.5, 2.0]);
    var E = w * 4.2 * dt, per = E / m;
    return num({ q: 'A ' + m + ' g piece of food is burned under a tube holding ' + w + ' cm^3 of water. The water temperature rises by ' + dt + ' °C. Calculate the energy released per gram of food, in J/g. (1 cm^3 of water has a mass of 1 g; 4.2 J raises 1 g of water by 1 °C.)', ans: per, unit: 'J/g', tol: { rel: 0.01 }, marks: 3,
      work: ['energy = mass of water × 4.2 × temperature rise = ' + w + ' × 4.2 × ' + dt + ' = ' + F(E) + ' J', 'per gram = ' + F(E) + ' ÷ ' + m + ' = ' + F(per) + ' J/g', 'This is lower than the true value: heat is lost to the air and the tube, and the food may not burn completely.'] });
  });
  add('b-poto', 'biology', '8', 2, 'Calculate', 'Potometer: rate of water uptake', function () {
    var d = R(12, 60), t = P([2, 4, 5, 10]), r = P([0.5, 1]);
    var vol = Math.PI * r * r * d, rate = vol / t;
    return num({ q: 'In a potometer the air bubble moves ' + d + ' mm in ' + t + ' minutes. The capillary tube has a radius of ' + r + ' mm. Calculate the rate of water uptake in mm^3 per minute. (volume = π r^2 × distance)', ans: rate, unit: 'mm^3/min', tol: { rel: 0.02 }, marks: 3,
      work: ['volume = π × ' + r + '^2 × ' + d + ' = ' + F(vol) + ' mm^3', 'rate = ' + F(vol) + ' ÷ ' + t + ' = ' + F(rate) + ' mm^3/min', 'A potometer measures water uptake, which is roughly equal to transpiration (a little water is used in photosynthesis).'] });
  });
})();
