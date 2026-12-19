/* More generators: biology data skills, chemistry tests and hydrates, physics springs and sonar. */
(function () {
  'use strict';
  var C = window.C, R = C.rnd, P = C.pick, F = C.fmt, S = C.sf;
  function add(key, s, t, tier, cmd, title, make, data) { C.GENS.push({ key: key, s: s, t: t, tier: tier, cmd: cmd, title: title, make: make, data: !!data }); }
  function num(o) { o.type = 'num'; o.marks = o.marks || 2; return o; }
  function mcq(q, right, wrongs, why, zh) { var ch = C.shuffle([right].concat(wrongs)); return { type: 'mcq', marks: 1, q: q, choices: ch, ans: ch.indexOf(right), why: why, zh: zh }; }

  /* Biology */
  add('b-savr', 'biology', '3', 2, 'Calculate', 'Surface area to volume ratio', function () {
    var a = R(1, 6), b = a * P([2, 3]);
    var r1 = 6 / a, r2 = 6 / b;
    return num({ q: 'Agar cubes with sides of ' + a + ' cm and ' + b + ' cm are placed in dye. Calculate the surface area to volume ratio of the ' + a + ' cm cube (give the ratio as a number : 1).', ans: r1, unit: ': 1', tol: { rel: 0.01 }, marks: 2,
      work: ['surface area = 6 × ' + a + '^2 = ' + 6 * a * a + ' cm^2', 'volume = ' + a + '^3 = ' + a * a * a + ' cm^3', 'ratio = ' + 6 * a * a + ' ÷ ' + a * a * a + ' = ' + F(r1) + ' : 1. The ' + b + ' cm cube has only ' + F(r2) + ' : 1, so dye reaches its centre more slowly.'],
      hint: 'Surface area of a cube = 6 × side^2. Volume = side^3.' });
  });
  add('b-exer', 'biology', '9', 1, 'Calculate', 'Heart rate change with exercise', function () {
    var a = R(60, 80), b = a + R(30, 70);
    return num({ q: 'A student’s resting heart rate is ' + a + ' beats per minute. After exercise it is ' + b + ' beats per minute. Calculate the percentage increase.', ans: (b - a) / a * 100, unit: '%', tol: { abs: 0.6 },
      work: ['% increase = (' + b + ' − ' + a + ') ÷ ' + a + ' × 100 = ' + F((b - a) / a * 100) + ' %', 'The heart beats faster to deliver more oxygen and glucose to the respiring muscles and remove carbon dioxide.'] });
  }, true);
  add('b-ratio', 'biology', '17', 2, 'Deduce', 'Offspring counts to a ratio', function () {
    var kind = P([[3, 1, 'Tt × Tt'], [1, 1, 'Tt × tt'], [1, 0, 'TT × tt']]);
    var n = R(80, 400), dom = kind[1] === 0 ? n : Math.round(n * kind[0] / (kind[0] + kind[1]) + R(-6, 6)), rec = n - dom;
    var right = kind[2];
    return mcq('Pea plants are crossed. Offspring: ' + dom + ' tall and ' + rec + ' short. Tall (T) is dominant. Which cross was most likely?', right,
      ['Tt × Tt', 'Tt × tt', 'TT × tt', 'tt × tt'].filter(function (x) { return x !== right; }).slice(0, 3),
      'Ratio ' + dom + ' : ' + rec + (rec ? ' ≈ ' + F(dom / rec, 2) + ' : 1' : '') + '. 3 : 1 means both parents heterozygous; 1 : 1 means a test cross Tt × tt; all tall means one parent TT and the other tt.');
  });
  add('b-pop', 'biology', '19', 2, 'Calculate', 'Quadrat estimate', function () {
    var q = P([5, 8, 10, 12]), counts = []; for (var i = 0; i < q; i++) counts.push(R(0, 9));
    var area = P([100, 200, 400, 500]), qa = P([0.25, 1]);
    var mean = counts.reduce(function (a, b) { return a + b; }, 0) / q;
    return num({ q: 'A student places ' + q + ' quadrats, each ' + qa + ' m^2, at random in a ' + area + ' m^2 field and counts dandelions: ' + counts.join(', ') + '. Estimate the number of dandelions in the field.', ans: mean / qa * area, unit: 'dandelions', tol: { rel: 0.02 }, marks: 3,
      work: ['mean per quadrat = ' + counts.reduce(function (a, b) { return a + b; }, 0) + ' ÷ ' + q + ' = ' + F(mean), 'per m^2 = ' + F(mean) + ' ÷ ' + qa + ' = ' + F(mean / qa), 'field = ' + F(mean / qa) + ' × ' + area + ' = ' + F(mean / qa * area)] });
  }, true);
  add('b-pyr', 'biology', '19', 1, 'Calculate', 'Energy left at the top of a chain', function () {
    var e = R(2, 9) * 10000, eff = P([10, 10, 10, 20]), lv = R(2, 3), left = e * Math.pow(eff / 100, lv);
    return num({ q: 'Grass captures ' + e + ' kJ. About ' + eff + ' % of the energy passes to each next trophic level. How much energy reaches the ' + (lv === 2 ? 'secondary consumers' : 'tertiary consumers') + '?', ans: left, unit: 'kJ', tol: { rel: 0.01 },
      work: ['grass → primary → ' + (lv === 2 ? 'secondary' : 'secondary → tertiary') + ': ' + lv + ' transfers', e + ' × ' + eff / 100 + (lv === 3 ? ' × ' + eff / 100 : '') + ' × ' + eff / 100 + ' = ' + F(left) + ' kJ'] });
  });
  add('b-gluc', 'biology', '14', 3, 'Explain', 'Blood glucose graph: what happened', function () {
    var peak = R(30, 60), meal = R(0, 1);
    return mcq('Blood glucose is measured every 15 minutes. It rises sharply ' + peak + ' minutes after a meal, then falls back to normal over the next hour. In a second person it rises higher and stays high for over two hours. What is the most likely explanation for the second person?',
      'They do not produce enough insulin (type 1 diabetes), so liver and muscle cells do not take up glucose and store it as glycogen',
      ['They produce too much insulin', 'They ate less carbohydrate', 'Their glucagon converts glucose into glycogen'],
      'Insulin lowers blood glucose by making cells take it up and convert it to glycogen. Without enough insulin it stays high. Glucagon does the opposite: it raises blood glucose.', '胰岛素降血糖（葡萄糖 → 糖原）；胰高血糖素升血糖（糖原 → 葡萄糖）。');
  });

  /* Chemistry */
  var TESTS = [
    ['Aqueous sodium hydroxide gives a light blue precipitate, insoluble in excess.', 'Cu^{2+}', ['Fe^{2+}', 'Fe^{3+}', 'Zn^{2+}']],
    ['Aqueous sodium hydroxide gives a green precipitate, insoluble in excess.', 'Fe^{2+}', ['Cu^{2+}', 'Fe^{3+}', 'Ca^{2+}']],
    ['Aqueous sodium hydroxide gives a red-brown precipitate, insoluble in excess.', 'Fe^{3+}', ['Fe^{2+}', 'Cu^{2+}', 'Al^{3+}']],
    ['Aqueous sodium hydroxide gives a white precipitate that dissolves in excess. Aqueous ammonia gives a white precipitate that also dissolves in excess.', 'Zn^{2+}', ['Al^{3+}', 'Ca^{2+}', 'Cu^{2+}']],
    ['Aqueous sodium hydroxide gives a white precipitate that dissolves in excess. Aqueous ammonia gives a white precipitate that does NOT dissolve in excess.', 'Al^{3+}', ['Zn^{2+}', 'Ca^{2+}', 'NH_4^+']],
    ['Aqueous sodium hydroxide gives a white precipitate, insoluble in excess. No precipitate with aqueous ammonia (or a very slight one).', 'Ca^{2+}', ['Zn^{2+}', 'Al^{3+}', 'Fe^{2+}']],
    ['Warming with aqueous sodium hydroxide gives a gas that turns damp red litmus paper blue.', 'NH_4^+', ['Ca^{2+}', 'Na^+', 'Zn^{2+}']],
    ['Acidify with dilute nitric acid, then add aqueous silver nitrate: a cream precipitate.', 'Br^−', ['Cl^−', 'I^−', 'SO_4^{2−}']],
    ['Acidify with dilute nitric acid, then add aqueous silver nitrate: a white precipitate.', 'Cl^−', ['Br^−', 'I^−', 'CO_3^{2−}']],
    ['Acidify with dilute nitric acid, then add aqueous silver nitrate: a yellow precipitate.', 'I^−', ['Br^−', 'Cl^−', 'SO_4^{2−}']],
    ['Add dilute acid: effervescence; the gas turns limewater milky.', 'CO_3^{2−}', ['SO_4^{2−}', 'NO_3^−', 'Cl^−']],
    ['Warm with aqueous sodium hydroxide and aluminium foil: ammonia is given off.', 'NO_3^−', ['NH_4^+', 'SO_4^{2−}', 'CO_3^{2−}']],
    ['Acidify, then add aqueous barium nitrate: a white precipitate.', 'SO_4^{2−}', ['Cl^−', 'CO_3^{2−}', 'NO_3^−']],
    ['The gas relights a glowing splint.', 'oxygen', ['hydrogen', 'carbon dioxide', 'chlorine']],
    ['The gas gives a squeaky pop with a lighted splint.', 'hydrogen', ['oxygen', 'ammonia', 'carbon dioxide']],
    ['The gas bleaches damp litmus paper.', 'chlorine', ['ammonia', 'oxygen', 'sulfur dioxide']],
    ['The gas turns acidified aqueous potassium manganate(VII) from purple to colourless.', 'sulfur dioxide', ['chlorine', 'carbon dioxide', 'oxygen']],
    ['The flame test colour is yellow.', 'Na^+', ['K^+', 'Li^+', 'Ca^{2+}']],
    ['The flame test colour is red.', 'Li^+', ['Na^+', 'Ca^{2+}', 'Cu^{2+}']],
    ['The flame test colour is orange-red.', 'Ca^{2+}', ['Li^+', 'Na^+', 'Ba^{2+}']],
    ['The flame test colour is light green.', 'Ba^{2+}', ['Cu^{2+}', 'Ca^{2+}', 'K^+']],
    ['The flame test colour is blue-green.', 'Cu^{2+}', ['Ba^{2+}', 'Li^+', 'K^+']]
  ];
  add('c-test', 'chemistry', '12', 1, 'Identify', 'Identify the ion or gas from a test', function () {
    var t = P(TESTS);
    return mcq('Identify the ion or gas. ' + t[0], t[1], t[2], 'Learn the test table: these results appear in Paper 2, 4 and 6 every year.');
  });
  add('c-config', 'chemistry', '2', 1, 'State', 'Electronic configuration', function () {
    var z = R(3, 18);
    var conf = function (n) { var out = [], cap = [2, 8, 8, 2]; for (var i = 0; i < cap.length && n > 0; i++) { var k = Math.min(cap[i], n); out.push(k); n -= k; } return out; };
    var right = conf(z).join(','), alt = conf(z + 1).join(','), alt2 = conf(z - 1).join(',');
    var c = conf(z).slice(); if (c.length > 1) { c[c.length - 1]++; c[c.length - 2]--; }
    var wrongs = [alt, alt2, c.join(',')].filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; });
    while (wrongs.length < 3) wrongs.push(conf(z + wrongs.length + 2).join(','));
    return mcq('What is the electronic configuration of an atom with proton number ' + z + '?', right, wrongs.slice(0, 3), 'Fill shells 2, 8, 8, then 2 (up to calcium). Group = outer electrons, period = number of shells: here group ' + ({ 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII (0)' })[conf(z)[conf(z).length - 1]] + ', period ' + conf(z).length + '.');
  });
  add('c-hyd', 'chemistry', '3', 3, 'Calculate', 'Water of crystallisation', function () {
    var salt = P([['copper(II) sulfate', 'CuSO_4', 160, 5], ['magnesium sulfate', 'MgSO_4', 120, 7], ['sodium carbonate', 'Na_2CO_3', 106, 10], ['iron(II) sulfate', 'FeSO_4', 152, 7], ['calcium chloride', 'CaCl_2', 111, 6]]);
    var n = P([0.01, 0.02, 0.025, 0.04, 0.05]), anh = S(n * salt[2], 3), wat = S(n * salt[3] * 18, 3), hyd = S(anh + wat, 4);
    return num({ q: hyd + ' g of hydrated ' + salt[0] + ', ' + salt[1] + '·xH_2O, is heated until all the water is lost. ' + anh + ' g of anhydrous ' + salt[1] + ' remains. Calculate x. (M_r ' + salt[1] + ' = ' + salt[2] + ', H_2O = 18)', ans: salt[3], unit: '', tol: { abs: 0.15 }, marks: 3,
      work: ['mass of water = ' + hyd + ' − ' + anh + ' = ' + F(wat) + ' g', 'moles ' + salt[1] + ' = ' + anh + ' ÷ ' + salt[2] + ' = ' + F(anh / salt[2]) + '; moles H_2O = ' + F(wat) + ' ÷ 18 = ' + F(wat / 18), 'x = ' + F(wat / 18) + ' ÷ ' + F(anh / salt[2]) + ' = ' + salt[3]],
      zh: '先算失去的水的质量，再分别换成摩尔数，水 ÷ 无水盐 = x。' });
  });
  add('c-vol', 'chemistry', '3', 2, 'Calculate', 'Reacting gas volumes', function () {
    var r = P([['CH_4 + 2O_2 → CO_2 + 2H_2O', 'methane', 'oxygen', 1, 2], ['2H_2 + O_2 → 2H_2O', 'hydrogen', 'oxygen', 2, 1], ['N_2 + 3H_2 → 2NH_3', 'nitrogen', 'hydrogen', 1, 3], ['C_3H_8 + 5O_2 → 3CO_2 + 4H_2O', 'propane', 'oxygen', 1, 5], ['2CO + O_2 → 2CO_2', 'carbon monoxide', 'oxygen', 2, 1]]);
    var v = R(2, 30) * 10;
    return num({ q: r[0] + '. What volume of ' + r[2] + ' reacts exactly with ' + v + ' cm^3 of ' + r[1] + '? (Same temperature and pressure.)', ans: v * r[4] / r[3], unit: 'cm^3', tol: { rel: 0.01 }, marks: 1,
      work: ['For gases at the same temperature and pressure, volume ratio = mole ratio = ' + r[3] + ' : ' + r[4], v + ' × ' + r[4] + ' ÷ ' + r[3] + ' = ' + v * r[4] / r[3] + ' cm^3'] });
  });

  /* Physics */
  add('p-hooke', 'physics', '1', 2, 'Calculate', 'Spring constant F = kx', function () {
    var k = P([20, 25, 40, 50, 80, 100, 200]), x = R(2, 15);
    if (R(0, 1)) return num({ q: 'A spring has spring constant ' + k + ' N/m. What force stretches it by ' + x + ' cm (within the limit of proportionality)?', ans: k * x / 100, unit: 'N',
      work: ['x = ' + x + ' cm = ' + x / 100 + ' m', 'F = kx = ' + k + ' × ' + x / 100 + ' = ' + F(k * x / 100) + ' N'], hint: 'Convert cm to m.' });
    var f = R(2, 20);
    return num({ q: 'A force of ' + f + ' N stretches a spring by ' + x + ' cm. Calculate the spring constant in N/m.', ans: f / (x / 100), unit: 'N/m',
      work: ['k = F ÷ x = ' + f + ' ÷ ' + x / 100 + ' = ' + F(f / (x / 100)) + ' N/m'], hint: 'Convert cm to m.' });
  });
  add('p-sonar', 'physics', '3', 2, 'Calculate', 'Ultrasound echo depth', function () {
    var v = P([1500, 1500, 1480]), d = R(20, 900), t = 2 * d / v;
    return num({ q: 'A ship sends an ultrasound pulse to the sea bed. The echo returns after ' + F(t, 3) + ' s. The speed of sound in sea water is ' + v + ' m/s. Calculate the depth of the sea.', ans: v * C.sf(t, 3) / 2, unit: 'm', tol: { rel: 0.01 },
      work: ['distance travelled = ' + v + ' × ' + F(t, 3) + ' = ' + F(v * C.sf(t, 3)) + ' m (there and back)', 'depth = ÷ 2 = ' + F(v * C.sf(t, 3) / 2) + ' m'], hint: 'The pulse goes down and back up.' });
  });
  add('p-res', 'physics', '1', 1, 'Calculate', 'Resultant of forces in a line', function () {
    var a = R(5, 60), b = R(5, 60), c = R(0, 30);
    var res = a + c - b;
    return num({ q: 'Forces on a box: ' + a + ' N to the right, ' + b + ' N to the left' + (c ? ' and ' + c + ' N to the right' : '') + '. What is the size of the resultant force?', ans: Math.abs(res), unit: 'N', tol: { abs: 0.01 }, marks: 1,
      work: ['right: ' + (a + c) + ' N, left: ' + b + ' N', 'resultant = ' + Math.abs(res) + ' N to the ' + (res >= 0 ? 'right' : 'left') + (res === 0 ? ' (balanced: constant velocity or at rest)' : '')] });
  });
  add('p-eff2', 'physics', '1', 3, 'Calculate', 'Motor lifting: efficiency', function () {
    var m = R(5, 60), h = R(2, 15), V = P([12, 24, 230]), I = S(R(5, 60) / 10, 2);
    var useful = m * 9.8 * h, t = Math.ceil(useful / (V * I) / 0.6);
    var input = V * I * t;
    return num({ q: 'An electric motor lifts a ' + m + ' kg load through ' + h + ' m in ' + t + ' s. It draws ' + I + ' A from a ' + V + ' V supply. Calculate its efficiency. (g = 9.8 N/kg)', ans: useful / input * 100, unit: '%', tol: { rel: 0.02 }, marks: 4,
      work: ['useful output = mgh = ' + m + ' × 9.8 × ' + h + ' = ' + F(useful) + ' J', 'input = IVt = ' + I + ' × ' + V + ' × ' + t + ' = ' + F(input) + ' J', 'efficiency = ' + F(useful) + ' ÷ ' + F(input) + ' × 100 = ' + F(useful / input * 100) + ' %'] });
  });
})();
