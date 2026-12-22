/* Interface do app. Dados ficam só no aparelho (localStorage) — faça backup em Ajustes. */
(function () {
  "use strict";
  const KEY = "meu-treino-v1";
  const $app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = PT.fmt;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const num = (v) => Number(String(v ?? "").replace(",", ".")) || 0;

  // ------------------------------ ícones --------------------------------
  const P = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 013 0V12m0-6.5V5a1.5 1.5 0 013 0v7m0-5.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a6 6 0 01-5-2.7l-2.3-3.6a1.5 1.5 0 012.4-1.8L8 13"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
    flame: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.2 2.2-5.3 4-7.4.6 1.7 1.6 2.8 2.8 3.4C11.5 7 12.6 4.6 15 3c.3 3 4 5.6 4 10.6C19 18 15.9 21 12 21z"/>',
    up: '<path d="M4 17l5.5-5.5 3.5 3.5L20 8m0 0h-5m5 0v5"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4m0 3v.01"/>',
    star: '<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8v.01"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>',
    dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4m6-4v4"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5M10 3h4"/>',
    home: '<path d="M4 11l8-6.5 8 6.5V20h-5.5v-5h-5v5H4z"/>',
    muscle: '<path d="M5 17c2-1 4.5-1.3 7-.5 3 1 5.5.3 7-2 1-1.5.5-4-1.5-4.5-1.7-.4-2.8.6-3.4 1.6M14 11.5c-.6-2.6-2.5-4.5-5-5.3L7 5.5 6 8l2 .8"/>',
    scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 016 0l-2 2.2"/>',
    download: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19h14"/>',
    upload: '<path d="M12 15V4m-4.5 4.5L12 4l4.5 4.5M5 19h14"/>',
    book: '<path d="M5 5.5A2.5 2.5 0 017.5 3H19v15H7.5A2.5 2.5 0 005 20.5zM5 20.5A2.5 2.5 0 007.5 23H19"/>',
    swap: '<path d="M7 7h12m0 0l-3.5-3.5M19 7l-3.5 3.5M17 17H5m0 0l3.5 3.5M5 17l3.5-3.5"/>',
    minus: '<path d="M6 12h12"/>', plus: '<path d="M12 6v12M6 12h12"/>',
  };
  const ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ----------------------------- estado --------------------------------
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  const BLANK = () => ({ plan: null, logs: [], deloads: [], deloadUntil: null, draft: null });
  let S = Object.assign(BLANK(), load());
  if (S.plan && (S.plan.techVersion || 0) < 2) { PT.assignTechniques(S.plan); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
  if (S.plan && !S.plan.meso) { S.plan.meso = { start: PT.today() }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert("Não consegui salvar no aparelho: " + e.message); }
  }
  let tab = S.plan ? "treino" : "ajustes";
  let lastResult = null;
  let wiz = null; // { step, p } enquanto o questionário está aberto

  const GOALS = {
    hipertrofia: ["Hipertrofia", "Ganhar massa muscular", "dumbbell"],
    forca: ["Força", "Ficar mais forte nos exercícios básicos", "up"],
    emagrecimento: ["Emagrecimento", "Perder gordura mantendo os músculos", "flame"],
    saude: ["Saúde", "Condicionamento, postura e bem-estar", "star"],
  };
  const EXP = { iniciante: ["Iniciante", "Menos de 1 ano de treino regular"], intermediario: ["Intermediário", "1 a 3 anos treinando"], avancado: ["Avançado", "Mais de 3 anos treinando"] };
  const EQUIP = { gym: ["Academia", "Máquinas, barras e halteres", "dumbbell"], db: ["Casa com halteres", "Halteres e um banco", "home"], bw: ["Peso do corpo", "Sem equipamentos (elástico ajuda)", "user"] };
  const SPLIT = { 2: "Full body 2x", 3: "Full body 3x", 4: "Superior / Inferior", 5: "Superior / Inferior + Push / Pull / Legs", 6: "Push / Pull / Legs 2x" };
  const SEX = { m: "Masculino", f: "Feminino" };

  // --------------------------- técnicas ---------------------------------
  const T = PT.TECHNIQUES;
  function partnerOf(day, ex) {
    if (!ex.superset) return null;
    const other = ex.superset[0] + (ex.superset[1] === "1" ? "2" : "1");
    return day.exercises.find((e) => e.superset === other) || null;
  }
  const EV = { forte: "evidência forte", moderada: "evidência moderada", fraca: "evidência limitada" };
  const TECH_EXTRA = { dropset: "Reps no drop", restpause: "Reps extras (rest-pause)", parcial: "Meias-reps no fim" };
  const TECH_SHORT = { dropset: "drop", restpause: "rest-pause", parcial: "parciais" };
  function techTags(day, ex, tech) {
    const tags = [];
    tech = tech === undefined ? ex.technique : tech;
    if (tech) tags.push(`<span class="tag tech">${T[tech].icon} ${esc(T[tech].name)}</span>`);
    if (ex.superset) tags.push(`<span class="tag tech">🔁 Superset ${esc(ex.superset)}</span>`);
    return tags.length ? `<div class="tags">${tags.join("")}</div>` : "";
  }
  function techLoadText(ex, l) {
    if (l.drop) return ` <b>Drop: ~${fmt(l.drop)} kg.</b>`;
    if (l.cluster) return ` <b>Blocos: ${l.cluster}, 20-30 s entre eles.</b>`;
    if (l.backoff) return ` <b>Back-off: ~${fmt(l.backoff)} kg × ${ex.repMin + 2}-${ex.repMax + 2}.</b>`;
    return "";
  }
  function techHint(day, ex, load, tech) {
    const out = [];
    if (tech) {
      const l = PT.techLoads(ex, num(load), tech);
      const why = tech !== ex.technique ? "Semana de pico do ciclo: as séries pesadas viram cluster para manter a qualidade das reps."
        : ex.techReason === "manual" ? "Escolhida por você." : ex.techWhy || "";
      out.push(`<div class="hint tech-hint">${T[tech].icon} <b>${esc(T[tech].name)}</b> <span class="ev ev-${T[tech].ev}">${EV[T[tech].ev]}</span><br>${esc(T[tech].how)}<span data-tl="${esc(ex.id)}">${techLoadText(ex, l)}</span>
        ${why ? `<div class="why"><b>Por que aqui:</b> ${esc(why)}</div>` : ""}</div>`);
    } else if (ex.technique && !inDeload() && meso()?.phase === "Adaptação" && T[ex.technique]?.intens) {
      out.push(`<div class="hint muted small">${T[ex.technique].icon} ${esc(T[ex.technique].name)} volta na semana 2 — na adaptação do ciclo o foco é técnica e menos fadiga.</div>`);
    }
    const partner = partnerOf(day, ex);
    if (partner && ex.superset.endsWith("1")) {
      out.push(`<div class="hint">🔁 Alterne com <b>${esc(partner.name)}</b>: ~30 s entre os dois, ${mmss(partner.rest)} de descanso depois do par.</div>`);
    }
    return out.join("");
  }

  // ------------------------ demonstrações -------------------------------
  const MD = window.MEDIA;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function demo(name, cls) {
    const m = MD.media(name);
    if (!m) return `<div class="demo ${cls} none"></div>`;
    return `<div class="demo ${cls}${reduceMotion ? " still" : ""}" role="img" aria-label="Demonstração: ${esc(name)}">
      <img src="ex/${m.img}-0.jpg" alt="" loading="lazy" decoding="async"><img src="ex/${m.img}-1.jpg" alt="" loading="lazy" decoding="async"></div>`;
  }
  const firstSentence = (t) => t.split(/(?<=\.)\s/)[0];
  function gripSvg(w) {
    const cx = 150, sh = 44, hx = Math.min(136, Math.max(8, sh * w));
    return `<svg class="grip-svg" viewBox="0 0 300 104" aria-hidden="true">
      <circle cx="${cx}" cy="20" r="12" class="g-body"/>
      <path d="M${cx - sh} 54 Q${cx - sh} 38 ${cx - 14} 38 H${cx + 14} Q${cx + sh} 38 ${cx + sh} 54" class="g-body"/>
      <line x1="${cx - sh}" y1="44" x2="${cx - sh}" y2="92" class="g-guide"/><line x1="${cx + sh}" y1="44" x2="${cx + sh}" y2="92" class="g-guide"/>
      <line x1="10" y1="78" x2="290" y2="78" class="g-bar"/>
      <rect x="${cx - hx - 8}" y="68" width="16" height="20" rx="6" class="g-hand"/><rect x="${cx + hx - 8}" y="68" width="16" height="20" rx="6" class="g-hand"/>
      <text x="${cx}" y="101" class="g-lbl">mãos ≈ ${String(w).replace(".", ",")}× a largura dos ombros</text></svg>`;
  }
  function openDemo(ex) {
    const m = MD.media(ex.name);
    const g = m && m.grip;
    const su = window.SETUP && SETUP.info(ex.name, ex.muscle, ex.sec);
    const sheet = document.getElementById("sheet");
    sheet.innerHTML = `<div class="sheet-card" role="dialog" aria-modal="true" aria-label="${esc(ex.name)}">
      <div class="grab"></div>
      <div class="row between"><div><div class="eyebrow">${esc(ex.muscle)}</div><h2 style="margin:2px 0 0">${esc(ex.name)}</h2></div>
        <button class="icon-btn" data-close aria-label="Fechar">✕</button></div>
      ${demo(ex.name, "big")}
      <div class="phases"><span>Início</span><span>Fim</span></div>
      <div class="pills"><span>${ex.sets} séries</span><span>${ex.repMin}-${ex.repMax} reps</span><span>RIR ${ex.rir}</span><span>${mmss(ex.rest)} descanso</span></div>
      ${su ? `<section class="sec"><h3>${ic("target")} Posição e ajustes</h3>${su.svg}
        <div class="fx-legend"><span><i class="m"></i>${esc(ex.muscle)}</span>${ex.sec ? `<span><i class="m2"></i>${esc(ex.sec)}</span>` : ""}<span><i class="r"></i>mãos</span>${su.foot ? `<span><i class="f"></i>pés</span>` : ""}</div>
        <ul class="setup-list">${su.set.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
      ${g ? `<section class="sec"><h3>${ic("hand")} Onde pegar</h3>${g.w ? gripSvg(g.w) : ""}<p>${esc(g.t)}</p>${g.r ? `<p class="ref">${esc(g.r)}</p>` : ""}</section>` : ""}
      ${m ? `<section class="sec"><h3>${ic("target")} Como fazer</h3><ol class="cues">${m.cues.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
        <p class="small muted">Cadência: 1-2 s subindo, 2-3 s descendo com controle, amplitude completa.</p></section>` : ""}
      <a class="btn" href="${MD.videoUrl(ex.name)}" target="_blank" rel="noopener">${ic("play")} Ver vídeos no YouTube</a>
    </div>`;
    sheet.classList.add("show");
    document.body.classList.add("noscroll");
  }
  function openSheet(inner) {
    const sheet = document.getElementById("sheet");
    sheet.innerHTML = `<div class="sheet-card" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div>`;
    sheet.classList.add("show");
    document.body.classList.add("noscroll");
  }
  function closeDemo() {
    const sheet = document.getElementById("sheet");
    sheet.classList.remove("show"); sheet.innerHTML = ""; document.body.classList.remove("noscroll");
  }
  document.getElementById("sheet").addEventListener("click", (ev) => {
    if (ev.target.id === "sheet" || ev.target.closest("[data-close]")) return closeDemo();
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.swapTo) return doSwap(b.dataset.swapTo, b.dataset.name);
    if (b.dataset.saveLog != null) return saveLog(Number(b.dataset.saveLog));
    if (b.dataset.delLog != null) return deleteLog(Number(b.dataset.delLog));
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeDemo(); });

  const meso = () => (S.plan ? PT.mesoInfo(S.plan) : null);
  const manualDeload = () => !!(S.deloadUntil && PT.today() <= S.deloadUntil);
  const inDeload = () => manualDeload() || !!meso()?.deload;
  const rirOf = (ex) => (manualDeload() ? ex.rir : PT.targetRir(ex, meso()));
  const dateBR = (iso) => iso.split("-").reverse().join("/");
  const EQ_LABEL = { gym: "Academia", db: "Halteres", bw: "Peso do corpo" };
  function wuHtml(ex, load) {
    const w = PT.warmupSets(ex, num(load));
    return w.length ? `${ic("flame")}<span><b>Aquecimento:</b> ${w.map((x) => `${fmt(x.load)} kg × ${x.reps}`).join(" · ")} <i>(não contam como série)</i></span>` : "";
  }
  function refreshLoadExtras(ex, v) {
    const span = $app.querySelector(`[data-tl="${CSS.escape(ex.id)}"]`);
    if (span) span.innerHTML = techLoadText(ex, PT.techLoads(ex, num(v)));
    const wu = $app.querySelector(`[data-wu="${CSS.escape(ex.id)}"]`);
    if (wu) wu.innerHTML = wuHtml(ex, v);
  }

  // ---- trocar exercício ----
  let swapId = null;
  function openSwap(exId) {
    const ex = findEx(exId); if (!ex) return;
    swapId = exId;
    const alts = PT.alternatives(S.plan, exId);
    openSheet(`<div class="row between"><div><div class="eyebrow">${esc(ex.muscle)}</div><h2 style="margin:2px 0 0">Trocar exercício</h2></div>
        <button class="icon-btn" data-close aria-label="Fechar">✕</button></div>
      <p class="small muted">No lugar de <b>${esc(ex.name)}</b>. Mesmo músculo e mesmo volume; a carga é reaproveitada se você já fez o exercício escolhido. Dá para voltar ao original a qualquer momento.</p>
      ${alts.length ? alts.map((a) => `<button class="alt" data-swap-to="${a.pattern}" data-name="${esc(a.name)}">${demo(a.name, "thumb sm")}
        <span class="alt-txt"><b>${esc(a.name)}</b><span>${a.type === "compound" ? "Composto" : "Isolado"} · ${EQ_LABEL[a.equip]}</span></span>${ic("swap")}</button>`).join("")
        : `<p class="muted">Sem alternativas para este músculo com o seu equipamento.</p>`}`);
  }
  function doSwap(pattern, name) {
    const old = swapId;
    PT.swapExercise(S.plan, old, pattern, name, S.logs);
    if (S.draft) delete S.draft.entries[old];
    save(); closeDemo(); render();
  }

  // ---- editar histórico ----
  function openLog(i) {
    const l = S.logs[i]; if (!l) return;
    openSheet(`<div class="row between"><div><div class="eyebrow">${esc(dateBR(l.date))}</div><h2 style="margin:2px 0 0">Editar ${esc(l.dayName)}</h2></div>
        <button class="icon-btn" data-close aria-label="Fechar">✕</button></div>
      <label class="log-date">Data <input type="date" id="log-date" value="${esc(l.date)}"></label>
      ${l.entries.map((e, k) => `<div class="log-ex"><b>${esc(e.name)}</b>
        <div class="log-grid">
          <label>Carga (kg)<input inputmode="decimal" data-lf="load" data-k="${k}" value="${esc(fmt(e.load || 0))}"></label>
          <label>Reps (separe por vírgula)<input inputmode="text" data-lf="reps" data-k="${k}" value="${esc(e.reps.join(", "))}"></label>
          <label>RIR<input inputmode="numeric" data-lf="rir" data-k="${k}" value="${e.rir ?? ""}" placeholder="—"></label>
        </div></div>`).join("")}
      <button class="btn" data-save-log="${i}" style="margin-top:14px">Salvar correção</button>
      <button class="btn ghost danger-btn" data-del-log="${i}" style="margin-top:8px">Apagar este treino</button>
      <p class="small muted center">Ao salvar, o app refaz a indicação de carga (subir, manter ou reduzir) com os números corrigidos.</p>`);
  }
  function saveLog(i) {
    const l = S.logs[i], sheet = document.getElementById("sheet");
    const val = (f, k) => sheet.querySelector(`[data-lf="${f}"][data-k="${k}"]`).value;
    const upd = [];
    for (let k = 0; k < l.entries.length; k++) {
      const reps = val("reps", k).split(/[^0-9]+/).map(Number).filter((r) => r > 0);
      if (!reps.length) return alert(`Informe as repetições de ${l.entries[k].name} (ex.: 10, 10, 9).`);
      const rir = val("rir", k).trim();
      upd.push({ load: num(val("load", k)), reps, rir: rir === "" ? null : Math.max(0, Math.min(5, Number(rir))) });
    }
    const date = document.getElementById("log-date").value;
    if (date) l.date = date;
    l.entries.forEach((e, k) => Object.assign(e, upd[k]));
    S.logs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    for (const e of l.entries) PT.recomputeExercise(S.plan, S.logs, e.exId);
    save(); closeDemo(); render();
  }
  function deleteLog(i) {
    if (!confirm("Apagar este treino do histórico? A carga indicada volta ao que era antes dele.")) return;
    const [l] = S.logs.splice(i, 1);
    for (const e of l.entries) PT.recomputeExercise(S.plan, S.logs, e.exId, e.load);
    lastResult = null;
    save(); closeDemo(); render();
  }
  const deloadSets = (n) => Math.max(1, Math.ceil(n / 2));
  const setsOf = (ex) => (inDeload() ? deloadSets(ex.sets) : ex.sets);
  const findEx = (id) => S.plan.days.flatMap((d) => d.exercises).find((e) => e.id === id);
  const weightKg = () => num(S.plan?.profile?.weightKg);

  function nextDayIndex() {
    if (!S.logs.length) return 0;
    return (S.logs[S.logs.length - 1].dayIndex + 1) % S.plan.days.length;
  }

  // ----------------------------- telas ---------------------------------
  function render() {
    document.body.classList.toggle("wizard", !!wiz || !S.plan);
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    if (wiz) viewWizard();
    else ({ treino: viewTreino, programa: viewPrograma, progresso: viewProgresso, ajustes: viewAjustes })[tab]();
    window.scrollTo(0, 0);
  }
  const head = (title, eyebrow) => `<header class="page-head">${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ""}<h1>${esc(title)}</h1></header>`;

  function viewWelcome() {
    $app.innerHTML = `<section class="welcome">
      <div class="logo">${ic("dumbbell")}</div>
      <h1>Seu personal trainer de bolso</h1>
      <p class="muted">Um programa de musculação montado para você, com carga, progressão e técnica — tudo baseado em estudos científicos.</p>
      <ul class="features">
        <li>${ic("target")}<div><b>Programa sob medida</b><span>Pelo seu objetivo, corpo, experiência e rotina</span></div></li>
        <li>${ic("up")}<div><b>Progressão automática</b><span>O app diz quando subir, manter ou reduzir a carga</span></div></li>
        <li>${ic("hand")}<div><b>Execução e pegada</b><span>Demonstração e onde pegar em cada exercício</span></div></li>
      </ul>
      <button class="btn" id="wiz-start">Começar avaliação</button>
      <p class="muted small center">Leva 1 minuto · Seus dados ficam só neste iPhone</p></section>`;
  }

  // ---------------------------- questionário ----------------------------
  const STEPS = ["sex", "body", "goal", "experience", "days", "minutes", "equipment"];
  function option(field, val, title, sub, icon) {
    const on = String(wiz.p[field]) === String(val);
    return `<button class="opt ${on ? "on" : ""}" data-field="${field}" data-v="${val}" aria-pressed="${on}">
      ${icon ? `<span class="opt-ic">${ic(icon)}</span>` : ""}
      <span class="opt-txt"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span>
      <span class="radio">${on ? ic("check") : ""}</span></button>`;
  }
  function viewWizard() {
    const step = STEPS[wiz.step], p = wiz.p;
    let q = "", sub = "", body = "";
    if (step === "sex") {
      q = "Qual é o seu gênero?"; sub = "Usado para ajustar descansos e explicar seu programa com base nos estudos.";
      body = option("sex", "m", "Masculino", "", "user") + option("sex", "f", "Feminino", "", "user");
    } else if (step === "body") {
      q = "Altura e peso"; sub = "Com isso calculo seu IMC, adapto exercícios com o peso do corpo e estimo a carga que você move.";
      const bm = PT.bodyMetrics(p);
      body = `<div class="metric-inputs">
        <label class="metric"><span>Altura</span><div><input id="h" inputmode="numeric" pattern="[0-9]*" placeholder="175" value="${esc(p.heightCm ?? "")}"><em>cm</em></div></label>
        <label class="metric"><span>Peso</span><div><input id="w" inputmode="decimal" placeholder="75" value="${esc(p.weightKg ?? "")}"><em>kg</em></div></label></div>
        <div class="bmi" id="bmi">${bmiHtml(bm)}</div>`;
    } else if (step === "goal") {
      q = "Qual é o seu objetivo principal?";
      body = Object.entries(GOALS).map(([k, [t, s, i]]) => option("goal", k, t, s, i)).join("");
    } else if (step === "experience") {
      q = "Há quanto tempo você treina?"; sub = "Define o volume inicial e quando usar técnicas avançadas.";
      body = Object.entries(EXP).map(([k, [t, s]]) => option("experience", k, t, s, "calendar")).join("");
    } else if (step === "days") {
      q = "Quantos dias por semana?"; sub = "Cada músculo é treinado pelo menos 2x por semana (Schoenfeld et al., 2016).";
      body = `<div class="num-grid">${[2, 3, 4, 5, 6].map((d) => `<button class="num ${Number(p.days) === d ? "on" : ""}" data-field="days" data-v="${d}">${d}</button>`).join("")}</div>
        ${p.days ? `<div class="hint center">Divisão: <b>${SPLIT[p.days]}</b></div>` : ""}`;
    } else if (step === "minutes") {
      q = "Quanto tempo por treino?"; sub = "Se o tempo não importa, escolha Sem limite: o programa prioriza o melhor estímulo. Com tempo curto (até 50 min), o app usa supersets para manter o volume.";
      body = option("minutes", 0, "Sem limite", "O melhor treino possível: volume ideal, descanso completo, sem cortar nada pelo tempo", "star") +
        [[40, "40 minutos"], [50, "50 minutos"], [60, "1 hora"], [75, "1h15"], [90, "1h30"]].map(([v, l]) => option("minutes", v, l, "", "clock")).join("");
    } else if (step === "equipment") {
      q = "Onde você vai treinar?";
      body = Object.entries(EQUIP).map(([k, [t, s, i]]) => option("equipment", k, t, s, i)).join("");
    }
    const last = wiz.step === STEPS.length - 1;
    $app.innerHTML = `<div class="wiz">
      <div class="wiz-top"><button class="icon-btn" id="wiz-back" aria-label="Voltar">${ic("back")}</button>
        <div class="wiz-prog"><i style="width:${((wiz.step + 1) / STEPS.length) * 100}%"></i></div>
        <span class="muted small">${wiz.step + 1}/${STEPS.length}</span></div>
      <h1 class="wiz-q">${esc(q)}</h1>${sub ? `<p class="muted">${esc(sub)}</p>` : ""}
      <div class="wiz-body">${body}</div>
      <button class="btn wiz-next" id="wiz-next" ${stepValid() ? "" : "disabled"}>${last ? (S.plan ? "Gerar novo programa" : "Criar meu programa") : "Continuar"}</button>
    </div>`;
  }
  function bmiHtml(bm) {
    if (!bm) return `<span class="muted small">Preencha para ver seu IMC.</span>`;
    const pos = Math.min(100, Math.max(0, ((bm.bmi - 15) / 25) * 100));
    return `<div class="row between"><span>IMC <b>${String(bm.bmi).replace(".", ",")}</b></span><span class="muted small">${esc(bm.cls)}</span></div>
      <div class="bmi-bar"><i style="left:${pos}%"></i></div>
      <div class="bmi-scale"><span>18,5</span><span>25</span><span>30</span><span>35</span></div>`;
  }
  function stepValid() {
    const s = STEPS[wiz.step], p = wiz.p;
    if (s === "body") return !!PT.bodyMetrics(p);
    return p[s] != null && p[s] !== "";
  }
  function wizStart() {
    const old = S.plan?.profile || {};
    wiz = { step: 0, p: { ...old } };
    render();
  }

  // ---- Treino do dia ----
  function viewTreino() {
    if (!S.plan) return viewWelcome();
    if (lastResult) return viewResultado();
    const di = S.draft?.dayIndex ?? nextDayIndex();
    const day = S.plan.days[di];
    const draft = S.draft && S.draft.dayIndex === di ? S.draft : { dayIndex: di, entries: {} };
    S.draft = draft;
    const wkg = weightKg();

    const chips = S.plan.days.map((d, i) =>
      `<button class="chip ${i === di ? "on" : ""}" data-day="${i}">${esc(d.name)}</button>`).join("");

    const warmed = new Set();
    const mi = meso();
    const cards = day.exercises.map((ex, idx) => {
      const showWu = ex.type === "compound" && !warmed.has(ex.muscle);
      if (ex.type === "compound") warmed.add(ex.muscle);
      const e = draft.entries[ex.id] || {};
      const sets = setsOf(ex);
      const loadVal = e.load ?? (ex.load ?? "");
      const useTech = !inDeload();
      const tech = useTech ? PT.activeTech(ex, manualDeload() ? null : meso()) : null;
      const pyr = tech === "piramide";
      const last = PT.exerciseHistory(S.logs, ex.id).slice(-1)[0];
      const m = MD.media(ex.name);
      const bwKg = PT.bodyweightLoad(ex.name, wkg);
      const doneN = (e.done || []).filter(Boolean).length;
      const rows = Array.from({ length: sets }, (_, i) => {
        const target = pyr && i > 0 ? `${ex.repMin + 2}-${ex.repMax + 2}` : `${ex.repMin}-${ex.repMax}`;
        const prev = last?.reps?.[i];
        const done = e.done?.[i];
        return `<div class="set-row ${done ? "done" : ""}">
          <span class="set-n">${pyr ? (i === 0 ? "TOP" : "B" + i) : i + 1}</span>
          <span class="set-prev">${prev != null ? `${last.load ? fmt(last.load) + " × " : ""}${prev}` : "—"}</span>
          <input inputmode="numeric" pattern="[0-9]*" placeholder="${target}" aria-label="Série ${i + 1}: repetições" data-ex="${esc(ex.id)}" data-set="${i}" value="${esc(e.reps?.[i] ?? "")}">
          <button class="set-check" data-check="${esc(ex.id)}" data-i="${i}" aria-label="Concluir série ${i + 1}" aria-pressed="${!!done}">${ic("check")}</button></div>`;
      }).join("");
      const rir = [0, 1, 2, 3, 4].map((v) =>
        `<button class="rir-b ${String(e.rir ?? "") === String(v) ? "on" : ""}" data-rir="${esc(ex.id)}" data-v="${v}">${v === 4 ? "4+" : v}</button>`).join("");
      return `<article class="card ex ${doneN >= sets ? "complete" : ""}" data-card="${esc(ex.id)}">
        <div class="ex-top">
          <button class="demo-btn" data-demo="${esc(ex.id)}" aria-label="Ver execução de ${esc(ex.name)}">${demo(ex.name, "thumb")}<span class="play">${ic("play")}</span></button>
          <div class="ex-title"><div class="eyebrow">${ex.superset ? esc(ex.superset) : idx + 1} · ${esc(ex.muscle)}</div><h3>${esc(ex.name)}</h3>
            ${useTech ? techTags(day, ex, tech) : ""}</div>
          <button class="icon-btn swap" data-swap="${esc(ex.id)}" aria-label="Trocar exercício">${ic("swap")}</button>
        </div>
        <div class="presc">
          <span>${ic("target")}${pyr ? `1 top ${ex.repMin}-${ex.repMax} + ${sets - 1} back-off` : `${sets} × ${ex.repMin}-${ex.repMax}`}</span>
          <span>${ic("flame")}RIR ${rirOf(ex)}</span>
          <button class="presc-rest" data-rest="${ex.rest}" aria-label="Iniciar descanso">${ic("timer")}${mmss(ex.rest)}</button>
        </div>
        ${m?.grip ? `<button class="grip-line" data-demo="${esc(ex.id)}">${ic("hand")}<span><b>Pegada:</b> ${esc(firstSentence(m.grip.t))}${window.SETUP?.info(ex.name) ? `<br><b>Ajuste:</b> ${esc(SETUP.info(ex.name).set[0])}` : ""}</span><span class="more">Ver posição</span></button>` : ""}
        ${ex.load == null && !last ? `<div class="hint">Carga ainda não definida. <button class="link" data-calc="${esc(ex.id)}">Calcular carga</button></div>` : ""}
        <div class="load-row">
          <span class="lbl">Carga</span>
          <button class="step" data-step="${esc(ex.id)}" data-d="-1" aria-label="Diminuir carga">${ic("minus")}</button>
          <div class="load-in"><input inputmode="decimal" data-load="${esc(ex.id)}" value="${esc(loadVal)}" placeholder="0" aria-label="Carga em kg"><em>kg</em></div>
          <button class="step" data-step="${esc(ex.id)}" data-d="1" aria-label="Aumentar carga">${ic("plus")}</button>
        </div>
        ${showWu ? `<div class="wu" data-wu="${esc(ex.id)}">${wuHtml(ex, loadVal)}</div>` : ""}
        ${bwKg ? `<div class="bw small muted">Só com o peso do corpo você move ≈ <b>${bwKg} kg</b> (Ebben et al., 2011).</div>` : ""}
        ${useTech ? techHint(day, ex, loadVal, tech) : ""}
        <div class="sets-table">
          <div class="set-head"><span>Série</span><span>Anterior</span><span>Reps</span><span></span></div>${rows}
        </div>
        ${TECH_EXTRA[tech] ? `
          <div class="extra-row"><span class="small">${TECH_EXTRA[tech]}</span>
          <input inputmode="numeric" pattern="[0-9]*" data-extra="${esc(ex.id)}" value="${esc(e.extra ?? "")}" placeholder="+reps"></div>` : ""}
        <div class="rir-row"><span class="small">Reps que sobraram na última série</span><div class="rir-seg">${rir}</div></div>
      </article>`;
    }).join("");

    const totalSets = day.exercises.reduce((a, ex) => a + setsOf(ex), 0);
    const estMin = Math.round(day.exercises.reduce((a, ex) => a + setsOf(ex) * (ex.rest + 45), 0) / 60);
    const dateStr = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    $app.innerHTML = `
      ${head("Treino", dateStr)}
      <div class="chips">${chips}</div>
      ${manualDeload() ? `<div class="banner">Semana de deload até ${dateBR(S.deloadUntil)}: metade das séries, mesmas cargas, sem técnicas avançadas.</div>`
        : mi?.deload ? `<div class="banner">Deload automático — fim do ciclo ${mi.cycle}: metade das séries, mesmas cargas, sem técnicas. Recuperar agora rende mais no próximo ciclo (Bell et al., 2023).</div>` : ""}
      <section class="hero">
        <div class="hero-main"><div><div class="hero-lbl">Treino de hoje</div><div class="hero-title">${esc(day.name)}</div>
          <div class="hero-sub">${day.exercises.length} exercícios · ${totalSets} séries · ~${estMin} min</div>
          ${mi && !manualDeload() ? `<div class="hero-pill">Ciclo ${mi.cycle} · semana ${mi.week}/${mi.total} · ${mi.phase}</div>` : ""}</div>
          <div class="ring" id="ring">${ringSvg(0, totalSets)}</div></div>
      </section>
      ${cards}
      <button class="btn" id="finish" style="margin-top:16px">${ic("check")} Finalizar treino</button>
      <p class="muted small center">Preencha só os exercícios que fez. Marque ✓ em cada série para iniciar o descanso.</p>`;
    updateRing();
  }
  function ringSvg(done, total) {
    const r = 26, c = 2 * Math.PI * r, f = total ? done / total : 0;
    return `<svg viewBox="0 0 64 64" aria-label="${done} de ${total} séries"><circle cx="32" cy="32" r="${r}" class="ring-bg"/>
      <circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}"/></svg>
      <div class="ring-txt"><b>${done}</b><span>/${total}</span></div>`;
  }
  function updateRing() {
    if (!S.draft) return;
    const day = S.plan.days[S.draft.dayIndex];
    let done = 0, total = 0;
    for (const ex of day.exercises) {
      const n = setsOf(ex); total += n;
      done += (S.draft.entries[ex.id]?.done || []).slice(0, n).filter(Boolean).length;
    }
    const el = document.getElementById("ring"); if (el) el.innerHTML = ringSvg(done, total);
  }

  function finishWorkout() {
    const di = S.draft.dayIndex;
    const day = S.plan.days[di];
    const entries = [];
    const wkg = weightKg();
    for (const ex of day.exercises) {
      const e = S.draft.entries[ex.id];
      if (!e || !e.reps || !e.reps.some((r) => r > 0)) continue;
      const loadKg = num(e.load ?? ex.load ?? 0);
      const reps = e.reps.map(Number).filter((r) => r > 0);
      const rir = e.rir === "" || e.rir == null ? null : Number(e.rir);
      const prev = PT.exerciseHistory(S.logs, ex.id).slice(-1)[0] || null;
      let dec;
      if (inDeload()) dec = { action: "manter", next: loadKg, msg: "Deload: carga mantida, sem progressão nesta semana." };
      const tech = inDeload() ? null : PT.activeTech(ex, manualDeload() ? null : meso());
      if (!inDeload()) dec = PT.progression({ ...ex, technique: tech, rir: rirOf(ex) }, loadKg, reps, rir, prev);
      ex.load = dec.next;
      const extra = Number(e.extra) > 0 ? Number(e.extra) : null;
      const eff = !loadKg ? PT.bodyweightLoad(ex.name, wkg) : null;
      const entry = { exId: ex.id, name: ex.name, load: loadKg, reps, rir, decision: dec.action, next: dec.next, msg: dec.msg, tech, extra };
      if (eff) entry.eff = eff;
      if (!inDeload()) {
        const note = PT.adaptTechnique(ex, [...PT.exerciseHistory(S.logs, ex.id), entry], dec.action);
        if (note) entry.note = note;
      }
      entries.push(entry);
    }
    if (!entries.length) return alert("Preencha as repetições de pelo menos um exercício.");
    for (const en of entries) { const pr = PT.newRecords(en, S.logs); if (pr.length) en.prs = pr; }
    const log = { date: PT.today(), dayIndex: di, dayName: day.name, entries };
    if (S.draft.startedAt) {
      const min = Math.round((Date.now() - S.draft.startedAt) / 60000) + 3; // + ~3 min até a 1ª série
      if (min >= 5 && min <= 240) log.durationMin = min;
    }
    S.logs.push(log);
    S.draft = null;
    lastResult = { dayName: day.name, entries, durationMin: log.durationMin, planned: Math.round(PT.dayMinutes(day)) };
    save();
    render();
  }

  function viewResultado() {
    const r = lastResult;
    const icon = { aumentar: "up", manter: "swap", reduzir: "alert" };
    const word = { aumentar: "Subir", manter: "Manter", reduzir: "Reduzir" };
    const ups = r.entries.filter((e) => e.decision === "aumentar").length;
    const sets = r.entries.reduce((a, e) => a + e.reps.length, 0);
    const vol = r.entries.reduce((a, e) => a + (e.load || e.eff || 0) * e.reps.reduce((x, y) => x + y, 0), 0);
    const prs = r.entries.filter((e) => e.prs);
    $app.innerHTML = `${head("Treino concluído", r.dayName)}
      <section class="hero done-hero"><div class="trophy">${ic("star")}</div>
        <div class="hero-stats3"><div><b>${r.entries.length}</b><span>exercícios</span></div><div><b>${sets}</b><span>séries</span></div><div><b>${fmt(Math.round(vol))}</b><span>kg volume</span></div></div>
        ${ups ? `<div class="hero-sub">${ups} ${ups === 1 ? "exercício para subir" : "exercícios para subir"} a carga no próximo treino 🎉</div>` : ""}
        ${r.durationMin ? `<div class="hero-sub">${ic("clock")} Duração: ${r.durationMin} min</div>` : ""}</section>
      ${prs.length ? `<div class="card pr-card"><h3>🏆 ${prs.length === 1 ? "Novo recorde pessoal" : prs.length + " novos recordes pessoais"}</h3>
        ${prs.map((e) => `<div class="pr-row"><b>${esc(e.name)}</b>${e.prs.map((x) => `<span>${esc(x.txt)}</span>`).join("")}</div>`).join("")}</div>` : ""}
      <h2>Próximo treino</h2>
      ${r.entries.map((e) => `<div class="card result ${e.decision}">
        <div class="row between"><h3>${e.prs ? "🏆 " : ""}${esc(e.name)}</h3><span class="badge ${e.decision}">${ic(icon[e.decision])}${word[e.decision]}</span></div>
        <div class="meta">${e.load ? fmt(e.load) + " kg" : "corpo"} × ${e.reps.join(", ")}${e.extra ? ` + ${e.extra} (${TECH_SHORT[e.tech] || "extra"})` : ""}${e.rir != null ? ` · RIR ${e.rir}` : ""}</div>
        <div class="msg">${esc(e.msg)}</div>
        ${e.note ? `<div class="hint">${esc(e.note)}</div>` : ""}</div>`).join("")}
      <button class="btn" id="done" style="margin-top:14px">Concluir</button>`;
  }

  // ---- Programa ----
  function viewPrograma() {
    if (!S.plan) return viewWelcome();
    const vol = PT.weeklyVolume(S.plan);
    const p = S.plan.profile;
    const [gName, , gIc] = GOALS[p.goal] || GOALS.hipertrofia;
    const why = PT.planRationale(p, S.plan);
    $app.innerHTML = `${head("Programa", "Seu plano")}
      <section class="hero">
        <div class="hero-main"><div><div class="hero-lbl">Objetivo</div><div class="hero-title">${esc(gName)}</div>
        <div class="hero-sub">${esc(SPLIT[S.plan.days.length])}</div></div><div class="hero-ic">${ic(gIc)}</div></div>
        <div class="hero-stats3"><div><b>${S.plan.days.length}x</b><span>por semana</span></div><div><b>${Number(p.minutes) ? p.minutes : "Livre"}</b><span>${Number(p.minutes) ? "min/treino" : "duração"}</span></div><div><b>${esc({ iniciante: "Inic.", intermediario: "Interm.", avancado: "Avanç." }[p.experience] || "—")}</b><span>nível</span></div></div>
      </section>
      ${(S.plan.libVersion || 1) < 2 ? `<div class="card upd"><h3>${ic("star")} Programa novo disponível</h3>
        <p class="small">Agora com 85 exercícios, variação entre os treinos A e B e volume semanal ajustado ao seu tempo. Seu histórico e as cargas dos exercícios que continuarem são mantidos.</p>
        <button class="btn" id="wiz-start" style="margin-top:10px">Atualizar meu programa</button></div>` : ""}
      ${why.length ? `<h2>Feito para você</h2><div class="card list">${why.map((w) => `<div class="li">${ic("info")}<div><b>${esc(w.t)}</b><p class="small">${esc(w.d)}</p><p class="ref">${esc(w.r)}</p></div></div>`).join("")}</div>` : ""}
      <div class="card"><h3>${ic("up")} Como progredir</h3><p class="small">${esc(S.plan.method)}</p></div>
      ${S.plan.days.map((d) => `<h2>${esc(d.name)} <span class="muted small">· ${d.exercises.length} exercícios</span></h2><div class="card list">
        ${d.exercises.map((ex) => `<div class="prog-ex">
          <button class="demo-btn" data-demo="${esc(ex.id)}" aria-label="Ver execução de ${esc(ex.name)}">${demo(ex.name, "thumb sm")}</button>
          <div class="prog-body"><div class="row between"><b>${esc(ex.name)}</b>
            <span class="load-tag">${ex.load == null ? `<button class="link" data-calc="${esc(ex.id)}">definir</button>` : ex.load ? fmt(ex.load) + " kg" : "corpo"}</span></div>
            <div class="meta">${ex.sets} × ${ex.repMin}-${ex.repMax} · RIR ${ex.rir} · ${mmss(ex.rest)}</div>
            ${techTags(d, ex)}
            ${ex.technique && ex.techWhy && ex.techReason !== "manual" ? `<p class="why-sm">${esc(ex.techWhy)}</p>` : ""}
            <div class="row prog-actions"><label class="tech-sel">Técnica <select class="mini" data-tech="${esc(ex.id)}">${techOptions(ex)}</select></label>
            <button class="link small" data-swap="${esc(ex.id)}">${ic("swap")} Trocar</button></div></div></div>`).join("")}
      </div>`).join("")}
      ${techExplainer()}
      <h2>Volume semanal por músculo</h2>
      <div class="card">${Object.entries(vol).map(([m, v]) => `<div class="vol">
        <div class="row between small"><span>${esc(m)}</span><span class="muted">${fmt(v)} séries</span></div>
        <div class="bar"><i style="width:${Math.min(100, (v / 20) * 100)}%"></i><b style="left:50%"></b></div></div>`).join("")}
        <p class="ref">Linha tracejada = 10 séries. Conta 1 por série direta e 0,5 quando o músculo ajuda (ex.: tríceps no supino). Faixa com mais ganho: 10-20/semana (Schoenfeld et al., 2017; Pelland et al., 2024).</p></div>
      ${mesoCard()}`;
  }

  function mesoCard() {
    const mi = meso(); if (!mi) return "";
    const lbl = (w) => (w === mi.total ? "Deload" : w === 1 ? "Adapt." : w === mi.acc ? "Pico" : "Acúm.");
    const rir = (w) => (w === mi.total ? "3-4" : w === 1 ? "+1" : w === mi.acc ? "−1" : "alvo");
    return `<h2>Ciclo de treino</h2><div class="card">
      <div class="meso" style="grid-template-columns:repeat(${mi.total},1fr)">${Array.from({ length: mi.total }, (_, k) => k + 1).map((w) =>
        `<div class="mw ${w === mi.week && !manualDeload() ? "on" : ""} ${w === mi.total ? "dl" : ""}"><b>${w === mi.total ? "D" : w}</b><span>${lbl(w)}</span><em>RIR ${rir(w)}</em></div>`).join("")}</div>
      <p class="small">Blocos de ${mi.acc} semanas com esforço crescente — a cada semana sobram menos repetições (RIR) — seguidos de 1 semana de <b>deload automático</b>: metade das séries, mesma carga. Depois o ciclo recomeça a partir das cargas novas.</p>
      <p class="ref">Zourdos et al. (2016); Helms et al. (2016); Bell et al. (2023), Sports Med Open</p>
      ${manualDeload() ? `<button class="btn ghost" id="deload-off" style="margin-top:10px">Encerrar deload</button>`
        : mi.deload ? `<button class="btn ghost" id="meso-reset" style="margin-top:10px">Pular deload e começar novo ciclo</button>`
        : `<button class="btn ghost" id="deload-on" style="margin-top:10px">Antecipar deload (estou cansado)</button>`}</div>`;
  }

  function techOptions(ex) {
    const opts = [["", "Normal"], ...PT.techOptionsFor(ex).map((k) => [k, T[k].name])];
    const cur = ex.technique || "";
    return opts.map(([v, l]) => `<option value="${v}" ${v === cur ? "selected" : ""}>${esc(l)}${v && v === cur && ex.techReason !== "manual" ? " (auto)" : ""}</option>`).join("");
  }
  function techExplainer() {
    const used = new Map();
    for (const d of S.plan.days) for (const e of d.exercises) {
      if (e.technique) { if (!used.has(e.technique)) used.set(e.technique, []); used.get(e.technique).push(e.name); }
      if (e.superset) { if (!used.has("superset")) used.set("superset", []); used.get("superset").push(e.name); }
    }
    if (used.has("piramide")) used.set("cluster", ["semanas de pico, no lugar do top set"]);
    const exp = S.plan.profile.experience;
    const intro = `<p class="small">Cada técnica só entra onde os estudos mostram benefício para aquele exercício e para o seu perfil. Com o mesmo volume, nenhuma técnica gera mais músculo que séries normais (Angleri et al., 2017; Krzysztofik et al., 2019); elas servem para <b>economizar tempo</b>, <b>dar estímulo extra a um músculo atrasado</b>, <b>treinar a força máxima</b> ou <b>progredir sem carga extra</b>.</p>
      <p class="small">${exp === "iniciante" ? "Como iniciante, você ainda progride só com séries normais, que geram menos fadiga e deixam aprender a técnica (ACSM, 2009). Técnicas de intensidade entram quando você virar intermediário." : `No seu nível: até ${exp === "avancado" ? "2 técnicas" : "1 técnica"} de intensidade por treino, em músculos diferentes. Elas saem na semana de adaptação e no deload, para controlar a fadiga.`}</p>`;
    const cards = [...used].map(([k, names]) => `<div class="tech-card"><p><b>${T[k].icon} ${esc(T[k].name)}</b> <span class="ev ev-${T[k].ev}">${EV[T[k].ev]}</span></p>
      <p class="small"><b>Onde:</b> ${esc([...new Set(names)].join(", "))}</p><p class="small">${esc(T[k].how)}</p><p class="ref">${esc(T[k].why)}</p></div>`).join("");
    return `<h2>Técnicas avançadas</h2><div class="card">${intro}${cards ? `<hr>${cards}` : ""}
      <details style="margin-top:10px"><summary class="small"><b>Técnicas que o app não usa, e por quê</b></summary>
      <ul class="refs">${PT.EXCLUDED.map(([n, w]) => `<li><b>${esc(n)}:</b> ${esc(w)}</li>`).join("")}</ul></details></div>`;
  }

  // ---- Progresso ----
  function recordsCard() {
    const recs = PT.personalRecords(S.logs);
    const names = Object.keys(recs);
    const rows = names.map((n) => {
      const r = recs[n], d = (r.e1rm || r.load || r.reps).date;
      const main = r.load ? `<b>${fmt(r.load.v)} kg</b> × ${r.load.reps}` : `<b>${r.reps.v} reps</b>`;
      return { n, d, html: `<div class="rec"><div><b>${esc(n)}</b><div class="meta">${main}${r.e1rm ? ` · 1RM est. ${fmt(r.e1rm.v)} kg` : ""}</div></div><span class="meta">${esc(dateBR(d))}</span></div>` };
    }).sort((a, b) => (a.d < b.d ? 1 : -1));
    if (!rows.length) return "";
    return `<h2>🏆 Recordes pessoais</h2><div class="card list">${rows.slice(0, 12).map((x) => x.html).join("")}
      <p class="ref">Maior carga e maior força estimada (1RM pela fórmula de Epley ajustada pelo RIR, só com séries de até 15 reps). O app detecta sozinho quando você bate um recorde.</p></div>`;
  }
  function durationCard() {
    const ds = PT.durationStats(S.logs, S.plan);
    if (!ds) return "";
    const free = !Number(S.plan.profile.minutes);
    return `<h2>Duração dos treinos</h2><div class="card"><div class="row between"><span>Média dos últimos ${ds.n}</span><b>${ds.avg} min</b></div>
      ${ds.planned ? `<div class="row between small muted"><span>Estimativa do programa</span><span>~${ds.planned} min</span></div>` : ""}
      <p class="small muted" style="margin-top:8px">${free ? "Você escolheu treinar sem limite de tempo: a duração é só informativa e nunca reduz o seu treino." : "Só informativo: o app nunca corta séries ou exercícios por causa da duração. Se o tempo não for problema, escolha \"Sem limite\" no perfil."}</p></div>`;
  }
  function viewProgresso() {
    if (!S.plan) return viewWelcome();
    const fb = PT.weeklyFeedback(S);
    const list = (arr) => arr.length ? `<ul class="clean">${arr.map((x) => `<li class="small">${esc(x)}</li>`).join("")}</ul>` : `<p class="muted small">Nada por aqui ainda.</p>`;
    const exs = S.plan.days.flatMap((d) => d.exercises).filter((ex) => PT.exerciseHistory(S.logs, ex.id).length);
    const week = S.logs.filter((l) => PT.daysBetween(l.date, PT.today()) < 7);
    const sets7 = week.reduce((a, l) => a + l.entries.reduce((b, e) => b + e.reps.length, 0), 0);
    const vol7 = week.reduce((a, l) => a + l.entries.reduce((b, e) => b + (e.load || e.eff || 0) * e.reps.reduce((x, y) => x + y, 0), 0), 0);
    $app.innerHTML = `${head("Progresso", "Últimos 7 dias")}
      <div class="tiles">
        <div class="tile">${ic("calendar")}<b>${fb.sessions ?? 0}<small>/${fb.planned ?? 0}</small></b><span>treinos</span></div>
        <div class="tile">${ic("dumbbell")}<b>${sets7}</b><span>séries</span></div>
        <div class="tile">${ic("scale")}<b>${fmt(Math.round(vol7 / 100) / 10)}<small>t</small></b><span>volume</span></div>
      </div>
      <p class="muted small">${S.logs.length} ${S.logs.length === 1 ? "treino registrado" : "treinos registrados"} · ${fb.weeksSinceDeload ?? 0} semanas desde o último deload</p>
      <div class="card fb good"><h3>${ic("check")} O que foi bem</h3>${list(fb.good)}</div>
      <div class="card fb bad"><h3>${ic("alert")} O que atrapalha</h3>${list(fb.bad)}</div>
      <div class="card fb todo"><h3>${ic("target")} Para esta semana</h3>${list(fb.todo)}</div>
      ${recordsCard()}
      ${durationCard()}
      <h2>Histórico</h2>
      ${S.logs.length ? `<div class="card list">${S.logs.map((l, i) => [l, i]).reverse().slice(0, 30).map(([l, i]) => `<div class="hist">
        <div><b>${esc(l.dayName)}</b><div class="meta">${esc(dateBR(l.date))} · ${l.entries.length} exercícios · ${l.entries.reduce((a, e) => a + e.reps.length, 0)} séries${l.durationMin ? ` · ${l.durationMin} min` : ""}${l.entries.some((e) => e.prs) ? " · 🏆" : ""}</div></div>
        <button class="btn small ghost" data-log="${i}">Editar</button></div>`).join("")}</div>` : `<p class="muted small">Nenhum treino registrado ainda.</p>`}
      <h2>Evolução por exercício</h2>
      ${exs.length ? exs.map((ex) => {
        const h = PT.exerciseHistory(S.logs, ex.id);
        const pts = h.map((x) => Math.max(...x.reps.map((r) => PT.e1rm(x.load || x.eff || 0, r, x.rir))));
        const last = h[h.length - 1];
        const gain = pts.length > 1 && pts[0] > 0 ? Math.round(((pts[pts.length - 1] - pts[0]) / pts[0]) * 100) : null;
        return `<div class="card"><div class="row between"><b>${esc(ex.name)}</b>
          ${gain != null ? `<span class="badge ${gain >= 0 ? "aumentar" : "reduzir"}">${gain >= 0 ? "+" : ""}${gain}%</span>` : `<span class="muted small">${h.length} sessão</span>`}</div>
          <div class="meta">Último: ${last.load ? fmt(last.load) + " kg" : "corpo"} × ${last.reps.join(", ")} · próximo: ${ex.load ? fmt(ex.load) + " kg" : "—"}</div>
          ${pts.length > 1 && pts[0] > 0 ? spark(pts) + `<div class="ref">1RM estimado: ${fmt(Math.round(pts[0]))} → ${fmt(Math.round(pts[pts.length - 1]))} kg · ${h.length} sessões</div>` : ""}
        </div>`;
      }).join("") : `<div class="card empty">${ic("up", "big")}<p class="muted">Registre treinos para ver sua evolução.</p></div>`}`;
  }

  function spark(vals) {
    const w = 300, h = 56, min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    const xy = vals.map((v, i) => [(i / (vals.length - 1)) * (w - 8) + 4, h - 6 - ((v - min) / span) * (h - 14)]);
    const line = xy.map((p) => p.join(",")).join(" ");
    const area = `M${xy[0][0]},${h} L${xy.map((p) => p.join(",")).join(" L")} L${xy[xy.length - 1][0]},${h} Z`;
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${area}" fill="var(--accent)" opacity=".12"/>
      <polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }

  // ---- Ajustes ----
  function viewAjustes() {
    if (!S.plan) return viewWelcome();
    const p = S.plan.profile;
    const bm = PT.bodyMetrics(p);
    const row = (icon, k, v) => `<div class="kv">${ic(icon)}<span>${k}</span><b>${esc(v)}</b></div>`;
    $app.innerHTML = `${head("Ajustes", "Perfil e dados")}
      <div class="card list">
        ${row("user", "Gênero", SEX[p.sex] || "—")}
        ${row("scale", "Altura · Peso", bm ? `${bm.heightCm} cm · ${fmt(bm.weightKg)} kg` : "—")}
        ${row("info", "IMC", bm ? `${String(bm.bmi).replace(".", ",")} (${bm.cls})` : "—")}
        ${row("target", "Objetivo", (GOALS[p.goal] || [])[0] || "—")}
        ${row("calendar", "Frequência", `${p.days}x/semana · ${Number(p.minutes) ? p.minutes + " min" : "sem limite de tempo"}`)}
        ${row("dumbbell", "Local", (EQUIP[p.equipment] || [])[0] || "—")}
        <button class="btn ghost" id="wiz-start" style="margin-top:12px">Editar perfil e refazer programa</button>
        ${bm ? "" : `<p class="hint">Responda altura, peso e gênero para o programa se adaptar ao seu corpo.</p>`}
      </div>
      <h2>Backup</h2><div class="card">
        <p class="small">Seus dados ficam só neste iPhone. Salve um backup de vez em quando (ex.: no app Arquivos ou iCloud).</p>
        <div class="row wrap" style="margin-top:10px"><button class="btn small" id="export">${ic("download")} Salvar backup</button>
        <label class="btn small ghost" style="margin:0">${ic("upload")} Restaurar<input type="file" id="import" accept="application/json,.json" hidden></label></div></div>
      <p class="small muted center" style="margin-top:14px">Versão do app: ${esc(window.APP_VERSION || "?")}</p>
      <h2>Base científica</h2>
      <div class="card"><details><summary>${ic("book")} Como o app decide</summary><ul class="refs">
        <li><b>Volume:</b> 10-20 séries/semana por músculo — Schoenfeld, Ogborn & Krieger (2017), J Sports Sci; Pelland et al. (2024).</li>
        <li><b>Frequência:</b> cada músculo ≥2x/semana — Schoenfeld et al. (2016), Sports Med.</li>
        <li><b>Repetições:</b> 6-30 reps perto da falha geram hipertrofia — Schoenfeld et al. (2017), JSCR; força pede 3-6 reps — Lopez et al. (2021), MSSE.</li>
        <li><b>RIR:</b> repetições em reserva para dosar o esforço — Zourdos et al. (2016), JSCR; Helms et al. (2016).</li>
        <li><b>Descanso:</b> 2-3 min nos compostos — Schoenfeld et al. (2016), JSCR.</li>
        <li><b>Progressão:</b> dupla progressão; +2-10% ao bater o topo da faixa — ACSM (2009), MSSE; regra 2-por-2 (NSCA).</li>
        <li><b>Carga inicial:</b> 1RM estimado por Epley a partir de uma série de teste.</li>
        <li><b>Homens e mulheres:</b> ganhos relativos semelhantes de força e hipertrofia — Roberts et al. (2020), JSCR; mulheres são menos fatigáveis entre séries — Hunter (2014), Acta Physiol.</li>
        <li><b>IMC e exercícios com peso do corpo:</b> ACSM — Donnelly et al. (2009), MSSE; carga da flexão de braço e variações — Ebben et al. (2011), JSCR.</li>
        <li><b>Atividade aeróbica:</b> 150-300 min/semana — OMS (2020).</li>
        <li><b>Pegada:</b> supino — Green & Comfort (2007); puxada — Signorile et al. (2002), Andersen et al. (2014); remada — Lehman et al. (2004); elevação lateral — Reinold et al. (2007); leg press — Da Silva et al. (2008).</li>
        <li><b>Deload:</b> a cada 4-8 semanas ou queda de desempenho — Bell et al. (2023), Sports Med Open.</li>
        <li><b>Técnicas avançadas:</b> revisão sistemática — Krzysztofik et al. (2019), IJERPH. Drop-set: Sødal et al. (2023), Sports Med Open; Fink et al. (2018), J Physiol Anthropol. Rest-pause: Prestes et al. (2019), JSCR. Pirâmide: Angleri et al. (2017), Eur J Appl Physiol. Superset antagonista: Robbins et al. (2010), JSCR; Weakley et al. (2017).</li>
        <li><b>Recuperação:</b> dormir &lt;6 h prejudica força e recuperação — Dattilo et al. (2011); Nedeltcheva et al. (2010).</li>
        <li><b>Imagens de execução:</b> free-exercise-db (domínio público), github.com/yuhonas/free-exercise-db.</li>
      </ul></details></div>
      <button class="link danger" id="wipe">Apagar todos os dados</button>`;
  }

  function generate(p) {
    if (S.plan && !confirm("Gerar um novo programa? O histórico continua salvo.")) return false;
    const old = S.plan;
    const plan = PT.generatePlan(p);
    if (old) {  // reaproveita cargas de exercícios com o mesmo nome
      const loads = {};
      for (const d of old.days) for (const e of d.exercises) if (e.load != null) loads[e.name] = e.load;
      for (const d of plan.days) for (const e of d.exercises) if (loads[e.name] != null) e.load = loads[e.name];
    }
    S.plan = plan; S.draft = null; lastResult = null;
    save(); return true;
  }

  // ---- Calcular carga ----
  function calcLoad(exId) {
    const ex = findEx(exId);
    if (!ex) return;
    const kg = prompt(`${ex.name}\n\nSérie de teste: qual carga (kg) você usou?\n(Escolha uma carga que aguente ~8-12 reps com 1-2 de sobra.)`);
    if (kg == null || kg === "") return;
    const reps = prompt("Quantas repetições conseguiu nessa série (até perto da falha)?");
    if (reps == null || reps === "") return;
    const target = Math.round((ex.repMin + ex.repMax) / 2);
    const w = PT.startingLoad(num(kg), Number(reps), target, ex.rir);
    for (const d of S.plan.days) for (const e of d.exercises) if (e.name === ex.name) e.load = w;
    save();
    alert(`Carga de trabalho: ${fmt(w)} kg para ${ex.repMin}-${ex.repMax} reps com RIR ${ex.rir}.`);
    render();
  }

  // ----------------------------- timer ---------------------------------
  let tEnd = 0, tTotal = 1, tInt = null, audio = null;
  const $timer = document.getElementById("timer"), $t = document.getElementById("timer-t"), $tr = document.getElementById("timer-ring");
  const RC = 2 * Math.PI * 20;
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
    $tr.style.strokeDashoffset = RC * (1 - left / tTotal);
    if (left <= 0) { clearInterval(tInt); tInt = null; $t.textContent = "Bora!"; beep(); setTimeout(stopTimer, 4000); }
  }
  function startTimer(sec) {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    tTotal = sec; tEnd = Date.now() + sec * 1000; $timer.classList.add("show");
    $tr.style.strokeDasharray = RC;
    clearInterval(tInt); tInt = setInterval(tick, 250); tick();
  }
  function stopTimer() { clearInterval(tInt); tInt = null; $timer.classList.remove("show"); }
  document.getElementById("timer-plus").onclick = () => { tEnd += 15000; tTotal += 15; if (!tInt) { tInt = setInterval(tick, 250); } tick(); };
  document.getElementById("timer-stop").onclick = stopTimer;

  // ----------------------------- eventos -------------------------------
  document.getElementById("tabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-tab]"); if (!b) return;
    tab = b.dataset.tab; if (tab !== "treino") lastResult = null; render();
  });

  function entryOf(id) {
    return (S.draft.entries[id] = S.draft.entries[id] || { reps: [] });
  }
  function toggleSet(btn) {
    const id = btn.dataset.check, i = Number(btn.dataset.i);
    const e = entryOf(id);
    const input = $app.querySelector(`input[data-ex="${CSS.escape(id)}"][data-set="${i}"]`);
    e.done = e.done || [];
    if (!e.done[i] && !(Number(e.reps?.[i]) > 0)) {
      input.focus(); input.classList.add("shake"); setTimeout(() => input.classList.remove("shake"), 400); return;
    }
    e.done[i] = !e.done[i];
    if (e.done[i] && S.draft && !S.draft.startedAt) S.draft.startedAt = Date.now();
    save();
    const row = btn.closest(".set-row"); row.classList.toggle("done", e.done[i]); btn.setAttribute("aria-pressed", e.done[i]);
    const ex = findEx(id);
    const card = btn.closest(".card.ex");
    card.classList.toggle("complete", e.done.slice(0, setsOf(ex)).filter(Boolean).length >= setsOf(ex));
    updateRing();
    if (e.done[i]) {
      if (navigator.vibrate) navigator.vibrate(15);
      startTimer(ex.rest);
    }
  }

  $app.addEventListener("click", (ev) => {
    const t = ev.target.closest("button, [data-go]"); if (!t) return;
    if (t.dataset.go) { tab = t.dataset.go; return render(); }
    if (t.id === "wiz-start") return wizStart();
    if (wiz) {
      if (t.dataset.field) {
        wiz.p[t.dataset.field] = ["days", "minutes"].includes(t.dataset.field) ? Number(t.dataset.v) : t.dataset.v;
        return viewWizard();
      }
      if (t.id === "wiz-back") { if (wiz.step === 0) { wiz = null; } else wiz.step--; return render(); }
      if (t.id === "wiz-next" && stepValid()) {
        if (wiz.step < STEPS.length - 1) { wiz.step++; return render(); }
        const p = wiz.p; p.heightCm = Number(p.heightCm); p.weightKg = num(p.weightKg);
        if (generate(p)) { wiz = null; tab = "programa"; render(); prefetchMedia(); }
      }
      return;
    }
    if (t.dataset.day != null) {
      const has = S.draft && Object.keys(S.draft.entries).length;
      if (has && !confirm("Trocar de treino? O que você preencheu neste será descartado.")) return;
      S.draft = { dayIndex: Number(t.dataset.day), entries: {} }; save(); return render();
    }
    if (t.dataset.check) return toggleSet(t);
    if (t.dataset.rest) return startTimer(Number(t.dataset.rest));
    if (t.dataset.demo) { const ex = findEx(t.dataset.demo); if (ex) return openDemo(ex); }
    if (t.dataset.swap) return openSwap(t.dataset.swap);
    if (t.dataset.log != null) return openLog(Number(t.dataset.log));
    if (t.dataset.calc) return calcLoad(t.dataset.calc);
    if (t.dataset.step) {
      const ex = findEx(t.dataset.step), e = entryOf(ex.id);
      const inc = ex.lower && ex.type === "compound" ? 2.5 : 1;
      const v = Math.max(0, Math.round((num(e.load ?? ex.load) + inc * Number(t.dataset.d)) * 10) / 10);
      e.load = String(v); save();
      const input = $app.querySelector(`[data-load="${CSS.escape(ex.id)}"]`); input.value = v;
      refreshLoadExtras(ex, v);
      return;
    }
    if (t.dataset.rir != null) {
      const e = entryOf(t.dataset.rir);
      e.rir = e.rir === t.dataset.v ? "" : t.dataset.v; save();
      t.parentElement.querySelectorAll(".rir-b").forEach((b) => b.classList.toggle("on", b.dataset.v === e.rir));
      return;
    }
    switch (t.id) {
      case "finish": return finishWorkout();
      case "done": lastResult = null; return render();
      case "deload-on":
        if (!confirm("Começar uma semana de deload agora? O próximo ciclo começa logo depois dela.")) return;
        S.deloadUntil = PT.addDays(PT.today(), 6); S.deloads.push(PT.today());
        S.plan.meso = { start: PT.addDays(PT.today(), 7) }; save(); return render();
      case "meso-reset":
        if (!confirm("Pular o deload e começar um novo ciclo hoje? Só recomendado se você está se sentindo bem recuperado.")) return;
        S.plan.meso = { start: PT.today() }; save(); return render();
      case "deload-off": S.deloadUntil = null; save(); return render();
      case "export": return exportData();
      case "wipe":
        if (confirm("Apagar programa e todo o histórico deste aparelho?") && confirm("Tem certeza? Não dá para desfazer sem backup.")) {
          localStorage.removeItem(KEY); S = BLANK(); tab = "ajustes"; render();
        }
    }
  });

  // salva o rascunho enquanto digita (não perde se fechar o app)
  $app.addEventListener("input", (ev) => {
    const el = ev.target;
    if (wiz) {
      if (el.id === "h") wiz.p.heightCm = el.value;
      if (el.id === "w") wiz.p.weightKg = el.value.replace(",", ".");
      const bmi = document.getElementById("bmi"); if (bmi) bmi.innerHTML = bmiHtml(PT.bodyMetrics(wiz.p));
      document.getElementById("wiz-next").disabled = !stepValid();
      return;
    }
    if (!S.draft) return;
    const id = el.dataset.ex || el.dataset.load || el.dataset.extra; if (!id) return;
    const e = entryOf(id);
    if (el.dataset.set != null) e.reps[Number(el.dataset.set)] = el.value === "" ? null : Number(el.value);
    else if (el.dataset.load != null) {
      e.load = el.value;
      const ex = findEx(id);
      if (ex) refreshLoadExtras(ex, el.value);
    }
    else if (el.dataset.extra != null) e.extra = el.value;
    save();
  });
  $app.addEventListener("change", (ev) => {
    if (ev.target.dataset.tech != null) {
      const id = ev.target.dataset.tech;
      for (const d of S.plan.days) for (const ex of d.exercises) if (ex.id === id) {
        ex.technique = ev.target.value || null; ex.techReason = ex.technique ? "manual" : null; ex.techWhy = null;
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
      S = Object.assign(BLANK(), data);
      save(); tab = "treino"; render(); alert("Backup restaurado.");
    }).catch((e) => alert("Não consegui ler o backup: " + e.message));
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => reg.update()).catch(() => {});
    // quando uma versão nova assume, recarrega uma vez para usar os arquivos novos
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true; location.reload();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {});
    });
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
