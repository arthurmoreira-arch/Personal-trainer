/* Lógica do treino: geração do programa, progressão de carga e feedback.
 * Tudo roda no aparelho, sem internet e sem API paga.
 *
 * Base científica (resumo; lista completa na aba "Ciência" do app):
 * - Volume: ~10-20 séries/semana por músculo (Schoenfeld, Ogborn & Krieger 2017; Pelland 2024)
 * - Frequência: cada músculo ≥2x/semana (Schoenfeld et al. 2016)
 * - Intensidade: 6-30 reps perto da falha geram hipertrofia (Schoenfeld et al. 2017);
 *   força pede cargas altas, 3-6 reps (Lopez et al. 2021)
 * - RIR / RPE (Zourdos et al. 2016; Helms et al. 2016)
 * - Descanso 2-3 min nos compostos (Schoenfeld et al. 2016)
 * - Progressão de 2-10% ao superar a faixa (ACSM 2009; regra 2-por-2 da NSCA)
 * - Deload a cada 4-8 semanas ou queda de desempenho (Bell et al. 2023)
 */
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ //
  // Biblioteca de exercícios por padrão de movimento e equipamento
  // gym = academia completa, db = halteres em casa, bw = peso corporal/elástico
  // ------------------------------------------------------------------ //
  const PATTERNS = {
    squat:    { muscle: "Quadríceps", type: "compound", lower: true,
                gym: "Agachamento livre", db: "Agachamento goblet", bw: "Agachamento búlgaro" },
    legpress: { muscle: "Quadríceps", type: "compound", lower: true,
                gym: "Leg press 45°", db: "Afundo com halteres", bw: "Afundo alternado" },
    hinge:    { muscle: "Posteriores/Glúteos", type: "compound", lower: true,
                gym: "Levantamento terra romeno", db: "Stiff com halteres", bw: "Elevação de quadril unilateral" },
    hipthrust:{ muscle: "Glúteos", type: "compound", lower: true,
                gym: "Hip thrust com barra", db: "Hip thrust com halter", bw: "Hip thrust unilateral" },
    hamcurl:  { muscle: "Posteriores/Glúteos", type: "isolation", lower: false,
                gym: "Mesa flexora", db: "Flexão nórdica assistida", bw: "Flexão nórdica assistida" },
    legext:   { muscle: "Quadríceps", type: "isolation", lower: false,
                gym: "Cadeira extensora", db: "Agachamento sissy", bw: "Agachamento sissy" },
    calf:     { muscle: "Panturrilhas", type: "isolation", lower: false,
                gym: "Panturrilha em pé na máquina", db: "Panturrilha em pé com halter", bw: "Panturrilha unilateral no degrau" },
    hpush:    { muscle: "Peito", type: "compound", lower: false,
                gym: "Supino reto com barra", db: "Supino reto com halteres", bw: "Flexão de braço" },
    ipush:    { muscle: "Peito", type: "compound", lower: false,
                gym: "Supino inclinado com halteres", db: "Supino inclinado com halteres", bw: "Flexão com pés elevados" },
    fly:      { muscle: "Peito", type: "isolation", lower: false,
                gym: "Crucifixo na polia (crossover)", db: "Crucifixo com halteres", bw: "Flexão com mãos afastadas" },
    vpush:    { muscle: "Ombros", type: "compound", lower: false,
                gym: "Desenvolvimento com halteres", db: "Desenvolvimento com halteres", bw: "Flexão pike" },
    hpull:    { muscle: "Costas", type: "compound", lower: false,
                gym: "Remada baixa na polia", db: "Remada unilateral com halter", bw: "Remada invertida" },
    hpull2:   { muscle: "Costas", type: "compound", lower: false,
                gym: "Remada curvada com barra", db: "Remada curvada com halteres", bw: "Remada invertida pegada supinada" },
    vpull:    { muscle: "Costas", type: "compound", lower: false,
                gym: "Puxada frontal na polia", db: "Pullover com halter", bw: "Barra fixa (ou negativa)" },
    latraise: { muscle: "Ombros", type: "isolation", lower: false,
                gym: "Elevação lateral com halteres", db: "Elevação lateral com halteres", bw: "Elevação lateral com elástico" },
    reardelt: { muscle: "Ombros", type: "isolation", lower: false,
                gym: "Face pull na polia", db: "Crucifixo invertido com halteres", bw: "Y-raise deitado" },
    biceps:   { muscle: "Bíceps", type: "isolation", lower: false,
                gym: "Rosca direta com barra", db: "Rosca alternada com halteres", bw: "Rosca com elástico" },
    triceps:  { muscle: "Tríceps", type: "isolation", lower: false,
                gym: "Tríceps na polia (corda)", db: "Tríceps francês com halter", bw: "Flexão diamante" },
    core:     { muscle: "Abdômen", type: "isolation", lower: false,
                gym: "Abdominal na polia", db: "Abdominal com carga", bw: "Prancha / abdominal" },
  };

  // Divisões por número de dias. Cada músculo grande aparece ≥2x/semana.
  const TEMPLATES = {
    2: [["Full body A", ["squat", "hpush", "hpull", "hinge", "vpush", "vpull", "calf", "core"]],
        ["Full body B", ["hinge", "ipush", "vpull", "legpress", "hpull2", "latraise", "biceps", "triceps"]]],
    3: [["Full body A", ["squat", "hpush", "hpull", "hamcurl", "latraise", "triceps", "calf"]],
        ["Full body B", ["hinge", "vpush", "vpull", "legext", "fly", "biceps", "core"]],
        ["Full body C", ["legpress", "ipush", "hpull2", "hipthrust", "reardelt", "triceps", "biceps"]]],
    4: [["Superiores A", ["hpush", "hpull", "vpush", "vpull", "latraise", "triceps", "biceps"]],
        ["Inferiores A", ["squat", "hinge", "legext", "hamcurl", "calf", "core"]],
        ["Superiores B", ["ipush", "vpull", "hpull2", "fly", "reardelt", "biceps", "triceps"]],
        ["Inferiores B", ["hinge", "legpress", "hipthrust", "hamcurl", "calf", "core"]]],
    5: [["Superiores", ["hpush", "hpull", "vpush", "vpull", "latraise", "biceps", "triceps"]],
        ["Inferiores", ["squat", "hinge", "legext", "hamcurl", "calf"]],
        ["Empurrar", ["ipush", "vpush", "fly", "latraise", "triceps", "core"]],
        ["Puxar", ["vpull", "hpull2", "reardelt", "biceps", "core"]],
        ["Pernas", ["legpress", "hipthrust", "hamcurl", "legext", "calf"]]],
    6: [["Empurrar A", ["hpush", "vpush", "ipush", "latraise", "triceps"]],
        ["Puxar A", ["vpull", "hpull", "reardelt", "biceps", "core"]],
        ["Pernas A", ["squat", "hinge", "legext", "hamcurl", "calf"]],
        ["Empurrar B", ["ipush", "vpush", "fly", "latraise", "triceps"]],
        ["Puxar B", ["hpull2", "vpull", "reardelt", "biceps", "core"]],
        ["Pernas B", ["legpress", "hipthrust", "hamcurl", "legext", "calf"]]],
  };

  // Séries por exercício conforme experiência (iniciantes respondem a menos volume)
  const SETS = {
    iniciante:     { compound: 3, isolation: 2 },
    intermediario: { compound: 3, isolation: 3 },
    avancado:      { compound: 4, isolation: 3 },
  };

  // Faixas de repetição, RIR e descanso por objetivo
  function scheme(goal, type, isMainLift) {
    if (goal === "forca") {
      if (isMainLift) return { repMin: 3, repMax: 5, rir: 2, rest: 210 };
      if (type === "compound") return { repMin: 6, repMax: 8, rir: 2, rest: 150 };
      return { repMin: 10, repMax: 12, rir: 2, rest: 75 };
    }
    if (goal === "saude") {
      if (type === "compound") return { repMin: 8, repMax: 12, rir: 3, rest: 120 };
      return { repMin: 12, repMax: 15, rir: 2, rest: 60 };
    }
    // hipertrofia e emagrecimento (no déficit o treino pesado preserva músculo)
    if (type === "compound") return { repMin: 6, repMax: 10, rir: 2, rest: 150 };
    return { repMin: 10, repMax: 15, rir: 1, rest: 75 };
  }

  function maxExercises(minutes) {
    if (minutes <= 40) return 4;
    if (minutes <= 50) return 5;
    if (minutes <= 65) return 6;
    if (minutes <= 80) return 7;
    return 8;
  }

  const LOAD_METHOD =
    "1ª sessão: faça 1 série de teste com uma carga que você aguente ~10 reps com 1-2 de sobra. " +
    "Use \"Calcular carga\" para achar a carga de trabalho. Depois, dupla progressão: " +
    "ao bater o topo da faixa em todas as séries com o RIR alvo, o app manda subir.";

  function generatePlan(profile) {
    const days = Math.min(6, Math.max(2, Number(profile.days) || 3));
    const equip = profile.equipment || "gym";
    const exp = profile.experience || "iniciante";
    const goal = profile.goal || "hipertrofia";
    const limit = maxExercises(Number(profile.minutes) || 60);
    const plan = TEMPLATES[days].map(([name, slots]) => ({
      name,
      exercises: slots.slice(0, limit).map((p, i) => {
        const pat = PATTERNS[p];
        const s = scheme(goal, pat.type, i === 0 && pat.type === "compound");
        return {
          id: name + ":" + p,
          pattern: p,
          name: pat[equip] || pat.gym,
          muscle: pat.muscle,
          type: pat.type,
          lower: pat.lower,
          sets: SETS[exp][pat.type],
          repMin: s.repMin,
          repMax: s.repMax,
          rir: s.rir,
          rest: s.rest,
          load: null,
          step: equip === "bw" ? 0 : 1,
        };
      }),
    }));
    return { createdAt: today(), profile: { ...profile, days }, days: plan, method: LOAD_METHOD };
  }

  // Séries semanais por grupo muscular (para comparar com 10-20)
  function weeklyVolume(plan) {
    const vol = {};
    for (const d of plan.days) for (const e of d.exercises) vol[e.muscle] = (vol[e.muscle] || 0) + e.sets;
    return vol;
  }

  // ------------------------------------------------------------------ //
  // Progressão
  // ------------------------------------------------------------------ //
  function e1rm(load, reps, rir) {
    return load * (1 + (reps + (rir || 0)) / 30); // Epley ajustado por RIR
  }

  function roundTo(x, step) {
    return Math.round(Math.round(x / step) * step * 100) / 100;
  }

  function startingLoad(testLoad, testReps, targetReps, targetRir) {
    const est = e1rm(testLoad, testReps, 0);
    return Math.round((est / (1 + (targetReps + (targetRir ?? 2)) / 30)) * 2) / 2;
  }

  /* Dupla progressão com autorregulação por RIR.
   * - todas as séries no topo da faixa e RIR ≥ alvo-1 → aumentar
   *   (compostos de perna +5%, mín 2,5 kg; demais +2,5%, mín 1 kg)
   * - abaixo do mínimo em 2 sessões seguidas com a mesma carga → reduzir ~7,5%
   * - senão → manter e buscar +1 rep
   * Exercícios de peso corporal (load 0): progride em reps; ao passar do topo, sugere variação mais difícil.
   */
  function progression(ex, load, reps, rirLast, prev) {
    reps = reps.filter((r) => Number.isFinite(r) && r > 0);
    if (!reps.length) return { action: "manter", next: load, msg: "Sem séries registradas." };
    const allTop = reps.every((r) => r >= ex.repMax);
    const anyBelow = reps.some((r) => r < ex.repMin);
    const rirOk = rirLast == null || rirLast >= ex.rir - 1;
    const prevSame = prev && prev.load === load;
    const prevTop = prevSame && prev.reps.every((r) => r >= ex.repMax);
    const prevBelow = prevSame && prev.reps.some((r) => r < ex.repMin);

    if (allTop && rirOk) {
      if (!load) {
        return { action: "aumentar", next: 0,
                 msg: `Passou de ${ex.repMax} reps: avance para uma variação mais difícil ou adicione carga (mochila/elástico).` };
      }
      const [pct, min] = ex.lower ? [0.05, 2.5] : [0.025, 1];
      const step = ex.step || 1;
      let next = roundTo(load + Math.max(load * pct, min), step);
      if (next <= load) next = load + step;
      return { action: "aumentar", next,
               msg: `SUBIR para ${fmt(next)} kg` + (prevTop ? " (2ª sessão seguida no topo — regra 2-por-2)" : "") +
                    `. Volte para ${ex.repMin} reps e suba de novo.` };
    }
    if (anyBelow && prevBelow && load) {
      const next = roundTo(load * 0.925, ex.step || 1);
      return { action: "reduzir", next,
               msg: `Reduzir para ${fmt(next)} kg: 2 sessões abaixo de ${ex.repMin} reps. Confira sono e recuperação.` };
    }
    if (allTop && !rirOk) {
      return { action: "manter", next: load,
               msg: `Bateu ${ex.repMax} reps mas perto da falha. Mantenha ${fmt(load)} kg até sobrar ${ex.rir - 1}+ rep.` };
    }
    return { action: "manter", next: load,
             msg: `Manter ${load ? fmt(load) + " kg" : "a variação"} e buscar +1 rep por série até ${ex.repMax}.` };
  }

  // ------------------------------------------------------------------ //
  // Feedback semanal (regras, sem IA)
  // ------------------------------------------------------------------ //
  function exerciseHistory(logs, exId) {
    const out = [];
    for (const s of logs) for (const e of s.entries) if (e.exId === exId) out.push({ date: s.date, ...e });
    return out;
  }

  function weeklyFeedback(state, now) {
    now = now || today();
    const { plan, logs = [], deloads = [] } = state;
    const good = [], bad = [], todo = [];
    if (!plan) return { good, bad, todo: ["Crie seu programa na aba Ajustes."] };

    const weekAgo = addDays(now, -6);
    const week = logs.filter((s) => s.date >= weekAgo && s.date <= now);
    const planned = plan.days.length;
    const done = new Set(week.map((s) => s.date)).size;
    if (done >= planned) good.push(`Fez ${done} de ${planned} treinos planejados na semana.`);
    else bad.push(`Fez ${done} de ${planned} treinos. Frequência ≥2x/semana por músculo dá mais resultado (Schoenfeld et al., 2016).`);

    const ups = week.flatMap((s) => s.entries.filter((e) => e.decision === "aumentar").map((e) => e.name));
    if (ups.length) good.push(`Progrediu carga em: ${[...new Set(ups)].join(", ")}.`);

    // Estagnação: 3 últimas sessões do exercício sem aumento e sem melhora de 1RM estimado
    const stalled = [];
    for (const d of plan.days) for (const ex of d.exercises) {
      const h = exerciseHistory(logs, ex.id).slice(-3);
      if (h.length === 3 && h.every((x) => x.decision !== "aumentar")) {
        const best = (x) => Math.max(...x.reps.map((r) => e1rm(x.load || 1, r, x.rir)));
        if (best(h[2]) <= best(h[0])) stalled.push(ex.name);
      }
    }
    const reduced = week.flatMap((s) => s.entries.filter((e) => e.decision === "reduzir")).length;

    const lastDeload = deloads.length ? deloads[deloads.length - 1] : plan.createdAt;
    const weeksSince = Math.floor(daysBetween(lastDeload, now) / 7);

    if (stalled.length) bad.push(`Estagnado há 3 sessões: ${stalled.join(", ")}.`);
    if (reduced >= 2) bad.push(`${reduced} exercícios precisaram reduzir carga — sinal de fadiga acumulada.`);

    if ((stalled.length >= 2 || reduced >= 2) && weeksSince >= 4) {
      todo.push("Faça uma semana de deload: mesmas cargas, metade das séries (Bell et al., 2023). Ative em Programa → Deload.");
    } else if (weeksSince >= 7) {
      todo.push(`São ${weeksSince} semanas sem deload. Programe uma semana leve em breve.`);
    }
    if (stalled.length && !(stalled.length >= 2 && weeksSince >= 4)) {
      todo.push("Nos estagnados: confira sono (7-9 h), técnica e amplitude completa; se seguir assim, troque a variação.");
    }
    if (done < planned) todo.push(`Deixe os ${planned} treinos marcados na agenda com dia e horário fixos.`);
    if (!week.length) todo.push("Registre os treinos no app para eu conseguir acompanhar sua progressão.");
    if (!todo.length) todo.push("Siga o plano: mantenha as cargas indicadas e busque +1 rep por série.");
    return { good, bad, todo, weeksSinceDeload: weeksSince, sessions: done, planned };
  }

  // ------------------------------------------------------------------ //
  function today() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function addDays(iso, n) {
    const d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 86400000);
  }
  function fmt(x) {
    return Number.isInteger(x) ? String(x) : x.toFixed(1).replace(".", ",");
  }

  const PT = { PATTERNS, TEMPLATES, generatePlan, weeklyVolume, progression, startingLoad, e1rm,
               exerciseHistory, weeklyFeedback, today, addDays, daysBetween, fmt };
  if (typeof module !== "undefined" && module.exports) module.exports = PT;
  else root.PT = PT;
})(typeof globalThis !== "undefined" ? globalThis : this);
