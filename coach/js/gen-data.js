/* Data and graph questions: a fresh table each time, asking for the reading, trend or calculation an examiner wants. */
(function () {
  'use strict';
  var C = window.C, R = C.rnd, P = C.pick, F = C.fmt, S = C.sf;
  function add(key, s, t, tier, cmd, title, make) { C.GENS.push({ key: key, s: s, t: t, tier: tier, cmd: cmd, title: title, make: make, data: true }); }
  function table(head, rows) {
    return '\n\n' + head.join('  |  ') + '\n' + rows.map(function (r) { return r.join('  |  '); }).join('\n') + '\n';
  }
  function mcq(q, right, wrongs, why, extra) {
    var ch = C.shuffle([right].concat(wrongs));
    var o = { type: 'mcq', marks: 1, q: q, choices: ch, ans: ch.indexOf(right), why: why };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }

  add('d-enz', 'biology', '5', 2, 'Identify', 'Enzyme table: optimum', function () {
    var opt = P([30, 35, 40, 45]), temps = [10, 20, 30, 40, 50, 60];
    if (temps.indexOf(opt) < 0) temps = [15, 25, 35, 45, 55, 65];
    var peak = R(24, 40);
    var rows = temps.map(function (tp) { var d = Math.abs(tp - opt); var v = tp > opt ? Math.max(0, peak - d * d * 0.09) : peak - d * 0.55; return [tp, Math.max(0, Math.round(v * 10) / 10)]; });
    var best = rows.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
    return mcq('A student measures the rate of an enzyme reaction (cm^3 of oxygen per minute) at different temperatures.' + table(['Temperature / °C', 'Rate / cm^3 per min'], rows) +
      '\nWhich statement is best supported by the data?',
      'The optimum is about ' + best[0] + ' °C; above it the rate falls quickly as the enzyme is denatured',
      ['The rate increases steadily with temperature', 'The enzyme is denatured at ' + temps[0] + ' °C', 'The optimum is ' + temps[temps.length - 1] + ' °C because that is the highest temperature'],
      'Find the highest rate in the table: ' + best[1] + ' at ' + best[0] + ' °C. The fall above the optimum is steep because the active site changes shape (denaturation). At low temperature the enzyme is inactive, not denatured.');
  });
  add('d-photo', 'biology', '6', 2, 'Calculate', 'Photosynthesis table: % increase', function () {
    var base = R(6, 14), rows = [1, 2, 3, 4, 5].map(function (i) { return [i * 10, Math.round(base * Math.min(i, 3.2) * (0.9 + Math.random() * 0.2))]; });
    rows[3][1] = Math.max(rows[3][1], rows[2][1]); rows[4][1] = rows[3][1];
    var a = rows[0][1], b = rows[2][1];
    return { type: 'num', marks: 2, q: 'Bubbles released by pondweed per minute at different light intensities (arbitrary units):' + table(['Light intensity', 'Bubbles per min'], rows) +
      '\nCalculate the percentage increase in rate from light intensity 10 to 30.', ans: (b - a) / a * 100, unit: '%', tol: { abs: 0.6 },
      work: ['% increase = (new − old) ÷ old × 100', '= (' + b + ' − ' + a + ') ÷ ' + a + ' × 100 = ' + F((b - a) / a * 100) + ' %', 'The rate stops rising at the highest intensities: light is no longer the limiting factor.'] };
  });
  add('d-osm', 'biology', '3', 3, 'Determine', 'Osmosis: concentration with no change in mass', function () {
    var zero = P([0.2, 0.25, 0.3, 0.35]);
    var concs = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
    var k = R(30, 45);
    var rows = concs.map(function (c) { return [c.toFixed(1), (Math.round((zero - c) * k * 10) / 10).toFixed(1)]; });
    return { type: 'num', marks: 2, q: 'Potato cylinders were left in sucrose solutions. Percentage change in mass:' + table(['Sucrose / mol per dm^3', '% change in mass'], rows) +
      '\nPlotting these points gives a straight line. Estimate the sucrose concentration at which there is no change in mass.', ans: zero, unit: 'mol/dm^3', tol: { abs: 0.026 },
      work: ['Find where the line crosses 0 % change (interpolate between the positive and negative values).', 'About ' + zero + ' mol/dm^3.', 'At this concentration the water potential of the solution equals that of the potato cells, so there is no net movement of water by osmosis.'],
      zh: '质量不变的点 = 溶液水势与细胞水势相等，没有净的水分移动。' };
  });
  add('d-gas', 'chemistry', '6', 2, 'Calculate', 'Rate table: mean rate in an interval', function () {
    var vmax = R(60, 96), k = 0.012 + Math.random() * 0.012;
    var times = [0, 30, 60, 90, 120, 150, 180];
    var rows = times.map(function (t) { return [t, Math.round(vmax * (1 - Math.exp(-k * t)))]; });
    var i = R(1, 3), t1 = rows[i][0], t2 = rows[i + 1][0], v1 = rows[i][1], v2 = rows[i + 1][1];
    return { type: 'num', marks: 2, q: 'Volume of carbon dioxide given off when marble chips react with hydrochloric acid:' + table(['Time / s', 'Volume / cm^3'], rows) +
      '\nCalculate the mean rate of reaction between ' + t1 + ' s and ' + t2 + ' s.', ans: (v2 - v1) / (t2 - t1), unit: 'cm^3/s', tol: { rel: 0.03 },
      work: ['mean rate = change in volume ÷ change in time', '= (' + v2 + ' − ' + v1 + ') ÷ (' + t2 + ' − ' + t1 + ') = ' + F((v2 - v1) / (t2 - t1)) + ' cm^3/s', 'The rate falls over time because the acid is used up: fewer acid particles, less frequent collisions.'] };
  });
  add('d-sol', 'chemistry', '7', 2, 'Calculate', 'Solubility: crystals on cooling', function () {
    var rows = [[20, R(30, 36)], [40, R(40, 50)], [60, R(55, 68)], [80, R(72, 90)]];
    var hi = rows[R(2, 3)], lo = rows[R(0, 1)];
    return { type: 'num', marks: 2, q: 'Solubility of a salt in grams per 100 g of water:' + table(['Temperature / °C', 'Solubility / g per 100 g water'], rows) +
      '\nA saturated solution in 100 g of water at ' + hi[0] + ' °C is cooled to ' + lo[0] + ' °C. What mass of crystals forms?', ans: hi[1] - lo[1], unit: 'g', tol: { abs: 0.01 },
      work: ['At ' + hi[0] + ' °C, ' + hi[1] + ' g dissolves; at ' + lo[0] + ' °C only ' + lo[1] + ' g can stay dissolved.', 'crystals = ' + hi[1] + ' − ' + lo[1] + ' = ' + (hi[1] - lo[1]) + ' g'] };
  });
  add('d-dt', 'physics', '1', 1, 'Calculate', 'Distance–time table: speed', function () {
    var v1 = R(2, 8), v2 = R(1, 9);
    var rows = [0, 2, 4, 6, 8, 10].map(function (t) { return [t, t <= 4 ? v1 * t : v1 * 4 + v2 * (t - 4)]; });
    return { type: 'num', marks: 2, q: 'A trolley’s distance from a start line:' + table(['Time / s', 'Distance / m'], rows) +
      '\nCalculate the speed of the trolley between 4 s and 10 s.', ans: v2, unit: 'm/s', tol: { rel: 0.01 },
      work: ['speed = distance ÷ time = (' + rows[5][1] + ' − ' + rows[2][1] + ') ÷ (10 − 4)', '= ' + v2 + ' m/s. On a distance–time graph this is the gradient.'] };
  });
  add('d-spring', 'physics', '1', 2, 'Determine', 'Load–extension table: spring constant', function () {
    var k = P([20, 25, 40, 50, 80]), lim = R(4, 5);
    var rows = [0, 1, 2, 3, 4, 5, 6].map(function (L) { var x = L <= lim ? L / k : lim / k + (L - lim) * 1.8 / k; return [L.toFixed(1), (x * 100).toFixed(1)]; });
    return { type: 'num', marks: 2, q: 'Load and extension of a spring:' + table(['Load / N', 'Extension / cm'], rows) +
      '\nUse the straight-line part of the data to find the spring constant in N/m.', ans: k, unit: 'N/m', tol: { rel: 0.03 },
      work: ['k = F ÷ x for the straight part (up to ' + lim + ' N)', 'e.g. ' + rows[2][0] + ' N ÷ ' + (rows[2][1] / 100) + ' m = ' + k + ' N/m', 'Above ' + lim + ' N the extension increases faster: the limit of proportionality has been passed.'],
      hint: 'Change cm to m before dividing.' };
  });
  add('d-cool', 'physics', '2', 1, 'Identify', 'Cooling curve: melting point', function () {
    var mp = R(45, 80), d1 = R(18, 26), d2 = R(9, 14), d3 = R(3, 6);
    var temps = [mp + d1, mp + d2, mp + d3, mp, mp, mp, mp - R(4, 7), mp - R(9, 13)];
    var rows = temps.map(function (T, i) { return [i * 2, T]; });
    return { type: 'num', marks: 1, q: 'A liquid wax cools in a test tube:' + table(['Time / min', 'Temperature / °C'], rows) +
      '\nWhat is the melting point of the wax?', ans: mp, unit: '°C', tol: { abs: 1 },
      work: ['The temperature stays constant at ' + mp + ' °C while the wax solidifies.', 'Energy is released as particles form bonds, so the temperature does not fall during the change of state.'] };
  });
  add('d-half', 'physics', '5', 2, 'Determine', 'Count rate table: half-life with background', function () {
    var bg = R(15, 30), hl = P([2, 3, 4, 5]), c0 = P([400, 480, 640, 800]);
    var rows;
    rows = [0, 1, 2, 3, 4].map(function (i) { var t = i * hl; return [t, Math.round(c0 / Math.pow(2, i) + bg)]; });
    return { type: 'num', marks: 2, q: 'Count rate measured near a radioactive source. Background count rate = ' + bg + ' counts/min.' + table(['Time / min', 'Count rate / counts per min'], rows) +
      '\nDetermine the half-life of the source.', ans: hl, unit: 'min', tol: { abs: 0.01 },
      work: ['Subtract background first: ' + rows[0][1] + ' − ' + bg + ' = ' + c0 + ', then ' + c0 / 2 + ' at ' + hl + ' min.', 'The corrected count halves every ' + hl + ' min. If you forget the background, the halving time looks wrong.'],
      zh: '先减去本底计数，再看减半所需时间。' };
  });
})();
