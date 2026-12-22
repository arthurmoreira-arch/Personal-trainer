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
    "Agachamento hack": { t: "Mãos nas alças laterais da máquina; ombros firmes sob as almofadas." },
    "Agachamento livre (peso do corpo)": { t: "Braços estendidos à frente ou mãos juntas no peito." },
    "Passada com halteres": { t: "Halteres ao lado do corpo, pegada neutra (palmas para dentro)." },
    "Cadeira flexora (sentado)": { t: "Segure as manoplas laterais. Sentado gera mais hipertrofia do posterior que deitado, porque o músculo trabalha mais alongado.", r: "Maeo et al. (2021), Med Sci Sports Exerc" },
    "Stiff unilateral com halter": { t: "Halter na mão oposta à perna de apoio; a mão livre pode tocar uma parede para equilíbrio." },
    "Cadeira abdutora": { t: "Segure as manoplas laterais para estabilizar o quadril no banco." },
    "Caminhada lateral com elástico": { t: "Mãos na cintura; elástico acima dos joelhos ou nos tornozelos." },
    "Panturrilha sentada": { t: "Mãos sobre a almofada para estabilizar. Joelho dobrado foca o sóleo." },
    "Panturrilha sentada com halter": { t: "Segure o halter na vertical sobre o joelho da perna que trabalha." },
    "Supino máquina": { t: "Pegada pronada ou neutra (se a máquina tiver), manoplas na linha do meio do peito." },
    "Flexão com pausa embaixo": { w: 1.3, t: "Mãos um pouco além dos ombros, na linha do peito." },
    "Voador (peck deck)": { t: "Pegada neutra nas manoplas verticais (ou antebraços nas almofadas), cotovelos na altura dos ombros." },
    "Crucifixo inclinado com halteres": { t: "Pegada neutra (palmas uma para a outra), cotovelos levemente flexionados." },
    "Puxada supinada": { w: 1.0, t: "Supinada (palmas para você), mãos na largura dos ombros. Envolve mais o bíceps." },
    "Remada curvada pegada neutra": { t: "Pegada neutra (palmas uma para a outra)." },
    "Barra fixa supinada (chin-up)": { w: 1.0, t: "Supinada (palmas para você), mãos na largura dos ombros." },
    "Elevação lateral na polia": { t: "Pegada neutra na manopla, sem girar o polegar para baixo." },
    "Elevação lateral inclinada": { t: "Pegada neutra, polegar para cima." },
    "Rosca martelo": { t: "Neutra (palmas para o corpo) durante todo o movimento." },
    "Rosca martelo com elástico": { t: "Neutra (palmas para o corpo)." },
    "Rosca inclinada com halteres": { t: "Supinada (palmas para frente), braços atrás da linha do corpo para alongar o bíceps." },
    "Tríceps coice com halter": { t: "Pegada neutra; o braço fica parado colado ao corpo." },
    "Tríceps francês na polia": { t: "Corda com pegada neutra, cotovelos apontando para frente. Acima da cabeça o tríceps cresce mais que no pulley.", r: "Maeo et al. (2023), Eur J Sport Sci" },
    "Tríceps no banco": { t: "Mãos na borda do banco, dedos para frente, na largura do quadril." },
    "Elevação de pernas na barra": { w: 1.3, t: "Pronada, mãos um pouco além dos ombros; use straps se a pegada cansar." },
    "Elevação de pernas no banco": { t: "Mãos segurando a borda do banco atrás da cabeça." },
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

  // Exercícios usados como versões mais acessíveis (IMC ≥ 30)
  Object.assign(M, {
    "Agachamento no banco": { img: "Chair_Squat", cues: [
      "Fique de costas para um banco ou cadeira firme, pés na largura dos ombros.",
      "Desça empurrando o quadril para trás até encostar levemente no banco.",
      "Sem relaxar no banco, suba empurrando o chão. Fácil? Use um banco mais baixo ou segure um peso."] },
    "Subida no banco (step-up)": { img: "Dumbbell_Step_Ups", cues: [
      "Pé inteiro sobre um degrau ou banco baixo e firme (altura do joelho ou menos).",
      "Suba empurrando com a perna de cima, sem dar impulso com a de baixo.",
      "Desça controlando. Faça todas as reps de um lado e troque."] },
    "Flexão inclinada (mãos no banco)": { img: "Incline_Push-Up", cues: [
      "Mãos num banco, mesa ou bancada firme, corpo reto da cabeça ao calcanhar.",
      "Desça o peito até a borda, cotovelos a ~45° do tronco.",
      "Empurre de volta. Quanto mais baixo o apoio, mais difícil."] },
    "Flexão inclinada aberta": { img: "Incline_Push-Up_Wide", cues: [
      "Mãos bem afastadas num apoio firme, corpo reto.",
      "Desça o peito até o apoio sentindo alongar o peitoral.",
      "Empurre de volta sem deixar o quadril cair."] },
    "Flexão inclinada fechada": { img: "Incline_Push-Up_Close-Grip", cues: [
      "Mãos juntas num apoio firme, cotovelos rentes ao corpo.",
      "Desça o peito até o apoio.",
      "Empurre estendendo os cotovelos (foco no tríceps)."] },
    "Desenvolvimento com elástico": { img: "Shoulder_Press_-_With_Bands", cues: [
      "Pise no elástico e segure as pontas na altura dos ombros.",
      "Empurre para cima até quase estender os cotovelos, abdômen firme.",
      "Desça devagar resistindo ao elástico."] },
    "Barra fixa com elástico": { img: "Band_Assisted_Pull-Up", cues: [
      "Prenda o elástico na barra e apoie o joelho ou o pé nele.",
      "Puxe levando o peito em direção à barra, cotovelos para baixo.",
      "Desça até estender os braços. Use elásticos mais finos conforme evoluir."] },
  });

  // Exercícios adicionados na versão 2 da biblioteca
  Object.assign(M, {
    "Agachamento hack": { img: "Hack_Squat", cues: [
      "Costas e ombros apoiados no encosto, pés no meio da plataforma na largura dos ombros.",
      "Destrave e desça até a coxa passar da paralela, joelhos acompanhando os pés.",
      "Suba empurrando com o pé inteiro, sem travar os joelhos no topo."] },
    "Agachamento livre (peso do corpo)": { img: "Bodyweight_Squat", cues: [
      "Pés na largura dos ombros, braços à frente para equilíbrio.",
      "Desça empurrando o quadril para trás até a coxa passar da paralela.",
      "Suba empurrando o chão. Fácil? Desça em 3 s ou faça pausa de 2 s embaixo."] },
    "Passada com halteres": { img: "Dumbbell_Lunges", cues: [
      "Halteres ao lado do corpo, dê um passo largo à frente.",
      "Desça até o joelho de trás quase tocar o chão, tronco alto.",
      "Empurre com o pé da frente para voltar. Alterne as pernas."] },
    "Cadeira flexora (sentado)": { img: "Seated_Leg_Curl", cues: [
      "Joelho alinhado ao eixo da máquina, rolo acima do calcanhar, coxa presa pelo apoio.",
      "Incline levemente o tronco à frente: o posterior trabalha mais alongado.",
      "Flexione os joelhos ao máximo, segure 1 s e volte devagar até quase estender."] },
    "Stiff unilateral com halter": { img: "Stiff-Legged_Dumbbell_Deadlift", cues: [
      "Halter na mão oposta à perna de apoio, joelho de apoio levemente flexionado.",
      "Incline o tronco levando a outra perna para trás, quadril nivelado.",
      "Desça até alongar o posterior e volte contraindo o glúteo. Troque de lado."] },
    "Cadeira abdutora": { img: "Thigh_Abductor", cues: [
      "Costas no encosto, pernas apoiadas nas almofadas.",
      "Abra as pernas até o máximo confortável e segure 1 s.",
      "Volte devagar sem deixar o peso bater. Tronco levemente à frente foca mais o glúteo."] },
    "Caminhada lateral com elástico": { img: "Monster_Walk", cues: [
      "Elástico acima dos joelhos ou nos tornozelos, joelhos levemente flexionados.",
      "Dê passos laterais curtos mantendo o elástico sempre esticado.",
      "Conte cada passo como 1 rep; vá e volte o mesmo número de passos."] },
    "Panturrilha sentada": { img: "Seated_Calf_Raise", cues: [
      "Sentado, almofada sobre as coxas perto dos joelhos, ponta dos pés na plataforma.",
      "Desça o calcanhar até alongar bem e pause 1-2 s.",
      "Suba o máximo e segure 1 s. Com o joelho dobrado o foco é o sóleo."] },
    "Panturrilha sentada com halter": { img: "Dumbbell_Seated_One-Leg_Calf_Raise", cues: [
      "Sentado, ponta do pé num degrau, halter apoiado sobre o joelho.",
      "Desça alongando bem e pause 1-2 s.",
      "Suba o máximo e segure 1 s. Troque de perna."] },
    "Supino máquina": { img: "Leverage_Chest_Press", cues: [
      "Ajuste o banco para as manoplas ficarem na linha do meio do peito.",
      "Escápulas para trás, empurre até quase estender os cotovelos.",
      "Volte devagar até sentir alongar o peito."] },
    "Flexão com pausa embaixo": { img: "Pushups", cues: [
      "Posição de flexão normal, corpo reto.",
      "Desça em 3 s e segure 2 s com o peito quase no chão.",
      "Empurre de volta. A pausa elimina o impulso e aumenta o estímulo."] },
    "Voador (peck deck)": { img: "Butterfly", cues: [
      "Banco ajustado para as mãos ficarem na altura do peito, costas apoiadas.",
      "Feche os braços num arco até as manoplas se encontrarem.",
      "Volte devagar até alongar o peito, sem passar muito da linha do ombro."] },
    "Crucifixo inclinado com halteres": { img: "Incline_Dumbbell_Flyes", cues: [
      "Banco a 30°, halteres acima do peito, cotovelos levemente flexionados.",
      "Abra os braços num arco até alongar a parte alta do peito.",
      "Volte pelo mesmo arco contraindo o peito."] },
    "Puxada supinada": { img: "Underhand_Cable_Pulldowns", cues: [
      "Palmas para você, mãos na largura dos ombros, coxas presas.",
      "Puxe a barra até a parte alta do peito, cotovelos para baixo e junto ao corpo.",
      "Suba devagar até alongar as costas."] },
    "Remada curvada pegada neutra": { img: "Bent_Over_Two-Dumbbell_Row_With_Palms_In", cues: [
      "Tronco inclinado ~45°, coluna neutra, palmas viradas uma para a outra.",
      "Puxe os halteres até o quadril, cotovelos rentes ao corpo.",
      "Desça controlando."] },
    "Barra fixa supinada (chin-up)": { img: "Chin-Up", cues: [
      "Palmas para você, mãos na largura dos ombros.",
      "Puxe até o queixo passar da barra, peito em direção à barra.",
      "Desça até estender os braços. Ainda não sobe? Faça só a descida em 3-5 s."] },
    "Elevação lateral na polia": { img: "Cable_Seated_Lateral_Raise", cues: [
      "Polia baixa, cabo passando à frente ou atrás do corpo, cotovelo levemente flexionado.",
      "Eleve o braço para o lado até a altura do ombro.",
      "Desça devagar. A polia mantém tensão também no início do movimento."] },
    "Elevação lateral inclinada": { img: "One-Arm_Incline_Lateral_Raise", cues: [
      "Deitado de lado num banco inclinado (~30-45°), halter na mão de cima.",
      "Eleve o braço até a vertical, cotovelo levemente flexionado.",
      "Desça devagar. Trabalha o deltoide mais alongado que a versão em pé."] },
    "Rosca martelo": { img: "Hammer_Curls", cues: [
      "Halteres ao lado do corpo, palmas viradas para o corpo.",
      "Suba sem girar o punho e sem mover o cotovelo.",
      "Desça devagar até estender totalmente. Trabalha também braquial e antebraço."] },
    "Rosca martelo com elástico": { img: "Hammer_Curls", cues: [
      "Pise no elástico, pontas nas mãos com palmas para dentro.",
      "Flexione os cotovelos sem afastá-los do corpo.",
      "Desça devagar resistindo ao elástico."] },
    "Rosca inclinada com halteres": { img: "Incline_Dumbbell_Curl", cues: [
      "Banco a 45-60°, costas apoiadas, braços pendurados atrás da linha do corpo.",
      "Suba os halteres sem levar os cotovelos à frente.",
      "Desça devagar até estender totalmente: o bíceps trabalha alongado."] },
    "Tríceps coice com halter": { img: "Tricep_Dumbbell_Kickback", cues: [
      "Tronco inclinado, braço colado ao corpo e paralelo ao chão.",
      "Estenda o cotovelo até o braço ficar reto e segure 1 s.",
      "Volte devagar sem mexer o ombro."] },
    "Tríceps francês na polia": { img: "Cable_Rope_Overhead_Triceps_Extension", cues: [
      "De costas para a polia, corda atrás da cabeça, cotovelos apontando para frente.",
      "Estenda os cotovelos acima da cabeça sem abrir os braços.",
      "Volte devagar até alongar bem o tríceps."] },
    "Tríceps no banco": { img: "Bench_Dips", cues: [
      "Mãos na borda de um banco atrás de você, pernas à frente.",
      "Desça dobrando os cotovelos até ~90°, sem afundar os ombros.",
      "Empurre de volta. Pés mais perto deixam mais fácil."] },
    "Elevação de pernas na barra": { img: "Hanging_Leg_Raise", cues: [
      "Pendurado na barra, ombros firmes (não solte o corpo).",
      "Eleve as pernas enrolando o quadril para cima, sem balançar.",
      "Desça devagar. Difícil? Faça com os joelhos dobrados."] },
    "Elevação de pernas no banco": { img: "Flat_Bench_Lying_Leg_Raise", cues: [
      "Deitado no banco, mãos segurando a borda atrás da cabeça.",
      "Eleve as pernas e tire levemente o quadril do banco no final.",
      "Desça devagar sem arquear a lombar."] },
  });

  /* Onde pegar: w = largura das mãos em múltiplos da largura dos ombros (para o desenho),
   * t = instrução, r = referência quando há estudo específico. */
  const G = {
    "Agachamento livre": { w: 1.4, t: "Pronada, mãos pouco além dos ombros. Barra no trapézio (não no pescoço), punhos retos e cotovelos apontando para baixo." },
    "Agachamento goblet": { t: "Segure a cabeça do halter com as duas mãos em concha, junto ao peito." },
    "Agachamento búlgaro": { t: "Halteres pendurados ao lado do corpo, pegada neutra (palmas para dentro), ou mãos na cintura sem carga." },
    "Agachamento no banco": { t: "Braços estendidos à frente para equilíbrio, ou halter junto ao peito." },
    "Leg press 45°": { t: "Mãos nas alças laterais. Pés no meio da plataforma, na largura do quadril: pés mais altos = mais glúteo e posterior; mais baixos = mais quadríceps.", r: "Da Silva et al. (2008), JSCR" },
    "Afundo com halteres": { t: "Halteres ao lado do corpo, pegada neutra (palmas para dentro)." },
    "Afundo alternado": { t: "Mãos na cintura ou braços soltos acompanhando o movimento." },
    "Subida no banco (step-up)": { t: "Halteres ao lado do corpo com pegada neutra, ou sem carga segurando em algo para equilíbrio." },
    "Levantamento terra romeno": { w: 1.1, t: "Pronada (palmas para trás), mãos logo fora das coxas. Se a pegada cansar antes do posterior, use straps." },
    "Stiff com halteres": { t: "Pegada pronada, halteres à frente das coxas, deslizando rente às pernas." },
    "Elevação de quadril unilateral": { t: "Braços no chão ao lado do corpo, palmas para baixo, para estabilizar." },
    "Hip thrust com barra": { w: 1.6, t: "Pronada, mãos um pouco além do quadril, só para estabilizar a barra. Use uma espuma na barra." },
    "Hip thrust com halter": { t: "Halter na horizontal sobre o quadril, seguro pelas duas pontas." },
    "Hip thrust unilateral": { t: "Braços abertos apoiados no banco para estabilizar o tronco." },
    "Mesa flexora": { t: "Segure as manoplas na frente para manter o quadril colado no banco." },
    "Flexão nórdica assistida": { t: "Mãos à frente do peito, prontas para amortecer a descida." },
    "Cadeira extensora": { t: "Segure as alças laterais do banco para não levantar o quadril." },
    "Agachamento sissy": { t: "Uma mão num apoio fixo (barra, batente) só para equilíbrio." },
    "Panturrilha em pé na máquina": { t: "Mãos nas alças da máquina; ombros firmes sob as almofadas." },
    "Panturrilha em pé com halter": { t: "Halteres ao lado do corpo, pegada neutra." },
    "Panturrilha unilateral no degrau": { t: "Mão livre na parede; a outra pode segurar um halter do lado da perna que trabalha." },
    "Supino reto com barra": { w: 1.5, t: "Pronada, ~1,5× a largura dos ombros (antebraço na vertical embaixo). Barra na base da palma, punho reto, polegar em volta da barra. Pegadas muito abertas aumentam o estresse no ombro.", r: "Green & Comfort (2007), Strength Cond J" },
    "Supino reto com halteres": { t: "Pronada ou levemente girada para dentro (~45°), punhos retos sobre os cotovelos." },
    "Flexão de braço": { w: 1.3, t: "Mãos um pouco além dos ombros, na linha do peito, dedos à frente." },
    "Flexão com mãos afastadas": { w: 1.8, t: "Mãos bem além dos ombros, dedos levemente para fora." },
    "Flexão com pés elevados": { w: 1.3, t: "Mãos um pouco além dos ombros, na linha do peito." },
    "Flexão inclinada (mãos no banco)": { w: 1.3, t: "Mãos na borda do apoio, um pouco além dos ombros." },
    "Flexão inclinada aberta": { w: 1.8, t: "Mãos bem além dos ombros na borda do apoio." },
    "Flexão inclinada fechada": { w: 0.8, t: "Mãos próximas, na largura do peito ou menos." },
    "Supino inclinado com halteres": { t: "Pronada ou levemente girada para dentro, punhos retos sobre os cotovelos." },
    "Crucifixo na polia (crossover)": { t: "Pegada neutra ou pronada nas manoplas; pense em \"abraçar uma árvore\"." },
    "Crucifixo com halteres": { t: "Pegada neutra (palmas uma para a outra), cotovelos levemente flexionados." },
    "Desenvolvimento com halteres": { t: "Pronada (palmas à frente) ou neutra se o ombro incomodar; punhos sobre os cotovelos." },
    "Desenvolvimento com elástico": { t: "Pronada, mãos na altura dos ombros." },
    "Flexão pike": { w: 1.2, t: "Mãos na largura dos ombros, dedos abertos à frente." },
    "Elevação lateral com halteres": { t: "Pegada neutra a levemente pronada; não gire o polegar para baixo (\"esvaziar a lata\"), que aperta o ombro.", r: "Reinold et al. (2007), J Athl Train" },
    "Elevação lateral com elástico": { t: "Pegada neutra, sem girar o polegar para baixo." },
    "Face pull na polia": { t: "Corda com pegada neutra e polegares para trás; puxe abrindo as mãos ao lado das orelhas." },
    "Crucifixo invertido com halteres": { t: "Pegada neutra (palmas para dentro)." },
    "Y-raise deitado": { t: "Polegares para cima, braços em Y (~45° da cabeça)." },
    "Remada baixa na polia": { t: "Triângulo com pegada neutra. Pegada aberta ou fechada muda pouco a ativação; escolha a mais confortável.", r: "Lehman et al. (2004), Dyn Med" },
    "Remada unilateral com halter": { t: "Pegada neutra (palma para o corpo)." },
    "Remada invertida": { w: 1.3, t: "Pronada, mãos um pouco além dos ombros." },
    "Remada curvada com barra": { w: 1.3, t: "Pronada, mãos um pouco além dos ombros. Supinada (palmas para cima) também funciona e envolve mais o bíceps." },
    "Remada curvada com halteres": { t: "Pegada neutra ou pronada." },
    "Remada invertida pegada supinada": { w: 1.0, t: "Supinada (palmas para você), mãos na largura dos ombros." },
    "Puxada frontal na polia": { w: 1.5, t: "Pronada, ~1,5× a largura dos ombros, puxando à frente até o peito. Atrás da nuca não traz vantagem e aumenta o risco no ombro.", r: "Signorile et al. (2002), JSCR; Andersen et al. (2014), JSCR" },
    "Pullover com halter": { t: "As duas mãos em concha segurando a cabeça do halter (polegares entrelaçados)." },
    "Barra fixa (ou negativa)": { w: 1.4, t: "Pronada, um pouco além dos ombros. A supinada (palmas para você) é mais fácil e envolve mais o bíceps." },
    "Barra fixa com elástico": { w: 1.4, t: "Pronada, um pouco além dos ombros." },
    "Rosca direta com barra": { w: 1.0, t: "Supinada (palmas para cima), mãos na largura dos ombros. Barra W alivia os punhos." },
    "Rosca alternada com halteres": { t: "Supinada; gire a palma para cima durante a subida." },
    "Rosca com elástico": { t: "Supinada, mãos na largura dos ombros." },
    "Tríceps na polia (corda)": { t: "Pegada neutra na corda, polegares para cima; abra as pontas no final." },
    "Tríceps francês com halter": { t: "As duas mãos em concha sob a cabeça do halter." },
    "Flexão diamante": { w: 0.3, t: "Mãos juntas sob o peito, polegares e indicadores formando um losango." },
    "Agachamento hack": { t: "Mãos nas alças laterais da máquina; ombros firmes sob as almofadas." },
    "Agachamento livre (peso do corpo)": { t: "Braços estendidos à frente ou mãos juntas no peito." },
    "Passada com halteres": { t: "Halteres ao lado do corpo, pegada neutra (palmas para dentro)." },
    "Cadeira flexora (sentado)": { t: "Segure as manoplas laterais. Sentado gera mais hipertrofia do posterior que deitado, porque o músculo trabalha mais alongado.", r: "Maeo et al. (2021), Med Sci Sports Exerc" },
    "Stiff unilateral com halter": { t: "Halter na mão oposta à perna de apoio; a mão livre pode tocar uma parede para equilíbrio." },
    "Cadeira abdutora": { t: "Segure as manoplas laterais para estabilizar o quadril no banco." },
    "Caminhada lateral com elástico": { t: "Mãos na cintura; elástico acima dos joelhos ou nos tornozelos." },
    "Panturrilha sentada": { t: "Mãos sobre a almofada para estabilizar. Joelho dobrado foca o sóleo." },
    "Panturrilha sentada com halter": { t: "Segure o halter na vertical sobre o joelho da perna que trabalha." },
    "Supino máquina": { t: "Pegada pronada ou neutra (se a máquina tiver), manoplas na linha do meio do peito." },
    "Flexão com pausa embaixo": { w: 1.3, t: "Mãos um pouco além dos ombros, na linha do peito." },
    "Voador (peck deck)": { t: "Pegada neutra nas manoplas verticais (ou antebraços nas almofadas), cotovelos na altura dos ombros." },
    "Crucifixo inclinado com halteres": { t: "Pegada neutra (palmas uma para a outra), cotovelos levemente flexionados." },
    "Puxada supinada": { w: 1.0, t: "Supinada (palmas para você), mãos na largura dos ombros. Envolve mais o bíceps." },
    "Remada curvada pegada neutra": { t: "Pegada neutra (palmas uma para a outra)." },
    "Barra fixa supinada (chin-up)": { w: 1.0, t: "Supinada (palmas para você), mãos na largura dos ombros." },
    "Elevação lateral na polia": { t: "Pegada neutra na manopla, sem girar o polegar para baixo." },
    "Elevação lateral inclinada": { t: "Pegada neutra, polegar para cima." },
    "Rosca martelo": { t: "Neutra (palmas para o corpo) durante todo o movimento." },
    "Rosca martelo com elástico": { t: "Neutra (palmas para o corpo)." },
    "Rosca inclinada com halteres": { t: "Supinada (palmas para frente), braços atrás da linha do corpo para alongar o bíceps." },
    "Tríceps coice com halter": { t: "Pegada neutra; o braço fica parado colado ao corpo." },
    "Tríceps francês na polia": { t: "Corda com pegada neutra, cotovelos apontando para frente. Acima da cabeça o tríceps cresce mais que no pulley.", r: "Maeo et al. (2023), Eur J Sport Sci" },
    "Tríceps no banco": { t: "Mãos na borda do banco, dedos para frente, na largura do quadril." },
    "Elevação de pernas na barra": { w: 1.3, t: "Pronada, mãos um pouco além dos ombros; use straps se a pegada cansar." },
    "Elevação de pernas no banco": { t: "Mãos segurando a borda do banco atrás da cabeça." },
    "Abdominal na polia": { t: "Corda ao lado da cabeça, mãos junto às orelhas." },
    "Abdominal com carga": { t: "Anilha ou halter abraçado ao peito." },
    "Prancha / abdominal": { t: "Antebraços paralelos, mãos soltas ou unidas." },
  };
  for (const [k, v] of Object.entries(G)) if (M[k]) M[k].grip = v;

  function media(name) { return M[name] || null; }
  function videoUrl(name) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " execução correta");
  }
  const api = { MEDIA: M, media, videoUrl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MEDIA = api;
})(typeof self !== "undefined" ? self : this);
