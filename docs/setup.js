/* Boneco de posição inicial + ajustes de equipamento para cada exercício.
 * Desenho vetorial (perfil, olhando para a direita) gerado a partir de ângulos
 * das articulações. Ângulos em graus, 0 = direita, 90 = para cima.
 */
(function (root) {
  const D = Math.PI / 180, GROUND = 186;
  const L = { T: 50, HEAD: 66, TH: 42, SH: 42, UA: 30, FA: 28, FOOT: 13 };
  const P = (p, a, l) => [p[0] + l * Math.cos(a * D), p[1] - l * Math.sin(a * D)];
  const r1 = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
  const line = (a, b, c) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="${c}"/>`;
  const poly = (ps, c) => `<polyline points="${ps.map(pt).join(" ")}" class="${c}"/>`;

  function joints(o) {
    const j = { hip: o.hip };
    j.s = P(o.hip, o.t, L.T);
    j.head = P(o.hip, o.hd ?? o.t, L.HEAD);
    j.kn = P(o.hip, o.th, L.TH); j.an = P(j.kn, o.sh, L.SH); j.toe = P(j.an, o.f ?? 0, L.FOOT);
    j.el = P(j.s, o.ua, L.UA); j.ha = P(j.el, o.fa, L.FA);
    if (o.th2 != null) { j.kn2 = P(o.hip, o.th2, L.TH); j.an2 = P(j.kn2, o.sh2, L.SH); j.toe2 = P(j.an2, o.f2 ?? 0, L.FOOT); }
    if (o.ua2 != null) { j.el2 = P(j.s, o.ua2, L.UA); j.ha2 = P(j.el2, o.fa2, L.FA); }
    return j;
  }

  // ---------------- equipamento ----------------
  const E = {
    // almofada paralela a um segmento, deslocada para baixo do corpo
    pad(a, b, off = 7) {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len, ny = dx / len; if (ny < 0) { nx = -nx; ny = -ny; }
      return line([a[0] + nx * off, a[1] + ny * off], [b[0] + nx * off, b[1] + ny * off], "fx-pad");
    },
    bench(x1, x2, y) { return `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="7" rx="3.5" class="fx-eqf"/>` + line([x1 + 8, y + 7], [x1 + 8, GROUND], "fx-eq") + line([x2 - 8, y + 7], [x2 - 8, GROUND], "fx-eq"); },
    box(x1, x2, top) { return `<rect x="${x1}" y="${top}" width="${x2 - x1}" height="${GROUND - top}" rx="4" class="fx-eqf"/>`; },
    leg(p) { return line(p, [p[0], GROUND], "fx-eq"); },
    plate(p, r = 15) { return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="fx-plate"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r * 0.55}" class="fx-plin"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.8" class="fx-dot"/>`; },
    db(p) { const x = r1(p[0]), y = r1(p[1]); return `<rect x="${x - 9}" y="${y - 2}" width="18" height="4" rx="2" class="fx-dbh"/><rect x="${x - 12}" y="${y - 6}" width="6" height="12" rx="2" class="fx-plate"/><rect x="${x + 6}" y="${y - 6}" width="6" height="12" rx="2" class="fx-plate"/>`; },
    roller(p) { return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="6.5" class="fx-roll"/>`; },
    handle(p) { return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="4" class="fx-dot"/>`; },
    column(x, py) { return `<rect x="${x - 6}" y="10" width="12" height="${GROUND - 10}" rx="3" class="fx-eqf"/><circle cx="${x}" cy="${py}" r="6" class="fx-roll"/>`; },
    cable(a, b) { return line(a, b, "fx-cable"); },
    band(a, b) { const mx = (a[0] + b[0]) / 2 + 8, my = (a[1] + b[1]) / 2; return `<path d="M${pt(a)} Q${r1(mx)} ${r1(my)} ${pt(b)}" class="fx-band"/>`; },
    bar(p, post) { return (post != null ? line([post, GROUND], [post, p[1]], "fx-eq") + line([post, p[1]], p, "fx-eq") : "") + `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="4.5" class="fx-barx"/>`; },
    arc(c, a1, a2, label, r = 26) {
      const p1 = P(c, a1, r), p2 = P(c, a2, r), lp = P(c, (a1 + a2) / 2, r + 13);
      return `<path d="M${pt(p1)} A${r} ${r} 0 0 0 ${pt(p2)}" class="fx-arc"/><text x="${r1(lp[0])}" y="${r1(lp[1]) + 4}" class="fx-ang">${label}</text>`;
    },
  };
  const lbl = (x, y, t, anchor = "middle") => `<text x="${x}" y="${y}" class="fx-lbl" text-anchor="${anchor}">${t}</text>`;

  // ---------------- poses base ----------------
  const STAND = { hip: [150, 98], t: 90, th: -90, sh: -90, f: 0 };
  const SEAT = { hip: [150, 140], t: 92, th: 0, sh: -90, f: 0 };
  const KNEEL = { hip: [150, 140], t: 90, th: -90, sh: 180, f: 150 };
  const A = {
    side: { ua: -90, fa: -90 }, thigh: { ua: -78, fa: -70 }, curl: { ua: -88, fa: -80 },
    press: { ua: -35, fa: 95 }, chest: { ua: -70, fa: 80 }, fwd: { ua: 0, fa: 0 }, up: { ua: 90, fa: 90 },
    back: { ua: -125, fa: 50 }, ohtri: { ua: 100, fa: -115 }, push: { ua: -95, fa: 5 }, hips: { ua: -115, fa: 35 },
  };
  // flexões: corpo reto, cabeça à esquerda
  const PUSH = { prone: 1, hip: [178, 141], t: 160, th: -20, sh: -20, f: -70, ua: -90, fa: -90 };
  const PUSH_INC = { prone: 1, hip: [168, 120], t: 136, th: -44, sh: -44, f: -60, ua: -90, fa: -90 };
  const PUSH_DEC = { prone: 1, hip: [160, 126], t: 182, th: 2, sh: 2, f: -80, ua: -95, fa: -85 };
  // deitado no banco reto (cabeça à esquerda)
  const BENCH = { hip: [170, 132], t: 180, th: -8, sh: -95, f: 0, ...A.up };
  const incl = (ang, extra = {}) => ({ hip: [170, 136], t: 180 - ang, th: -8, sh: -95, f: 0, ...A.up, ...extra });
  const HINGE = (t, extra = {}) => ({ hip: [130, 100], t, th: -78, sh: -98, f: 0, ...A.side, ...extra });
  const BRIDGE = { hip: [152, 176], t: 180, th: 48, sh: -62, f: 0, ua: -2, fa: -2 };
  const THRUST = { hip: [150, 168], t: 145, th: 40, sh: -82, f: 0, ua: -60, fa: -10 };
  const HANG = { hip: [150, 116], t: 90, th: -85, sh: -150, f: -90, ...A.up };
  const ROWINV = { hip: [159, 161], t: 168, th: -12, sh: -12, f: 80, ua: 82, fa: 82 };
  const LUNGE = { hip: [150, 98], t: 90, th: -68, sh: -104, f: 0, th2: -112, sh2: -100, f2: -45 };
  const ONEARM = { hip: [110, 108], t: 10, th: -82, sh: -96, f: 0, th2: -90, sh2: 180, f2: 180, ua2: -95, fa2: -60 };

  // desenhos reutilizados
  const flatBench = (j) => E.bench(92, 200, j.hip[1] + 5);
  const inclBench = (ang) => (j) => E.pad(j.hip, P(j.hip, 180 - ang, 60), 7) + E.bench(158, 202, j.hip[1] + 5) + E.leg(P(j.hip, 180 - ang, 44)) + E.arc([j.hip[0], j.hip[1] + 8], 180 - ang, 180, ang + "°");
  const seatBench = (back = true) => (j) => E.bench(118, 184, j.hip[1] + 5) + (back ? E.pad([j.hip[0] - 6, j.hip[1] + 4], P([j.hip[0] - 6, j.hip[1]], 92, 54), 0) : "");
  const machineSeat = (j) => seatBench(true)(j) + `<rect x="96" y="40" width="10" height="${GROUND - 40}" rx="3" class="fx-eqf"/>`;
  const stepBlock = (j) => E.box(j.an[0] - 12, j.an[0] + 18, 172);

  // ---------------- exercícios ----------------
  // pose: ângulos | eq: (j)=>svg | at: implemento nas mãos | set: ajustes
  const S = {
    "Agachamento livre": { pose: { ...STAND, ...A.back }, eq: (j) => E.plate([j.s[0] - 3, j.s[1] + 5], 17) + line([110, GROUND], [110, 72], "fx-eq") + line([104, 72], [118, 72], "fx-eq"),
      set: ["Rack: barra na altura do meio do peito", "Pinos de segurança logo abaixo do fundo do seu agachamento", "Pés na largura dos ombros, pontas levemente para fora"] },
    "Agachamento goblet": { pose: { ...STAND, ...A.chest }, at: "db",
      set: ["Halter na vertical, segurando a cabeça de cima junto ao peito", "Pés um pouco além da largura dos ombros"] },
    "Agachamento búlgaro": { pose: { hip: [142, 100], t: 90, th: -80, sh: -96, f: 0, th2: -116, sh2: 200, f2: 180, ...A.side }, at: "db", eq: (j) => E.box(48, 96, j.an2[1] + 4),
      set: ["Banco na altura do joelho, atrás de você", "Pé da frente ~60-90 cm à frente do banco", "Peito do pé de trás apoiado no banco"] },
    "Agachamento hack": { pose: { hip: [150, 102], t: 102, th: -70, sh: -100, f: 0, ua: -120, fa: 60 }, eq: (j) => E.pad(j.hip, j.s, 8) + E.roller([j.s[0] + 2, j.s[1] - 4]) + line([j.an[0] - 26, GROUND - 2], [j.an[0] + 34, GROUND - 14], "fx-pad"),
      set: ["Ombros sob as almofadas, costas inteiras no encosto", "Pés no meio da plataforma, largura dos ombros", "Solte a trava de segurança só depois de posicionado"] },
    "Agachamento livre (peso do corpo)": { pose: { ...STAND, ...A.fwd },
      set: ["Pés na largura dos ombros, pontas levemente para fora", "Braços à frente para equilíbrio"] },
    "Leg press 45°": { pose: { hip: [126, 152], t: 140, th: 56, sh: 8, f: 90, ua: -40, fa: -10 }, foot: true,
      eq: (j) => E.pad(j.hip, j.s, 8) + E.bench(100, 140, j.hip[1] + 6) + line(P(j.an, 135, 26), P(j.an, -45, 26), "fx-pad") + line([150, GROUND], [290, 46], "fx-eq") + E.arc([150, GROUND], 0, 45, "45°", 30),
      set: ["Encosto numa inclinação em que a lombar não descola", "Pés no meio da plataforma, largura do quadril", "Desça até ~90° de joelho sem o quadril sair do banco"] },
    "Afundo com halteres": { pose: { ...LUNGE, ...A.side }, at: "db",
      set: ["Passo largo: os dois joelhos chegam a ~90° embaixo", "Pés na largura do quadril (como trilhos), não em linha"] },
    "Afundo alternado": { pose: { ...LUNGE, ...A.hips },
      set: ["Passo largo: os dois joelhos chegam a ~90° embaixo", "Mãos na cintura"] },
    "Passada com halteres": { pose: { ...LUNGE, ...A.side }, at: "db",
      set: ["Espaço livre de 8-10 m à frente", "Passos largos, tronco alto"] },
    "Subida no banco (step-up)": { pose: { hip: [150, 98], t: 90, th: -25, sh: -110, f: 0, th2: -95, sh2: -90, f2: 0, ...A.side }, at: "db", eq: () => E.box(160, 226, 158),
      set: ["Banco ou caixa entre o meio da canela e o joelho", "Pé inteiro em cima do banco", "Suba com a perna de cima, sem impulso da de baixo"] },
    "Cadeira extensora": { pose: { ...SEAT, t: 100, ua: -105, fa: -20 }, eq: (j) => machineSeat(j) + E.roller([j.an[0] + 7, j.an[1] - 8]) + `<circle cx="${j.kn[0]}" cy="${j.kn[1]}" r="3" class="fx-axis"/>` + lbl(j.kn[0] + 10, j.kn[1] - 8, "eixo", "start"),
      set: ["Encosto ajustado para o joelho ficar alinhado ao eixo da máquina", "Rolo logo acima do tornozelo, na frente da canela", "Segure as manoplas laterais"] },
    "Agachamento sissy": { pose: { hip: [158, 110], t: 112, th: -55, sh: -118, f: 0, ...A.fwd, ua: 10, fa: 10 }, eq: (j) => line([j.ha[0] + 5, GROUND], [j.ha[0] + 5, j.ha[1] - 18], "fx-eq"),
      set: ["Segure em algo firme à sua frente", "Calcanhares elevados, apoio na ponta dos pés"] },
    "Levantamento terra romeno": { pose: HINGE(45), at: "bar",
      set: ["Tire a barra do rack (altura do meio da coxa)", "Pés na largura do quadril, joelhos levemente dobrados e fixos", "Barra desliza rente às coxas"] },
    "Stiff com halteres": { pose: HINGE(45), at: "db",
      set: ["Pés na largura do quadril, joelhos levemente dobrados", "Halteres deslizam rente às pernas"] },
    "Elevação de quadril unilateral": { pose: { ...BRIDGE, th2: 64, sh2: 40, f2: 40 }, foot: true,
      set: ["Deitado de costas, pé de apoio perto do glúteo", "Outra perna estendida no ar"] },
    "Cadeira flexora (sentado)": { pose: { hip: [140, 140], t: 102, th: 0, sh: -8, f: 80, ua: -95, fa: -20 },
      eq: (j) => E.bench(108, 182, j.hip[1] + 5) + E.pad([j.hip[0] - 6, j.hip[1] + 4], P([j.hip[0] - 6, j.hip[1]], 102, 54), 0) + E.roller([j.an[0] - 4, j.an[1] + 9]) + E.roller([j.kn[0] - 8, j.kn[1] - 11]) + `<circle cx="${j.kn[0]}" cy="${j.kn[1]}" r="3" class="fx-axis"/>`,
      set: ["Joelho alinhado ao eixo da máquina", "Rolo logo acima do calcanhar, por trás", "Apoio firme sobre as coxas, logo acima dos joelhos", "Tronco levemente inclinado à frente"] },
    "Flexão nórdica assistida": { pose: { ...KNEEL, ua: -70, fa: 10 }, eq: (j) => E.roller([j.an[0] + 2, j.an[1] - 9]),
      set: ["Joelhos sobre algo macio", "Calcanhares presos (parceiro, sofá ou faixa)", "Mãos prontas para amortecer a queda à frente"] },
    "Mesa flexora": { pose: { prone: 1, hip: [162, 126], t: 182, th: 0, sh: 0, f: -90, ua: -110, fa: 0 }, eq: (j) => E.bench(80, 206, j.hip[1] + 5) + E.roller([j.an[0] - 4, j.an[1] - 9]),
      set: ["Joelho logo depois da borda do banco, alinhado ao eixo", "Rolo logo acima do calcanhar", "Quadril colado no banco"] },
    "Stiff unilateral com halter": { pose: { hip: [150, 98], t: 25, hd: 18, th: -88, sh: -92, f: 0, th2: 190, sh2: 188, f2: -90, ...A.side }, at: "db",
      set: ["Halter na mão oposta à perna de apoio", "Joelho de apoio levemente flexionado", "Mão livre na parede, se precisar de equilíbrio"] },
    "Hip thrust com barra": { pose: THRUST, foot: true, eq: (j) => E.box(66, 112, j.s[1] + 4) + E.plate([j.hip[0], j.hip[1] - 14], 16) + lbl(89, j.s[1] + 24, "~40 cm"),
      set: ["Banco com a borda logo abaixo das escápulas (~40 cm)", "Pés na largura do quadril: canela vertical no topo", "Espuma na barra, sobre o quadril"] },
    "Hip thrust com halter": { pose: THRUST, foot: true, eq: (j) => E.box(66, 112, j.s[1] + 4) + E.db([j.hip[0], j.hip[1] - 9]),
      set: ["Banco com a borda logo abaixo das escápulas", "Halter apoiado no quadril, seguro com as duas mãos"] },
    "Hip thrust unilateral": { pose: { ...THRUST, th2: 80, sh2: 30, f2: 30 }, foot: true, eq: (j) => E.box(66, 112, j.s[1] + 4),
      set: ["Banco com a borda logo abaixo das escápulas", "Pé de apoio no centro, outra perna dobrada no ar"] },
    "Cadeira abdutora": { pose: { ...SEAT, t: 98, th: 4, sh: -80, ua: -100, fa: -20 }, eq: (j) => machineSeat(j) + E.roller([j.kn[0] - 6, j.kn[1] - 2]),
      set: ["Costas no encosto (tronco à frente foca mais o glúteo)", "Almofadas do lado de fora dos joelhos", "Ajuste a abertura inicial na alavanca"] },
    "Caminhada lateral com elástico": { pose: { hip: [146, 112], t: 80, th: -62, sh: -112, f: 0, ...A.hips }, eq: (j) => `<ellipse cx="${r1(j.kn[0] - 2)}" cy="${r1(j.kn[1] - 6)}" rx="9" ry="4" class="fx-bandf"/>`,
      set: ["Elástico acima dos joelhos (mais fácil) ou nos tornozelos (mais difícil)", "Meio agachamento, joelhos apontando para fora"] },
    "Panturrilha em pé na máquina": { pose: { ...STAND, hip: [150, 84], f: -15, ua: -110, fa: 70 }, foot: true, eq: (j) => stepBlock(j) + E.roller([j.s[0], j.s[1] - 6]),
      set: ["Almofadas sobre os ombros, joelhos estendidos sem travar", "Ponta dos pés na borda do degrau, calcanhar livre"] },
    "Panturrilha em pé com halter": { pose: { ...STAND, hip: [150, 84], f: -15, ...A.side }, at: "db", foot: true, eq: stepBlock,
      set: ["Ponta dos pés na borda de um degrau, calcanhar livre", "Mão livre na parede para equilíbrio"] },
    "Panturrilha unilateral no degrau": { pose: { ...STAND, hip: [150, 84], f: -15, th2: -100, sh2: -160, f2: -90, ua: 10, fa: 30 }, foot: true, eq: (j) => stepBlock(j) + line([j.ha[0] + 6, GROUND], [j.ha[0] + 6, 30], "fx-eq"),
      set: ["Ponta de um pé na borda do degrau", "Segure numa parede ou corrimão"] },
    "Panturrilha sentada": { pose: { ...SEAT, t: 90, sh: -84, f: -10, hip: [150, 130], ua: -60, fa: -40 }, foot: true, eq: (j) => machineSeat(j) + E.roller([j.kn[0] - 10, j.kn[1] - 9]) + E.box(j.an[0] - 4, j.an[0] + 18, 176),
      set: ["Almofada sobre a coxa, logo acima do joelho", "Ponta dos pés na plataforma, calcanhar livre"] },
    "Panturrilha sentada com halter": { pose: { ...SEAT, t: 90, sh: -84, f: -10, hip: [150, 130], ua: -60, fa: -40 }, foot: true, eq: (j) => seatBench(false)(j) + E.db([j.kn[0] - 8, j.kn[1] - 10]) + E.box(j.an[0] - 4, j.an[0] + 18, 176),
      set: ["Sentado, ponta do pé numa anilha ou degrau", "Halter na vertical sobre o joelho"] },

    "Supino reto com barra": { pose: BENCH, at: "bar", eq: (j) => flatBench(j) + line([j.head[0] - 4, GROUND], [j.head[0] - 4, j.ha[1] + 4], "fx-eq") + line([j.head[0] - 4, j.ha[1] + 4], [j.head[0] + 6, j.ha[1] + 4], "fx-eq"),
      set: ["Banco reto; olhos logo abaixo da barra no suporte", "Pés firmes no chão, escápulas juntas e para baixo", "Barra desce até a linha do mamilo"] },
    "Supino reto com halteres": { pose: BENCH, at: "db", eq: flatBench,
      set: ["Banco reto", "Pés firmes no chão, escápulas juntas e para baixo"] },
    "Flexão de braço": { pose: PUSH,
      set: ["Mãos no chão um pouco além dos ombros, na linha do peito", "Corpo reto da cabeça aos calcanhares"] },
    "Supino inclinado com halteres": { pose: incl(30), at: "db", eq: inclBench(30),
      set: ["Banco a 30° (acima de 45° vira exercício de ombro)", "Pés no chão, escápulas juntas"] },
    "Flexão com pés elevados": { pose: PUSH_DEC, eq: (j) => E.box(j.an[0] - 20, j.an[0] + 30, j.an[1] + 4),
      set: ["Pés num banco ou degrau (30-50 cm)", "Mãos um pouco além dos ombros"] },
    "Supino máquina": { pose: { ...SEAT, ua: -40, fa: 0 }, eq: (j) => machineSeat(j) + E.handle(j.ha) + line([j.ha[0] + 4, j.ha[1]], [j.ha[0] + 26, j.ha[1] - 34], "fx-eq") + lbl(j.ha[0] + 4, j.ha[1] + 20, "meio do peito", "start"),
      set: ["Altura do banco: manoplas na linha do meio do peito", "Costas e cabeça apoiadas no encosto"] },
    "Flexão com pausa embaixo": { pose: PUSH,
      set: ["Mãos um pouco além dos ombros, na linha do peito", "Pausa de 2 s com o peito perto do chão"] },
    "Crucifixo na polia (crossover)": { pose: { ...STAND, t: 82, ua: -25, fa: -40, th2: -102, sh2: -92, f2: 0 }, eq: (j) => E.column(102, 24) + E.cable([102, 24], j.ha) + lbl(114, 18, "polia alta", "start"),
      set: ["Polias no ponto mais alto (ou na altura do ombro)", "Um passo à frente da linha das polias, pés escalonados"] },
    "Crucifixo com halteres": { pose: { ...BENCH, ua: 95, fa: 80 }, at: "db", eq: flatBench,
      set: ["Banco reto", "Cotovelos levemente flexionados e fixos"] },
    "Flexão com mãos afastadas": { pose: PUSH,
      set: ["Mãos ~1,5× a largura dos ombros", "Corpo reto da cabeça aos calcanhares"] },
    "Voador (peck deck)": { pose: { ...SEAT, ua: -8, fa: 30 }, eq: (j) => machineSeat(j) + E.handle(j.ha) + line([j.ha[0], j.ha[1] - 4], [j.ha[0], j.ha[1] - 26], "fx-eq") + lbl(j.ha[0] + 8, j.ha[1] + 14, "altura do ombro", "start"),
      set: ["Assento: manoplas (ou cotovelos) na altura dos ombros", "Costas apoiadas no encosto", "Ajuste a alavanca para começar com o peito levemente alongado"] },
    "Crucifixo inclinado com halteres": { pose: incl(30, { ua: 95, fa: 80 }), at: "db", eq: inclBench(30),
      set: ["Banco a 30°", "Cotovelos levemente flexionados e fixos"] },

    "Remada baixa na polia": { pose: { hip: [118, 152], t: 95, th: 14, sh: -14, f: 90, ua: -6, fa: 2 }, eq: (j) => E.bench(88, 150, j.hip[1] + 5) + line([j.an[0] + 6, j.an[1] - 16], [j.an[0] + 6, j.an[1] + 16], "fx-pad") + E.column(282, j.ha[1]) + E.cable(j.ha, [282, j.ha[1]]) + E.handle(j.ha),
      set: ["Pés na plataforma, joelhos levemente dobrados", "Tronco ereto, sem balançar", "Pegador triângulo (neutro) ou barra"] },
    "Remada unilateral com halter": { pose: { ...ONEARM, ...A.side }, at: "db", eq: (j) => E.bench(48, 182, j.kn2[1] + 2),
      set: ["Joelho e mão do mesmo lado apoiados no banco", "Tronco paralelo ao chão, coluna neutra", "Puxe o halter em direção ao quadril"] },
    "Remada invertida": { pose: ROWINV, eq: (j) => E.bar(j.ha, j.ha[0] - 30),
      set: ["Barra (ou mesa firme) na altura da cintura", "Corpo reto da cabeça aos calcanhares", "Pés mais à frente = mais difícil"] },
    "Remada curvada com barra": { pose: HINGE(42), at: "bar",
      set: ["Tronco inclinado ~45°, joelhos levemente dobrados", "Barra começa na altura dos joelhos", "Puxe em direção ao umbigo"] },
    "Remada curvada com halteres": { pose: HINGE(42), at: "db",
      set: ["Tronco inclinado ~45°, joelhos levemente dobrados", "Puxe os halteres em direção ao quadril"] },
    "Remada invertida pegada supinada": { pose: ROWINV, eq: (j) => E.bar(j.ha, j.ha[0] - 30),
      set: ["Barra na altura da cintura, palmas para você", "Corpo reto da cabeça aos calcanhares"] },
    "Puxada frontal na polia": { pose: { ...SEAT, t: 100, ua: 100, fa: 92 }, eq: (j) => seatBench(false)(j) + E.roller([j.kn[0] - 6, j.kn[1] - 11]) + E.handle(j.ha) + line([j.ha[0] - 30, j.ha[1]], [j.ha[0] + 30, j.ha[1]], "fx-pad") + E.cable(j.ha, [j.ha[0], 8]) + E.arc(j.hip, 90, 100, "10-20°", 54),
      set: ["Apoio das coxas ajustado para prender as pernas", "Mãos ~1,5× a largura dos ombros", "Tronco levemente inclinado para trás (10-20°)"] },
    "Pullover com halter": { pose: { ...BENCH, ua: 165, fa: 160 }, at: "db", eq: flatBench,
      set: ["Deitado no banco (ou atravessado, só com as escápulas apoiadas)", "Cotovelos levemente flexionados"] },
    "Barra fixa (ou negativa)": { pose: HANG, eq: (j) => E.bar(j.ha, 70),
      set: ["Barra alta: pés não tocam o chão (ou dobre os joelhos)", "Mãos um pouco além da largura dos ombros"] },
    "Puxada supinada": { pose: { ...SEAT, t: 100, ua: 100, fa: 92 }, eq: (j) => seatBench(false)(j) + E.roller([j.kn[0] - 6, j.kn[1] - 11]) + E.handle(j.ha) + line([j.ha[0] - 20, j.ha[1]], [j.ha[0] + 20, j.ha[1]], "fx-pad") + E.cable(j.ha, [j.ha[0], 8]),
      set: ["Apoio das coxas ajustado para prender as pernas", "Palmas para você, mãos na largura dos ombros"] },
    "Remada curvada pegada neutra": { pose: HINGE(42), at: "db",
      set: ["Tronco inclinado ~45°, coluna neutra", "Palmas viradas uma para a outra"] },
    "Barra fixa supinada (chin-up)": { pose: HANG, eq: (j) => E.bar(j.ha, 70),
      set: ["Barra alta: pés não tocam o chão (ou dobre os joelhos)", "Palmas para você, mãos na largura dos ombros"] },

    "Desenvolvimento com halteres": { pose: { ...SEAT, t: 95, ...A.press }, at: "db", eq: (j) => seatBench(true)(j) + E.arc([j.hip[0] - 6, j.hip[1] + 4], 95, 180, "80-90°", 26),
      set: ["Banco a 80-90° (quase reto), costas apoiadas", "Halteres começam na altura das orelhas"] },
    "Flexão pike": { pose: { prone: 1, hip: [176, 92], t: 238, th: -66, sh: -66, f: -40, ua: -92, fa: -92 },
      set: ["Quadril alto (V invertido), mãos na largura dos ombros", "Pés mais perto das mãos = mais difícil"] },
    "Elevação lateral com halteres": { pose: { ...STAND, t: 86, ua: -80, fa: -80 }, at: "db",
      set: ["Em pé, tronco levemente inclinado à frente", "Halteres ao lado do corpo, cotovelos levemente dobrados"] },
    "Elevação lateral com elástico": { pose: { ...STAND, t: 86, ua: -80, fa: -80 }, eq: (j) => E.band(j.ha, [j.toe[0] - 6, GROUND - 2]),
      set: ["Pise no meio do elástico", "Pontas nas mãos, ao lado do corpo"] },
    "Elevação lateral na polia": { pose: { ...STAND, t: 88, ua: -70, fa: -60 }, eq: (j) => E.column(250, 174) + E.cable([250, 174], j.ha) + lbl(244, 168, "polia baixa", "end"),
      set: ["Polia na posição mais baixa", "De lado para a polia, cabo passando à frente do corpo"] },
    "Elevação lateral inclinada": { pose: incl(40, { ua: -120, fa: -110 }), at: "db", eq: inclBench(40),
      set: ["Banco a 30-45°, deitado de lado", "Halter na mão de cima, braço começa pendurado"] },
    "Face pull na polia": { pose: { ...STAND, t: 86, ua: 6, fa: 6 }, eq: (j) => E.column(270, j.ha[1] - 4) + E.cable(j.ha, [270, j.ha[1] - 4]) + E.handle(j.ha) + lbl(262, j.ha[1] - 14, "altura do rosto", "end"),
      set: ["Polia na altura do rosto ou um pouco acima", "Corda com pegada neutra; 1-2 passos para trás"] },
    "Crucifixo invertido com halteres": { pose: HINGE(20, { ua: -95, fa: -80 }), at: "db",
      set: ["Tronco quase paralelo ao chão (ou peito apoiado num banco a 30°)", "Cotovelos levemente flexionados"] },
    "Y-raise deitado": { pose: { prone: 1, hip: [170, 132], t: 145, hd: 150, th: -10, sh: -100, f: 0, ua: -100, fa: -95 }, eq: inclBench(35),
      set: ["Banco a 30-45°, de bruços, peito apoiado", "Braços pendurados, polegares para cima"] },

    "Rosca direta com barra": { pose: { ...STAND, ...A.curl }, at: "bar",
      set: ["Em pé, pés na largura do quadril", "Cotovelos colados ao corpo"] },
    "Rosca alternada com halteres": { pose: { ...STAND, ...A.curl }, at: "db",
      set: ["Em pé ou sentado, cotovelos colados ao corpo"] },
    "Rosca com elástico": { pose: { ...STAND, ...A.curl }, eq: (j) => E.band(j.ha, [j.toe[0] - 6, GROUND - 2]),
      set: ["Pise no meio do elástico", "Cotovelos colados ao corpo"] },
    "Rosca martelo": { pose: { ...STAND, ...A.curl }, at: "db",
      set: ["Em pé, palmas viradas para o corpo", "Cotovelos colados ao corpo"] },
    "Rosca martelo com elástico": { pose: { ...STAND, ...A.curl }, eq: (j) => E.band(j.ha, [j.toe[0] - 6, GROUND - 2]),
      set: ["Pise no meio do elástico", "Palmas viradas para o corpo"] },
    "Rosca inclinada com halteres": { pose: { hip: [160, 140], t: 125, th: 0, sh: -90, f: 0, ua: -92, fa: -88 }, at: "db",
      eq: (j) => E.pad(j.hip, P(j.hip, 125, 60), 7) + E.bench(146, 196, j.hip[1] + 5) + E.leg(P(j.hip, 125, 40)) + E.arc([j.hip[0], j.hip[1] + 8], 125, 180, "45-60°", 30),
      set: ["Banco a 45-60°", "Braços pendurados atrás da linha do corpo"] },
    "Tríceps na polia (corda)": { pose: { ...STAND, t: 84, ...A.push }, eq: (j) => E.column(240, 22) + E.cable(j.ha, [240, 22]) + E.handle(j.ha) + lbl(232, 16, "polia alta", "end"),
      set: ["Polia na posição mais alta", "Cotovelos colados ao corpo, tronco levemente inclinado"] },
    "Tríceps coice com halter": { pose: { ...ONEARM, ua: 188, fa: 188 }, at: "db", eq: (j) => E.bench(48, 182, j.kn2[1] + 2),
      set: ["Joelho e mão de apoio no banco", "Braço colado ao corpo, paralelo ao chão"] },
    "Flexão diamante": { pose: PUSH,
      set: ["Mãos juntas sob o peito (polegares e indicadores formando um losango)", "Corpo reto da cabeça aos calcanhares"] },
    "Tríceps francês na polia": { pose: { ...STAND, t: 72, th2: -112, sh2: -95, f2: 0, ...A.ohtri }, eq: (j) => E.column(70, 120) + E.cable([70, 120], j.ha) + E.handle(j.ha) + lbl(82, 116, "polia média/baixa", "start"),
      set: ["Polia baixa ou na altura do peito, de costas para ela", "Pés escalonados, tronco levemente à frente", "Cotovelos apontando para frente, perto da cabeça"] },
    "Tríceps francês com halter": { pose: { ...SEAT, t: 92, ...A.ohtri }, at: "db", eq: seatBench(true),
      set: ["Sentado num banco com encosto", "Halter seguro com as duas mãos atrás da cabeça"] },
    "Tríceps no banco": { pose: { hip: [142, 150], t: 96, th: 2, sh: -88, f: 0, ua: -128, fa: -60 }, eq: (j) => E.bench(70, 128, j.ha[1] + 2),
      set: ["Banco firme atrás de você, mãos na borda", "Pernas dobradas (mais fácil) ou estendidas (mais difícil)"] },

    "Abdominal na polia": { pose: { ...KNEEL, t: 62, hd: 50, ua: -50, fa: 95 }, eq: (j) => E.column(250, 22) + E.cable(j.ha, [250, 22]) + E.handle(j.ha) + lbl(242, 16, "polia alta", "end"),
      set: ["Polia alta, ajoelhado de frente para ela", "Corda junto à cabeça, quadril parado"] },
    "Abdominal com carga": { pose: { hip: [160, 178], t: 160, hd: 150, th: 50, sh: -62, f: 0, ua: -40, fa: 30 }, eq: (j) => E.db([j.ha[0] + 2, j.ha[1] - 6]),
      set: ["Deitado, joelhos dobrados, pés no chão", "Anilha ou halter sobre o peito"] },
    "Prancha / abdominal": { pose: { prone: 1, hip: [172, 158], t: 172, th: -8, sh: -8, f: -75, ua: -92, fa: 180 }, noHand: false,
      set: ["Antebraços no chão, cotovelos sob os ombros", "Corpo reto, glúteo e abdômen contraídos"] },
    "Elevação de pernas na barra": { pose: { ...HANG, th: -10, sh: -30, f: 0 }, eq: (j) => E.bar(j.ha, 70),
      set: ["Pegada um pouco além dos ombros", "Ombros firmes, sem balanço"] },
    "Elevação de pernas no banco": { pose: { hip: [150, 132], t: 180, th: 60, sh: 60, f: 0, ua: 175, fa: -90 }, eq: (j) => E.bench(68, 160, j.hip[1] + 5),
      set: ["Deitado no banco, quadril perto da ponta", "Mãos na borda do banco atrás da cabeça"] },
    "Agachamento no banco": { pose: { ...STAND, ...A.fwd }, eq: () => E.box(96, 140, 140),
      set: ["Banco ou cadeira firme atrás de você (altura do joelho)", "Toque o glúteo de leve e suba"] },
    "Flexão inclinada (mãos no banco)": { pose: PUSH_INC, eq: (j) => E.box(j.ha[0] - 26, j.ha[0] + 14, j.ha[1] + 2),
      set: ["Mãos num banco ou mesa firme (quanto mais alto, mais fácil)", "Corpo reto da cabeça aos calcanhares"] },
    "Flexão inclinada aberta": { pose: PUSH_INC, eq: (j) => E.box(j.ha[0] - 26, j.ha[0] + 14, j.ha[1] + 2),
      set: ["Mãos num banco, ~1,5× a largura dos ombros", "Corpo reto da cabeça aos calcanhares"] },
    "Flexão inclinada fechada": { pose: { ...PUSH_INC, fa: -80 }, eq: (j) => E.box(j.ha[0] - 26, j.ha[0] + 14, j.ha[1] + 2),
      set: ["Mãos num banco, na largura dos ombros", "Cotovelos rentes ao corpo"] },
    "Desenvolvimento com elástico": { pose: { ...STAND, ...A.press }, eq: (j) => E.band(j.ha, [j.toe[0] - 6, GROUND - 2]),
      set: ["Pise no meio do elástico", "Pontas nas mãos, na altura dos ombros"] },
    "Barra fixa com elástico": { pose: HANG, eq: (j) => E.bar(j.ha, 70) + `<path d="M${pt(j.ha)} L${pt([j.kn[0] + 6, j.kn[1] + 4])}" class="fx-band"/>`,
      set: ["Elástico preso na barra, joelho (ou pé) apoiado na alça", "Elástico mais grosso = mais ajuda"] },
  };

  // ---------------- manequim ----------------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, v, k = 1) => [a[0] + v[0] * k, a[1] + v[1] * k];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  // "frente" de um segmento: gira 90° horário (na tela) o vetor distal→proximal
  const frontOf = (prox, dist, prone) => { const u = unit(sub(prox, dist)); const f = [-u[1], u[0]]; return prone ? [-f[0], -f[1]] : f; };
  const path = (ps, c) => `<path d="M${ps.map(pt).join(" L")}Z" class="${c}"/>`;
  const circ = (p, r, c) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="${c}"/>`;

  // membro afunilado (cápsula) + meia-cápsula destacada (frente ou trás)
  function limb(a, b, wa, wb, cls, hl, front) {
    const n = (() => { const u = unit(sub(b, a)); return [-u[1], u[0]]; })();
    let o = path([add(a, n, wa), add(b, n, wb), add(b, n, -wb), add(a, n, -wa)], cls) + circ(a, wa, cls) + circ(b, wb, cls);
    if (hl) {
      const side = (n[0] * front[0] + n[1] * front[1]) >= 0 ? 1 : -1;
      const ia = lerp(a, b, 0.12), ib = lerp(a, b, 0.88);
      o += path([ia, ib, add(ib, n, side * (wb + (wa - wb) * 0.12) * 0.95), add(ia, n, side * (wa - (wa - wb) * 0.12) * 0.95)], hl);
    }
    return o;
  }
  // tronco: peito e glúteo com volume; regiões musculares destacáveis
  function torso(hip, s, front, hlm, onlyRegs) {
    const back = [-front[0], -front[1]];
    const F = [[0, 9.5], [0.42, 8.5], [0.72, 12.5], [1, 9.5]];   // frente: quadril, cintura, peito, ombro
    const B = [[0, 11.5], [0.3, 8.5], [0.62, 10.5], [1, 10]];      // trás: glúteo, lombar, dorsal, ombro
    const fp = F.map(([t, w]) => add(lerp(hip, s, t), front, w));
    const bp = B.map(([t, w]) => add(lerp(hip, s, t), back, w));
    let o = onlyRegs ? "" : path([...fp, ...bp.reverse()], "fx-sk");
    const reg = (t0, t1, side, cls) => {
      const pts = side === "f" ? F : B, dir = side === "f" ? front : back;
      const wAt = (t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0_, w0] = pts[i - 1], [t1_, w1] = pts[i]; return w0 + (w1 - w0) * (t - t0_) / (t1_ - t0_); } return pts[pts.length - 1][1]; };
      const ts = [t0, (t0 + t1) / 2, t1];
      const edge = ts.map((t) => add(lerp(hip, s, t), dir, wAt(t) * 0.92));
      const mid = [t1, t0].map((t) => add(lerp(hip, s, t), dir, 1.5));
      return path([...edge, ...mid], cls);
    };
    for (const [m, cls] of hlm) {
      if (m === "Peito") o += reg(0.58, 0.95, "f", cls);
      if (m === "Abdômen") o += reg(0.12, 0.56, "f", cls);
      if (m === "Costas") o += reg(0.45, 0.95, "b", cls);
      if (m === "Glúteos") o += reg(0.0, 0.3, "b", cls);
    }
    return o;
  }
  function foot(an, toe, cls) {
    const d = unit(sub(toe, an)), n = [-d[1], d[0]];
    const heel = add(an, d, -4), tip = add(toe, d, 1);
    const sole = n[1] > 0 ? n : [-n[0], -n[1]];
    return path([add(heel, sole, -1.5), add(heel, sole, 3.5), add(tip, sole, 2.5), add(tip, sole, -1)], cls) + circ(an, 3.6, cls);
  }

  function figure(o, j, muscle, sec) {
    const hl = (names) => { // músculos -> classe de destaque
      const out = [];
      if (names.includes(muscle)) out.push("fx-hl");
      else if (names.includes(sec)) out.push("fx-hl2");
      return out[0] || null;
    };
    const tf = frontOf(j.s, j.hip, o.prone);
    const legF = (k, h) => frontOf(k, h, o.prone);   // frente da perna (quadríceps)
    const tm = [["Peito", hl(["Peito"])], ["Abdômen", hl(["Abdômen"])], ["Costas", hl(["Costas"])]].filter((x) => x[1]);
    const gl = hl(["Glúteos"]);
    const back = (f) => [-f[0], -f[1]];
    let far = "";
    if (j.kn2) far += `<g class="fx-far">${limb(j.hip, j.kn2, 7, 5, "fx-sk")}${limb(j.kn2, j.an2, 5, 3.4, "fx-sk")}${foot(j.an2, j.toe2, "fx-sk")}</g>`;
    if (j.el2) far += `<g class="fx-far">${limb(j.s, j.el2, 4.6, 3.8, "fx-sk")}${limb(j.el2, j.ha2, 3.8, 2.8, "fx-sk")}${circ(j.ha2, 3.8, "fx-sk")}</g>`;
    const thF = legF(j.hip, j.kn), shF = legF(j.kn, j.an);
    const qh = hl(["Quadríceps"]), ph = hl(["Posteriores"]), ch = hl(["Panturrilhas"]);
    const leg = limb(j.hip, j.kn, 8.5, 5.2, "fx-sk", qh || ph, qh ? frontOf(j.hip, j.kn, o.prone) : back(frontOf(j.hip, j.kn, o.prone))) +
      limb(j.kn, j.an, 5.2, 3.4, "fx-sk", ch, back(frontOf(j.kn, j.an, o.prone))) + foot(j.an, j.toe, "fx-sk");
    void thF; void shF;
    const bh = hl(["Bíceps"]), trh = hl(["Tríceps"]);
    const aF = frontOf(j.s, j.el, o.prone);
    const arm = limb(j.s, j.el, 4.8, 3.9, "fx-sk", bh || trh, bh ? aF : back(aF)) + limb(j.el, j.ha, 3.9, 2.9, "fx-sk") + circ(j.ha, 4, "fx-sk");
    const sh = hl(["Ombros"]);
    const delt = sh ? circ(lerp(j.s, j.el, 0.12), 6.2, sh) : "";
    const neck = limb(j.s, lerp(j.s, j.head, 0.55), 3.6, 3.4, "fx-sk");
    const hd = unit(sub(j.head, j.s)), face = tf;
    const fdir = unit([face[0] * 0.9 + hd[0] * 0.1, face[1] * 0.9 + hd[1] * 0.1]);
    const nose = path([add(j.head, fdir, 12.5), add(add(j.head, fdir, 8), hd, 3.2), add(add(j.head, fdir, 8), hd, -3.2)], "fx-sk");
    const head = nose + circ(j.head, 10, "fx-sk");
    return far + torso(j.hip, j.s, tf, tm) + leg + (gl ? torso(j.hip, j.s, tf, [["Glúteos", gl]], true) : "") + neck + head + arm + delt;
  }

  function svg(name, muscle, sec) {
    const s = S[name]; if (!s) return "";
    const j = joints(s.pose);
    const eq = s.eq ? s.eq(j) : "";
    const at = s.at === "db" ? E.db(j.ha) : s.at === "bar" ? E.plate(j.ha) : "";
    const hand = `<circle cx="${r1(j.ha[0])}" cy="${r1(j.ha[1])}" r="11" class="fx-ring"/>`;
    const ft = s.foot ? `<circle cx="${r1((j.an[0] + j.toe[0]) / 2)}" cy="${r1((j.an[1] + j.toe[1]) / 2)}" r="10" class="fx-ring foot"/>` : "";
    return `<svg class="fx" viewBox="0 0 320 200" role="img" aria-label="Posição inicial: ${name}">
      <line x1="0" y1="${GROUND + 4}" x2="320" y2="${GROUND + 4}" class="fx-ground"/>
      ${eq}${figure(s.pose, j, muscle, sec)}${at}${hand}${ft}</svg>`;
  }
  const info = (name, muscle, sec) => (S[name] ? { svg: svg(name, muscle, sec), set: S[name].set, foot: !!S[name].foot } : null);
  const api = { info, svg, NAMES: Object.keys(S) };
  if (typeof module !== "undefined") module.exports = api;
  else root.SETUP = api;
})(typeof window !== "undefined" ? window : globalThis);
