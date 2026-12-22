const test = require("node:test");
const assert = require("node:assert");
const PT = require("../docs/logic.js");

test("gera divisões para 2 a 6 dias, cada músculo grande ≥2x/semana", () => {
  for (const days of [2, 3, 4, 5, 6]) {
    const plan = PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days, equipment: "gym", minutes: 90 });
    assert.strictEqual(plan.days.length, days);
    const freq = {};
    for (const d of plan.days) for (const m of new Set(d.exercises.map((e) => e.muscle))) freq[m] = (freq[m] || 0) + 1;
    for (const m of ["Peito", "Costas", "Quadríceps", "Posteriores"]) assert.ok(freq[m] >= 2, `${m} em ${days} dias`);
  }
});

test("volume semanal na faixa de 10-20 séries nos músculos grandes (intermediário, 4x)", () => {
  const v = PT.weeklyVolume(PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 4, equipment: "gym", minutes: 90 }));
  for (const m of ["Peito", "Costas", "Quadríceps", "Posteriores", "Ombros", "Bíceps", "Tríceps"]) assert.ok(v[m] >= 12 && v[m] <= 20, `${m}=${v[m]}`);
});

test("respeita o tempo do treino e usa o equipamento", () => {
  for (const minutes of [40, 60, 90]) {
    const p = PT.generatePlan({ goal: "forca", experience: "iniciante", days: 3, equipment: "db", minutes });
    const budget = minutes <= 50 ? minutes * 1.25 : minutes;
    for (const d of p.days) assert.ok(PT.dayMinutes(d) <= budget + 0.01 || d.exercises.length === 3, `${d.name} ${PT.dayMinutes(d)}`);
    assert.strictEqual(p.days[0].exercises[0].name, "Agachamento goblet");
    assert.deepStrictEqual([p.days[0].exercises[0].repMin, p.days[0].exercises[0].repMax], [3, 5]);
  }
});

test("sem exercício repetido no mesmo dia e com variação entre A e B", () => {
  for (const days of [2, 3, 4, 5, 6]) for (const equipment of ["gym", "db", "bw"]) {
    const p = PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days, equipment, minutes: 90 });
    for (const d of p.days) { const n = d.exercises.map((e) => e.name); assert.strictEqual(new Set(n).size, n.length, d.name); }
  }
  const p4 = PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 4, equipment: "gym", minutes: 90 });
  const a = p4.days[0].exercises.map((e) => e.name), b = p4.days[2].exercises.map((e) => e.name);
  assert.ok(a.filter((n) => b.includes(n)).length <= 1, "Superiores A e B quase sem repetição");
});

const squat = { repMin: 6, repMax: 10, rir: 2, lower: true, step: 1 };
const curl = { repMin: 10, repMax: 15, rir: 1, lower: false, step: 1 };

test("progressão: sobe 5% em composto de perna", () => {
  const d = PT.progression(squat, 100, [10, 10, 10], 2, null);
  assert.strictEqual(d.action, "aumentar"); assert.strictEqual(d.next, 105);
});
test("progressão: incremento mínimo de 1 kg em isolador", () => {
  const d = PT.progression(curl, 12, [15, 15], 1, null);
  assert.strictEqual(d.next, 13);
});
test("progressão: mantém se bateu o topo perto da falha", () => {
  assert.strictEqual(PT.progression(squat, 100, [10, 10, 10], 0, null).action, "manter");
});
test("progressão: reduz após 2 sessões abaixo do mínimo", () => {
  const d = PT.progression(squat, 100, [5, 4, 4], 0, { load: 100, reps: [5, 5, 4] });
  assert.strictEqual(d.action, "reduzir"); assert.ok(d.next < 100);
});
test("carga inicial pelo teste (Epley)", () => {
  assert.strictEqual(PT.startingLoad(60, 10, 8, 2), 60);
});

test("feedback aponta treinos faltando e estagnação", () => {
  const plan = PT.generatePlan({ goal: "hipertrofia", experience: "iniciante", days: 3, equipment: "gym", minutes: 60 });
  plan.createdAt = "2026-10-01";
  const ex = plan.days[0].exercises[0];
  const mk = (date) => ({ date, entries: [{ exId: ex.id, name: ex.name, load: 80, reps: [8, 8, 7], rir: 1, decision: "manter" }] });
  const fb = PT.weeklyFeedback({ plan, logs: [mk("2026-12-01"), mk("2026-12-08"), mk("2026-12-15")] }, "2026-12-16");
  assert.ok(fb.bad.some((b) => b.includes("Fez 1 de 3")));
  assert.ok(fb.bad.some((b) => b.includes("Estagnado") && b.includes(ex.name)));
});

// ---------------- técnicas avançadas ----------------
const plan = (o) => PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 4, equipment: "gym", minutes: 75, ...o });
const techs = (p) => p.days.flatMap((d) => d.exercises).filter((e) => e.technique);

test("iniciante não recebe drop-set/rest-pause", () => {
  assert.strictEqual(techs(plan({ experience: "iniciante" })).length, 0);
});
test("técnicas de intensidade: no máximo 1 (intermediário) ou 2 (avançado) por treino, em músculos diferentes", () => {
  for (const [experience, max] of [["intermediario", 1], ["avancado", 2]]) for (const days of [3, 4, 5]) for (const equipment of ["gym", "db"]) {
    const p = PT.generatePlan({ goal: "hipertrofia", experience, days, equipment, minutes: 75 });
    for (const d of p.days) {
      const it = d.exercises.filter((e) => e.technique && PT.TECHNIQUES[e.technique].intens);
      assert.ok(it.length <= max, `${experience} ${d.name}: ${it.length}`);
      assert.strictEqual(new Set(it.map((e) => e.muscle)).size, it.length);
      for (const e of it) assert.ok(e.techWhy && e.techWhy.length > 20, "cada técnica tem um motivo");
    }
  }
});
test("nunca usa drop-set, rest-pause ou parciais em compostos livres de barra ou de perna", () => {
  for (const goal of ["hipertrofia", "forca", "emagrecimento"]) for (const experience of ["intermediario", "avancado"]) for (const days of [3, 4, 5, 6]) {
    const p = PT.generatePlan({ goal, experience, days, equipment: "gym", minutes: 90 });
    for (const d of p.days) for (const e of d.exercises) if (e.technique && PT.TECHNIQUES[e.technique].intens) {
      assert.ok(!(e.type === "compound" && (/barra/i.test(e.name) || (e.lower && !/leg press|hack|máquina/i.test(e.name)))), `${e.name}: ${e.technique}`);
    }
  }
});
test("iniciante só com séries normais; panturrilha recebe parciais no alongamento", () => {
  const ini = PT.generatePlan({ goal: "hipertrofia", experience: "iniciante", days: 4, equipment: "gym", minutes: 75 });
  assert.ok(ini.days.every((d) => d.exercises.every((e) => !e.technique)));
  const adv = PT.generatePlan({ goal: "hipertrofia", experience: "avancado", days: 4, equipment: "gym", minutes: 75 });
  const calves = adv.days.flatMap((d) => d.exercises).filter((e) => e.muscle === "Panturrilhas" && e.technique);
  assert.ok(calves.length && calves.every((e) => e.technique === "parcial"));
});
test("técnica muda com a semana do ciclo: sai na adaptação, top set vira cluster no pico", () => {
  const p = PT.generatePlan({ goal: "forca", experience: "avancado", days: 4, equipment: "gym", minutes: 75 });
  const main = p.days[0].exercises[0], intens = p.days.flatMap((d) => d.exercises).find((e) => e.technique && PT.TECHNIQUES[e.technique].intens);
  assert.strictEqual(PT.activeTech(main, { phase: "Pico" }), "cluster");
  assert.strictEqual(PT.activeTech(main, { phase: "Acumulação" }), "piramide");
  assert.strictEqual(PT.activeTech(intens, { phase: "Adaptação" }), null);
  assert.strictEqual(PT.activeTech(intens, { deload: true }), null);
  assert.ok(PT.techLoads(main, 100, "cluster").cluster);
});
test("peso do corpo: descida lenta nos exercícios sem como pôr carga", () => {
  const p = PT.generatePlan({ goal: "hipertrofia", experience: "iniciante", days: 3, equipment: "bw", minutes: 60 });
  assert.ok(p.days.flatMap((d) => d.exercises).some((e) => e.technique === "cadencia" && /Flexão/.test(e.name)));
});
test("superset desfeito devolve o descanso original", () => {
  const p = PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 3, equipment: "gym", minutes: 45 });
  const ss = p.days[0].exercises.find((e) => e.superset && e.superset.endsWith("1"));
  assert.strictEqual(ss.rest, 30);
  p.profile.minutes = 90; PT.assignTechniques(p);
  assert.ok(ss.rest > 30 && !ss.superset);
});

test("treino curto: rest-pause e supersets só entre antagonistas, nunca em compostos de perna", () => {
  const p = plan({ minutes: 45 });
  const all = p.days.flatMap((d) => d.exercises);
  assert.ok(all.some((e) => e.technique === "restpause"));
  for (const d of p.days) d.exercises.forEach((e, i) => {
    if (e.superset && e.superset.endsWith("1")) {
      const b = d.exercises[i + 1];
      assert.strictEqual(b.superset, e.superset[0] + "2");
      assert.ok(!e.lower && !b.lower);
    }
  });
});
test("força: pirâmide no primeiro composto e progressão pelo top set", () => {
  const p = plan({ goal: "forca" });
  const main = p.days[0].exercises[0];
  assert.strictEqual(main.technique, "piramide");
  // top set no topo da faixa; back-offs não contam
  const d = PT.progression(main, 100, [5, 7, 7], 2, null);
  assert.strictEqual(d.action, "aumentar");
  assert.strictEqual(PT.techLoads(main, 100).backoff, 90);
});
test("isolador estagnado ganha drop-set e perde quando volta a progredir", () => {
  const ex = { type: "isolation", pattern: "biceps", technique: null };
  const h = [1, 2, 3].map(() => ({ load: 12, reps: [10, 10], rir: 1, decision: "manter" }));
  assert.ok(PT.adaptTechnique(ex, h, "manter"));
  assert.strictEqual(ex.technique, "dropset");
  assert.ok(PT.adaptTechnique(ex, h, "aumentar"));
  assert.strictEqual(ex.technique, null);
});

// ---------------- perfil corporal ----------------
test("IMC calculado e classificado", () => {
  const m = PT.bodyMetrics({ heightCm: 175, weightKg: 70 });
  assert.strictEqual(m.bmi, 22.9); assert.strictEqual(m.cls, "peso adequado");
  assert.strictEqual(PT.bodyMetrics({ heightCm: 0, weightKg: 70 }), null);
});
test("IMC >= 30 troca exercícios com peso do corpo por versões apoiadas", () => {
  const base = { goal: "hipertrofia", experience: "iniciante", days: 3, minutes: 60, equipment: "bw", sex: "m" };
  const names = (p) => p.days.flatMap((d) => d.exercises.map((e) => e.name));
  const leve = names(PT.generatePlan({ ...base, heightCm: 175, weightKg: 70 }));
  const alto = names(PT.generatePlan({ ...base, heightCm: 175, weightKg: 100 }));
  assert.ok(leve.includes("Flexão de braço") && !alto.includes("Flexão de braço"));
  assert.ok(alto.includes("Flexão inclinada (mãos no banco)"));
});
test("mulheres: descanso 15 s menor só nos isolados; volume igual", () => {
  const base = { goal: "hipertrofia", experience: "intermediario", days: 4, minutes: 75, equipment: "gym", heightCm: 170, weightKg: 65 };
  const m = PT.generatePlan({ ...base, sex: "m" }), f = PT.generatePlan({ ...base, sex: "f" });
  m.days.forEach((d, i) => d.exercises.forEach((e, j) => {
    const g = f.days[i].exercises[j];
    assert.strictEqual(g.sets, e.sets);
    assert.strictEqual(g.rest, e.type === "isolation" ? Math.max(60, e.rest - 15) : e.rest);
  }));
});
test("carga movida na flexão = 64% do peso (Ebben 2011)", () => {
  assert.strictEqual(PT.bodyweightLoad("Flexão de braço", 80), 51);
  assert.strictEqual(PT.bodyweightLoad("Supino reto com barra", 80), null);
});

// ---------------- troca, aquecimento, ciclos, edição ----------------
const p4 = () => PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 4, minutes: 60, equipment: "gym", sex: "m", heightCm: 175, weightKg: 75 });

test("alternativas: mesmo músculo, sem repetir o que já está no dia", () => {
  const p = p4(), day = p.days[0], ex = day.exercises[0];
  const alts = PT.alternatives(p, ex.id);
  assert.ok(alts.length >= 3);
  assert.ok(alts.every((a) => PT.PATTERNS[a.pattern].muscle === ex.muscle));
  assert.ok(alts.every((a) => !day.exercises.some((e) => e.name === a.name)));
  const home = PT.generatePlan({ goal: "hipertrofia", experience: "iniciante", days: 3, minutes: 60, equipment: "bw" });
  assert.ok(PT.alternatives(home, home.days[0].exercises[1].id).every((a) => a.equip === "bw"));
});
test("trocar exercício e voltar ao original mantém o mesmo id (histórico)", () => {
  const p = p4(), ex = p.days[0].exercises[0], orig = { id: ex.id, pattern: ex.pattern, name: ex.name };
  const nx = PT.swapExercise(p, ex.id, "mpush", "Supino máquina", []);
  assert.strictEqual(p.days[0].exercises[0].name, "Supino máquina");
  assert.notStrictEqual(nx.id, orig.id);
  const back = PT.swapExercise(p, nx.id, orig.pattern, orig.name, []);
  assert.strictEqual(back.id, orig.id);
});
test("trocar composto por isolado ajusta faixa de reps e remove pirâmide", () => {
  const p = PT.generatePlan({ goal: "forca", experience: "avancado", days: 4, minutes: 75, equipment: "gym" });
  const ex = p.days[0].exercises[0];
  assert.strictEqual(ex.technique, "piramide");
  const nx = PT.swapExercise(p, ex.id, "pecdeck", "Voador (peck deck)", []);
  assert.strictEqual(nx.type, "isolation"); assert.strictEqual(nx.technique, null); assert.ok(nx.repMin >= 10);
});
test("aquecimento: rampa abaixo da carga de trabalho, só em compostos", () => {
  const p = p4(), ex = p.days[0].exercises[0];
  const w = PT.warmupSets(ex, 80);
  assert.ok(w.length >= 2 && w.every((x) => x.load < 80));
  assert.ok(w[0].load < w[1].load && w[0].reps > w[1].reps);
  assert.deepStrictEqual(PT.warmupSets(ex, 10), []);
  assert.deepStrictEqual(PT.warmupSets({ ...ex, type: "isolation" }, 80), []);
});
test("mesociclo: RIR cai ao longo do bloco e a última semana é deload", () => {
  const p = p4(); p.meso = { start: "2026-01-05" };
  const acc = PT.MESO_WEEKS.intermediario;
  const ex = { type: "compound", rir: 2 };
  const w1 = PT.mesoInfo(p, "2026-01-06"), wPeak = PT.mesoInfo(p, PT.addDays("2026-01-05", (acc - 1) * 7)), wDl = PT.mesoInfo(p, PT.addDays("2026-01-05", acc * 7));
  assert.strictEqual(w1.week, 1); assert.strictEqual(PT.targetRir(ex, w1), 3);
  assert.strictEqual(PT.targetRir(ex, wPeak), 1);
  assert.ok(wDl.deload && !w1.deload);
  const next = PT.mesoInfo(p, PT.addDays("2026-01-05", (acc + 1) * 7));
  assert.strictEqual(next.cycle, 2); assert.strictEqual(next.week, 1);
});
test("editar treino recalcula a carga; apagar volta à carga anterior", () => {
  const p = p4(), ex = p.days[0].exercises[0];
  const logs = [{ date: "2026-12-01", entries: [{ exId: ex.id, name: ex.name, load: 60, reps: [10, 10, 10], rir: 2 }] }];
  PT.recomputeExercise(p, logs, ex.id);
  assert.ok(ex.load > 60);  // bateu o topo: sobe
  logs[0].entries[0].reps = [7, 7, 6];  // corrigido: não bateu
  PT.recomputeExercise(p, logs, ex.id);
  assert.strictEqual(ex.load, 60);
  PT.recomputeExercise(p, [], ex.id, 60);
  assert.strictEqual(ex.load, 60);
});

// ---------------- sem limite de tempo, recordes, duração ----------------
test("sem limite: todos os músculos grandes atingem a meta e sem supersets", () => {
  for (const [experience, days] of [["intermediario", 3], ["intermediario", 4], ["avancado", 5], ["iniciante", 3]]) {
    const p = PT.generatePlan({ goal: "hipertrofia", experience, days, equipment: "gym", minutes: 0 });
    const v = PT.weeklyVolume(p);
    for (const m of ["Peito", "Costas", "Quadríceps", "Posteriores", "Ombros", "Bíceps", "Tríceps", "Glúteos"]) assert.ok(v[m] >= Math.min(PT.TARGET[experience], 12) - 0.01, `${experience} ${days}d ${m}=${v[m]}`);
    for (const m of Object.keys(v)) assert.ok(v[m] <= 22, `${m}=${v[m]} não deve exagerar`);
    assert.ok(p.days.every((d) => d.exercises.every((e) => !e.superset)));
  }
});
test("recordes: detecta maior carga e maior 1RM estimado, ignora a 1ª vez", () => {
  const logs = [{ date: "2026-12-01", entries: [{ name: "Supino", load: 60, reps: [10, 10, 9], rir: 2 }] }];
  assert.deepStrictEqual(PT.newRecords({ name: "Remada", load: 50, reps: [10] }, logs), []);
  const r1 = PT.newRecords({ name: "Supino", load: 62.5, reps: [8, 8, 8], rir: 2 }, logs).map((x) => x.k);
  assert.deepStrictEqual(r1, ["load"]);
  const r2 = PT.newRecords({ name: "Supino", load: 62.5, reps: [11, 10, 10], rir: 2 }, logs).map((x) => x.k);
  assert.deepStrictEqual(r2, ["load", "e1rm"]);
  const bw = [{ date: "2026-12-01", entries: [{ name: "Flexão", load: 0, reps: [15, 12] }] }];
  assert.deepStrictEqual(PT.newRecords({ name: "Flexão", load: 0, reps: [17] }, bw).map((x) => x.k), ["reps"]);
  assert.strictEqual(PT.personalRecords(logs).Supino.load.v, 60);
});
test("duração: sugestão só com tempo limitado e nunca corta o plano", () => {
  const p = PT.generatePlan({ goal: "hipertrofia", experience: "intermediario", days: 4, equipment: "gym", minutes: 60 });
  const before = JSON.stringify(p.days);
  const logs = [0, 1, 2, 3].map((i) => ({ date: PT.addDays(PT.today(), -i), dayIndex: i, dayName: "x", durationMin: 85, entries: [] }));
  const fb = PT.weeklyFeedback({ plan: p, logs });
  assert.ok(fb.todo.some((t) => /Sem limite/.test(t)));
  assert.strictEqual(JSON.stringify(p.days), before);
  p.profile.minutes = 0;
  assert.ok(!PT.weeklyFeedback({ plan: p, logs }).todo.some((t) => /Sem limite/.test(t)));
});
