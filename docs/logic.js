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
    // ---- Pernas ----
    squat:    { muscle: "Quadríceps", sec: "Glúteos", type: "compound", lower: true,
                gym: "Agachamento livre", db: "Agachamento goblet", bw: "Agachamento búlgaro" },
    hack:     { muscle: "Quadríceps", sec: "Glúteos", type: "compound", lower: true,
                gym: "Agachamento hack", db: "Agachamento búlgaro", bw: "Agachamento livre (peso do corpo)" },
    legpress: { muscle: "Quadríceps", sec: "Glúteos", type: "compound", lower: true,
                gym: "Leg press 45°", db: "Afundo com halteres", bw: "Afundo alternado" },
    lunge:    { muscle: "Quadríceps", sec: "Glúteos", type: "compound", lower: true,
                gym: "Passada com halteres", db: "Subida no banco (step-up)", bw: "Subida no banco (step-up)" },
    legext:   { muscle: "Quadríceps", type: "isolation", lower: false,
                gym: "Cadeira extensora", db: "Agachamento sissy", bw: "Agachamento sissy" },
    hinge:    { muscle: "Posteriores", sec: "Glúteos", type: "compound", lower: true,
                gym: "Levantamento terra romeno", db: "Stiff com halteres", bw: "Elevação de quadril unilateral" },
    // Flexora sentada gera mais hipertrofia que a deitada (Maeo et al., 2021)
    hamcurl:  { muscle: "Posteriores", type: "isolation", lower: false,
                gym: "Cadeira flexora (sentado)", db: "Flexão nórdica assistida", bw: "Flexão nórdica assistida" },
    hamcurl2: { muscle: "Posteriores", type: "isolation", lower: false,
                gym: "Mesa flexora", db: "Stiff unilateral com halter", bw: "Flexão nórdica assistida" },
    hipthrust:{ muscle: "Glúteos", type: "compound", lower: true,
                gym: "Hip thrust com barra", db: "Hip thrust com halter", bw: "Hip thrust unilateral" },
    abductor: { muscle: "Glúteos", type: "isolation", lower: false,
                gym: "Cadeira abdutora", db: "Caminhada lateral com elástico", bw: "Caminhada lateral com elástico" },
    calf:     { muscle: "Panturrilhas", type: "isolation", lower: false,
                gym: "Panturrilha em pé na máquina", db: "Panturrilha em pé com halter", bw: "Panturrilha unilateral no degrau" },
    calf2:    { muscle: "Panturrilhas", type: "isolation", lower: false,
                gym: "Panturrilha sentada", db: "Panturrilha sentada com halter", bw: "Panturrilha unilateral no degrau" },
    // ---- Peito ----
    hpush:    { muscle: "Peito", sec: "Tríceps", type: "compound", lower: false,
                gym: "Supino reto com barra", db: "Supino reto com halteres", bw: "Flexão de braço" },
    ipush:    { muscle: "Peito", sec: "Tríceps", type: "compound", lower: false,
                gym: "Supino inclinado com halteres", db: "Supino inclinado com halteres", bw: "Flexão com pés elevados" },
    mpush:    { muscle: "Peito", sec: "Tríceps", type: "compound", lower: false,
                gym: "Supino máquina", db: "Flexão de braço", bw: "Flexão com pausa embaixo" },
    fly:      { muscle: "Peito", type: "isolation", lower: false,
                gym: "Crucifixo na polia (crossover)", db: "Crucifixo com halteres", bw: "Flexão com mãos afastadas" },
    pecdeck:  { muscle: "Peito", type: "isolation", lower: false,
                gym: "Voador (peck deck)", db: "Crucifixo inclinado com halteres", bw: "Flexão com mãos afastadas" },
    // ---- Costas ----
    hpull:    { muscle: "Costas", sec: "Bíceps", type: "compound", lower: false,
                gym: "Remada baixa na polia", db: "Remada unilateral com halter", bw: "Remada invertida" },
    hpull2:   { muscle: "Costas", sec: "Bíceps", type: "compound", lower: false,
                gym: "Remada curvada com barra", db: "Remada curvada com halteres", bw: "Remada invertida pegada supinada" },
    vpull:    { muscle: "Costas", sec: "Bíceps", type: "compound", lower: false,
                gym: "Puxada frontal na polia", db: "Pullover com halter", bw: "Barra fixa (ou negativa)" },
    vpull2:   { muscle: "Costas", sec: "Bíceps", type: "compound", lower: false,
                gym: "Puxada supinada", db: "Remada curvada pegada neutra", bw: "Barra fixa supinada (chin-up)" },
    // ---- Ombros ----
    vpush:    { muscle: "Ombros", sec: "Tríceps", type: "compound", lower: false,
                gym: "Desenvolvimento com halteres", db: "Desenvolvimento com halteres", bw: "Flexão pike" },
    latraise: { muscle: "Ombros", type: "isolation", lower: false,
                gym: "Elevação lateral com halteres", db: "Elevação lateral com halteres", bw: "Elevação lateral com elástico" },
    latraise2:{ muscle: "Ombros", type: "isolation", lower: false,
                gym: "Elevação lateral na polia", db: "Elevação lateral inclinada", bw: "Elevação lateral com elástico" },
    reardelt: { muscle: "Ombros", type: "isolation", lower: false,
                gym: "Face pull na polia", db: "Crucifixo invertido com halteres", bw: "Y-raise deitado" },
    // ---- Braços ----
    biceps:   { muscle: "Bíceps", type: "isolation", lower: false,
                gym: "Rosca direta com barra", db: "Rosca alternada com halteres", bw: "Rosca com elástico" },
    biceps2:  { muscle: "Bíceps", type: "isolation", lower: false,
                gym: "Rosca martelo", db: "Rosca martelo", bw: "Rosca martelo com elástico" },
    // Bíceps alongado (braço atrás do corpo)
    biceps3:  { muscle: "Bíceps", type: "isolation", lower: false,
                gym: "Rosca inclinada com halteres", db: "Rosca inclinada com halteres", bw: "Rosca com elástico" },
    triceps:  { muscle: "Tríceps", type: "isolation", lower: false,
                gym: "Tríceps na polia (corda)", db: "Tríceps coice com halter", bw: "Flexão diamante" },
    // Tríceps acima da cabeça cresce ~1,5x mais que no pulley (Maeo et al., 2023)
    triceps2: { muscle: "Tríceps", type: "isolation", lower: false,
                gym: "Tríceps francês na polia", db: "Tríceps francês com halter", bw: "Tríceps no banco" },
    // ---- Abdômen ----
    core:     { muscle: "Abdômen", type: "isolation", lower: false,
                gym: "Abdominal na polia", db: "Abdominal com carga", bw: "Prancha / abdominal" },
    core2:    { muscle: "Abdômen", type: "isolation", lower: false,
                gym: "Elevação de pernas na barra", db: "Elevação de pernas no banco", bw: "Elevação de pernas no banco" },
  };

  /* Divisões por número de dias, com a lista de cada treino em ORDEM DE PRIORIDADE.
   * O gerador coloca exercícios até acabar o tempo do treino e depois distribui
   * séries extras para fechar o volume semanal de cada músculo.
   * - Cada músculo é treinado ≥2x/semana (Schoenfeld et al., 2016)
   * - Os treinos A e B usam exercícios diferentes para o mesmo músculo: variar
   *   exercícios distribui melhor a hipertrofia entre as regiões do músculo
   *   (Fonseca et al., 2014; Kassiano et al., 2022) */
  const TEMPLATES = {
    2: [["Full body A", ["squat", "hpush", "vpull", "hamcurl", "vpush", "latraise", "triceps2", "biceps", "calf", "core", "fly"]],
        ["Full body B", ["hinge", "ipush", "hpull", "legpress", "latraise2", "biceps3", "triceps", "calf2", "reardelt", "core2"]]],
    3: [["Full body A", ["squat", "hpush", "hpull", "hamcurl", "latraise", "triceps2", "biceps", "calf", "core"]],
        ["Full body B", ["hinge", "vpush", "vpull", "hack", "pecdeck", "biceps3", "reardelt", "abductor", "core2"]],
        ["Full body C", ["legpress", "ipush", "vpull2", "hipthrust", "latraise2", "triceps", "biceps2", "calf2", "hamcurl2"]]],
    4: [["Superiores A", ["hpush", "hpull", "vpush", "vpull", "latraise", "triceps2", "biceps", "fly", "reardelt"]],
        ["Inferiores A", ["squat", "hinge", "legext", "hamcurl", "calf", "abductor", "core"]],
        ["Superiores B", ["ipush", "vpull2", "hpull2", "latraise2", "pecdeck", "biceps3", "triceps", "reardelt", "core2"]],
        ["Inferiores B", ["hack", "hipthrust", "hamcurl2", "lunge", "legext", "calf2", "core2"]]],
    5: [["Superiores", ["hpush", "hpull", "vpush", "vpull", "latraise", "biceps", "triceps2", "reardelt"]],
        ["Inferiores", ["squat", "hinge", "legext", "hamcurl", "calf", "core"]],
        ["Empurrar", ["ipush", "mpush", "pecdeck", "latraise2", "triceps", "triceps2", "core2"]],
        ["Puxar", ["vpull2", "hpull2", "reardelt", "biceps3", "biceps2", "latraise"]],
        ["Pernas", ["hack", "hipthrust", "hamcurl2", "lunge", "calf2", "abductor"]]],
    6: [["Empurrar A", ["hpush", "vpush", "pecdeck", "latraise", "triceps2", "triceps"]],
        ["Puxar A", ["vpull", "hpull", "reardelt", "biceps", "biceps3", "core"]],
        ["Pernas A", ["squat", "hinge", "legext", "hamcurl", "calf", "core2"]],
        ["Empurrar B", ["ipush", "mpush", "fly", "latraise2", "triceps2"]],
        ["Puxar B", ["vpull2", "hpull2", "reardelt", "biceps2", "latraise"]],
        ["Pernas B", ["hack", "hipthrust", "hamcurl2", "lunge", "calf2", "abductor"]]],
  };

  // Séries por exercício conforme experiência (iniciantes respondem a menos volume)
  const SETS = {
    iniciante:     { compound: 3, isolation: 2 },
    intermediario: { compound: 3, isolation: 2 },
    avancado:      { compound: 3, isolation: 3 },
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
    // hipertrofia e emagrecimento (no déficit o treino pesado preserva músculo).
    // Acima de ~90 s o descanso traz pouco ganho extra (Singer et al., 2024): 2 min nos compostos
    if (type === "compound") return { repMin: 6, repMax: 10, rir: 2, rest: 120 };
    return { repMin: 10, repMax: 15, rir: 1, rest: 75 };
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
    "Barra fixa supinada (chin-up)": "Barra fixa com elástico",
    "Agachamento livre (peso do corpo)": "Agachamento no banco",
    "Flexão com pausa embaixo": "Flexão inclinada (mãos no banco)",
    "Tríceps no banco": "Flexão inclinada fechada",
  };

  // Fração do peso corporal movida em exercícios sem carga externa (Ebben et al., 2011, JSCR)
  const BW_FRACTION = {
    "Flexão de braço": 0.64, "Flexão com mãos afastadas": 0.64, "Flexão diamante": 0.64, "Flexão com pausa embaixo": 0.64,
    "Flexão com pés elevados": 0.70,
    "Flexão inclinada (mãos no banco)": 0.41, "Flexão inclinada aberta": 0.41, "Flexão inclinada fechada": 0.41,
    "Barra fixa (ou negativa)": 1.0, "Barra fixa supinada (chin-up)": 1.0,
  };
  function bodyweightLoad(name, weightKg) {
    const f = BW_FRACTION[name];
    return f && weightKg ? Math.round(f * weightKg) : null;
  }

  // Explica, com referências, como o perfil mudou o programa
  function planRationale(profile, plan) {
    const out = [];
    if (plan) {
      const vol = weeklyVolume(plan), exp = profile.experience || "iniciante";
      const low = Object.keys(vol).filter((m) => vol[m] < Math.min(10, targetFor(m, exp)));
      const mins = plan.days.map((d) => Math.round(dayMinutes(d)));
      out.push(low.length
        ? { t: "Seu tempo limita o volume",
            d: `Com ${plan.days.length} treinos de ${profile.minutes} min, ${low.join(", ")} ficam abaixo de 10 séries por semana. ` +
               "Você ainda vai evoluir (ganhos aparecem mesmo com menos de 5 séries/semana), mas mais devagar. Para resultado máximo, aumente o tempo ou os dias.",
            r: "Schoenfeld, Ogborn & Krieger (2017), J Sports Sci; Pelland et al. (2024)" }
        : { t: "Volume na faixa ideal",
            d: `Cada músculo grande recebe ${Math.min(...Object.entries(vol).filter(([m]) => targetFor(m, exp) > 8).map(([, v]) => v)).toLocaleString("pt-BR")} ou mais séries por semana (contando 0,5 quando ele ajuda em outro exercício), treinado 2x ou mais. Cada treino leva ~${Math.min(...mins)}-${Math.max(...mins)} min com aquecimento.`,
            r: "Schoenfeld et al. (2016, 2017); Pelland et al. (2024)" });
    }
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

  // Séries semanais-alvo por músculo (contando 0,5 para trabalho indireto).
  // Faixa com mais ganho: 10-20 (Schoenfeld et al., 2017; Pelland et al., 2024).
  const TARGET = { iniciante: 10, intermediario: 12, avancado: 14 };
  // Panturrilha e abdômen também trabalham nos compostos (estabilização); meta menor
  const targetFor = (m, exp) => (m === "Panturrilhas" || m === "Abdômen" ? 8 : TARGET[exp] || 10);
  const MAX_SETS = { compound: 5, isolation: 4 };
  const SET_SECONDS = 40;        // execução média de uma série
  const WARMUP_MIN = 8;          // aquecimento + séries de aproximação

  const exMinutes = (e) => (e.sets * (e.rest + SET_SECONDS)) / 60;
  const dayMinutes = (d) => d.exercises.reduce((a, e) => a + exMinutes(e), 0) + WARMUP_MIN;

  function generatePlan(profile) {
    const days = Math.min(6, Math.max(2, Number(profile.days) || 3));
    const equip = profile.equipment || "gym";
    const exp = profile.experience || "iniciante";
    const goal = profile.goal || "hipertrofia";
    const minutes = Number(profile.minutes) || 60;
    // Até 50 min o app junta exercícios em supersets, que economizam ~1/3 do tempo
    const budget = minutes <= 50 ? minutes * 1.25 : minutes;
    const bm = bodyMetrics(profile);
    const obese = !!(bm && bm.bmi >= 30);
    const fem = profile.sex === "f";

    const make = (dayName, p, first) => {
      const pat = PATTERNS[p];
      const s = scheme(goal, pat.type, first && pat.type === "compound");
      return {
        id: dayName + ":" + p,
        pattern: p,
        name: (obese && REGRESSION[pat[equip] || pat.gym]) || pat[equip] || pat.gym,
        muscle: pat.muscle,
        sec: pat.sec || null,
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
    };

    // 1) Cada treino recebe exercícios na ordem de prioridade enquanto couberem no tempo
    const plan = TEMPLATES[days].map(([name, slots]) => {
      const day = { name, exercises: [] };
      for (const p of slots) {
        const e = make(name, p, day.exercises.length === 0);
        const names = day.exercises.map((x) => x.name);
        if (names.includes(e.name)) continue;  // sem repetir exercício no mesmo dia
        if (dayMinutes(day) + exMinutes(e) <= budget || day.exercises.length < 3) day.exercises.push(e);
      }
      return day;
    });

    // 2) Fecha o volume semanal: séries extras no músculo mais atrasado, onde houver tempo
    const out = { createdAt: today(), profile: { ...profile, days }, days: plan, method: LOAD_METHOD, libVersion: 2, meso: { start: today() } };
    for (let guard = 0; guard < 200; guard++) {
      const vol = weeklyVolume(out);
      const behind = Object.keys(vol).filter((m) => vol[m] < targetFor(m, exp)).sort((a, b) => vol[a] / targetFor(a, exp) - vol[b] / targetFor(b, exp));
      let added = false;
      for (const m of behind) {
        const cands = [];
        for (const d of plan) for (const e of d.exercises)
          if (e.muscle === m && e.sets < MAX_SETS[e.type] && dayMinutes(d) + (e.rest + SET_SECONDS) / 60 <= budget) cands.push(e);
        cands.sort((a, b) => a.sets - b.sets);
        if (cands.length) { cands[0].sets++; added = true; break; }
      }
      if (!added) break;
    }
    return assignTechniques(out);
  }

  // Séries semanais por músculo: 1 por série direta + 0,5 quando o músculo ajuda
  // (ex.: tríceps no supino), como em Pelland et al. (2024)
  function weeklyVolume(plan) {
    const vol = {};
    for (const d of plan.days) for (const e of d.exercises) {
      vol[e.muscle] = (vol[e.muscle] || 0) + e.sets;
      const sec = e.sec !== undefined ? e.sec : PATTERNS[e.pattern]?.sec;
      if (sec) vol[sec] = (vol[sec] || 0) + e.sets * 0.5;
    }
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
  // 1) Troca de exercício (máquina ocupada, desconforto, preferência)
  // ------------------------------------------------------------------ //
  const EQUIP_KEYS = { gym: ["gym", "db", "bw"], db: ["db", "bw"], bw: ["bw"] };
  function findEx(plan, exId) {
    for (const d of plan.days) { const i = d.exercises.findIndex((e) => e.id === exId); if (i >= 0) return { day: d, i, ex: d.exercises[i] }; }
    return null;
  }
  // Alternativas para o mesmo músculo, com o equipamento disponível, sem repetir o que já está no dia
  function alternatives(plan, exId) {
    const f = findEx(plan, exId); if (!f) return [];
    const keys = EQUIP_KEYS[plan.profile.equipment] || EQUIP_KEYS.gym;
    const used = new Set(f.day.exercises.map((e) => e.name));
    const out = [], seen = new Set();
    for (const [p, pat] of Object.entries(PATTERNS)) {
      if (pat.muscle !== f.ex.muscle) continue;
      for (const k of keys) {
        const n = pat[k];
        if (!n || seen.has(n) || used.has(n)) continue;
        seen.add(n); out.push({ pattern: p, name: n, type: pat.type, equip: pat.bw === n ? "bw" : pat.db === n ? "db" : "gym" });
      }
    }
    return out.sort((a, b) => (a.type === f.ex.type ? 0 : 1) - (b.type === f.ex.type ? 0 : 1));
  }
  function swapExercise(plan, exId, pattern, name, logs) {
    const f = findEx(plan, exId); if (!f) return null;
    const { day, i, ex } = f, pat = PATTERNS[pattern];
    const prof = plan.profile, equip = prof.equipment || "gym";
    const s = scheme(prof.goal || "hipertrofia", pat.type, i === 0 && pat.type === "compound");
    const def = pat[equip] || pat.gym;
    // id volta a ser o original se você retornar ao exercício padrão (mantém o histórico)
    const id = day.name + ":" + pattern + (name === def ? "" : ":" + name);
    let load = null;
    for (const l of logs || []) for (const e of l.entries) if (e.name === name) load = e.next ?? e.load;
    if (load == null) for (const d of plan.days) for (const e of d.exercises) if (e.name === name && e.load != null) load = e.load;
    let technique = ex.technique, techReason = ex.techReason;
    if ((technique === "piramide" && pat.type !== "compound") || ((technique === "dropset" || technique === "restpause") && pat.type === "compound" && pat.lower)) {
      technique = null; techReason = null;
    }
    const rest = ex.superset && ex.superset.endsWith("1") ? 30
      : prof.sex === "f" && pat.type === "isolation" ? Math.max(60, s.rest - 15) : s.rest;
    const nx = { ...ex, id, pattern, name, muscle: pat.muscle, sec: pat.sec || null, type: pat.type, lower: pat.lower,
                 sets: pat.type === ex.type ? ex.sets : Math.min(ex.sets, MAX_SETS[pat.type]),
                 repMin: s.repMin, repMax: s.repMax, rir: s.rir, rest, load, technique, techReason,
                 step: equip === "bw" ? 0 : 1 };
    day.exercises[i] = nx;
    return nx;
  }

  // ------------------------------------------------------------------ //
  // 2) Séries de aquecimento (rampa progressiva antes das séries válidas)
  // Aquecimento específico melhora o desempenho nas séries de trabalho
  // (Fradkin et al., 2010; Ribeiro et al., 2014). Poucas reps para não gerar fadiga.
  // ------------------------------------------------------------------ //
  function warmupSets(ex, load) {
    if (ex.type !== "compound" || !(load >= 20)) return [];
    const step = ex.lower || /barra/i.test(ex.name) ? 2.5 : 2;  // anilhas de 1,25 kg por lado / halteres de 2 em 2
    const ramp = ex.repMax <= 5 ? [[0.5, 8], [0.7, 4], [0.85, 2]] : [[0.5, 8], [0.75, 3]];
    const out = [];
    for (const [pct, reps] of ramp) {
      const w = roundTo(load * pct, step);
      if (w > 0 && w < load && !out.some((x) => x.load === w)) out.push({ load: w, reps });
    }
    return out;
  }

  // ------------------------------------------------------------------ //
  // 4) Mesociclos: semanas de acumulação com esforço crescente + deload automático
  // RIR cai ao longo do bloco (Zourdos et al., 2016; Helms et al., 2016) e a
  // semana leve vem sozinha a cada 4-8 semanas (Bell et al., 2023)
  // ------------------------------------------------------------------ //
  const MESO_WEEKS = { iniciante: 6, intermediario: 5, avancado: 4 }; // + 1 semana de deload
  function mesoInfo(plan, now) {
    if (!plan) return null;
    now = now || today();
    const acc = MESO_WEEKS[plan.profile.experience] || 5, total = acc + 1;
    const start = (plan.meso && plan.meso.start) || plan.createdAt;
    const w = Math.max(0, Math.floor(daysBetween(start, now) / 7));
    const cycle = Math.floor(w / total) + 1, week = (w % total) + 1;
    const deload = week === total;
    const rirAdj = deload ? 2 : week === 1 ? 1 : week === acc ? -1 : 0;
    const deloadStart = addDays(start, ((cycle - 1) * total + acc) * 7);
    const lastDeload = deload ? deloadStart : cycle > 1 ? addDays(start, ((cycle - 2) * total + acc) * 7) : null;
    return { cycle, week, total, acc, deload, rirAdj, deloadStart, lastDeload,
             phase: deload ? "Deload" : week === 1 ? "Adaptação" : week === acc ? "Pico" : "Acumulação" };
  }
  function targetRir(ex, info) {
    if (!info) return ex.rir;
    const min = ex.type === "compound" ? 1 : 0;
    return Math.max(min, Math.min(4, ex.rir + info.rirAdj));
  }

  // ------------------------------------------------------------------ //
  // 3) Depois de editar/apagar um treino: refaz a decisão do último registro
  // ------------------------------------------------------------------ //
  function recomputeExercise(plan, logs, exId, fallbackLoad) {
    const f = findEx(plan, exId); if (!f) return;
    const h = [];
    for (const l of logs) for (const e of l.entries) if (e.exId === exId) h.push(e);
    if (!h.length) { if (fallbackLoad !== undefined) f.ex.load = fallbackLoad; return; }
    const last = h[h.length - 1], prev = h.length > 1 ? h[h.length - 2] : null;
    const dec = progression(f.ex, last.load, last.reps, last.rir, prev);
    Object.assign(last, { decision: dec.action, next: dec.next, msg: dec.msg });
    f.ex.load = dec.next;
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

    const mi = plan.meso ? mesoInfo(plan, now) : null;
    let lastDeload = deloads.length ? deloads[deloads.length - 1] : plan.createdAt;
    if (mi && mi.lastDeload && mi.lastDeload > lastDeload) lastDeload = mi.lastDeload;
    const weeksSince = Math.floor(daysBetween(lastDeload, now) / 7);

    if (stalled.length) bad.push(`Estagnado há 3 sessões: ${stalled.join(", ")}.`);
    if (reduced >= 2) bad.push(`${reduced} exercícios precisaram reduzir carga — sinal de fadiga acumulada.`);

    if ((stalled.length >= 2 || reduced >= 2) && weeksSince >= 4) {
      todo.push("Faça uma semana de deload: mesmas cargas, metade das séries (Bell et al., 2023). Antecipe em Programa → Ciclo de treino.");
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

  const PT = { alternatives, swapExercise, warmupSets, mesoInfo, targetRir, recomputeExercise, MESO_WEEKS, dayMinutes, TARGET, targetFor, bodyMetrics, planRationale, bodyweightLoad, BW_FRACTION, REGRESSION, PATTERNS, TEMPLATES, TECHNIQUES, assignTechniques, adaptTechnique, techLoads, generatePlan, weeklyVolume, progression, startingLoad, e1rm,
               exerciseHistory, weeklyFeedback, today, addDays, daysBetween, fmt };
  if (typeof module !== "undefined" && module.exports) module.exports = PT;
  else root.PT = PT;
})(typeof globalThis !== "undefined" ? globalThis : this);
