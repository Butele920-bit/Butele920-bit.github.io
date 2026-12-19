/* Exam technique content. English first; Chinese only as short notes on hard logic. */
(function () {
  var C = window.C;
  C.COMMANDS = [
    ['State', 'Give a short fact. No explanation.', 'State the product of anaerobic respiration in muscle. → Lactic acid.', '1 mark each. Do not waste time.'],
    ['Describe', 'Say what happens or what something is like. For a graph: the trend, with numbers.', '"As temperature increases from 10 to 40 °C the rate increases, reaching a peak of 32 at 40 °C, then falls to 0 at 60 °C."', 'Quote data with units. Describe ≠ explain.'],
    ['Explain', 'Say WHY. Use "because", "so", "therefore". Link each cause to its effect.', '"The rate falls because the enzyme is denatured, so the substrate no longer fits the active site."', 'Each link in the chain is usually one mark.'],
    ['Suggest', 'Apply what you know to an unfamiliar situation. More than one answer can score.', 'Suggest why the fish died. → The water had less dissolved oxygen.', 'You are not expected to have learnt the answer.'],
    ['Calculate', 'Work out a number. Show working; give the unit.', 'Working + answer + unit. Round only at the end.', 'Correct working can score even if the final answer is wrong.'],
    ['Compare', 'Give similarities AND differences. Make each point about both things.', '"Arteries have thick walls, but capillaries have walls one cell thick."', 'Use comparative words: thicker, faster, more.'],
    ['Evaluate', 'Weigh up strengths and weaknesses, then reach a conclusion.', '"Wind is renewable but unreliable… overall, it is better as part of a mix."', 'No conclusion = lose the last mark.'],
    ['Predict', 'Say what will happen, from data or a pattern. Usually no reason needed.', 'Predict the rate at 70 °C. → Zero.', 'Be specific.'],
    ['Deduce', 'Reach a conclusion from the information given.', 'Deduce the empirical formula from the masses.', 'Show the steps.'],
    ['Determine', 'Get a value, often from a graph or calculation.', 'Determine the gradient. Draw a large triangle on the graph.', 'Show the triangle or the readings.'],
    ['Sketch', 'Draw the shape. Label the axes. Exact values not needed.', 'Sketch a graph of extension against load.', 'Shape and key features only.'],
    ['Outline', 'Give the main points briefly.', 'Outline how a vaccine works.', 'Short points in order.'],
    ['Identify', 'Name or pick out, from the information given.', 'Identify the anomalous result.', 'One word or value is often enough.'],
    ['Define', 'Give the exact meaning. Use mark-scheme wording.', 'Define osmosis.', 'Learn definitions word for word.']
  ];

  C.TRAPS = {
    biology: [
      ['"Enzyme dies" / "enzyme is killed"', 'Enzymes are proteins, not alive. Write: denatured, active site changes shape, substrate no longer fits.'],
      ['Osmosis without "partially permeable membrane"', 'Full definition: net movement of water molecules from a region of higher water potential to lower water potential through a partially permeable membrane.'],
      ['"Energy is produced" in respiration', 'Energy is released, never produced or made.'],
      ['"Capillaries move closer to the skin"', 'Capillaries do not move. Arterioles dilate (vasodilation), so more blood flows through skin capillaries.'],
      ['"Antibodies kill pathogens"', 'Antibodies bind to antigens; phagocytes engulf and digest.'],
      ['Mixing up breathing and respiration', 'Breathing / ventilation moves air. Respiration is a chemical reaction in every cell.'],
      ['"Plants respire only at night"', 'Plants respire all the time. Photosynthesis needs light.'],
      ['Describing a graph without numbers', 'Quote values with units at the key points: start, peak, end, where it levels off.'],
      ['Magnification without changing units', 'Put image and actual sizes in the same unit first (mm × 1000 = µm).'],
      ['Genetic diagram missing parts', 'Always show: parent phenotypes, parent genotypes, gametes, Punnett square, offspring genotypes, offspring phenotypes, ratio.'],
      ['"Active transport uses energy from ATP made by…" with no carrier', 'Active transport: against the concentration gradient, using carrier proteins and energy from respiration.'],
      ['Writing "glucose" for what moves in phloem', 'Phloem moves sucrose and amino acids. Starch is stored, glucose is made.']
    ],
    chemistry: [
      ['Ionic compounds described as molecules', 'Ionic = giant lattice of ions held by strong electrostatic attraction. Never "molecules of sodium chloride".'],
      ['Boiling a simple molecular substance "breaks covalent bonds"', 'Only weak intermolecular forces are overcome. Covalent bonds inside the molecules do not break.'],
      ['Forgetting cm^3 → dm^3', 'Divide by 1000 before using concentration = moles ÷ volume.'],
      ['Skipping the mole ratio', 'Always use the balanced equation: 2NaOH reacts with 1 H_2SO_4.'],
      ['Wrong electrolysis product at the cathode', 'Metal more reactive than hydrogen? Hydrogen is given off instead (e.g. sodium chloride solution).'],
      ['Rate: "more collisions"', 'Write "more frequent collisions" or "more collisions per second". Rate is about time.'],
      ['Temperature and rate without activation energy', 'Higher temperature: more particles have energy ≥ activation energy, and collisions are more frequent.'],
      ['Saying equilibrium means equal amounts', 'Dynamic equilibrium: forward rate = reverse rate; concentrations stay constant (not equal).'],
      ['Test results without the colour change', 'State start and end colours: bromine water orange → colourless; limewater colourless → milky.'],
      ['Strong vs concentrated', 'Strong = fully ionised. Concentrated = many moles per dm^3. A strong acid can be dilute.'],
      ['Half-equations unbalanced for charge', 'Check both atoms and charge: 2Cl^− → Cl_2 + 2e^−.'],
      ['Crystallisation: "evaporate to dryness"', 'Heat to the point of crystallisation, then cool slowly. Evaporating to dryness can decompose hydrated salts.']
    ],
    physics: [
      ['Mass and weight confused', 'Mass in kg (amount of matter). Weight in N (force of gravity) = mg, g = 9.8 N/kg.'],
      ['No unit or wrong unit', 'Every calculated answer needs a unit. Check: N, J, W, Pa, m/s^2, Ω, C, Hz.'],
      ['"Heat rises"', 'Warm fluid rises because it is less dense. Thermal energy can move in any direction.'],
      ['Terminal velocity explained without forces', 'Say: air resistance increases with speed until it equals weight; resultant force zero; acceleration zero.'],
      ['Echo distance not doubled', 'The sound goes there and back: distance = speed × time ÷ 2 for the one-way distance.'],
      ['Parallel resistance bigger than the smallest resistor', 'Combined resistance in parallel is always less than the smallest single resistor.'],
      ['Half-life without background correction', 'Subtract background count before halving.'],
      ['Refraction: "light bends because it hits glass"', 'Light changes speed at the boundary; that causes the change of direction.'],
      ['Induction without "change"', 'An e.m.f. is induced only when the magnetic field through the coil changes, or a conductor cuts field lines.'],
      ['Graph gradient from data points far apart?', 'Use a large triangle on the best-fit line, not two table values.'],
      ['Moments: distance not perpendicular', 'Moment = force × perpendicular distance from the pivot.'],
      ['Specific heat capacity unit', 'J/(kg °C). The answer is per kilogram per degree.']
    ]
  };

  C.PLAYBOOK = [
    ['Before the exam', [
      'Know the paper: Paper 2 (40 multiple choice, 45 min), Paper 4 (theory, 80 marks, 1 h 15 min), Paper 6 (alternative to practical, 40 marks, 1 h). Check with your school.',
      'Last two weeks: one timed past paper per subject every second day, marked strictly with the mark scheme.',
      'Every wrong answer goes into the error notebook with the topic, so it comes back in 1, 3 and 7 days.',
      'Learn definitions word for word. Examiners look for exact key words.'
    ]],
    ['In Paper 2 (multiple choice)', [
      'About 1 minute per question. Mark hard ones and come back.',
      'Cover the options, think of the answer, then look.',
      'Cross out options you know are wrong. Never leave a blank: there is no penalty.',
      'Watch for NOT and EXCEPT in the stem.'
    ]],
    ['In Paper 4 (theory)', [
      'About 1 minute per mark. A 6-mark question deserves 6 minutes and about 6 separate points.',
      'Read the command word first: describe, explain, suggest, calculate.',
      'Use the marks as a guide to how many points to make.',
      'Calculations: write the equation, substitute, answer, unit. Keep 3 significant figures unless told otherwise.',
      'Graphs: use more than half the grid, label axes with units, plot with small neat crosses, draw a smooth curve or a ruled best-fit line.'
    ]],
    ['In Paper 6 (alternative to practical)', [
      'Variables: independent (you change), dependent (you measure), controlled (you keep the same) — name them exactly.',
      'Tables: headings with units in the header, not in the cells; consistent decimal places.',
      'Improvements: repeat and calculate a mean, use a smaller interval, control a named variable, use a more precise instrument.',
      'Safety: name a real hazard and a precaution (goggles for acid, heat-proof mat, do not touch hot apparatus).'
    ]],
    ['English for the exam', [
      'Short sentences. One idea in each.',
      'Use the subject word, not an everyday word: denatured, not dies; current, not electricity; thermal energy, not heat.',
      'Replace "it" with the name of the thing.',
      'Use linking words for explain questions: because, so, therefore, which means.',
      'Compare with comparative words: thicker, more, faster, lower than.'
    ]]
  ];

  /* Phrases that score */
  C.PHRASES = [
    ['biology', 'The active site changes shape, so the substrate no longer fits.'],
    ['biology', 'Water moves by osmosis from a higher water potential to a lower water potential through a partially permeable membrane.'],
    ['biology', 'This increases the surface area for diffusion.'],
    ['biology', 'The diffusion distance is short because the wall is one cell thick.'],
    ['biology', 'A steep concentration gradient is maintained by the blood flow.'],
    ['biology', 'Energy is released by respiration for active transport.'],
    ['biology', 'Individuals with the advantageous allele are more likely to survive and reproduce, passing on the allele.'],
    ['chemistry', 'The particles collide more frequently, so there are more successful collisions per second.'],
    ['chemistry', 'More of the particles have energy greater than or equal to the activation energy.'],
    ['chemistry', 'Strong electrostatic forces of attraction between oppositely charged ions require a lot of energy to overcome.'],
    ['chemistry', 'Only weak intermolecular forces need to be overcome.'],
    ['chemistry', 'Delocalised electrons are free to move and carry charge.'],
    ['chemistry', 'The position of equilibrium shifts to the side with fewer moles of gas.'],
    ['physics', 'The resultant force is zero, so the object moves at constant velocity.'],
    ['physics', 'Air resistance increases with speed until it equals the weight.'],
    ['physics', 'The particles gain kinetic energy and collide with the walls more frequently and with greater force.'],
    ['physics', 'The waves slow down, so the wavelength decreases while the frequency stays the same.'],
    ['physics', 'An e.m.f. is induced because the magnetic field through the coil is changing.'],
    ['physics', 'Energy is transferred to the surroundings by heating, so the efficiency is less than 100 %.']
  ];
})();
