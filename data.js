/* LOCH Fit PRO · Datos, rutinas base para casa, equipo y consejos. */
(function (root) {
  'use strict';

  var FD = {
    prep: { t: 'Preparación', min: 0, max: 60, step: 5, unit: 'seg', dot: 'var(--prep)' },
    work: { t: 'Trabajo', min: 5, max: 600, step: 5, unit: 'seg', dot: 'var(--work)' },
    rest: { t: 'Descanso', min: 0, max: 600, step: 5, unit: 'seg', dot: 'var(--rest)' },
    sets: { t: 'Series', min: 1, max: 99, step: 1, unit: 'series', dot: 'var(--ink)' },
    reps: { t: 'Repeticiones', min: 1, max: 100, step: 1, unit: 'reps', dot: 'var(--work)' },
    rounds: { t: 'Rondas', min: 1, max: 30, step: 1, unit: 'rondas', dot: 'var(--ink)' },
    emom: { t: 'Cada intervalo', min: 20, max: 180, step: 10, unit: 'seg', dot: 'var(--work)' },
    amrap: { t: 'Duración total', min: 60, max: 1800, step: 60, unit: 'seg', dot: 'var(--work)' }
  };

  var QUICK = ['work', 'rest', 'sets', 'prep'];
  var PRESETS = [
    { n: 'Mi rutina', v: { prep: 5, work: 30, rest: 15, sets: 5 } },
    { n: 'Tabata', v: { prep: 5, work: 20, rest: 10, sets: 8 } },
    { n: 'HIIT', v: { prep: 5, work: 30, rest: 15, sets: 10 } },
    { n: 'Resistencia', v: { prep: 5, work: 45, rest: 15, sets: 6 } },
    { n: 'Fuerza', v: { prep: 10, work: 40, rest: 60, sets: 5 } }
  ];

  var EQ_LIST = [
    { id: 'dumbbells', name: 'Mancuernas' },
    { id: 'chair', name: 'Silla / banco' },
    { id: 'wheel', name: 'Rueda abs' },
    { id: 'rope', name: 'Cuerda' },
    { id: 'bar', name: 'Barra' },
    { id: 'grip', name: 'Apretador' },
    { id: 'mat', name: 'Colchoneta' },
    { id: 'kb', name: 'Pesa rusa' },
    { id: 'bands', name: 'Bandas elásticas' },
    { id: 'step', name: 'Cajón / Step' },
    { id: 'vest', name: 'Chaleco con peso' },
    { id: 'bench', name: 'Banco inclinado' },
    { id: 'parallettes', name: 'Paralelas' },
    { id: 'medball', name: 'Balón medicinal' }
  ];

  var EX_EQ = {
    arms: 'none', jacks: 'none', march: 'none',
    hamfold: 'none', hipflex: 'none', tristr: 'none', calfstr: 'none', breath: 'none',
    pushup: 'none', chestpress: 'dumbbells', flies: 'dumbbells', dips: 'chair', triext: 'dumbbells',
    goblet: 'dumbbells', lunge: 'dumbbells', rdl: 'dumbbells', bridge: 'none', calf: 'dumbbells', sidekick: 'none',
    situp: 'chair', wheel: 'wheel', legraise: 'none', bicycle: 'none', sideplank: 'none', plank: 'none',
    row1: 'dumbbells', row2: 'dumbbells', superman: 'none', curl: 'dumbbells', hammer: 'dumbbells',
    shpress: 'dumbbells', latraise: 'dumbbells', frontraise: 'dumbbells',
    rope: 'rope', squatjump: 'none', climbers: 'none',
    jabcross: 'none', hook: 'none', uppercut: 'none', slip: 'none', boxstep: 'none',
    airsquat: 'none', burpee: 'none', deadbug: 'none', pullup: 'bar', wallsit: 'none',
    grip: 'grip', kbswing: 'kb', bandrow: 'bands', medballslam: 'medball', stepup: 'step', lsit: 'parallettes'
  };

  var EQ_NAMES = {
    none: 'Sin equipo', dumbbells: 'Mancuernas', chair: 'Silla / banco',
    wheel: 'Rueda abs', rope: 'Cuerda', bar: 'Barra', grip: 'Apretador',
    mat: 'Colchoneta', kb: 'Pesa rusa', bands: 'Bandas elásticas', step: 'Cajón / Step',
    vest: 'Chaleco con peso', bench: 'Banco inclinado', parallettes: 'Paralelas', medball: 'Balón medicinal'
  };

  function recRestText(ex) {
    if (!ex) return '';
    var r = ex.d[1];
    if (r === 0) return 'Continuo (0 s)';
    if (r <= 10) return 'Rec. ' + r + ' s · Transición';
    if (r <= 20) return 'Rec. ' + r + ' s · Cardio / ritmo';
    if (r <= 35) return 'Rec. ' + r + ' s · Resistencia';
    return 'Rec. ' + r + ' s · Fuerza';
  }

  function blk(ids, w, r, s) { return ids.map(function (x) { return { ex: x, work: w, rest: r, sets: s }; }); }
  function warm() { return [{ ex: 'arms', work: 45, rest: 0, sets: 1 }, { ex: 'march', work: 45, rest: 0, sets: 1 }, { ex: 'jacks', work: 60, rest: 15, sets: 1 }]; }

  /* Rutinas semanales por defecto: 100 % sin equipo (para casa) */
  function defaults() {
    return [
      { id: 'lun', name: 'Lunes · Pecho y brazos en casa', prep: 5, rounds: 1, std: true,
        steps: warm().concat(blk(['pushup', 'plank', 'superman', 'climbers'], 40, 35, 3)) },
      { id: 'mar', name: 'Martes · Piernas y glúteos', prep: 5, rounds: 1, std: true,
        steps: warm().concat(blk(['airsquat', 'bridge', 'sidekick', 'wallsit', 'squatjump'], 40, 30, 3)) },
      { id: 'mie', name: 'Miércoles · Abdomen y core', prep: 5, rounds: 1, std: true,
        steps: warm().concat(blk(['legraise', 'bicycle', 'deadbug', 'sideplank', 'plank'], 40, 30, 3)) },
      { id: 'jue', name: 'Jueves · Espalda y postura', prep: 5, rounds: 1, std: true,
        steps: warm().concat(blk(['superman', 'deadbug', 'pushup', 'plank'], 40, 35, 3)) },
      { id: 'vie', name: 'Viernes · Cuerpo completo y boxeo', prep: 5, rounds: 1, std: true,
        steps: warm().concat(blk(['jabcross', 'hook', 'uppercut', 'airsquat', 'pushup', 'burpee'], 40, 20, 2)) },
      { id: 'sab', name: 'Sábado · Cardio en casa', prep: 5, rounds: 4, pre: 3, std: true,
        steps: warm().concat([
          { ex: 'march', work: 40, rest: 10, sets: 1 }, { ex: 'jacks', work: 40, rest: 10, sets: 1 },
          { ex: 'squatjump', work: 30, rest: 15, sets: 1 }, { ex: 'climbers', work: 30, rest: 45, sets: 1 }]) }
    ];
  }

  var EQ_EXTRAS = {
    lun: { dumbbells: ['chestpress', 'flies', 'triext'], chair: ['dips'], bench: ['chestpress', 'flies', 'dips'], bands: ['pushup', 'triext'], parallettes: ['lsit', 'pushup', 'dips'], vest: ['pushup'] },
    mar: { dumbbells: ['goblet', 'lunge', 'rdl', 'calf'], kb: ['kbswing', 'goblet', 'rdl', 'lunge'], step: ['stepup', 'lunge', 'calf', 'squatjump'], mat: ['bridge', 'sidekick'], vest: ['airsquat', 'lunge'], grip: ['grip'] },
    mie: { chair: ['situp'], wheel: ['wheel'], mat: ['legraise', 'bicycle', 'deadbug', 'sideplank', 'plank'], medball: ['medballslam', 'situp', 'bicycle'], parallettes: ['lsit', 'legraise', 'plank'] },
    jue: { dumbbells: ['row1', 'row2', 'curl', 'hammer'], bar: ['pullup'], bands: ['bandrow', 'row2', 'curl', 'latraise'], mat: ['superman', 'deadbug'], grip: ['grip'] },
    vie: { dumbbells: ['shpress', 'latraise', 'frontraise'], kb: ['kbswing', 'goblet', 'shpress'], bands: ['bandrow', 'shpress', 'latraise'], step: ['stepup'], wheel: ['wheel'], chair: ['situp'], medball: ['medballslam', 'burpee', 'squatjump'] },
    sab: { rope: ['rope'], step: ['stepup', 'squatjump', 'climbers'], medball: ['medballslam', 'burpee', 'squatjump'], vest: ['burpee', 'climbers'] },
    dom: { dumbbells: ['goblet', 'chestpress', 'row1', 'shpress'], kb: ['kbswing', 'goblet'], bands: ['bandrow', 'shpress'], bar: ['pullup'], wheel: ['wheel'], step: ['stepup'], medball: ['medballslam'], parallettes: ['lsit'], rope: ['rope'], chair: ['dips'], grip: ['grip'], bench: ['chestpress'], vest: ['pushup'], mat: ['plank', 'bridge'] }
  };

  var FULLBODY = ['pushup', 'airsquat', 'bridge', 'superman', 'bicycle', 'plank', 'burpee', 'climbers'];
  var SIDE = { hipflex: 1, tristr: 1, calfstr: 1 };

  function secOf(a) { return a.reduce(function (t, x) { return t + (x.work + x.rest) * x.sets; }, 0); }

  function warmSteps(mins) {
    return mins >= 20 ? [{ ex: 'arms', work: 45, rest: 0, sets: 1 }, { ex: 'march', work: 40, rest: 0, sets: 1 }, { ex: 'jacks', work: 60, rest: 15, sets: 1 }]
      : [{ ex: 'march', work: 30, rest: 0, sets: 1 }, { ex: 'jacks', work: 30, rest: 10, sets: 1 }];
  }

  function stretchSteps(mins) {
    var a = [{ ex: 'hamfold', work: 30, rest: 5, sets: 1 }, { ex: 'hipflex', work: 25, rest: 5, sets: 2 }, { ex: 'calfstr', work: 20, rest: 5, sets: 2 }];
    if (mins >= 20) a.push({ ex: 'tristr', work: 20, rest: 5, sets: 2 }, { ex: 'breath', work: 30, rest: 0, sets: 1 });
    return a;
  }

  function hasEq(eqMap, exId) {
    var req = EX_EQ[exId] || 'none';
    return req === 'none' || !!(eqMap && eqMap[req]);
  }

  function todayRoutine(mins, st) {
    var id = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'][new Date().getDay()], base = null;
    (st.routines || []).forEach(function (r) { if (r.id === id) base = r; });
    if (!base) defaults().forEach(function (r) { if (r.id === id) base = r; });
    var label = base ? base.name.split('·').pop().trim() : 'Cuerpo completo', list = [];
    if (base) base.steps.forEach(function (s) {
      if (s.ex && s.ex !== 'arms' && s.ex !== 'jacks' && s.ex !== 'march' && hasEq(st.eq, s.ex) && list.indexOf(s.ex) < 0) list.push(s.ex);
    });
    if (EQ_EXTRAS[id] && st.eq) {
      Object.keys(EQ_EXTRAS[id]).forEach(function (eqId) {
        if (st.eq[eqId]) EQ_EXTRAS[id][eqId].forEach(function (exId) { if (list.indexOf(exId) < 0) list.push(exId); });
      });
    }
    if (!list.length) list = FULLBODY.filter(function (exId) { return hasEq(st.eq, exId); });
    if (!list.length) list = FULLBODY;

    var steps = st.warm ? warmSteps(mins) : [];
    var tail = st.stretch ? stretchSteps(mins) : [];
    var used = 5 + secOf(steps) + secOf(tail);
    var avail = Math.max(60, mins * 60 - used);
    var setsPerEx = mins >= 40 ? 3 : mins >= 20 ? 2 : 1;
    var slots = Math.max(1, Math.floor(avail / 60));
    var nEx = Math.min(list.length, Math.max(1, Math.round(slots / setsPerEx)));
    var chosen = list.slice(0, nEx);
    var perEx = Math.max(1, Math.floor(slots / chosen.length));
    var extra = Math.max(0, slots - perEx * chosen.length);
    chosen.forEach(function (exId, idx) {
      var sCount = perEx + (idx < extra ? 1 : 0);
      var recRest = (window.LochFig && window.LochFig.byId[exId]) ? window.LochFig.byId[exId].d[1] : 20;
      var rest = clampRest(recRest, mins);
      var step = { ex: exId, work: 40, rest: rest, sets: sCount };
      if (st.qkMode === 'reps') { step.mode = 'reps'; step.reps = 12; }
      steps.push(step);
    });
    steps = steps.concat(tail);
    return { id: 'hoy', name: 'Hoy · ' + label, prep: 5, rounds: 1, steps: steps };
  }

  function clampRest(r, mins) {
    if (mins <= 15) return Math.min(20, Math.max(10, r));
    return Math.min(45, Math.max(15, r));
  }

  function packR(kind) {
    if (kind === 'box') return { id: 'pack-box', name: 'Boxeo', prep: 5, rounds: 3, pre: 2, steps: [
      { ex: 'arms', work: 45, rest: 0, sets: 1 }, { ex: 'march', work: 40, rest: 0, sets: 1 },
      { ex: 'jabcross', work: 45, rest: 15, sets: 1 }, { ex: 'hook', work: 45, rest: 15, sets: 1 }, { ex: 'uppercut', work: 45, rest: 15, sets: 1 },
      { ex: 'slip', work: 30, rest: 15, sets: 1 }, { ex: 'boxstep', work: 30, rest: 30, sets: 1 }] };
    return { id: 'pack-cali', name: 'Calistenia', prep: 5, rounds: 3, pre: 2, steps: [
      { ex: 'arms', work: 45, rest: 0, sets: 1 }, { ex: 'march', work: 40, rest: 0, sets: 1 },
      { ex: 'airsquat', work: 40, rest: 20, sets: 1 }, { ex: 'pushup', work: 40, rest: 20, sets: 1 }, { ex: 'deadbug', work: 40, rest: 20, sets: 1 },
      { ex: 'burpee', work: 30, rest: 30, sets: 1 }, { ex: 'wallsit', work: 30, rest: 30, sets: 1 }] };
  }

  var PROGS = {
    cali4: { name: 'Calistenia', sub: '4 semanas · peso corporal', weeks: 4, days: {
      1: { n: 'Piernas', ex: ['airsquat', 'sidekick', 'bridge', 'wallsit'] }, 2: { n: 'Empuje', ex: ['pushup', 'plank', 'climbers'] },
      3: { n: 'Core', ex: ['plank', 'bicycle', 'legraise', 'deadbug', 'sideplank'] }, 4: { n: 'Cuerpo completo', ex: ['burpee', 'airsquat', 'pushup', 'superman'] },
      5: { n: 'Intervalos', ex: ['jacks', 'squatjump', 'climbers', 'burpee'] }, 6: { n: 'Cardio suave', ex: ['march', 'jacks', 'boxstep'], light: 1 } } },
    box4: { name: 'Boxeo', sub: '4 semanas · técnica y cardio', weeks: 4, days: {
      1: { n: 'Técnica', ex: ['jabcross', 'hook', 'uppercut', 'slip'] }, 2: { n: 'Piernas y cardio', ex: ['boxstep', 'squatjump', 'jacks', 'airsquat'] },
      3: { n: 'Core', ex: ['plank', 'bicycle', 'legraise', 'sideplank'] }, 4: { n: 'Combinaciones', ex: ['jabcross', 'hook', 'uppercut', 'slip', 'boxstep'] },
      5: { n: 'Intervalos', ex: ['burpee', 'climbers', 'jacks', 'squatjump'] }, 6: { n: 'Cardio suave', ex: ['boxstep', 'march', 'jacks'], light: 1 } } },
    pes4: { name: 'Mancuernas', sub: '4 semanas · fuerza', weeks: 4, days: {
      1: { n: 'Piernas', ex: ['goblet', 'lunge', 'rdl', 'calf'] }, 2: { n: 'Pecho y hombros', ex: ['chestpress', 'flies', 'shpress', 'triext'] },
      3: { n: 'Core', ex: ['plank', 'bicycle', 'legraise', 'deadbug'] }, 4: { n: 'Espalda y bíceps', ex: ['row1', 'row2', 'curl', 'hammer', 'superman'] },
      5: { n: 'Cuerpo completo', ex: ['goblet', 'chestpress', 'row1', 'shpress', 'rdl'] }, 6: { n: 'Cardio suave', ex: ['march', 'jacks', 'squatjump'], light: 1 } } }
  };

  var TIPS = {
    arms: { t: ['Espalda y brazos rectos.', 'Círculos amplios, ritmo controlado.', '10 hacia delante y 10 hacia atrás.'], e: 'Hacerlos rápido y de golpe.' },
    jacks: { t: ['Aterriza suave, con rodillas ligeramente flexionadas.', 'Brazos y piernas se abren a la vez.', 'Respira sin aguantar el aire.'], e: 'Caer con las piernas rígidas.' },
    march: { t: ['Marcha en el sitio con los codos flexionados y los puños suaves.', 'Sube las rodillas con ritmo cómodo.', 'Aumenta el ritmo poco a poco.'], e: 'Arrancar a toda velocidad con el cuerpo frío.' },
    hamfold: { t: ['Rodillas ligeramente flexionadas.', 'Deja caer brazos y cabeza; baja hasta sentir una tensión suave.', 'Respira lento y sin rebotar.'], e: 'Rebotar o forzar hasta sentir dolor.' },
    hipflex: { t: ['Una rodilla en el piso y la otra adelante.', 'Empuja la cadera suavemente hacia adelante.', 'Serie 2: cambia de pierna.'], e: 'Arquear la espalda baja.' },
    tristr: { t: ['Sube un brazo, dobla el codo y lleva la mano a la nuca.', 'Con la otra mano, empuja el codo suavemente hacia atrás.', 'Serie 2: cambia de brazo.'], e: 'Jalar el codo con fuerza.' },
    calfstr: { t: ['Frente a una pared, manos apoyadas en ella.', 'Pierna de atrás recta con el talón en el piso; dobla la rodilla de adelante.', 'Serie 2: cambia de pierna.'], e: 'Levantar el talón de la pierna de atrás.' },
    breath: { t: ['Inhala subiendo los brazos.', 'Exhala bajándolos despacio.', 'Ritmo lento y relajado.'], e: 'Aguantar la respiración.' },
    pushup: { t: ['Cuerpo en línea recta de cabeza a talones, abdomen apretado.', 'Manos bajo los hombros.', 'Codos a unos 45° del cuerpo; baja hasta casi tocar el piso.'], e: 'Cadera caída, movimientos bruscos o codos muy abiertos.' },
    chestpress: { t: ['Pies apoyados y espalda en el piso.', 'Baja los codos hasta rozar el piso, sin rebotar.', 'Empuja exhalando.'], e: 'Dejar caer las mancuernas de golpe.' },
    flies: { t: ['Codos ligeramente flexionados todo el rato.', 'Baja lento hasta rozar el piso.', 'Junta las mancuernas como abrazando un árbol.'], e: 'Usar demasiado peso y estirar los brazos.' },
    dips: { t: ['Silla firme y manos al borde, dedos al frente.', 'Baja hasta codos a unos 90°.', 'Mantén la espalda cerca de la silla.'], e: 'Subir los hombros hacia las orejas.' },
    triext: { t: ['Brazos superiores pegados al cuerpo y quietos.', 'Se mueve solo el antebrazo hasta extender el codo.', 'Baja lento.'], e: 'Abrir o mover los codos.' },
    goblet: { t: ['Pies al ancho de los hombros (o algo más), puntas al frente o ligeramente afuera.', 'Peso al pecho con codos pegados; pecho hacia fuera y espalda recta (manteniendo su curva natural).', 'Siéntate hacia atrás y abajo; sube empujando el piso.'], e: 'Dejar caer el pecho y redondear la espalda.' },
    lunge: { t: ['Pecho arriba, tronco erguido.', 'Baja recto, sin inclinarte al frente.', 'Empuja con el talón de adelante para subir.'], e: 'Rodilla delantera que se va muy adelante de los dedos.' },
    rdl: { t: ['Rodillas ligeramente flexionadas y espalda neutra.', 'Empuja la cadera hacia atrás; el movimiento sale de la cadera.', 'Mancuernas cerca de las piernas.'], e: 'Redondear la espalda baja o doblar demasiado las rodillas.' },
    bridge: { t: ['Pies al ancho de la cadera, abdomen firme.', 'Empuja con los talones y aprieta glúteos.', 'Sube hasta línea recta de rodillas a hombros, sin arquear.'], e: 'Subir demasiado y arquear la espalda baja.' },
    calf: { t: ['Apóyate en una silla o pared.', 'Sube lento hasta las puntas.', 'Baja controlado.'], e: 'Rebotar sin control.' },
    sidekick: { t: ['Tronco erguido y abdomen firme.', 'Patea sin balancear el cuerpo.', 'Controla el regreso.'], e: 'Inclinar el tronco para llegar más alto.' },
    situp: { t: ['Abdomen firme, espalda alta se curva al subir.', 'Manos junto a la cabeza, sin jalar el cuello.', 'Sube y baja con control.'], e: 'Jalar el cuello con las manos.' },
    wheel: { t: ['Abdomen firme antes de rodar.', 'No dejes que la espalda baja se hunda.', 'Rueda solo hasta donde controles.'], e: 'Arquear o hundir la zona lumbar.' },
    legraise: { t: ['Espalda baja pegada al piso, sin espacio.', 'Piernas juntas.', 'Baja lento, sin que se arquee la espalda.'], e: 'Despegar la zona lumbar del piso.' },
    bicycle: { t: ['Espalda baja pegada al piso.', 'Manos detrás de la cabeza, sin jalar.', 'Lleva la rodilla hacia el pecho y extiende la otra pierna.'], e: 'Jalar el cuello y pedalear rápido sin control.' },
    sideplank: { t: ['Codo bajo el hombro.', 'Cuerpo en línea recta, cadera arriba.', 'Respira normal.'], e: 'Dejar caer la cadera.' },
    plank: { t: ['Cadera a la altura de los hombros.', 'Línea recta de cabeza a talones, abdomen apretado.', 'Respira sin aguantar el aire.'], e: 'Cadera caída o levantada.' },
    row1: { t: ['Espalda plana y cabeza alineada con la columna.', 'Codo pegado al cuerpo, jala hacia el techo.', 'Cadera, hombros y cabeza quietos; baja con control.'], e: 'Girar el tronco o arquear la espalda baja.' },
    row2: { t: ['Inclina el tronco ligeramente con la espalda plana.', 'Codos pegados, jala el peso hacia el pecho.', 'Baja con control.'], e: 'Redondear la espalda.' },
    superman: { t: ['Levanta brazos y piernas solo unos centímetros, exhalando.', 'Cuello neutro, mirando al piso.', 'Sostén unos segundos y baja lento.'], e: 'Arquear de más la espalda o levantar la cabeza.' },
    curl: { t: ['Palma hacia arriba, codo cerca del cuerpo.', 'Sube y baja lento.', 'Muñeca recta y firme.'], e: 'Balancear el brazo o el codo.' },
    hammer: { t: ['Agarre neutro (palmas mirando al cuerpo).', 'Abdomen firme, hombros abajo y atrás.', 'Codos quietos; sube hasta el hombro.'], e: 'Mecer el cuerpo para subir el peso.' },
    shpress: { t: ['Abdomen firme, sin arquear la espalda baja.', 'Empuja arriba hasta extender los brazos.', 'Baja con control a la altura de los hombros.'], e: 'Arquear la espalda al empujar.' },
    latraise: { t: ['Codos ligeramente flexionados, sin cambiar el ángulo.', 'Abdomen firme, hombros abajo y atrás.', 'Sube hasta la altura de los hombros.'], e: 'Subir los hombros hacia las orejas o balancearse.' },
    frontraise: { t: ['Abdomen firme y hombros abajo.', 'Sube hasta la altura de los hombros.', 'Baja lento.'], e: 'Balancear el tronco.' },
    rope: { t: ['Salta bajito, solo lo necesario.', 'Codos pegados, las muñecas hacen el giro.', 'Aterriza suave en la punta del pie.'], e: 'Saltar muy alto.' },
    squatjump: { t: ['Baja como sentadilla normal.', 'Salta explosivo.', 'Aterriza suave y con rodillas flexionadas.'], e: 'Aterrizar con piernas rígidas.' },
    climbers: { t: ['Manos bajo los hombros, cadera a la altura de los hombros.', 'Lleva una rodilla al pecho y alterna.', 'Abdomen firme todo el tiempo.'], e: 'Subir la cadera.' },
    grip: { t: ['Aprieta fuerte y mantén 1–2 segundos.', 'Suelta despacio.', 'Alterna manos.'], e: 'Aguantar la respiración.' },
    jabcross: { t: ['Guardia: pies al ancho de la cadera, codos flexionados y manos bajo el mentón.', 'Jab recto a la altura del hombro; en el cruzado, gira el pie de atrás y la cadera.', 'Regresa la mano a la guardia después de cada golpe.'], e: 'Bajar la guardia o pegar solo con el brazo, sin girar la cadera.' },
    hook: { t: ['Lleva el brazo hacia afuera y alrededor, con el codo a la altura del hombro.', 'Pivota los pies y gira cadera y hombros hacia el golpe.', 'Mantén la otra mano justo bajo el mentón.'], e: 'Bajar la mano que no golpea.' },
    uppercut: { t: ['Baja la mano a las costillas flexionando las rodillas, con la palma hacia arriba.', 'Codo cerca del cuerpo.', 'Sube explosivo hasta la altura del mentón y regresa a la guardia.'], e: 'Abrir el codo hacia afuera.' },
    slip: { t: ['Flexiona las rodillas y baja el cuerpo ligeramente.', 'Inclínate en diagonal: un hombro adelante, el otro atrás.', 'Mantén las manos arriba.'], e: 'Agacharte solo con el cuello.' },
    boxstep: { t: ['Rebota ligero con las rodillas flexionadas.', 'Pasa el peso de un pie al otro y alterna.', 'Mantén las manos arriba.'], e: 'Saltar muy alto o pisar con las piernas rígidas.' },
    airsquat: { t: ['Pies un poco más anchos que la cadera, puntas ligeramente afuera.', 'Pecho arriba y abdomen firme; lleva la cadera hacia atrás.', 'Rodillas abiertas, sin que se cierren hacia adentro; baja hasta donde controles.'], e: 'Dejar que las rodillas se cierren hacia adentro.' },
    burpee: { t: ['Manos al piso y patea las piernas atrás hasta la plancha alta.', 'Cuerpo en línea recta de hombros a talones.', 'Regresa los pies y salta hacia arriba.'], e: 'Dejar caer la cadera en la plancha.' },
    deadbug: { t: ['Boca arriba, brazos al techo y rodillas a 90°.', 'Abdomen firme y espalda baja pegada al piso.', 'Baja un brazo y la pierna contraria; alterna.'], e: 'Arquear la espalda baja.' },
    pullup: { t: ['Cuélgate con las manos un poco más abiertas que los hombros y los brazos extendidos.', 'Sube llevando los codos hacia abajo hasta pasar la barra con la barbilla.', 'Baja lento hasta extender los brazos.'], e: 'Usar impulso o bajar de golpe.' },
    wallsit: { t: ['Espalda pegada a la pared y pies a la anchura de la cadera, un poco adelante.', 'Baja hasta que cadera, rodillas y tobillos estén a unos 90° (si recién empiezas, no hace falta llegar).', 'Rodillas sobre los pies, sin cerrarse ni pasar la punta.'], e: 'Dejar que las rodillas se cierren hacia adentro.' },
    kbswing: { t: ['Empuja la cadera atrás manteniendo la espalda recta, no bajes en sentadilla.', 'Impulsa la cadera al frente con fuerza apretando glúteos y abdomen.', 'Los brazos solo guían la pesa rusa hasta la altura del pecho.'], e: 'Redondear la espalda baja o levantar la pesa con los hombros.' },
    bandrow: { t: ['Mantén el pecho erguido y los hombros abajo, lejos de las orejas.', 'Jala los codos hacia atrás pegados al cuerpo juntando los omóplatos.', 'Regresa controlado manteniendo tensión en la banda.'], e: 'Encoger los hombros o balancear el tronco hacia atrás.' },
    medballslam: { t: ['Eleva el balón por encima de la cabeza estirando todo el cuerpo.', 'Lánzalo con fuerza contra el piso usando abdomen y cadera.', 'Flexiona las rodillas para recogerlo con la espalda recta.'], e: 'Doblar solo la espalda baja al recoger el balón.' },
    stepup: { t: ['Apoya toda la planta del pie sobre el cajón.', 'Impúlsate con la pierna de arriba sin saltar con la de atrás.', 'Alterna o controla la bajada suavemente.'], e: 'Dejar que la rodilla se vaya hacia adentro al subir.' },
    lsit: { t: ['Empuja los hombros hacia abajo alejándolos de las orejas.', 'Aprieta el abdomen y eleva las piernas extendidas al frente.', 'Si cuesta mucho, mantén las rodillas ligeramente flexionadas.'], e: 'Encoger los hombros o arquear la espalda baja.' }
  };

  root.LochData = {
    FD: FD, QUICK: QUICK, PRESETS: PRESETS, EQ_LIST: EQ_LIST, EX_EQ: EX_EQ, EQ_NAMES: EQ_NAMES,
    TIPS: TIPS, SIDE: SIDE, PROGS: PROGS, defaults: defaults, warmSteps: warmSteps,
    stretchSteps: stretchSteps, packR: packR, todayRoutine: todayRoutine, hasEq: hasEq, recRestText: recRestText
  };
})(window);
