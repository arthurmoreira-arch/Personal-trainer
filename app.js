/* Interface do app. Dados ficam só no aparelho (localStorage) — faça backup em Ajustes. */
(function () {
  "use strict";
  const KEY = "meu-treino-v1";
  const $app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = PT.fmt;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // ----------------------------- estado --------------------------------
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  let S = Object.assign({ plan: null, logs: [], deloads: [], deloadUntil: null, draft: null }, load());
  if (S.plan && !S.plan.techVersion) { PT.assignTechniques(S.plan); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert("Não consegui salvar no aparelho: " + e.message); }
  }
  let tab = S.plan ? "treino" : "ajustes";
  let lastResult = null;

  const T = PT.TECHNIQUES;
  const MD = window.MEDIA;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function demo(name, cls) {
    const m = MD.media(name);
    if (!m) return `<div class="demo ${cls} none"></div>`;
    return `<div class="demo ${cls}${reduceMotion ? " still" : ""}" role="img" aria-label="Demonstração: ${esc(name)}">
      <img src="ex/${m.img}-0.jpg" alt="" loading="lazy" decoding="async"><img src="ex/${m.img}-1.jpg" alt="" loading="lazy" decoding="async"></div>`;
  }
  function openDemo(name, ex) {
    const m = MD.media(name);
    const sheet = document.getElementById("sheet");
    sheet.innerHTML = `<div class="sheet-card" role="dialog" aria-modal="true" aria-label="${esc(name)}">
      <div class="grab"></div>
      <div class="row between"><h2 style="margin:0">${esc(name)}</h2><button class="icon-btn" data-close aria-label="Fechar">✕</button></div>
      ${ex ? `<p class="muted small">${esc(ex.muscle)} · ${ex.sets} × ${ex.repMin}-${ex.repMax} · RIR ${ex.rir}</p>` : ""}
      ${demo(name, "big")}
      <div class="phases"><span>Início</span><span>Fim</span></div>
      ${m ? `<h3 style="margin-top:14px">Como fazer</h3><ol class="cues">${m.cues.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>` : ""}
      <p class="small muted">Cadência: 1-2 s na subida, 2-3 s na descida controlada, amplitude completa.</p>
      <a class="btn" href="${MD.videoUrl(name)}" target="_blank" rel="noopener">▶ Ver vídeos no YouTube</a>
    </div>`;
    sheet.classList.add("show");
    document.body.classList.add("noscroll");
  }
  function closeDemo() {
    const sheet = document.getElementById("sheet");
    sheet.classList.remove("show"); sheet.innerHTML = ""; document.body.classList.remove("noscroll");
  }
  document.getElementById("sheet").addEventListener("click", (ev) => {
    if (ev.target.id === "sheet" || ev.target.closest("[data-close]")) closeDemo();
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeDemo(); });
  function partnerOf(day, ex) {
    if (!ex.superset) return null;
    const other = ex.superset[0] + (ex.superset[1] === "1" ? "2" : "1");
    return day.exercises.find((e) => e.superset === other) || null;
  }
  function techTags(day, ex) {
    const tags = [];
    if (ex.technique) tags.push(`<span class="tag tech">${T[ex.technique].icon} ${esc(T[ex.technique].name)}</span>`);
    if (ex.superset) tags.push(`<span class="tag tech">🔁 Superset ${esc(ex.superset)}</span>`);
    return tags.length ? `<div class="tags">${tags.join("")}</div>` : "";
  }
  function techLoadText(ex, l) {
    if (l.drop) return ` <b>Drop: ~${fmt(l.drop)} kg.</b>`;
    if (l.backoff) return ` <b>Back-off: ~${fmt(l.backoff)} kg × ${ex.repMin + 2}-${ex.repMax + 2}.</b>`;
    return "";
  }
  function techHint(day, ex, load) {
    const out = [];
    if (ex.technique) {
      const l = PT.techLoads(ex, Number(String(load ?? "").replace(",", ".")) || 0);
      const extra = `<span data-tl="${esc(ex.id)}">${techLoadText(ex, l)}</span>`;
      const why = ex.techReason === "estagnação" ? " <i>(adicionado porque o exercício estagnou)</i>" : "";
      out.push(`<div class="hint">${T[ex.technique].icon} ${esc(T[ex.technique].how)}${extra}${why}</div>`);
    }
    const partner = partnerOf(day, ex);
    if (partner && ex.superset.endsWith("1")) {
      out.push(`<div class="hint">🔁 Alterne com <b>${esc(partner.name)}</b>: ~30 s entre os dois, ${mmss(partner.rest)} de descanso depois do par.</div>`);
    }
    return out.join("");
  }

  const inDeload = () => S.deloadUntil && PT.today() <= S.deloadUntil;
  const deloadSets = (n) => Math.max(1, Math.ceil(n / 2));

  function nextDayIndex() {
    if (!S.logs.length) return 0;
    return (S.logs[S.logs.length - 1].dayIndex + 1) % S.plan.days.length;
  }

  // ----------------------------- telas ---------------------------------
  function render() {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    ({ treino: viewTreino, programa: viewPrograma, progresso: viewProgresso, ajustes: viewAjustes })[tab]();
    window.scrollTo(0, 0);
  }

  function needPlan() {
    $app.innerHTML = `<div class="empty"><h1>Meu Treino</h1>
      <p class="muted">Crie seu programa para começar.</p>
      <button class="btn" data-go="ajustes" style="margin-top:16px">Criar programa</button></div>`;
  }

  // ---- Treino do dia ----
  function viewTreino() {
    if (!S.plan) return needPlan();
    if (lastResult) return viewResultado();
    const di = S.draft?.dayIndex ?? nextDayIndex();
    const day = S.plan.days[di];
    const draft = S.draft && S.draft.dayIndex === di ? S.draft : { dayIndex: di, entries: {} };
    S.draft = draft;

    const chips = S.plan.days.map((d, i) =>
      `<button class="chip ${i === di ? "on" : ""}" data-day="${i}">${esc(d.name)}</button>`).join("");

    const cards = day.exercises.map((ex, idx) => {
      const e = draft.entries[ex.id] || {};
      const sets = inDeload() ? deloadSets(ex.sets) : ex.sets;
      const loadVal = e.load ?? (ex.load ?? "");
      const useTech = !inDeload();
      const pyr = useTech && ex.technique === "piramide";
      const setInputs = Array.from({ length: sets }, (_, i) =>
        `<input inputmode="numeric" pattern="[0-9]*" placeholder="${pyr && i > 0 ? ex.repMin + 2 + "-" + (ex.repMax + 2) : ex.repMin + "-" + ex.repMax}" aria-label="Série ${i + 1} repetições"
          data-ex="${esc(ex.id)}" data-set="${i}" value="${esc(e.reps?.[i] ?? "")}">`).join("");
      const rirOpts = ["", 0, 1, 2, 3, 4].map((v) =>
        `<option value="${v}" ${String(e.rir ?? "") === String(v) ? "selected" : ""}>${v === "" ? "—" : v === 4 ? "4+" : v}</option>`).join("");
      const last = PT.exerciseHistory(S.logs, ex.id).slice(-1)[0];
      const done = (e.reps || []).filter((r) => Number(r) > 0).length;
      return `<div class="card ex ${done >= sets ? "complete" : ""}">
        <div class="ex-top">
          <button class="demo-btn" data-demo="${esc(ex.id)}" aria-label="Ver execução de ${esc(ex.name)}">${demo(ex.name, "thumb")}<span class="play">▶</span></button>
          <div class="ex-title"><div class="eyebrow">${ex.superset ? esc(ex.superset) : idx + 1} · ${esc(ex.muscle)}</div><h3>${esc(ex.name)}</h3>
          <button class="link small" data-demo="${esc(ex.id)}">Ver execução</button></div>
        </div>
        <div class="ex-head"><div>
          <div class="meta">${pyr ? `1 top set ${ex.repMin}-${ex.repMax} + ${sets - 1} back-off` : `${sets} × ${ex.repMin}-${ex.repMax}`} · RIR ${ex.rir} · descanso ${mmss(ex.rest)}</div>
          ${useTech ? techTags(day, ex) : ""}</div>
          <button class="btn small ghost" data-rest="${ex.rest}" aria-label="Iniciar descanso">⏱ ${mmss(ex.rest)}</button></div>
        ${ex.load == null && !last ? `<div class="hint">Carga ainda não definida. <button class="link" data-calc="${esc(ex.id)}">Calcular carga</button></div>` : ""}
        ${last ? `<div class="meta">Última: ${last.load ? fmt(last.load) + " kg" : "peso corporal"} × ${last.reps.join(", ")}</div>` : ""}
        <div class="kg">
          <div><label>Carga (kg)</label><input inputmode="decimal" data-load="${esc(ex.id)}" value="${esc(loadVal)}" placeholder="0 = corpo"></div>
          <div><label>Sobrou na última (RIR)</label><select data-rir="${esc(ex.id)}">${rirOpts}</select></div>
        </div>
        ${useTech ? techHint(day, ex, loadVal) : ""}
        <label>${pyr ? "Repetições (1ª = top set)" : "Repetições por série"}</label>
        <div class="sets">${setInputs}</div>
        ${useTech && (ex.technique === "dropset" || ex.technique === "restpause") ? `
        <label>${ex.technique === "dropset" ? "Reps no drop" : "Reps extras no rest-pause"} <span class="muted">(opcional)</span></label>
        <div class="sets"><input inputmode="numeric" pattern="[0-9]*" data-extra="${esc(ex.id)}" value="${esc(e.extra ?? "")}" placeholder="+reps"></div>` : ""}
      </div>`;
    }).join("");

    const totalSets = day.exercises.reduce((a, ex) => a + (inDeload() ? deloadSets(ex.sets) : ex.sets), 0);
    const estMin = Math.round(day.exercises.reduce((a, ex) => a + (inDeload() ? deloadSets(ex.sets) : ex.sets) * (ex.rest + 45), 0) / 60);
    const filled = day.exercises.filter((ex) => (draft.entries[ex.id]?.reps || []).some((r) => Number(r) > 0)).length;
    const dateStr = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    $app.innerHTML = `
      <div class="eyebrow">${esc(dateStr)}</div>
      <h1>${esc(day.name)}</h1>
      <div class="stats">
        <div><b>${day.exercises.length}</b><span>exercícios</span></div>
        <div><b>${totalSets}</b><span>séries</span></div>
        <div><b>~${estMin}</b><span>min</span></div>
        <div><b>${filled}/${day.exercises.length}</b><span>feitos</span></div>
      </div>
      <div class="progress"><i style="width:${(filled / day.exercises.length) * 100}%"></i></div>
      ${inDeload() ? `<div class="banner">Semana de deload até ${S.deloadUntil.split("-").reverse().join("/")}: metade das séries, mesmas cargas, sem técnicas avançadas.</div>` : ""}
      <div class="chips">${chips}</div>
      ${cards}
      <button class="btn" id="finish" style="margin-top:14px">Finalizar treino</button>
      <p class="muted small" style="text-align:center">Preencha só os exercícios que fez.</p>`;
  }

  function finishWorkout() {
    const di = S.draft.dayIndex;
    const day = S.plan.days[di];
    const entries = [];
    for (const ex of day.exercises) {
      const e = S.draft.entries[ex.id];
      if (!e || !e.reps || !e.reps.some((r) => r > 0)) continue;
      const loadKg = Number(String(e.load ?? ex.load ?? 0).replace(",", ".")) || 0;
      const reps = e.reps.map(Number).filter((r) => r > 0);
      const rir = e.rir === "" || e.rir == null ? null : Number(e.rir);
      const prev = PT.exerciseHistory(S.logs, ex.id).slice(-1)[0] || null;
      let dec;
      if (inDeload()) dec = { action: "manter", next: loadKg, msg: "Deload: carga mantida, sem progressão nesta semana." };
      else dec = PT.progression(ex, loadKg, reps, rir, prev);
      ex.load = dec.next;
      const tech = inDeload() ? null : ex.technique;
      const extra = Number(e.extra) > 0 ? Number(e.extra) : null;
      const entry = { exId: ex.id, name: ex.name, load: loadKg, reps, rir, decision: dec.action, next: dec.next, msg: dec.msg, tech, extra };
      if (!inDeload()) {
        const note = PT.adaptTechnique(ex, [...PT.exerciseHistory(S.logs, ex.id), entry], dec.action);
        if (note) entry.note = note;
      }
      entries.push(entry);
    }
    if (!entries.length) return alert("Preencha as repetições de pelo menos um exercício.");
    S.logs.push({ date: PT.today(), dayIndex: di, dayName: day.name, entries });
    S.draft = null;
    lastResult = { dayName: day.name, entries };
    save();
    render();
  }

  function viewResultado() {
    const r = lastResult;
    const icon = { aumentar: "⬆️", manter: "➡️", reduzir: "⬇️" };
    const cls = { aumentar: "up", manter: "hold", reduzir: "down" };
    const ups = r.entries.filter((e) => e.decision === "aumentar").length;
    $app.innerHTML = `<h1>Treino salvo ✅</h1>
      <p class="muted">${esc(r.dayName)} · ${r.entries.length} exercícios${ups ? ` · <b class="up">${ups} para subir carga</b>` : ""}</p>
      ${r.entries.map((e) => `<div class="card result ${cls[e.decision]}">
        <div class="row between"><h3>${esc(e.name)}</h3><span class="${cls[e.decision]}">${icon[e.decision]}</span></div>
        <div class="meta">${e.load ? fmt(e.load) + " kg" : "corpo"} × ${e.reps.join(", ")}${e.extra ? ` + ${e.extra} (${e.tech === "dropset" ? "drop" : "rest-pause"})` : ""}${e.rir != null ? ` · RIR ${e.rir}` : ""}</div>
        <div class="msg ${e.decision === "aumentar" ? "up" : ""}"><b>${esc(e.msg)}</b></div>
        ${e.note ? `<div class="hint">${esc(e.note)}</div>` : ""}</div>`).join("")}
      <button class="btn" id="done" style="margin-top:14px">Ok</button>`;
  }

  // ---- Programa ----
  function viewPrograma() {
    if (!S.plan) return needPlan();
    const vol = PT.weeklyVolume(S.plan);
    const p = S.plan.profile;
    const goalName = { hipertrofia: "Hipertrofia", forca: "Força", emagrecimento: "Emagrecimento", saude: "Saúde" }[p.goal];
    $app.innerHTML = `<h1>Programa</h1>
      <p class="muted">${goalName} · ${S.plan.days.length}x/semana · ${p.minutes} min</p>
      <div class="card"><h3>Como progredir</h3><p class="small">${esc(S.plan.method)}</p></div>
      ${S.plan.days.map((d) => `<h2>${esc(d.name)}</h2><div class="card"><ul class="clean">
        ${d.exercises.map((ex) => `<li><div class="row" style="align-items:flex-start;gap:12px">
          <button class="demo-btn sm" data-demo="${esc(ex.id)}" aria-label="Ver execução de ${esc(ex.name)}">${demo(ex.name, "thumb sm")}</button>
          <div style="flex:1;min-width:0"><div class="row between"><b>${esc(ex.name)}</b>
          <span>${ex.load == null ? `<button class="link" data-calc="${esc(ex.id)}">definir</button>` : ex.load ? fmt(ex.load) + " kg" : "corpo"}</span></div>
          <div class="meta">${ex.sets} × ${ex.repMin}-${ex.repMax} · RIR ${ex.rir} · ${mmss(ex.rest)}</div>
          ${techTags(d, ex)}
          <div class="row" style="margin-top:6px"><span class="muted small" style="flex:none">Técnica:</span>
          <select class="mini" data-tech="${esc(ex.id)}">${techOptions(ex)}</select></div></div></div></li>`).join("")}
      </ul></div>`).join("")}
      ${techExplainer()}
      <h2>Volume semanal por músculo</h2>
      <div class="card">${Object.entries(vol).map(([m, v]) => `<div style="margin:8px 0">
        <div class="row between small"><span>${esc(m)}</span><span class="muted">${v} séries</span></div>
        <div class="bar"><i style="width:${Math.min(100, (v / 20) * 100)}%"></i><b style="left:50%"></b></div></div>`).join("")}
        <p class="muted small">Linha tracejada = 10 séries. Faixa útil para hipertrofia: 10-20/semana nos grupos grandes (Schoenfeld et al., 2017).</p></div>
      <h2>Deload</h2>
      <div class="card"><p class="small">Uma semana leve a cada 4-8 semanas, ou quando o desempenho cair, ajuda a recuperar e voltar a progredir (Bell et al., 2023).</p>
        ${inDeload() ? `<button class="btn ghost" id="deload-off">Encerrar deload</button>` : `<button class="btn ghost" id="deload-on">Iniciar semana de deload</button>`}</div>`;
  }

  function techOptions(ex) {
    const opts = [["", "Normal"], ["dropset", "Drop-set"], ["restpause", "Rest-pause"]];
    if (ex.type === "compound") opts.push(["piramide", "Pirâmide"]);
    const cur = ex.technique || "";
    return opts.map(([v, l]) => `<option value="${v}" ${v === cur ? "selected" : ""}>${l}${v && v === cur && ex.techReason !== "manual" ? " (auto)" : ""}</option>`).join("");
  }
  function techExplainer() {
    const used = new Set();
    for (const d of S.plan.days) for (const e of d.exercises) { if (e.technique) used.add(e.technique); if (e.superset) used.add("superset"); }
    if (!used.size) return `<h2>Técnicas avançadas</h2><div class="card"><p class="small">Seu programa usa só séries normais — é o ideal para o seu perfil agora. ` +
      `O app adiciona técnicas sozinho quando fizer sentido (ex.: drop-set num exercício que estagnar). Você também pode escolher manualmente em cada exercício.</p></div>`;
    return `<h2>Técnicas avançadas</h2><div class="card">${[...used].map((k) =>
      `<p><b>${T[k].icon} ${esc(T[k].name)}</b></p><p class="small">${esc(T[k].how)}</p><p class="small muted">${esc(T[k].why)}</p>`).join("<hr>")}
      <p class="small muted" style="margin-top:10px">Com o mesmo volume, nenhuma técnica supera as séries normais; elas servem para ganhar tempo ou dar um estímulo extra (Krzysztofik et al., 2019).</p></div>`;
  }

  // ---- Progresso ----
  function viewProgresso() {
    if (!S.plan) return needPlan();
    const fb = PT.weeklyFeedback(S);
    const list = (arr) => arr.length ? `<ul class="clean">${arr.map((x) => `<li class="small">${esc(x)}</li>`).join("")}</ul>` : `<p class="muted small">—</p>`;
    const exs = S.plan.days.flatMap((d) => d.exercises).filter((ex) => PT.exerciseHistory(S.logs, ex.id).length);
    $app.innerHTML = `<h1>Progresso</h1>
      <p class="muted">Últimos 7 dias · ${fb.sessions ?? 0}/${fb.planned ?? 0} treinos · ${fb.weeksSinceDeload ?? 0} sem. desde o último deload</p>
      <div class="card"><h3>✅ O que foi bem</h3>${list(fb.good)}</div>
      <div class="card"><h3>⚠️ O que atrapalha</h3>${list(fb.bad)}</div>
      <div class="card"><h3>🎯 Para esta semana</h3>${list(fb.todo)}</div>
      <h2>Exercícios</h2>
      ${exs.length ? exs.map((ex) => {
        const h = PT.exerciseHistory(S.logs, ex.id);
        const pts = h.map((x) => Math.max(...x.reps.map((r) => PT.e1rm(x.load || 0, r, x.rir))));
        const last = h[h.length - 1];
        return `<div class="card"><div class="row between"><b>${esc(ex.name)}</b>
          <span class="muted small">${h.length} ${h.length === 1 ? "sessão" : "sessões"}</span></div>
          <div class="meta">Atual: ${last.load ? fmt(last.load) + " kg" : "corpo"} × ${last.reps.join(", ")} → próxima: ${ex.load ? fmt(ex.load) + " kg" : "—"}</div>
          ${pts.length > 1 && pts[0] > 0 ? spark(pts) + `<div class="muted small">1RM estimado: ${fmt(Math.round(pts[0]))} → ${fmt(Math.round(pts[pts.length - 1]))} kg</div>` : ""}
        </div>`;
      }).join("") : `<p class="muted">Registre treinos para ver sua evolução.</p>`}`;
  }

  function spark(vals) {
    const w = 300, h = 44, min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * (w - 8) + 4},${h - 6 - ((v - min) / span) * (h - 12)}`).join(" ");
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }

  // ---- Ajustes ----
  function viewAjustes() {
    const p = S.plan?.profile || { goal: "hipertrofia", experience: "iniciante", days: 3, minutes: 60, equipment: "gym" };
    const opt = (name, val, items) => `<div class="chips wrapped" data-field="${name}">${items.map(([v, l]) =>
      `<button class="chip ${String(val) === String(v) ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;
    $app.innerHTML = `<h1>${S.plan ? "Ajustes" : "Bem-vindo 💪"}</h1>
      ${S.plan ? "" : `<p class="muted">Responda 5 perguntas e eu monto seu programa com séries, repetições, descanso e progressão de carga.</p>`}
      <div class="card" id="profile">
        <label>Objetivo</label>${opt("goal", p.goal, [["hipertrofia", "Hipertrofia"], ["forca", "Força"], ["emagrecimento", "Emagrecer"], ["saude", "Saúde"]])}
        <label>Experiência com musculação</label>${opt("experience", p.experience, [["iniciante", "< 1 ano"], ["intermediario", "1-3 anos"], ["avancado", "3+ anos"]])}
        <label>Dias por semana</label>${opt("days", p.days, [[2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]])}
        <label>Tempo por treino</label>${opt("minutes", p.minutes, [[40, "40 min"], [50, "50 min"], [60, "1 h"], [75, "1h15"], [90, "1h30"]])}
        <label>Onde treina</label>${opt("equipment", p.equipment, [["gym", "Academia"], ["db", "Casa c/ halteres"], ["bw", "Peso corporal"]])}
        <button class="btn" id="gen" style="margin-top:18px">${S.plan ? "Gerar novo programa" : "Criar meu programa"}</button>
        ${S.plan ? `<p class="muted small">O histórico de treinos é mantido; as cargas dos exercícios iguais são reaproveitadas.</p>` : ""}
      </div>
      ${S.plan ? `<h2>Backup</h2><div class="card">
        <p class="small">Seus dados ficam só neste iPhone. Salve um backup de vez em quando (ex.: no app Arquivos ou iCloud).</p>
        <div class="row wrap" style="margin-top:8px"><button class="btn small" id="export">Salvar backup</button>
        <label class="btn small ghost" style="margin:0;color:var(--text)">Restaurar<input type="file" id="import" accept="application/json,.json" hidden></label></div></div>` : ""}
      <h2>Base científica</h2>
      <div class="card"><details><summary>Como o app decide</summary><ul class="refs">
        <li><b>Volume:</b> 10-20 séries/semana por músculo — Schoenfeld, Ogborn & Krieger (2017), J Sports Sci; Pelland et al. (2024).</li>
        <li><b>Frequência:</b> cada músculo ≥2x/semana — Schoenfeld et al. (2016), Sports Med.</li>
        <li><b>Repetições:</b> 6-30 reps perto da falha geram hipertrofia — Schoenfeld et al. (2017), JSCR; força pede 3-6 reps — Lopez et al. (2021), MSSE.</li>
        <li><b>RIR:</b> repetições em reserva para dosar o esforço — Zourdos et al. (2016), JSCR; Helms et al. (2016).</li>
        <li><b>Descanso:</b> 2-3 min nos compostos — Schoenfeld et al. (2016), JSCR.</li>
        <li><b>Progressão:</b> dupla progressão; +2-10% ao bater o topo da faixa — ACSM (2009), MSSE; regra 2-por-2 (NSCA).</li>
        <li><b>Carga inicial:</b> 1RM estimado por Epley a partir de uma série de teste.</li>
        <li><b>Deload:</b> a cada 4-8 semanas ou queda de desempenho — Bell et al. (2023), Sports Med Open.</li>
        <li><b>Técnicas avançadas:</b> revisão sistemática — Krzysztofik et al. (2019), IJERPH. Drop-set: Sødal et al. (2023), Sports Med Open; Fink et al. (2018), J Physiol Anthropol. Rest-pause: Prestes et al. (2019), JSCR. Pirâmide: Angleri et al. (2017), Eur J Appl Physiol. Superset antagonista: Robbins et al. (2010), JSCR; Weakley et al. (2017).</li>
        <li><b>Imagens de execução:</b> free-exercise-db (domínio público), github.com/yuhonas/free-exercise-db.</li>
        <li><b>Recuperação:</b> dormir &lt;6 h prejudica força e recuperação — Dattilo et al. (2011); Nedeltcheva et al. (2010).</li>
      </ul></details></div>
      ${S.plan ? `<button class="link" id="wipe" style="color:var(--down);margin-top:12px">Apagar todos os dados</button>` : ""}`;
  }

  function readProfile() {
    const p = {};
    document.querySelectorAll("#profile [data-field]").forEach((g) => {
      const on = g.querySelector(".chip.on");
      p[g.dataset.field] = on ? on.dataset.v : null;
    });
    p.days = Number(p.days); p.minutes = Number(p.minutes);
    return p;
  }

  function generate() {
    const p = readProfile();
    if (S.plan && !confirm("Gerar um novo programa? O histórico continua salvo.")) return;
    const old = S.plan;
    const plan = PT.generatePlan(p);
    if (old) {  // reaproveita cargas de exercícios com o mesmo nome
      const loads = {};
      for (const d of old.days) for (const e of d.exercises) if (e.load != null) loads[e.name] = e.load;
      for (const d of plan.days) for (const e of d.exercises) if (loads[e.name] != null) e.load = loads[e.name];
    }
    S.plan = plan; S.draft = null; lastResult = null;
    save(); tab = "programa"; render();
  }

  // ---- Calcular carga ----
  function calcLoad(exId) {
    const ex = S.plan.days.flatMap((d) => d.exercises).find((e) => e.id === exId);
    if (!ex) return;
    const kg = prompt(`${ex.name}\n\nSérie de teste: qual carga (kg) você usou?\n(Escolha uma carga que aguente ~8-12 reps com 1-2 de sobra.)`);
    if (kg == null || kg === "") return;
    const reps = prompt("Quantas repetições conseguiu nessa série (até perto da falha)?");
    if (reps == null || reps === "") return;
    const target = Math.round((ex.repMin + ex.repMax) / 2);
    const w = PT.startingLoad(Number(kg.replace(",", ".")), Number(reps), target, ex.rir);
    for (const d of S.plan.days) for (const e of d.exercises) if (e.name === ex.name) e.load = w;
    save();
    alert(`Carga de trabalho: ${fmt(w)} kg para ${ex.repMin}-${ex.repMax} reps com RIR ${ex.rir}.`);
    render();
  }

  // ----------------------------- timer ---------------------------------
  let tEnd = 0, tInt = null, audio = null;
  const $timer = document.getElementById("timer"), $t = document.getElementById("timer-t");
  function beep() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach((d) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.3, audio.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d + 0.25);
        o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.3);
      });
    } catch {}
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  }
  function tick() {
    const left = Math.max(0, Math.round((tEnd - Date.now()) / 1000));
    $t.textContent = mmss(left);
    if (left <= 0) { clearInterval(tInt); tInt = null; $t.textContent = "Bora! 💪"; beep(); setTimeout(stopTimer, 4000); }
  }
  function startTimer(sec) {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    tEnd = Date.now() + sec * 1000; $timer.classList.add("show");
    clearInterval(tInt); tInt = setInterval(tick, 250); tick();
  }
  function stopTimer() { clearInterval(tInt); tInt = null; $timer.classList.remove("show"); }
  document.getElementById("timer-plus").onclick = () => { tEnd += 15000; if (!tInt) { tInt = setInterval(tick, 250); } tick(); };
  document.getElementById("timer-stop").onclick = stopTimer;

  // ----------------------------- eventos -------------------------------
  document.getElementById("tabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-tab]"); if (!b) return;
    tab = b.dataset.tab; if (tab !== "treino") lastResult = null; render();
  });

  $app.addEventListener("click", (ev) => {
    const t = ev.target.closest("button, [data-go]"); if (!t) return;
    if (t.dataset.go) { tab = t.dataset.go; return render(); }
    if (t.dataset.day != null) {
      const has = S.draft && Object.keys(S.draft.entries).length;
      if (has && !confirm("Trocar de treino? O que você preencheu neste será descartado.")) return;
      S.draft = { dayIndex: Number(t.dataset.day), entries: {} }; save(); return render();
    }
    if (t.dataset.rest) return startTimer(Number(t.dataset.rest));
    if (t.dataset.demo) {
      for (const d of S.plan.days) for (const ex of d.exercises) if (ex.id === t.dataset.demo) return openDemo(ex.name, ex);
    }
    if (t.dataset.calc) return calcLoad(t.dataset.calc);
    if (t.dataset.v != null && t.classList.contains("chip")) {
      t.parentElement.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === t)); return;
    }
    switch (t.id) {
      case "finish": return finishWorkout();
      case "done": lastResult = null; return render();
      case "gen": generate(); return prefetchMedia();
      case "deload-on": S.deloadUntil = PT.addDays(PT.today(), 6); S.deloads.push(PT.today()); save(); return render();
      case "deload-off": S.deloadUntil = null; save(); return render();
      case "export": return exportData();
      case "wipe":
        if (confirm("Apagar programa e todo o histórico deste aparelho?") && confirm("Tem certeza? Não dá para desfazer sem backup.")) {
          localStorage.removeItem(KEY); S = { plan: null, logs: [], deloads: [], deloadUntil: null, draft: null }; tab = "ajustes"; render();
        }
    }
  });

  // salva o rascunho enquanto digita (não perde se fechar o app)
  $app.addEventListener("input", (ev) => {
    const el = ev.target; if (!S.draft) return;
    const id = el.dataset.ex || el.dataset.load || el.dataset.rir || el.dataset.extra; if (!id) return;
    const e = (S.draft.entries[id] = S.draft.entries[id] || { reps: [] });
    if (el.dataset.set != null) e.reps[Number(el.dataset.set)] = el.value === "" ? null : Number(el.value);
    else if (el.dataset.load != null) {
      e.load = el.value;
      const span = $app.querySelector(`[data-tl="${CSS.escape(id)}"]`);
      const ex = S.plan.days[S.draft.dayIndex].exercises.find((x) => x.id === id);
      if (span && ex) span.innerHTML = techLoadText(ex, PT.techLoads(ex, Number(String(el.value).replace(",", ".")) || 0));
    }
    else if (el.dataset.rir != null) e.rir = el.value;
    else if (el.dataset.extra != null) e.extra = el.value;
    save();
    if (el.dataset.set != null) updateProgress(el);
  });
  function updateProgress(el) {
    const day = S.plan.days[S.draft.dayIndex];
    const card = el.closest(".card.ex");
    if (card) card.classList.toggle("complete", [...card.querySelectorAll("[data-set]")].every((i) => Number(i.value) > 0));
    const filled = day.exercises.filter((ex) => (S.draft.entries[ex.id]?.reps || []).some((r) => Number(r) > 0)).length;
    const st = $app.querySelector(".stats div:last-child b"); if (st) st.textContent = `${filled}/${day.exercises.length}`;
    const bar = $app.querySelector(".progress i"); if (bar) bar.style.width = `${(filled / day.exercises.length) * 100}%`;
  }
  $app.addEventListener("change", (ev) => {
    if (ev.target.dataset.tech != null) {
      const id = ev.target.dataset.tech;
      for (const d of S.plan.days) for (const ex of d.exercises) if (ex.id === id) {
        ex.technique = ev.target.value || null; ex.techReason = "manual";
      }
      save(); return render();
    }
    if (ev.target.id === "import") importData(ev.target.files[0]);
  });

  async function exportData() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
    const name = `meu-treino-backup-${PT.today()}.json`;
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Backup Meu Treino" }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importData(file) {
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || !("plan" in data) || !Array.isArray(data.logs)) throw new Error("arquivo inválido");
      if (!confirm("Restaurar este backup? Os dados atuais serão substituídos.")) return;
      S = Object.assign({ plan: null, logs: [], deloads: [], deloadUntil: null, draft: null }, data);
      save(); tab = "treino"; render(); alert("Backup restaurado.");
    }).catch((e) => alert("Não consegui ler o backup: " + e.message));
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js");
    navigator.serviceWorker.ready.then(prefetchMedia);
  }
  // Baixa as demonstrações do programa para funcionar offline na academia
  function prefetchMedia() {
    if (!S.plan || !navigator.serviceWorker?.controller) return;
    const imgs = new Set();
    for (const d of S.plan.days) for (const ex of d.exercises) {
      const m = MD.media(ex.name); if (m) { imgs.add(`ex/${m.img}-0.jpg`); imgs.add(`ex/${m.img}-1.jpg`); }
    }
    imgs.forEach((u) => fetch(u).catch(() => {}));
  }
  render();
})();
