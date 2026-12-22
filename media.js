/* Demonstrações de execução.
 * Imagens: free-exercise-db (domínio público) — github.com/yuhonas/free-exercise-db
 * img = id da demonstração (docs/ex/<id>-0.jpg e -1.jpg: início e fim do movimento)
 * cues = pontos-chave de execução (técnica segura, amplitude completa) */
(function (root) {
  const M = {
    // ---------------- Pernas ----------------
    "Agachamento livre": { img: "Barbell_Full_Squat", cues: [
      "Barra apoiada no trapézio, pés na largura dos ombros, pontas levemente para fora.",
      "Inspire, trave o abdômen e desça empurrando o quadril para trás e os joelhos na direção dos pés.",
      "Desça até a coxa passar da paralela (ou até onde mantiver a coluna neutra).",
      "Suba empurrando o chão com o pé inteiro, sem deixar os joelhos caírem para dentro."] },
    "Agachamento goblet": { img: "Goblet_Squat", cues: [
      "Segure o halter junto ao peito, cotovelos apontando para baixo.",
      "Desça entre as pernas mantendo o tronco alto e o peito aberto.",
      "Cotovelos passam por dentro dos joelhos no fundo.",
      "Suba empurrando o chão, sem tirar os calcanhares."] },
    "Agachamento búlgaro": { img: "Split_Squats", cues: [
      "Peito do pé de trás apoiado num banco, pé da frente ~1 passo à frente.",
      "Desça o joelho de trás em direção ao chão, tronco levemente inclinado à frente.",
      "Joelho da frente acompanha a ponta do pé.",
      "Suba empurrando com o calcanhar da frente. Faça todas as reps de um lado e troque."] },
    "Leg press 45°": { img: "Leg_Press", cues: [
      "Pés no meio da plataforma, na largura do quadril; lombar e glúteo colados no banco.",
      "Destrave e desça até os joelhos ficarem perto do peito sem o quadril sair do banco.",
      "Empurre com o pé inteiro, sem travar totalmente os joelhos no topo."] },
    "Afundo com halteres": { img: "Dumbbell_Lunges", cues: [
      "Halteres ao lado do corpo, dê um passo largo à frente.",
      "Desça até os dois joelhos ficarem em ~90°, joelho de trás quase no chão.",
      "Tronco reto; empurre com o pé da frente para voltar."] },
    "Afundo alternado": { img: "Bodyweight_Walking_Lunge", cues: [
      "Dê um passo largo à frente e desça até o joelho de trás quase tocar o chão.",
      "Mantenha o tronco alto e o joelho da frente alinhado com o pé.",
      "Volte e alterne as pernas."] },
    "Levantamento terra romeno": { img: "Romanian_Deadlift", cues: [
      "Barra junto às coxas, joelhos levemente flexionados e fixos.",
      "Empurre o quadril para trás deslizando a barra rente às pernas.",
      "Desça até sentir alongar o posterior (geralmente abaixo do joelho), coluna sempre neutra.",
      "Volte contraindo glúteos, sem hiperestender a lombar no topo."] },
    "Stiff com halteres": { img: "Stiff-Legged_Dumbbell_Deadlift", cues: [
      "Halteres à frente das coxas, joelhos levemente flexionados.",
      "Leve o quadril para trás e desça os halteres rente às pernas.",
      "Coluna neutra; pare quando o posterior estiver bem alongado.",
      "Suba contraindo glúteos."] },
    "Elevação de quadril unilateral": { img: "Single_Leg_Glute_Bridge", cues: [
      "Deitado, um pé apoiado perto do glúteo e a outra perna estendida.",
      "Empurre o calcanhar e eleve o quadril até alinhar joelho, quadril e ombro.",
      "Segure 1 s em cima contraindo o glúteo; desça controlando."] },
    "Hip thrust com barra": { img: "Barbell_Hip_Thrust", cues: [
      "Escápulas apoiadas no banco, barra (com proteção) sobre o quadril.",
      "Pés afastados na largura do quadril; no topo, canelas na vertical.",
      "Eleve o quadril até o tronco ficar paralelo ao chão, queixo levemente para baixo.",
      "Contraia o glúteo 1 s no topo sem arquear a lombar."] },
    "Hip thrust com halter": { img: "Barbell_Hip_Thrust", cues: [
      "Escápulas no banco, halter apoiado sobre o quadril com as duas mãos.",
      "Eleve até o tronco ficar paralelo ao chão, canelas na vertical.",
      "Contraia o glúteo 1 s no topo, sem arquear a lombar."] },
    "Hip thrust unilateral": { img: "Single_Leg_Glute_Bridge", cues: [
      "Escápulas no banco (ou no chão), um pé apoiado e a outra perna no ar.",
      "Eleve o quadril empurrando o calcanhar, mantendo a pelve nivelada.",
      "Segure 1 s no topo e desça controlando."] },
    "Mesa flexora": { img: "Lying_Leg_Curls", cues: [
      "Rolo logo acima do calcanhar, joelhos fora da borda do banco.",
      "Quadril colado no banco; flexione os joelhos levando o rolo ao glúteo.",
      "Desça devagar (2-3 s) até estender quase totalmente."] },
    "Flexão nórdica assistida": { img: "Natural_Glute_Ham_Raise", cues: [
      "Ajoelhado, calcanhares presos (parceiro, sofá ou barra).",
      "Corpo reto do joelho à cabeça; desça à frente o mais devagar possível.",
      "Amorteça com as mãos e use-as para voltar. Progrida descendo mais devagar."] },
    "Cadeira extensora": { img: "Leg_Extensions", cues: [
      "Joelho alinhado ao eixo da máquina, rolo acima do tornozelo.",
      "Estenda os joelhos até quase travar e segure 1 s.",
      "Desça controlando, sem deixar o peso bater."] },
    "Agachamento sissy": { img: "Weighted_Sissy_Squat", cues: [
      "Segure-se em algo para equilíbrio, fique na ponta dos pés.",
      "Leve os joelhos à frente e incline o corpo para trás, alinhado do joelho ao ombro.",
      "Desça até onde controlar e volte usando o quadríceps."] },
    "Panturrilha em pé na máquina": { img: "Standing_Calf_Raises", cues: [
      "Ponta dos pés na borda, joelhos estendidos (sem travar).",
      "Desça o calcanhar até alongar bem e pause 1-2 s embaixo.",
      "Suba o máximo possível e segure 1 s no topo."] },
    "Panturrilha em pé com halter": { img: "Standing_Dumbbell_Calf_Raise", cues: [
      "Halteres ao lado do corpo; ponta dos pés num degrau se possível.",
      "Desça alongando bem, pause 1-2 s.",
      "Suba o máximo e segure 1 s no topo."] },
    "Panturrilha unilateral no degrau": { img: "Standing_Dumbbell_Calf_Raise", cues: [
      "Um pé na borda do degrau, segure-se na parede.",
      "Desça o calcanhar até alongar bem e pause.",
      "Suba o máximo possível; troque de perna."] },

    // ---------------- Peito ----------------
    "Supino reto com barra": { img: "Barbell_Bench_Press_-_Medium_Grip", cues: [
      "Olhos sob a barra, pegada um pouco mais larga que os ombros.",
      "Escápulas para trás e para baixo, pés firmes no chão.",
      "Desça a barra controlando até tocar a parte baixa do peito, cotovelos a ~45-70° do tronco.",
      "Empurre para cima e levemente para trás. Use alguém para dar segurança se for pesado."] },
    "Supino reto com halteres": { img: "Dumbbell_Bench_Press", cues: [
      "Escápulas encaixadas, halteres na linha do peito.",
      "Desça até sentir alongar o peito, cotovelos a ~45-70° do tronco.",
      "Empurre aproximando os halteres em cima, sem bater um no outro."] },
    "Flexão de braço": { img: "Pushups", cues: [
      "Mãos um pouco além da largura dos ombros, corpo reto da cabeça ao calcanhar.",
      "Abdômen e glúteos contraídos; desça até o peito quase tocar o chão.",
      "Cotovelos a ~45° do tronco. Fácil demais? Eleve os pés ou desacelere a descida."] },
    "Supino inclinado com halteres": { img: "Incline_Dumbbell_Press", cues: [
      "Banco a 30-45°, escápulas encaixadas.",
      "Desça os halteres até a linha da parte alta do peito.",
      "Empurre para cima, levemente convergindo."] },
    "Flexão com pés elevados": { img: "Decline_Push-Up", cues: [
      "Pés num banco ou degrau, mãos no chão na largura dos ombros.",
      "Corpo reto; desça até o peito quase tocar o chão.",
      "Empurre de volta sem deixar o quadril cair."] },
    "Crucifixo na polia (crossover)": { img: "Cable_Crossover", cues: [
      "Polias na altura dos ombros (ou um pouco acima), um passo à frente.",
      "Cotovelos levemente flexionados e fixos durante todo o movimento.",
      "Feche os braços num arco até as mãos se encontrarem; volte devagar alongando o peito."] },
    "Crucifixo com halteres": { img: "Dumbbell_Flyes", cues: [
      "Deitado, halteres acima do peito, cotovelos levemente flexionados.",
      "Abra os braços num arco até sentir alongar o peito (sem passar muito da linha do ombro).",
      "Volte pelo mesmo arco contraindo o peito."] },
    "Flexão com mãos afastadas": { img: "Push-Up_Wide", cues: [
      "Mãos bem além da largura dos ombros.",
      "Corpo reto; desça até o peito quase tocar o chão.",
      "Empurre sem deixar o quadril cair."] },

    // ---------------- Ombros ----------------
    "Desenvolvimento com halteres": { img: "Dumbbell_Shoulder_Press", cues: [
      "Sentado com encosto, halteres na altura das orelhas, palmas à frente.",
      "Abdômen firme, sem arquear a lombar.",
      "Empurre para cima até quase estender os cotovelos; desça controlando."] },
    "Flexão pike": { img: "Handstand_Push-Ups", cues: [
      "Quadril alto (corpo em V invertido), mãos na largura dos ombros.",
      "Desça a cabeça em direção ao chão, à frente das mãos.",
      "Empurre de volta. Pés num banco deixam mais difícil."] },
    "Elevação lateral com halteres": { img: "Side_Lateral_Raise", cues: [
      "Em pé, halteres ao lado do corpo, cotovelos levemente flexionados.",
      "Eleve os braços para os lados até a altura dos ombros, liderando com os cotovelos.",
      "Sem balançar o tronco; desça devagar (2 s)."] },
    "Elevação lateral com elástico": { img: "Lateral_Raise_-_With_Bands", cues: [
      "Pise no elástico, pontas nas mãos ao lado do corpo.",
      "Eleve os braços para os lados até a altura dos ombros.",
      "Desça devagar, resistindo ao elástico."] },
    "Face pull na polia": { img: "Face_Pull", cues: [
      "Polia na altura do rosto, corda com pegada neutra.",
      "Puxe a corda em direção à testa separando as mãos, cotovelos altos.",
      "Termine com os ombros girados para fora; volte devagar."] },
    "Crucifixo invertido com halteres": { img: "Reverse_Flyes", cues: [
      "Tronco inclinado à frente (ou deitado de bruços num banco inclinado).",
      "Cotovelos levemente flexionados; abra os braços para os lados.",
      "Aperte as escápulas no topo e desça controlando."] },
    "Y-raise deitado": { img: "Reverse_Flyes", cues: [
      "Deitado de bruços (chão ou banco inclinado), braços estendidos à frente.",
      "Eleve os braços formando um Y, polegares para cima.",
      "Segure 1 s em cima e desça devagar. Use pouca ou nenhuma carga."] },

    // ---------------- Costas ----------------
    "Remada baixa na polia": { img: "Seated_Cable_Rows", cues: [
      "Sentado, pés apoiados, joelhos levemente flexionados, tronco ereto.",
      "Puxe o triângulo até o abdômen levando os cotovelos para trás.",
      "Aperte as escápulas 1 s; volte alongando as costas sem arredondar a lombar."] },
    "Remada unilateral com halter": { img: "One-Arm_Dumbbell_Row", cues: [
      "Mão e joelho de um lado apoiados no banco, coluna neutra.",
      "Puxe o halter em direção ao quadril, cotovelo rente ao corpo.",
      "Desça até alongar bem; faça todas as reps e troque."] },
    "Remada invertida": { img: "Inverted_Row", cues: [
      "Deitado sob uma barra (ou mesa firme), corpo reto, calcanhares no chão.",
      "Puxe o peito em direção à barra apertando as escápulas.",
      "Desça controlando. Mais difícil: corpo mais horizontal."] },
    "Remada curvada com barra": { img: "Bent_Over_Barbell_Row", cues: [
      "Tronco inclinado ~45°, joelhos levemente flexionados, coluna neutra.",
      "Puxe a barra até a parte baixa do abdômen, cotovelos para trás.",
      "Desça controlando sem mudar o ângulo do tronco."] },
    "Remada curvada com halteres": { img: "Bent_Over_Two-Dumbbell_Row", cues: [
      "Tronco inclinado ~45°, coluna neutra, halteres pendurados.",
      "Puxe os halteres até o quadril apertando as escápulas.",
      "Desça controlando sem balançar o tronco."] },
    "Remada invertida pegada supinada": { img: "Inverted_Row", cues: [
      "Sob a barra, palmas viradas para você, corpo reto.",
      "Puxe o peito até a barra, cotovelos rentes ao corpo.",
      "Desça controlando."] },
    "Puxada frontal na polia": { img: "Wide-Grip_Lat_Pulldown", cues: [
      "Pegada um pouco mais larga que os ombros, coxas presas no apoio.",
      "Peito para cima; puxe a barra até a parte alta do peito levando os cotovelos para baixo.",
      "Suba devagar até alongar as costas completamente."] },
    "Pullover com halter": { img: "Bent-Arm_Dumbbell_Pullover", cues: [
      "Deitado no banco, halter seguro com as duas mãos acima do peito.",
      "Cotovelos levemente flexionados; leve o halter para trás da cabeça até alongar.",
      "Volte puxando com as costas até a linha do peito."] },
    "Barra fixa (ou negativa)": { img: "Pullups", cues: [
      "Pegada um pouco mais larga que os ombros, corpo pendurado.",
      "Puxe levando o peito em direção à barra, cotovelos para baixo.",
      "Desça até estender os braços. Ainda não sobe? Pule até o topo e desça em 3-5 s (negativa)."] },

    // ---------------- Braços ----------------
    "Rosca direta com barra": { img: "Barbell_Curl", cues: [
      "Em pé, pegada na largura dos ombros, cotovelos colados ao corpo.",
      "Suba a barra flexionando só os cotovelos, sem balançar o tronco.",
      "Desça devagar até estender totalmente."] },
    "Rosca alternada com halteres": { img: "Dumbbell_Alternate_Bicep_Curl", cues: [
      "Halteres ao lado do corpo, palmas para frente.",
      "Suba um braço de cada vez sem mover o cotovelo.",
      "Desça devagar até estender totalmente."] },
    "Rosca com elástico": { img: "Dumbbell_Bicep_Curl", cues: [
      "Pise no elástico, pontas nas mãos, palmas à frente.",
      "Flexione os cotovelos sem afastá-los do corpo.",
      "Desça devagar resistindo ao elástico."] },
    "Tríceps na polia (corda)": { img: "Triceps_Pushdown_-_Rope_Attachment", cues: [
      "Cotovelos colados ao corpo, tronco levemente inclinado.",
      "Estenda os cotovelos separando as pontas da corda no final.",
      "Volte devagar até ~90°, sem mexer os ombros."] },
    "Tríceps francês com halter": { img: "Dumbbell_One-Arm_Triceps_Extension", cues: [
      "Sentado, halter acima da cabeça seguro com as duas mãos.",
      "Desça o halter atrás da cabeça mantendo os cotovelos apontados para cima.",
      "Estenda os cotovelos sem abrir os braços."] },
    "Flexão diamante": { img: "Push-Ups_-_Close_Triceps_Position", cues: [
      "Mãos juntas sob o peito (polegares e indicadores formando um losango).",
      "Corpo reto; desça com os cotovelos rentes ao corpo.",
      "Empurre de volta. Difícil? Apoie os joelhos."] },

    // ---------------- Core ----------------
    "Abdominal na polia": { img: "Cable_Crunch", cues: [
      "Ajoelhado, corda junto à cabeça.",
      "Enrole a coluna levando os cotovelos em direção às coxas (o quadril fica parado).",
      "Volte devagar alongando o abdômen."] },
    "Abdominal com carga": { img: "Weighted_Crunches", cues: [
      "Deitado, joelhos flexionados, anilha ou halter no peito.",
      "Enrole a coluna tirando as escápulas do chão.",
      "Desça devagar, sem puxar o pescoço."] },
    "Prancha / abdominal": { img: "Plank", cues: [
      "Antebraços sob os ombros, corpo reto da cabeça ao calcanhar.",
      "Contraia abdômen e glúteos; não deixe o quadril cair nem subir.",
      "Registre as reps como segundos ÷ 5 (ex.: 40 s = 8) ou troque por abdominais."] },
  };

  function media(name) { return M[name] || null; }
  function videoUrl(name) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " execução correta");
  }
  const api = { MEDIA: M, media, videoUrl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MEDIA = api;
})(typeof self !== "undefined" ? self : this);
