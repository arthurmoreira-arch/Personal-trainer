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

  // ------------------------------------------------------------------ //
  // Perfil corporal: altura, peso e gênero
  // ------------------------------------------------------------------ //
  function bodyMetrics(p) {
    const h = Number(p.heightCm), w = Number(p.weightKg);
    if (!(h > 100 && h < 250 && w > 30 && w < 300)) return null;
    const bmi = w / (h / 100) ** 2;
    const cls = bmi < 18.5 ? "abaixo do peso" : bmi < 25 ? "peso adequado" : bmi < 30 ? "sobrepeso" : bmi < 35 ? "obesidade grau I" : bmi < 40 ? "obesidade grau II" : "obesidade grau III";
    return { bmi: Math.round(bmi * 10) / 10, cls, heightCm: h, weightKg: w };
  }

  /* IMC ≥ 30: exercícios com o peso do corpo trocados por versões com menos carga
   * articular e que permitem fazer as repetições na faixa certa (ACSM, Donnelly et al. 2009;
   * flexão inclinada move ~41% do peso vs 64% da flexão normal — Ebben et al. 2011). */
  const REGRESSION = {
    "Agachamento búlgaro": "Agachamento no banco",
    "Agachamento sissy": "Subida no banco (step-up)",
    "Flexão de braço": "Flexão inclinada (mãos no banco)",
    "Flexão com pés elevados": "Flexão inclinada (mãos no banco)",
    "Flexão com mãos afastadas": "Flexão inclinada aberta",
    "Flexão pike": "Desenvolvimento com elástico",
    "Barra fixa (ou negativa)": "Barra fixa com elástico",
    "Flexão diamante": "Flexão inclinada fechada",
  };

  // Fração do peso corporal movida em exercícios sem carga externa (Ebben et al., 2011, JSCR)
  const BW_FRACTION = {
    "Flexão de braço": 0.64, "Flexão com mãos afastadas": 0.64, "Flexão diamante": 0.64,
    "Flexão com pés elevados": 0.70,
    "Flexão inclinada (mãos no banco)": 0.41, "Flexão inclinada aberta": 0.41, "Flexão inclinada fechada": 0.41,
    "Barra fixa (ou negativa)": 1.0,
  };
  function bodyweightLoad(name, weightKg) {
    const f = BW_FRACTION[name];
    return f && weightKg ? Math.round(f * weightKg) : null;
  }

  // Explica, com referências, como o perfil mudou o programa
  function planRationale(profile) {
    const out = [];
    const m = bodyMetrics(profile);
    const fem = profile.sex === "f";
    out.push({ t: "Mesmo programa para homens e mulheres",
      d: "Homens e mulheres ganham músculo na mesma proporção relativa ao treinar; por isso volume, repetições e progressão são os mesmos." +
         (fem ? " Mulheres tendem a se recuperar mais rápido entre séries, então o descanso dos exercícios isolados ficou 15 s menor." : ""),
      r: "Roberts et al. (2020), JSCR" + (fem ? "; Hunter (2014), Acta Physiol" : "") });
    if (m) {
      out.push({ t: `IMC ${String(m.bmi).replace(".", ",")} (${m.cls})`,
        d: m.bmi >= 30
          ? "Exercícios com o peso do corpo foram trocados por versões apoiadas (ex.: flexão inclinada), que poupam as articulações e permitem fazer as repetições certas. Conforme você ficar mais forte, troque pelas versões clássicas."
          : "Não exige adaptações na escolha dos exercícios. Nos exercícios com o peso do corpo, o app calcula quantos kg você move.",
        r: m.bmi >= 30 ? "ACSM — Donnelly et al. (2009), MSSE; Ebben et al. (2011), JSCR" : "Ebben et al. (2011), JSCR" });
      if (profile.goal === "emagrecimento" || m.bmi >= 25)
        out.push({ t: "Atividade aeróbica",
          d: "Para perda de gordura, some ao treino de força 150-300 min/semana de atividade moderada (ex.: caminhada rápida). O treino de força preserva a massa muscular durante o déficit calórico.",
          r: "OMS (2020); Donnelly et al. (2009), MSSE; Cava et al. (2017), Adv Nutr" });
    }
    return out;
  }

  function generatePlan(profile) {
    const days = Math.min(6, Math.max(2, Number(profile.days) || 3));
    const equip = profile.equipment || "gym";
    const exp = profile.experience || "iniciante";
    const goal = profile.goal || "hipertrofia";
    const limit = maxExercises(Number(profile.minutes) || 60);
    const bm = bodyMetrics(profile);
    const obese = !!(bm && bm.bmi >= 30);
    const fem = profile.sex === "f";
    const plan = TEMPLATES[days].map(([name, slots]) => ({
      name,
      exercises: slots.slice(0, limit).map((p, i) => {
        const pat = PATTERNS[p];
        const s = scheme(goal, pat.type, i === 0 && pat.type === "compound");
        return {
          id: name + ":" + p,
          pattern: p,
          name: (obese && REGRESSION[pat[equip] || pat.gym]) || pat[equip] || pat.gym,
          muscle: pat.muscle,
          type: pat.type,
          lower: pat.lower,
          sets: SETS[exp][pat.type],
          repMin: s.repMin,
          repMax: s.repMax,
          rir: s.rir,
          rest: fem && pat.type === "isolation" ? Math.max(60, s.rest - 15) : s.rest,
          load: null,
          step: equip === "bw" ? 0 : 1,
        };
      }),
    }));
    const out = { createdAt: today(), profile: { ...profile, days }, days: plan, method: LOAD_METHOD };
    return assignTechniques(out);
  }

  // Séries semanais por grupo muscular (para comparar com 10-20)
  function weeklyVolume(plan) {
    const vol = {};
    for (const d of plan.days) for (const e of d.exercises) vol[e.muscle] = (vol[e.muscle] || 0) + e.sets;
    return vol;
  }

  // ------------------------------------------------------------------ //
  // Técnicas avançadas — usadas só quando trazem vantagem
  // Com volume igual, nenhuma supera as séries tradicionais em hipertrofia;
  // o ganho é de TEMPO (mesmo estímulo em menos minutos) ou um estímulo extra
  // para quem já treina há mais tempo ou estagnou (Krzysztofik et al., 2019).
  // ------------------------------------------------------------------ //
  const TECHNIQUES = {
    dropset: {
      name: "Drop-set", icon: "🔻",
      how: "Na ÚLTIMA série, ao chegar perto da falha, reduza ~25% da carga e continue até perto da falha de novo. 1 drop basta.",
      why: "Hipertrofia igual às séries tradicionais em bem menos tempo; bom estímulo extra em isoladores (Sødal et al., 2023; Fink et al., 2018).",
    },
    restpause: {
      name: "Rest-pause", icon: "⏸",
      how: "Na ÚLTIMA série, ao chegar a 0-1 rep de sobra, descanse 15-20 s e faça mais reps; repita mais 1 vez.",
      why: "Mesmo estímulo com menos tempo de treino; ganhos iguais ou maiores de espessura muscular e resistência (Prestes et al., 2019).",
    },
    piramide: {
      name: "Pirâmide (top set + back-off)", icon: "🔺",
      how: "Aqueça subindo a carga. Faça 1 série principal pesada (top set) com a carga indicada; nas demais, tire ~10% e faça mais reps.",
      why: "Pirâmide crescente gera força e hipertrofia semelhantes ao tradicional e permite treinar pesado no exercício principal com menos fadiga (Angleri et al., 2017).",
    },
    superset: {
      name: "Superset antagonista", icon: "🔁",
      how: "Alterne os 2 exercícios do par (ex.: empurrar e puxar) com ~30 s entre eles; descanse o tempo indicado após o par.",
      why: "Mantém o volume e a carga em ~40% menos tempo, pois um músculo descansa enquanto o oposto trabalha (Robbins et al., 2010; Weakley et al., 2017).",
    },
  };

  const PUSH = ["hpush", "ipush", "fly", "vpush"], PULL = ["hpull", "hpull2", "vpull", "reardelt"];
  const ANTAGONIST = (a, b) =>
    (PUSH.includes(a) && PULL.includes(b)) || (PULL.includes(a) && PUSH.includes(b)) ||
    (a === "biceps" && b === "triceps") || (a === "triceps" && b === "biceps") ||
    (a === "legext" && b === "hamcurl") || (a === "hamcurl" && b === "legext");

  /* Regras de quando usar cada técnica:
   * - Superset antagonista: treino de até 50 min (economiza tempo sem perder volume).
   * - Pirâmide top set + back-off: objetivo força, no 1º composto de cada dia.
   * - Drop-set / rest-pause: só para intermediários/avançados em hipertrofia ou
   *   emagrecimento, no último isolador do dia (1 por treino, para não acumular fadiga).
   *   Rest-pause quando o tempo é curto; drop-set nos demais casos.
   *   Iniciantes ainda progridem só com séries normais, então não recebem.
   * - Durante o uso: isolador estagnado 3 sessões ganha drop-set (ver adaptTechnique).
   * Nunca em compostos pesados de pernas/costas (segurança perto da falha).
   */
  function assignTechniques(plan) {
    const p = plan.profile;
    const short = Number(p.minutes) <= 50;
    const trained = p.experience === "intermediario" || p.experience === "avancado";
    for (const day of plan.days) {
      const exs = day.exercises;
      for (const e of exs) {
        if (e.techReason === "manual") continue;
        e.technique = null; e.techReason = null; e.superset = null;
      }
      if (p.goal === "forca") {
        const main = exs.find((e) => e.type === "compound");
        if (main && main.techReason !== "manual") { main.technique = "piramide"; main.techReason = "força"; }
      }
      if (trained && (p.goal === "hipertrofia" || p.goal === "emagrecimento")) {
        const iso = [...exs].reverse().find((e) => e.type === "isolation" && e.pattern !== "core" && !e.technique);
        if (iso) { iso.technique = short ? "restpause" : "dropset"; iso.techReason = short ? "tempo curto" : "estímulo extra"; }
      }
      if (short) {
        let letter = 0;
        for (let i = 0; i < exs.length; i++) {
          if (exs[i].superset || exs[i].lower || exs[i].technique === "piramide") continue;
          const j = exs.findIndex((e, k) => k > i && !e.superset && !e.lower && e.technique !== "piramide" &&
                                            ANTAGONIST(exs[i].pattern, e.pattern));
          if (j < 0) continue;
          const tag = String.fromCharCode(65 + letter++);
          const [b] = exs.splice(j, 1);
          exs.splice(i + 1, 0, b);  // o par fica junto, na ordem
          exs[i].superset = tag + "1"; b.superset = tag + "2";
          const rest = Math.max(exs[i].rest, b.rest);
          exs[i].rest = 30; b.rest = rest;
        }
      }
    }
    plan.techVersion = 1;
    return plan;
  }

  /* Ajuste automático depois de cada treino:
   * - isolador estagnado (3 sessões sem subir e sem melhorar o 1RM estimado) → drop-set
   * - depois que voltar a progredir, a técnica adicionada por estagnação sai
   * Retorna uma mensagem quando muda algo. */
  function adaptTechnique(ex, history, decision) {
    if (ex.techReason === "estagnação" && decision === "aumentar") {
      ex.technique = null; ex.techReason = null;
      return "Voltou a progredir: o drop-set saiu, siga com séries normais.";
    }
    if (ex.techReason === "manual" || ex.technique || ex.type !== "isolation" || ex.pattern === "core") return null;
    const h = history.slice(-3);
    if (h.length < 3 || h.some((x) => x.decision === "aumentar")) return null;
    const best = (x) => Math.max(...x.reps.map((r) => e1rm(x.load || 1, r, x.rir)));
    if (best(h[2]) > best(h[0])) return null;
    ex.technique = "dropset"; ex.techReason = "estagnação";
    return "Estagnado há 3 sessões: no próximo treino, faça um drop-set na última série para dar um estímulo novo.";
  }

  // Carga sugerida dentro da técnica
  function techLoads(ex, load) {
    if (!load) return {};
    const step = ex.step || 1;
    if (ex.technique === "dropset") return { drop: roundTo(load * 0.75, step) };
    if (ex.technique === "piramide") return { backoff: roundTo(load * 0.9, step) };
    return {};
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
    if (ex.technique === "piramide") {  // progride pelo top set (1ª série)
      reps = reps.slice(0, 1);
      if (prev) prev = { ...prev, reps: prev.reps.slice(0, 1) };
    }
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

  const PT = { bodyMetrics, planRationale, bodyweightLoad, BW_FRACTION, REGRESSION, PATTERNS, TEMPLATES, TECHNIQUES, assignTechniques, adaptTechnique, techLoads, generatePlan, weeklyVolume, progression, startingLoad, e1rm,
               exerciseHistory, weeklyFeedback, today, addDays, daysBetween, fmt };
  if (typeof module !== "undefined" && module.exports) module.exports = PT;
  else root.PT = PT;
})(typeof globalThis !== "undefined" ? globalThis : this);
