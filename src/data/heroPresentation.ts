import type { LanguageCode } from '../types.ts';
import heroSceneProblem from '../assets/images/hero_scene_problem_1797954040660.jpg';
import heroSceneSolutionSetup from '../assets/images/hero_scene_solution_setup_1797954039601.jpg';
import heroSceneExercise from '../assets/images/hero_scene_exercise_1796742243828.jpg';
import heroSceneHandCoordination from '../assets/images/hero_scene_hand_coordination_1796742244177.jpg';
import heroSceneSmartBrain from '../assets/images/hero_scene_smart_brain_1796742243680.jpg';
import heroSceneSafeReward from '../assets/images/hero_scene_safe_reward_1796742244261.jpg';

export type PresentationAct = 'problem' | 'solution' | 'how' | 'result';
export type PresentationHudType =
  | 'problem_loop'
  | 'parent_setup'
  | 'exercise_reps'
  | 'asl_match'
  | 'brain_quiz'
  | 'safe_timer';

export interface HeroVideoScene {
  id: string;
  act: PresentationAct;
  actLabel: string;
  chapter: string;
  shortChapter: string;
  durationMs: number;
  imageSrc: string;
  imageAlt: string;
  metricText: string;
  title: string;
  caption: string;
  narration: string;
  hudType: PresentationHudType;
  hudLine1: string;
  hudLine2: string;
  kenBurns: 'zoom-in-left' | 'zoom-in-right' | 'zoom-out-center' | 'pan-right';
}

export interface LandingStoryCopy {
  kicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  watchFullBtn: string;
  videoLabel: string;
  playAudioBtn: string;
  muteAudioBtn: string;
  downloadHdBtn: string;
  renderingHdBtn: string;
  cinemaBtn: string;
  closeCinemaBtn: string;
  endCardHeadline: string;
  endCardSubline: string;
  problemSectionEyebrow: string;
  problemSectionTitle: string;
  beforeLabel: string;
  beforeHeadline: string;
  beforePoints: string[];
  afterLabel: string;
  afterHeadline: string;
  afterPoints: string[];
  pillarsEyebrow: string;
  pillarsTitle: string;
  pillarsSubtitle: string;
  pillars: Array<{
    num: string;
    title: string;
    outcome: string;
    body: string;
  }>;
  scenes: Omit<HeroVideoScene, 'imageSrc' | 'kenBurns' | 'durationMs' | 'act' | 'hudType'>[];
}

export const HERO_SCENE_ASSETS: Array<{
  imageSrc: string;
  kenBurns: HeroVideoScene['kenBurns'];
  durationMs: number;
  act: PresentationAct;
  hudType: PresentationHudType;
}> = [
  {
    imageSrc: heroSceneProblem,
    kenBurns: 'zoom-in-left',
    durationMs: 7600,
    act: 'problem',
    hudType: 'problem_loop',
  },
  {
    imageSrc: heroSceneSolutionSetup,
    kenBurns: 'zoom-in-right',
    durationMs: 7400,
    act: 'solution',
    hudType: 'parent_setup',
  },
  {
    imageSrc: heroSceneExercise,
    kenBurns: 'pan-right',
    durationMs: 7400,
    act: 'how',
    hudType: 'exercise_reps',
  },
  {
    imageSrc: heroSceneHandCoordination,
    kenBurns: 'zoom-in-left',
    durationMs: 7400,
    act: 'how',
    hudType: 'asl_match',
  },
  {
    imageSrc: heroSceneSmartBrain,
    kenBurns: 'zoom-in-right',
    durationMs: 7400,
    act: 'how',
    hudType: 'brain_quiz',
  },
  {
    imageSrc: heroSceneSafeReward,
    kenBurns: 'zoom-out-center',
    durationMs: 7800,
    act: 'result',
    hudType: 'safe_timer',
  },
];

export const LANDING_STORY_I18N: Record<LanguageCode, LandingStoryCopy> = {
  en: {
    kicker: 'Active Screen Time · Free Beta · Ages 3–12',
    heroHeadline: 'End passive screen fights. Turn video time into movement and learning.',
    heroSubheadline:
      'Kids spend hours sitting still on endless YouTube autoplay—and melt down when you take the tablet away. Vladistation Kids flips screen time into a 2-minute active reward loop: move on camera, train hand coordination, answer brain challenges, and unlock locked safe video time.',
    watchFullBtn: 'Watch Video Presentation (0:45)',
    videoLabel: 'Problem & How It Works · 0:45',
    playAudioBtn: 'Play with Voice',
    muteAudioBtn: 'Mute Voice',
    downloadHdBtn: 'Download HD Video',
    renderingHdBtn: 'Exporting HD…',
    cinemaBtn: 'Full Screen',
    closeCinemaBtn: 'Close Presentation',
    endCardHeadline: 'Kids play to watch. Parents stay in control.',
    endCardSubline: 'Try free today at vladistation.com · No installs required',
    problemSectionEyebrow: 'The problem we solve',
    problemSectionTitle: 'Why passive YouTube creates daily battles—and how Vladistation fixes it',
    beforeLabel: 'Without Vladistation · Passive Screen Loop',
    beforeHeadline: 'Hours of slumped sitting, random rabbit holes, and tantrums',
    beforePoints: [
      'Kids sit motionless for hours while autoplay feeds endless unvetted videos.',
      'One tap on a YouTube logo or sidebar pulls them outside safe educational channels.',
      'Taking the phone or tablet away triggers tears and daily arguments.',
    ],
    afterLabel: 'With Vladistation Kids · Active Reward Loop',
    afterHeadline: 'Earned movement, focused hands, sharper minds, and calm auto-pause',
    afterPoints: [
      'Every 5–10 minutes of video is earned through 2 minutes of camera-counted exercise, ASL hand signs, and brain quizzes.',
      'Built-in YouTube click-shield keeps kids locked inside your parent-approved educational channels.',
      'A clear countdown timer pauses playback cleanly at 00:00—so the app sets the boundary, not a fight.',
    ],
    pillarsEyebrow: 'How every 2-minute round works',
    pillarsTitle: 'Four real skills built into every screen-time reward',
    pillarsSubtitle:
      'Instead of arguing over tablets, kids happily complete a quick mix of movement, fine motor hand control, and brain training to earn their approved video.',
    pillars: [
      {
        num: '01',
        title: 'Exercise & Gross Motor Energy',
        outcome: '6 camera-counted movements',
        body: 'Live on-device pose tracking counts real jumping jacks, squats, arms-up stretches, punches, nose-touches, and push-ups with enthusiastic voice counting—burning energy indoors before sitting down to watch.',
      },
      {
        num: '02',
        title: 'Fine-Tune Hand & Finger Coordination',
        outcome: '11 ASL hand signs · live hand tracking',
        body: 'Realistic anatomical hand guides and real-time finger detection train dexterity, bilateral focus, and fine motor precision as kids match and hold clear ASL hand shapes.',
      },
      {
        num: '03',
        title: 'Train the Brain & Build Smarter Vocabulary',
        outcome: '7 languages · Math, ABC & Healthy Foods',
        body: 'Age-scaled counting, math, alphabet, colors, shapes, and fresh vegetables & salad recognition run in English, Spanish, Brazilian Portuguese, Russian, French, Italian, and Haitian Creole.',
      },
      {
        num: '04',
        title: 'Safe Video Reward with Automatic Pause',
        outcome: 'Approved channels only · 30/60/90 min daily cap',
        body: 'Videos play inside a click-shielded player locked strictly to your approved channels. When the timer hits 00:00, playback pauses cleanly until the next active round.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'The Problem',
        chapter: '01 · The Problem',
        shortChapter: '01 Problem',
        imageAlt: 'Child sitting passively on a dim couch staring at a tablet while a worried parent watches',
        metricText: 'The Daily Screen Struggle · Passive Sitting & Tantrums',
        title: 'Hours of passive watching—and fights when it stops',
        caption: 'Endless YouTube autoplay keeps kids sitting still, pulls them into random videos, and triggers meltdowns when parents say time is up.',
        narration:
          'Every parent knows this struggle: kids glued to endless YouTube autoplay for hours, sitting still, clicking random videos, and melting down the second you take the screen away.',
        hudLine1: 'Passive Autoplay · 2h 14m',
        hudLine2: 'Zero movement · Rabbit holes · Screen fights',
      },
      {
        id: 'solution',
        actLabel: 'The Solution',
        chapter: '02 · The Solution',
        shortChapter: '02 Setup',
        imageAlt: 'Mother and smiling child choosing safe educational channels together in a bright sunlit living room',
        metricText: '30-Second Parent Setup · Approved Channels & Limits',
        title: 'Flip screen time into a healthy earned reward',
        caption: 'Parents pick safe educational YouTube channels and set a daily limit. Kids earn every video block through a fun 2-minute active round.',
        narration:
          'Vladistation Kids flips the script in thirty seconds. Parents choose approved educational channels and set daily limits, so kids earn every minute of video through healthy play.',
        hudLine1: 'Parent Picks Channels -> 2-Min Play -> Safe Video',
        hudLine2: 'PIN-locked controls · 6 curated kids channels ready',
      },
      {
        id: 'exercise',
        actLabel: 'How It Works · Step 1',
        chapter: '03 · Move Body',
        shortChapter: '03 Move',
        imageAlt: 'Child doing jumping jacks in a sunlit living room in front of a tablet',
        metricText: 'Step 1 · Private On-Device Camera Counts Real Reps',
        title: 'Move the body before sitting down',
        caption: 'Live on-device pose tracking counts jumping jacks, squats, and stretches—100% private, never recorded or uploaded.',
        narration:
          'Step one: get off the couch and move! Our private on-device camera counts real jumping jacks, squats, and stretches, burning healthy energy before sitting down.',
        hudLine1: 'Jumping Jacks · Live Pose Counter',
        hudLine2: '100% on-device camera · Never recorded',
      },
      {
        id: 'hands',
        actLabel: 'How It Works · Step 2',
        chapter: '04 · Hand Control',
        shortChapter: '04 Hands',
        imageAlt: 'Young child carefully forming an ASL hand sign in front of a tablet',
        metricText: 'Step 2 · Live ASL Hand & Finger Tracking',
        title: 'Fine-tune hand & finger coordination',
        caption: 'Realistic human hand guides build finger dexterity, visual focus, and sign-language vocabulary in real time.',
        narration:
          'Step two: fine-tune hand coordination! Realistic human hand guides and live finger tracking help kids practice clear sign language shapes and motor precision.',
        hudLine1: 'ASL Sign Match · Live Finger Detection',
        hudLine2: '11 signs · Fine motor & focus training',
      },
      {
        id: 'brain',
        actLabel: 'How It Works · Step 3',
        chapter: '05 · Smart Brain',
        shortChapter: '05 Brain',
        imageAlt: 'Smiling child answering a tablet quiz about numbers and fresh vegetables',
        metricText: 'Step 3 · Voice & Touch Challenges in 7 Languages',
        title: 'Train the brain in 7 languages',
        caption: 'Kids speak or tap answers for counting, math, letters, colors, shapes, and fresh healthy foods with an excited friendly voice.',
        narration:
          'Step three: sharpen the brain! Kids speak or tap answers for math, letters, colors, and healthy vegetables in up to seven languages with an upbeat voice.',
        hudLine1: '2 + 3 = ?  ->  5 Correct!',
        hudLine2: '7 languages · Voice & touch · Age-scaled 3–12',
      },
      {
        id: 'reward',
        actLabel: 'The Result',
        chapter: '06 · Safe Reward',
        shortChapter: '06 Reward',
        imageAlt: 'Happy child relaxing on a sofa watching an approved tablet video while parent smiles',
        metricText: 'Click-Shielded Player · Automatic Pause at 00:00',
        title: 'Locked safe video—happy kids, calm parents',
        caption: 'Kids cannot click out to YouTube. When the timer reaches 00:00, the video pauses automatically until the next healthy round.',
        narration:
          'And the result: earned video time locked safely inside Vladistation, with zero YouTube clicks and a clean automatic pause at zero. Happy kids, calm parents.',
        hudLine1: 'Safe Video Locked · YouTube Click-Shield ON',
        hudLine2: 'Auto-pauses cleanly at 00:00 · Zero arguments',
      },
    ],
  },

  es: {
    kicker: 'Tiempo de Pantalla Activo · Beta Gratis · 3–12 Años',
    heroHeadline: 'Termina las peleas por pantallas. Convierte videos en movimiento y aprendizaje.',
    heroSubheadline:
      'Los niños pasan horas sentados frente a YouTube en reproducción automática—y lloran cuando quitas la tableta. Vladistation Kids cambia eso: 2 minutos de ejercicio en cámara, motricidad fina y retos mentales para ganar video seguro con pausa automática.',
    watchFullBtn: 'Ver Presentación en Video (0:45)',
    videoLabel: 'Problema y Cómo Funciona · 0:45',
    playAudioBtn: 'Reproducir con Voz',
    muteAudioBtn: 'Silenciar Voz',
    downloadHdBtn: 'Descargar Video HD',
    renderingHdBtn: 'Exportando HD…',
    cinemaBtn: 'Pantalla Completa',
    closeCinemaBtn: 'Cerrar Presentación',
    endCardHeadline: 'Los niños juegan para ver. Los padres tienen el control.',
    endCardSubline: 'Pruébalo gratis hoy en vladistation.com · Sin descargas',
    problemSectionEyebrow: 'El problema que resolvemos',
    problemSectionTitle: 'Por qué YouTube pasivo causa peleas diarias—y cómo lo resuelve Vladistation',
    beforeLabel: 'Sin Vladistation · Ciclo Pasivo',
    beforeHeadline: 'Horas sentados sin moverse, videos al azar y berrinches',
    beforePoints: [
      'Los niños quedan inmóviles por horas mientras la reproducción automática muestra videos sin filtro.',
      'Un solo toque en YouTube los saca de los canales educativos hacia contenido no deseado.',
      'Quitar el celular o la tableta termina en lágrimas y discusiones cada día.',
    ],
    afterLabel: 'Con Vladistation Kids · Recompensa Activa',
    afterHeadline: 'Ejercicio real, manos ágiles, mente despierta y pausa automática',
    afterPoints: [
      'Cada bloque de video se gana con 2 minutos de ejercicio en cámara, señas ASL y retos mentales.',
      'Escudo anti-salida bloquea clics a YouTube y mantiene al niño solo en tus canales aprobados.',
      'El temporizador pausa limpio en 00:00—la app pone el límite sin discusiones.',
    ],
    pillarsEyebrow: 'Cómo funciona cada ronda de 2 minutos',
    pillarsTitle: 'Cuatro habilidades reales antes de cada recompensa de video',
    pillarsSubtitle:
      'En lugar de peleas por la tableta, los niños completan felices 2 minutos de ejercicio, control fino de dedos y retos mentales para ganar su video.',
    pillars: [
      {
        num: '01',
        title: 'Ejercicio y Energía Física',
        outcome: '6 movimientos contados por cámara',
        body: 'La cámara local cuenta saltos, sentadillas, brazos arriba, puños, tocar nariz y lagartijas con conteo hablado alegre—activando el cuerpo antes de ver videos.',
      },
      {
        num: '02',
        title: 'Coordinación Fina de Manos y Dedos',
        outcome: '11 señas ASL · detección en vivo',
        body: 'Guías realistas de manos humanas y seguimiento de dedos entrenan destreza, concentración y motricidad fina mientras el niño imita y mantiene señas ASL.',
      },
      {
        num: '03',
        title: 'Entrena la Mente y el Vocabulario',
        outcome: '7 idiomas · Números, Letras y Comida Sana',
        body: 'Conteo visual, matemáticas, alfabeto, colores, figuras y verduras/ensaladas en Español, Inglés, Portugués de Brasil, Ruso, Francés, Italiano y Criollo.',
      },
      {
        num: '04',
        title: 'Recompensa Segura con Pausa Automática',
        outcome: 'Solo canales aprobados · límite 30/60/90 min',
        body: 'Los videos se reproducen protegidos dentro de la app sin salir a YouTube. Al llegar a 00:00, el video se pausa limpio hasta otra ronda activa.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'El Problema',
        chapter: '01 · El Problema',
        shortChapter: '01 Problema',
        imageAlt: 'Niño sentado pasivamente en el sofá mirando una tableta mientras mamá lo observa preocupada',
        metricText: 'El Problema Diario · Pantallas Pasivas y Berrinches',
        title: 'Horas sentados frente a pantallas—y peleas al parar',
        caption: 'La reproducción automática mantiene a los niños inmóviles, los lleva a videos al azar y genera berrinches cuando dices basta.',
        narration:
          'Todos los padres conocen este problema: niños pegados por horas a YouTube sin moverse, entrando a videos al azar y llorando en cuanto quitas la tableta.',
        hudLine1: 'Autoplay Pasivo · 2h 14m',
        hudLine2: 'Sin movimiento · Videos al azar · Peleas',
      },
      {
        id: 'solution',
        actLabel: 'La Solución',
        chapter: '02 · La Solución',
        shortChapter: '02 Ajuste',
        imageAlt: 'Mamá y niña sonriendo mientras eligen canales educativos seguros juntas en una sala luminosa',
        metricText: 'Configuración en 30s · Canales y Límites Seguros',
        title: 'Convierte la pantalla en una recompensa saludable',
        caption: 'Los padres eligen canales educativos aprobados y límites diarios. Los niños ganan cada video con 2 minutos de juego activo.',
        narration:
          'Vladistation Kids cambia todo en treinta segundos. Los padres eligen canales educativos seguros y límites diarios, y el niño gana cada video jugando y aprendiendo.',
        hudLine1: 'Padres Eligen -> 2 Min Activos -> Video Seguro',
        hudLine2: 'Control con PIN · 6 canales educativos listos',
      },
      {
        id: 'exercise',
        actLabel: 'Cómo Funciona · Paso 1',
        chapter: '03 · Ejercicio',
        shortChapter: '03 Ejercicio',
        imageAlt: 'Niño haciendo saltos de tijera frente a una tableta en la sala',
        metricText: 'Paso 1 · Cámara Local Cuenta Repeticiones Reales',
        title: 'Muévete antes de sentarte a ver',
        caption: 'La cámara privada en tu dispositivo cuenta saltos, sentadillas y estiramientos—nunca graba ni sube video.',
        narration:
          'Paso uno: ¡levántate y muévete! Nuestra cámara privada en el dispositivo cuenta saltos, sentadillas y estiramientos reales antes de sentarse.',
        hudLine1: 'Saltos de Tijera · Contador en Vivo',
        hudLine2: '100% local en tu equipo · Nunca se graba',
      },
      {
        id: 'hands',
        actLabel: 'Cómo Funciona · Paso 2',
        chapter: '04 · Manos',
        shortChapter: '04 Manos',
        imageAlt: 'Niña practicando coordinación fina con una seña ASL frente a una tableta',
        metricText: 'Paso 2 · Seguimiento de Manos y Señas ASL',
        title: 'Afina la coordinación de manos y dedos',
        caption: 'Guías realistas de manos humanas entrenan precisión de dedos, enfoque visual y motricidad fina en tiempo real.',
        narration:
          'Paso dos: ¡afina la coordinación de las manos! Guías realistas y seguimiento de dedos ayudan a practicar señas claras y precisión motora.',
        hudLine1: 'Seña ASL · Detección de Dedos en Vivo',
        hudLine2: '11 señas · Precisión y concentración',
      },
      {
        id: 'brain',
        actLabel: 'Cómo Funciona · Paso 3',
        chapter: '05 · Mente',
        shortChapter: '05 Mente',
        imageAlt: 'Niña feliz respondiendo un reto de números y verduras frente a una tableta',
        metricText: 'Paso 3 · Retos por Voz y Toque en 7 Idiomas',
        title: 'Entrena el cerebro en 7 idiomas',
        caption: 'Responde hablando o tocando sobre números, matemáticas, letras, colores y verduras frescas con voz alegre.',
        narration:
          'Paso tres: ¡entrena tu mente! Los niños responden retos de matemáticas, letras, colores y comida saludable en hasta siete idiomas.',
        hudLine1: '2 + 3 = ?  ->  ¡5 Correcto!',
        hudLine2: '7 idiomas · Voz y toque · Edades 3–12',
      },
      {
        id: 'reward',
        actLabel: 'El Resultado',
        chapter: '06 · Recompensa',
        shortChapter: '06 Premio',
        imageAlt: 'Niña tranquila viendo su video aprobado en el sofá mientras mamá sonríe',
        metricText: 'Reproductor Protegido · Pausa Automática al 00:00',
        title: 'Video seguro bloqueado—niños felices, padres en paz',
        caption: 'No pueden salirse a YouTube. Cuando el reloj llega a 00:00, el video se pausa limpio hasta otra ronda saludable.',
        narration:
          'Y el resultado: tiempo de video seguro dentro de Vladistation, sin salidas a YouTube y con pausa automática al terminar. Niños felices y padres tranquilos.',
        hudLine1: 'Video Protegido · Escudo YouTube ACTIVO',
        hudLine2: 'Pausa automática en 00:00 · Cero discusiones',
      },
    ],
  },

  pt: {
    kicker: 'Tempo de Tela Ativo · Beta Grátis · 3–12 Anos',
    heroHeadline: 'Acabe com brigas por telas. Transforme vídeos em movimento e aprendizado.',
    heroSubheadline:
      'Crianças passam horas paradas no YouTube automático—e choram quando você tira o tablet. O Vladistation Kids vira o jogo: 2 minutos de exercício na câmera, coordenação fina e desafios mentais para ganhar vídeo seguro com pausa automática.',
    watchFullBtn: 'Assistir Apresentação (0:45)',
    videoLabel: 'O Problema e Como Funciona · 0:45',
    playAudioBtn: 'Assistir com Voz',
    muteAudioBtn: 'Silenciar Voz',
    downloadHdBtn: 'Baixar Vídeo HD',
    renderingHdBtn: 'Exportando HD…',
    cinemaBtn: 'Tela Cheia',
    closeCinemaBtn: 'Fechar Apresentação',
    endCardHeadline: 'Crianças brincam para assistir. Pais no controle.',
    endCardSubline: 'Teste grátis hoje em vladistation.com · Sem instalação',
    problemSectionEyebrow: 'O problema que resolvemos',
    problemSectionTitle: 'Por que o YouTube passivo gera brigas diárias—e como o Vladistation resolve',
    beforeLabel: 'Sem Vladistation · Tela Passiva',
    beforeHeadline: 'Horas paradas, vídeos aleatórios e birras ao desligar',
    beforePoints: [
      'Crianças ficam imóveis por horas enquanto o autoplay roda vídeos sem filtro.',
      'Um clique no logo do YouTube tira a criança dos canais educativos.',
      'Tirar o celular ou tablet vira briga e choro todos os dias.',
    ],
    afterLabel: 'Com Vladistation Kids · Recompensa Ativa',
    afterHeadline: 'Corpo em movimento, mãos precisas, mente ativa e pausa automática',
    afterPoints: [
      'Cada bloco de vídeo é conquistado com 2 minutos de exercício, sinais ASL e desafios educativos.',
      'Escudo anti-saída mantém a criança travada apenas nos canais aprovados por você.',
      'O relógio pausa sozinho em 00:00—o app define o limite sem discussões.',
    ],
    pillarsEyebrow: 'Como funciona cada rodada de 2 minutos',
    pillarsTitle: 'Quatro habilidades reais construídas em cada recompensa',
    pillarsSubtitle:
      'Sem brigas pelo tablet: em 2 minutos divertidos a criança faz exercício físico, coordenação fina das mãos e aprendizado ativo para liberar o vídeo.',
    pillars: [
      {
        num: '01',
        title: 'Exercício e Energia Física',
        outcome: '6 movimentos contados pela câmera',
        body: 'A câmera local conta polichinelos, agachamentos, braços para cima, socos, tocar o nariz e flexões com contagem animada antes de assistir.',
      },
      {
        num: '02',
        title: 'Coordenação Motora Fina das Mãos',
        outcome: '11 sinais ASL · rastreamento ao vivo',
        body: 'Guias realistas de mãos humanas e detecção dos dedos treinam destreza, foco e precisão motora fina enquanto a criança forma sinais.',
      },
      {
        num: '03',
        title: 'Treine a Mente em 7 Idiomas',
        outcome: '7 idiomas · Matemática, ABC e Alimentos Saudáveis',
        body: 'Contagem, contas, alfabeto, cores, formas, saladas e legumes em Português do Brasil, Inglês, Espanhol, Russo, Francês, Italiano e Crioulo.',
      },
      {
        num: '04',
        title: 'Recompensa Segura com Pausa Automática',
        outcome: 'Só canais aprovados · limite 30/60/90 min',
        body: 'Vídeos protegidos dentro do app sem sair para o YouTube. Quando o relógio zera, pausa limpa até a próxima rodada.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'O Problema',
        chapter: '01 · O Problema',
        shortChapter: '01 Problema',
        imageAlt: 'Criança sentada passivamente no sofá olhando para o tablet enquanto a mãe observa preocupada',
        metricText: 'O Desafio Diário · Tela Passiva e Birras',
        title: 'Horas paradas na tela—e brigas quando acaba',
        caption: 'O autoplay do YouTube prende a criança sem movimento, leva a vídeos aleatórios e causa choro ao desligar.',
        narration:
          'Todo pai conhece essa luta: crianças presas por horas no YouTube automático, sem se mexer, clicando em vídeos aleatórios e fazendo birra quando a tela desliga.',
        hudLine1: 'Autoplay Passivo · 2h 14m',
        hudLine2: 'Sem movimento · Vídeos aleatórios · Brigas',
      },
      {
        id: 'solution',
        actLabel: 'A Solução',
        chapter: '02 · A Solução',
        shortChapter: '02 Ajuste',
        imageAlt: 'Mãe e filha sorrindo ao escolher canais educativos seguros juntas na sala iluminada',
        metricText: 'Configuração em 30s · Canais e Limites Seguros',
        title: 'Transforme tela em recompensa saudável',
        caption: 'Pais escolhem canais educativos aprovados e limites diários. A criança conquista cada vídeo com 2 minutos ativos.',
        narration:
          'O Vladistation Kids muda o jogo em trinta segundos. Os pais escolhem canais educativos seguros e limites diários, e a criança conquista cada vídeo brincando.',
        hudLine1: 'Pais Escolhem -> 2 Min Ativos -> Vídeo Seguro',
        hudLine2: 'Controle com PIN · 6 canais educativos prontos',
      },
      {
        id: 'exercise',
        actLabel: 'Como Funciona · Passo 1',
        chapter: '03 · Exercício',
        shortChapter: '03 Exercício',
        imageAlt: 'Criança fazendo polichinelos em frente ao tablet na sala iluminada',
        metricText: 'Passo 1 · Câmera Local Conta Repetições Reais',
        title: 'Mexa o corpo antes de assistir',
        caption: 'A câmera privada no aparelho conta polichinelos, agachamentos e alongamentos—sem gravar nada.',
        narration:
          'Passo um: saia do sofá e mexa o corpo! Nossa câmera local conta polichinelos e agachamentos reais antes de assistir.',
        hudLine1: 'Polichinelos · Contador ao Vivo',
        hudLine2: '100% no aparelho · Nunca gravado',
      },
      {
        id: 'hands',
        actLabel: 'Como Funciona · Passo 2',
        chapter: '04 · Mãos',
        shortChapter: '04 Mãos',
        imageAlt: 'Criança treinando coordenação fina dos dedos com sinal ASL no tablet',
        metricText: 'Passo 2 · Rastreamento de Mãos e Sinais ASL',
        title: 'Afine a coordenação das mãos e dedos',
        caption: 'Guias realistas de mãos desenvolvem precisão dos dedos, foco visual e coordenação motora fina.',
        narration:
          'Passo dois: coordenação motora fina! Guias de mãos realistas e rastreamento dos dedos treinam precisão e controle.',
        hudLine1: 'Sinal ASL · Detecção de Dedos ao Vivo',
        hudLine2: '11 sinais · Precisão e foco',
      },
      {
        id: 'brain',
        actLabel: 'Como Funciona · Passo 3',
        chapter: '05 · Mente',
        shortChapter: '05 Mente',
        imageAlt: 'Criança sorrindo ao responder desafio de números e legumes no tablet',
        metricText: 'Passo 3 · Desafios por Voz e Toque em 7 Idiomas',
        title: 'Fique mais esperto em 7 idiomas',
        caption: 'Fale ou toque respostas de matemática, letras, cores e alimentos saudáveis com voz animada.',
        narration:
          'Passo três: treine o cérebro! Desafios divertidos de matemática, letras, cores e vegetais em até sete idiomas.',
        hudLine1: '2 + 3 = ?  ->  5 Correto!',
        hudLine2: '7 idiomas · Voz e toque · 3–12 anos',
      },
      {
        id: 'reward',
        actLabel: 'O Resultado',
        chapter: '06 · Recompensa',
        shortChapter: '06 Prêmio',
        imageAlt: 'Criança feliz assistindo ao vídeo aprovado no sofá enquanto a mãe sorri',
        metricText: 'Player Blindado · Pausa Automática em 00:00',
        title: 'Vídeo seguro travado—crianças felizes, pais em paz',
        caption: 'Impossível sair para o YouTube. No 00:00 o vídeo pausa sozinho até a próxima rodada ativa.',
        narration:
          'E o resultado: vídeo seguro dentro do Vladistation, sem cliques fora para o YouTube e pausa automática no fim do tempo. Crianças felizes, pais tranquilos.',
        hudLine1: 'Vídeo Seguro · Escudo YouTube ATIVO',
        hudLine2: 'Pausa limpa em 00:00 · Zero brigas',
      },
    ],
  },

  ru: {
    kicker: 'Активное экранное время · Бесплатная бета · 3–12 лет',
    heroHeadline: 'Конец спорам за экран. Видео — только после движения и знаний.',
    heroSubheadline:
      'Дети часами сидят перед автоплеем YouTube и плачут, когда планшет забирают. Vladistation Kids меняет правила: 2 минуты спорта перед камерой, моторики рук и умных заданий открывают безопасное видео с авто-паузой.',
    watchFullBtn: 'Смотреть видеопрезентацию (0:45)',
    videoLabel: 'Проблема и решение · 0:45',
    playAudioBtn: 'Смотреть с озвучкой',
    muteAudioBtn: 'Без звука',
    downloadHdBtn: 'Скачать HD видео',
    renderingHdBtn: 'Экспорт HD…',
    cinemaBtn: 'На весь экран',
    closeCinemaBtn: 'Закрыть презентацию',
    endCardHeadline: 'Дети играют, чтобы смотреть. Родители спокойны.',
    endCardSubline: 'Попробуйте бесплатно на vladistation.com · Без установки',
    problemSectionEyebrow: 'Проблема, которую мы решаем',
    problemSectionTitle: 'Почему пассивный YouTube вызывает слёзы—и как Vladistation это исправляет',
    beforeLabel: 'Без Vladistation · Пассивный цикл',
    beforeHeadline: 'Часы без движения, случайные ролики и истерики',
    beforePoints: [
      'Дети часами сидят неподвижно под бесконечный автоплей YouTube.',
      'Одно нажатие на логотип YouTube уводит ребёнка на случайные каналы.',
      'Когда пора выключить планшет, начинаются слёзы и споры.',
    ],
    afterLabel: 'С Vladistation Kids · Активная награда',
    afterHeadline: 'Движение, ловкие пальцы, острый ум и мягкая авто-пауза',
    afterPoints: [
      'Каждый блок видео зарабатывается 2 минутами упражнений, жестов ASL и умных вопросов.',
      'Защита от кликов блокирует выход на YouTube и оставляет только одобренные каналы.',
      'Таймер мягко ставит паузу на 00:00 — границу держит приложение, без ссор.',
    ],
    pillarsEyebrow: 'Как устроен каждый 2-минутный раунд',
    pillarsTitle: 'Четыре полезных навыка перед каждой наградой',
    pillarsSubtitle:
      'Вместо споров о планшете дети с радостью проходят 2-минутный цикл: движение, точность рук и умные вопросы ради любимого видео.',
    pillars: [
      {
        num: '01',
        title: 'Спорт и физическая активность',
        outcome: '6 упражнений со счётчиком камеры',
        body: 'Локальная камера считает реальные прыжки, приседания, подъёмы рук, удары, касания носа и отжимания с весёлой озвучкой.',
      },
      {
        num: '02',
        title: 'Мелкая моторика рук и пальцев',
        outcome: '11 жестов ASL · распознавание ладони',
        body: 'Реалистичные иллюстрации рук и трекинг пальцев развивают точность движений, ловкость и связь «мозг — рука».',
      },
      {
        num: '03',
        title: 'Ум, речь и полезные привычки',
        outcome: '7 языков · Математика, буквы и овощи',
        body: 'Счёт, математика, алфавит, цвета, фигуры и полезная еда/салаты на 7 языках с дружелюбным живым голосом.',
      },
      {
        num: '04',
        title: 'Безопасная награда с авто-паузой',
        outcome: 'Только ваши каналы · лимит 30/60/90 мин',
        body: 'Защищённый плеер не выпускает на YouTube. На 00:00 просмотр мягко ставится на паузу до нового раунда.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'Проблема',
        chapter: '01 · Проблема',
        shortChapter: '01 Проблема',
        imageAlt: 'Ребёнок пассивно сидит на диване с планшетом, пока мама с тревогой смотрит сзади',
        metricText: 'Ежедневная проблема · Пассивный экран и слёзы',
        title: 'Часы без движения—и слёзы, когда пора выключить',
        caption: 'Автоплей YouTube приковывает к дивану, уводит на случайные ролики и вызывает истерики при остановке.',
        narration:
          'Каждому родителю это знакомо: дети часами сидят перед YouTube без движения, переходят на случайные видео и плачут, когда планшет пора убрать.',
        hudLine1: 'Пассивный автоплей · 2ч 14м',
        hudLine2: 'Без движения · Чужие видео · Споры',
      },
      {
        id: 'solution',
        actLabel: 'Решение',
        chapter: '02 · Решение',
        shortChapter: '02 Настройка',
        imageAlt: 'Мама и улыбающийся ребёнок вместе выбирают безопасные каналы на планшете',
        metricText: 'Настройка за 30 секунд · Ваши каналы и лимиты',
        title: 'Превратите видео в здоровую награду',
        caption: 'Родители выбирают полезные каналы и дневной лимит, а ребёнок зарабатывает просмотр весёлой 2-минутной разминкой.',
        narration:
          'Vladistation Kids меняет всё за тридцать секунд. Родители выбирают полезные каналы и лимит, а ребёнок зарабатывает просмотр полезной игрой.',
        hudLine1: 'Каналы родителей -> 2 мин игры -> Видео',
        hudLine2: 'Защита PIN-кодом · 6 обучающих каналов',
      },
      {
        id: 'exercise',
        actLabel: 'Как работает · Шаг 1',
        chapter: '03 · Спорт',
        shortChapter: '03 Спорт',
        imageAlt: 'Ребёнок делает прыжки перед планшетом в светлой гостиной',
        metricText: 'Шаг 1 · Локальная камера считает упражнения',
        title: 'Двигайся перед просмотром',
        caption: 'Приватная камера на устройстве считает прыжки и приседания—видео никогда не записывается.',
        narration:
          'Шаг первый: встаём и двигаемся! Камера на устройстве считает настоящие прыжки, приседания и разминку перед просмотром.',
        hudLine1: 'Прыжки · Живой счётчик камеры',
        hudLine2: '100% на устройстве · Без записи',
      },
      {
        id: 'hands',
        actLabel: 'Как работает · Шаг 2',
        chapter: '04 · Моторика',
        shortChapter: '04 Руки',
        imageAlt: 'Ребёнок тренирует мелкую моторику пальцев жестом ASL перед планшетом',
        metricText: 'Шаг 2 · Трекинг пальцев и жесты ASL',
        title: 'Развивай мелкую моторику рук',
        caption: 'Реалистичные подсказки рук тренируют точность пальцев и внимание в реальном времени.',
        narration:
          'Шаг второй: мелкая моторика рук! Реалистичные подсказки и трекинг пальцев развивают точность и координацию.',
        hudLine1: 'Жест ASL · Трекинг пальцев',
        hudLine2: '11 жестов · Моторика и внимание',
      },
      {
        id: 'brain',
        actLabel: 'Как работает · Шаг 3',
        chapter: '05 · Знания',
        shortChapter: '05 Ум',
        imageAlt: 'Улыбающийся ребёнок отвечает на задания по счёту и овощам на планшете',
        metricText: 'Шаг 3 · Вопросы голосом и касанием на 7 языках',
        title: 'Становись умнее на 7 языках',
        caption: 'Отвечай голосом или касанием: математика, буквы, цвета и полезные овощи.',
        narration:
          'Шаг третий: тренируем ум! Счёт, буквы, цвета и полезные овощи голосом или касанием на семи языках.',
        hudLine1: '2 + 3 = ?  ->  5 Верно!',
        hudLine2: '7 языков · Голос и экран · 3–12 лет',
      },
      {
        id: 'reward',
        actLabel: 'Результат',
        chapter: '06 · Награда',
        shortChapter: '06 Награда',
        imageAlt: 'Счастливый ребёнок смотрит видео на диване рядом с улыбающейся мамой',
        metricText: 'Защищённый плеер · Авто-пауза на 00:00',
        title: 'Безопасное видео—счастливые дети и спокойные родители',
        caption: 'Нельзя уйти на YouTube. На 00:00 плеер мягко ставит паузу до следующего активного раунда.',
        narration:
          'И результат: заслуженное видео внутри защищённого плеера, без переходов на YouTube и с авто-паузой по таймеру. Дети рады, родители спокойны.',
        hudLine1: 'Безопасный плеер · Защита YouTube ВКЛ',
        hudLine2: 'Авто-пауза в 00:00 · Никаких споров',
      },
    ],
  },

  fr: {
    kicker: 'Temps d’écran actif · Bêta gratuite · 3–12 ans',
    heroHeadline: 'Fini les conflits d’écran. Transformez la vidéo en mouvement et apprentissage.',
    heroSubheadline:
      'Les enfants restent figés devant YouTube en lecture automatique—et pleurent quand on coupe. Vladistation Kids inverse tout : 2 minutes de sport devant la caméra, motricité fine et défis malins pour gagner une vidéo sécurisée avec pause auto.',
    watchFullBtn: 'Voir la présentation vidéo (0:45)',
    videoLabel: 'Problème & Fonctionnement · 0:45',
    playAudioBtn: 'Lire avec Voix',
    muteAudioBtn: 'Couper la Voix',
    downloadHdBtn: 'Télécharger HD',
    renderingHdBtn: 'Export HD…',
    cinemaBtn: 'Plein écran',
    closeCinemaBtn: 'Fermer la présentation',
    endCardHeadline: 'Les enfants jouent pour regarder. Les parents gardent le contrôle.',
    endCardSubline: 'Essai gratuit sur vladistation.com · Sans installation',
    problemSectionEyebrow: 'Le problème résolu',
    problemSectionTitle: 'Pourquoi YouTube passif crée des tensions—et comment Vladistation y remédie',
    beforeLabel: 'Sans Vladistation · Boucle Passive',
    beforeHeadline: 'Heures immobiles, vidéos imprévues et crises à l’arrêt',
    beforePoints: [
      'Les enfants restent assis sans bouger pendant que la lecture auto enchaîne les vidéos.',
      'Un clic sur YouTube suffit pour quitter les chaînes éducatives.',
      'Reprendre la tablette déclenche larmes et disputes chaque soir.',
    ],
    afterLabel: 'Avec Vladistation Kids · Récompense Active',
    afterHeadline: 'Sport ludique, doigts agiles, esprit vif et pause automatique',
    afterPoints: [
      'Chaque bloc vidéo se gagne par 2 minutes de mouvement, signes ASL et quiz vocaux.',
      'Le bouclier anti-clic verrouille l’enfant uniquement sur vos chaînes approuvées.',
      'Le minuteur met en pause à 00:00 sans discussion ni colère.',
    ],
    pillarsEyebrow: 'Comment fonctionne chaque manche de 2 minutes',
    pillarsTitle: 'Quatre compétences concrètes avant chaque récompense vidéo',
    pillarsSubtitle:
      'Fini les conflits d’écran : en 2 minutes ludiques, l’enfant bouge, entraîne ses doigts et stimule son cerveau pour gagner sa vidéo.',
    pillars: [
      {
        num: '01',
        title: 'Exercice et motricité globale',
        outcome: '6 exercices comptés par caméra',
        body: 'La caméra locale compte jumping jacks, squats, bras levés, coups de poing, toucher le nez et pompes avec une voix enthousiaste.',
      },
      {
        num: '02',
        title: 'Coordination fine des mains et doigts',
        outcome: '11 signes ASL · suivi des doigts en direct',
        body: 'Des mains réalistes et la détection en temps réel affinent la précision des doigts et la coordination œil-main.',
      },
      {
        num: '03',
        title: 'Cerveau plus vif en 7 langues',
        outcome: '7 langues · Maths, ABC et aliments sains',
        body: 'Calcul, lettres, couleurs, formes et légumes/salades en français, anglais, espagnol, portugais brésilien, russe, italien et créole.',
      },
      {
        num: '04',
        title: 'Récompense sûre avec pause auto',
        outcome: 'Chaînes approuvées · limite 30/60/90 min',
        body: 'Lecteur verrouillé sans sortie vers YouTube : pause nette à 00:00 jusqu’à la manche suivante.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'Le Problème',
        chapter: '01 · Le Problème',
        shortChapter: '01 Problème',
        imageAlt: 'Enfant passif sur un canapé devant une tablette pendant qu’un parent inquiet regarde',
        metricText: 'Le Défi Quotidien · Écran Passif et Crises',
        title: 'Des heures sans bouger—et des crises quand on arrête',
        caption: 'La lecture automatique YouTube fige les enfants, les égare vers des vidéos aléatoires et déclenche des colères.',
        narration:
          'Chaque parent connaît cette scène : des enfants figés devant YouTube pendant des heures, cliquant sur n’importe quelle vidéo, puis en larmes dès qu’on coupe l’écran.',
        hudLine1: 'Lecture Auto Passive · 2h 14m',
        hudLine2: 'Zéro mouvement · Dérive YouTube · Conflits',
      },
      {
        id: 'solution',
        actLabel: 'La Solution',
        chapter: '02 · La Solution',
        shortChapter: '02 Réglage',
        imageAlt: 'Maman et enfant souriants choisissant des chaînes éducatives sur tablette',
        metricText: 'Réglage en 30s · Chaînes et Limites Sûres',
        title: 'Transformez l’écran en récompense saine',
        caption: 'Les parents choisissent des chaînes éducatives et une limite. L’enfant gagne chaque vidéo en 2 minutes actives.',
        narration:
          'Vladistation Kids renverse la situation en trente secondes. Les parents choisissent des chaînes éducatives et des limites, et l’enfant gagne sa vidéo en jouant.',
        hudLine1: 'Parents Choisissent -> 2 Min Actives -> Vidéo Sûre',
        hudLine2: 'Code PIN · 6 chaînes éducatives prêtes',
      },
      {
        id: 'exercise',
        actLabel: 'Fonctionnement · Étape 1',
        chapter: '03 · Exercice',
        shortChapter: '03 Sport',
        imageAlt: 'Enfant faisant des sauts devant une tablette dans un salon lumineux',
        metricText: 'Étape 1 · Caméra Locale Compte les Mouvements',
        title: 'Bouger avant de s’asseoir',
        caption: 'La caméra privée sur l’appareil compte sauts, squats et étirements sans jamais rien enregistrer.',
        narration:
          'Étape un : on bouge ! Notre caméra locale compte de vrais sauts, squats et étirements pour dépenser une belle énergie.',
        hudLine1: 'Sauts · Compteur en Direct',
        hudLine2: '100% local · Jamais enregistré',
      },
      {
        id: 'hands',
        actLabel: 'Fonctionnement · Étape 2',
        chapter: '04 · Mains',
        shortChapter: '04 Mains',
        imageAlt: 'Enfant pratiquant un signe ASL devant une tablette pour la motricité fine',
        metricText: 'Étape 2 · Suivi des Doigts et Signes ASL',
        title: 'Affiner la coordination des mains',
        caption: 'Des mains réalistes et le suivi des doigts développent précision et concentration.',
        narration:
          'Étape deux : la motricité fine ! Des guides réalistes et le suivi des doigts entraînent la précision des mains.',
        hudLine1: 'Signe ASL · Détection des Doigts',
        hudLine2: '11 signes · Motricité fine et focus',
      },
      {
        id: 'brain',
        actLabel: 'Fonctionnement · Étape 3',
        chapter: '05 · Cerveau',
        shortChapter: '05 Cerveau',
        imageAlt: 'Enfant souriant répondant à un jeu de chiffres et légumes sur tablette',
        metricText: 'Étape 3 · Défis Voix & Tactile en 7 Langues',
        title: 'Apprendre dans 7 langues',
        caption: 'Réponses vocales ou tactiles : maths, alphabet, couleurs et légumes frais.',
        narration:
          'Étape trois : stimuler l’intelligence ! Maths, lettres, couleurs et légumes sains dans sept langues.',
        hudLine1: '2 + 3 = ?  ->  5 Bravo !',
        hudLine2: '7 langues · Voix & tactile · 3–12 ans',
      },
      {
        id: 'reward',
        actLabel: 'Le Résultat',
        chapter: '06 · Récompense',
        shortChapter: '06 Vidéo',
        imageAlt: 'Enfant détendu regardant sa vidéo sur le canapé près de sa maman',
        metricText: 'Lecteur Verrouillé · Pause Auto à 00:00',
        title: 'Vidéo sûre verrouillée—parents sereins',
        caption: 'Impossible de sortir sur YouTube. À 00:00, la vidéo se met en pause automatiquement.',
        narration:
          'Et le résultat : la vidéo gagnée reste verrouillée dans Vladistation, sans clic vers YouTube et avec pause automatique à zéro. Enfants heureux, parents sereins.',
        hudLine1: 'Vidéo Verrouillée · Bouclier YouTube ACTIF',
        hudLine2: 'Pause propre à 00:00 · Zéro dispute',
      },
    ],
  },

  it: {
    kicker: 'Tempo Schermo Attivo · Beta Gratis · 3–12 Anni',
    heroHeadline: 'Basta litigi sugli schermi. Trasforma i video in movimento e studio.',
    heroSubheadline:
      'I bambini restano fermi per ore su YouTube automatico—e fanno i capricci quando spegni. Vladistation Kids cambia tutto: 2 minuti di movimento, coordinazione mani e quiz per sbloccare video sicuri con pausa automatica.',
    watchFullBtn: 'Guarda la Presentazione (0:45)',
    videoLabel: 'Problema e Funzionamento · 0:45',
    playAudioBtn: 'Guarda con Voce',
    muteAudioBtn: 'Disattiva Voce',
    downloadHdBtn: 'Scarica Video HD',
    renderingHdBtn: 'Esportazione HD…',
    cinemaBtn: 'Schermo Intero',
    closeCinemaBtn: 'Chiudi Presentazione',
    endCardHeadline: 'I bambini giocano per guardare. I genitori hanno il controllo.',
    endCardSubline: 'Prova gratis oggi su vladistation.com · Senza installazioni',
    problemSectionEyebrow: 'Il problema che risolviamo',
    problemSectionTitle: 'Perché YouTube passivo crea litigi—e come Vladistation lo risolve',
    beforeLabel: 'Senza Vladistation · Ciclo Passivo',
    beforeHeadline: 'Ore fermi sul divano, video casuali e capricci',
    beforePoints: [
      'I bambini restano immobili mentre l’autoplay mostra video infiniti senza filtri.',
      'Un tocco sul logo YouTube li porta fuori dai canali educativi.',
      'Togliere tablet o telefono scatena pianti e litigi ogni giorno.',
    ],
    afterLabel: 'Con Vladistation Kids · Premio Attivo',
    afterHeadline: 'Movimento vero, mani agili, mente sveglia e pausa automatica',
    afterPoints: [
      'Ogni video si guadagna con 2 minuti di esercizio, segni ASL e sfide educative.',
      'Lo scudo anti-clic blocca l’uscita su YouTube tenendoli solo sui tuoi canali.',
      'Il timer mette in pausa a 00:00 in modo pulito, senza discussioni.',
    ],
    pillarsEyebrow: 'Come funziona ogni round da 2 minuti',
    pillarsTitle: 'Quattro abilità reali integrate in ogni premio video',
    pillarsSubtitle:
      'Basta litigi per il tablet: in 2 minuti divertenti i bambini fanno movimento, coordinazione delle dita e sfide mentali per sbloccare il video.',
    pillars: [
      {
        num: '01',
        title: 'Esercizio e movimento attivo',
        outcome: '6 movimenti contati dalla fotocamera',
        body: 'La fotocamera locale conta salti, squat, braccia in alto, pugni, tocco del naso e piegamenti con conteggio entusiasta.',
      },
      {
        num: '02',
        title: 'Coordinazione fine di mani e dita',
        outcome: '11 segni ASL · tracciamento dal vivo',
        body: 'Guide realistiche di mani umane e rilevamento delle dita migliorano destrezza, concentrazione e motricità fine.',
      },
      {
        num: '03',
        title: 'Mente più brillante in 7 lingue',
        outcome: '7 lingue · Matematica, ABC e Cibo Sano',
        body: 'Numeri, calcoli, lettere, colori, forme e verdure/insalate in Italiano, Inglese, Spagnolo, Portoghese Brasiliano, Russo, Francese e Creolo.',
      },
      {
        num: '04',
        title: 'Premio video sicuro con pausa auto',
        outcome: 'Solo canali approvati · limite 30/60/90 min',
        body: 'Player protetto che impedisce di uscire su YouTube, con pausa automatica allo scadere del timer.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'Il Problema',
        chapter: '01 · Il Problema',
        shortChapter: '01 Problema',
        imageAlt: 'Bambino seduto passivamente sul divano con tablet mentre un genitore osserva preoccupato',
        metricText: 'Il Problema Quotidiano · Schermi Passivi e Capricci',
        title: 'Ore immobili sullo schermo—e litigi allo stop',
        caption: 'L’autoplay di YouTube blocca i bambini sul divano, li porta su video casuali e scatena pianti quando finisce.',
        narration:
          'Ogni genitore conosce questa scena: bambini incollati per ore a YouTube senza muoversi, su video casuali, e in lacrime appena togli il tablet.',
        hudLine1: 'Autoplay Passivo · 2h 14m',
        hudLine2: 'Zero movimento · Video casuali · Litigi',
      },
      {
        id: 'solution',
        actLabel: 'La Soluzione',
        chapter: '02 · La Soluzione',
        shortChapter: '02 Setup',
        imageAlt: 'Mamma e bambina sorridenti che scelgono canali educativi sicuri sul tablet',
        metricText: 'Setup in 30s · Canali Approvati e Limiti',
        title: 'Trasforma lo schermo in un premio sano',
        caption: 'I genitori scelgono canali educativi e limiti giornalieri. I bambini guadagnano ogni video in 2 minuti attivi.',
        narration:
          'Vladistation Kids cambia tutto in trenta secondi. I genitori scelgono canali educativi sicuri e limiti, e i bambini si guadagnano il video giocando.',
        hudLine1: 'Genitori Scelgono -> 2 Min Attivi -> Video Sicuro',
        hudLine2: 'Blocco PIN · 6 canali educativi pronti',
      },
      {
        id: 'exercise',
        actLabel: 'Come Funziona · Passo 1',
        chapter: '03 · Esercizio',
        shortChapter: '03 Sport',
        imageAlt: 'Bambino che fa salti in soggiorno davanti a un tablet',
        metricText: 'Passo 1 · Fotocamera Locale Conta le Ripetizioni',
        title: 'Muoviti prima di guardare',
        caption: 'La fotocamera privata sul dispositivo conta salti, squat e allungamenti senza registrare nulla.',
        narration:
          'Passo uno: muoviti e fai esercizio! La fotocamera locale conta salti e squat veri prima di sedersi.',
        hudLine1: 'Salti · Contatore dal Vivo',
        hudLine2: '100% sul dispositivo · Mai registrato',
      },
      {
        id: 'hands',
        actLabel: 'Come Funziona · Passo 2',
        chapter: '04 · Mani',
        shortChapter: '04 Mani',
        imageAlt: 'Bambina che allena la coordinazione fine delle dita con un segno ASL',
        metricText: 'Passo 2 · Tracciamento Mani e Segni ASL',
        title: 'Affina la coordinazione delle mani',
        caption: 'Guide realistiche allenano precisione delle dita e concentrazione in tempo reale.',
        narration:
          'Passo due: coordinazione fine delle mani! Guide realistiche e tracciamento dita allenano precisione e controllo.',
        hudLine1: 'Segno ASL · Rilevamento Dita',
        hudLine2: '11 segni · Motricità fine e focus',
      },
      {
        id: 'brain',
        actLabel: 'Come Funziona · Passo 3',
        chapter: '05 · Mente',
        shortChapter: '05 Mente',
        imageAlt: 'Bambina sorridente che risponde a quiz di numeri e verdure sul tablet',
        metricText: 'Passo 3 · Sfide Vocali e Tattili in 7 Lingue',
        title: 'Allena la mente in 7 lingue',
        caption: 'Rispondi a voce o con un tocco su matematica, lettere, colori e verdure sane.',
        narration:
          'Passo tre: allena la mente! Matematica, lettere, colori e verdure sane in sette lingue.',
        hudLine1: '2 + 3 = ?  ->  5 Esatto!',
        hudLine2: '7 lingue · Voce e tocco · 3–12 anni',
      },
      {
        id: 'reward',
        actLabel: 'Il Risultato',
        chapter: '06 · Premio',
        shortChapter: '06 Premio',
        imageAlt: 'Bambina felice sul divano che guarda il video approvato accanto alla mamma',
        metricText: 'Player Protetto · Pausa Automatica a 00:00',
        title: 'Video sicuro bloccato—genitori sereni',
        caption: 'Impossibile uscire su YouTube. A 00:00 il video va in pausa fino al prossimo round.',
        narration:
          'E il risultato: video sicuro dentro Vladistation, zero clic verso YouTube e pausa automatica allo scadere del timer. Bambini felici, genitori sereni.',
        hudLine1: 'Video Protetto · Scudo YouTube ATTIVO',
        hudLine2: 'Pausa pulita a 00:00 · Zero litigi',
      },
    ],
  },

  ht: {
    kicker: 'Tan Ekran Aktif · Beta Gratis · 3–12 An',
    heroHeadline: 'Fini ak diskisyon ekran. Transfòme videyo an egzèsis ak aprann.',
    heroSubheadline:
      'Timoun pase plizyè èdtan chita ap gade YouTube san rete—epi yo kriye lè ou pran tablèt la. Vladistation Kids chanje sa: 2 minit egzèsis, mouvman men ak kesyon entèlijans pou genyen videyo sekirize ak poz otomatik.',
    watchFullBtn: 'Gade Prezantasyon Videyo a (0:45)',
    videoLabel: 'Pwoblèm ak Kijan Li Mache · 0:45',
    playAudioBtn: 'Jwe ak Vwa',
    muteAudioBtn: 'Koupe Vwa',
    downloadHdBtn: 'Telechaje HD',
    renderingHdBtn: 'Anrejistreman HD…',
    cinemaBtn: 'Tout Ekran',
    closeCinemaBtn: 'Fèmen Prezantasyon',
    endCardHeadline: 'Timoun jwe pou yo gade. Paran yo kenbe kontwòl.',
    endCardSubline: 'Eseye gratis jodi a sou vladistation.com · San enstalasyon',
    problemSectionEyebrow: 'Pwoblèm nou rezoud la',
    problemSectionTitle: 'Poukisa YouTube pasif kreye diskisyon—ak kijan Vladistation regle sa',
    beforeLabel: 'San Vladistation · Ekran Pasif',
    beforeHeadline: 'Plizyè èdtan san bouje, videyo o aza ak kriye',
    beforePoints: [
      'Timoun chita san bouje pandan YouTube ap pase videyo youn dèyè lòt san filtè.',
      'Yon sèl klik sou YouTube fè yo kite chanèl edikatif yo.',
      'Pran telefòn oswa tablèt la lakòz kriye ak diskisyon chak jou.',
    ],
    afterLabel: 'Ak Vladistation Kids · Rekonpans Aktif',
    afterHeadline: 'Kò aktif, men presi, lespri klè ak poz otomatik',
    afterPoints: [
      'Chak blòk videyo merite ak 2 minit egzèsis, siy ASL ak kesyon entèlijans.',
      'Pwoteksyon anti-klik bloke sòti sou YouTube epi kenbe sèlman chanèl ou chwazi yo.',
      'Revèy la pran poz pwòp a 00:00—san diskisyon.',
    ],
    pillarsEyebrow: 'Kijan chak wonn 2 minit mache',
    pillarsTitle: 'Kat vrè konpetans anvan chak rekonpans videyo',
    pillarsSubtitle:
      'Pa gen diskisyon pou tablèt ankò: timoun yo kontan fè 2 minit egzèsis, mouvman dwèt presi ak kesyon lespri pou debloke videyo yo.',
    pillars: [
      {
        num: '01',
        title: 'Egzèsis ak Enèji Kò',
        outcome: '6 mouvman kamera konte an dirèk',
        body: 'Kamera lokal la konte so, skwat, leve bra, kout pwen, touche nen ak ponp ak yon vwa ki ankouraje timoun nan.',
      },
      {
        num: '02',
        title: 'Kowòdinasyon Fin Men ak Dwèt',
        outcome: '11 siy ASL · swivi dwèt an dirèk',
        body: 'Imaj reyalis men moun ak deteksyon dwèt antrene presizyon, konsantrasyon ak kowòdinasyon sèvo-men.',
      },
      {
        num: '03',
        title: 'Antrene Lespri nan 7 Lang',
        outcome: '7 lang · Matematik, ABC ak Manje Sante',
        body: 'Konte, matematik, alfabè, koulè, fòm ak legim/salad nan Kreyòl, Anglè, Panyòl, Pòtigè Brezil, Ris, Fransè ak Italyen.',
      },
      {
        num: '04',
        title: 'Rekonpans Videyo Sekirize ak Poz Auto',
        outcome: 'Chanèl apwouve sèlman · limit 30/60/90 min',
        body: 'Videyo a rete pwoteje andedan app la san ale sou YouTube, epi li pran poz pwòp a 00:00.',
      },
    ],
    scenes: [
      {
        id: 'problem',
        actLabel: 'Pwoblèm nan',
        chapter: '01 · Pwoblèm nan',
        shortChapter: '01 Pwoblèm',
        imageAlt: 'Timoun chita pasivman sou sofa ap gade tablèt pandan paran an enkyete',
        metricText: 'Pwoblèm Chak Jou · Ekran Pasif ak Kriye',
        title: 'Plizyè èdtan san bouje—ak kriye lè li fini',
        caption: 'YouTube oto-jwe kenbe timoun chita, mennen yo nan videyo o aza epi kreye kriye lè ou kanpe li.',
        narration:
          'Chak paran konnen pwoblèm sa a: timoun kole devan YouTube pandan plizyè èdtan san bouje, epi yo kriye lè ou pran tablèt la.',
        hudLine1: 'Oto-jwe Pasif · 2è 14m',
        hudLine2: 'Pa gen mouvman · Videyo o aza · Kriye',
      },
      {
        id: 'solution',
        actLabel: 'Solisyon an',
        chapter: '02 · Solisyon an',
        shortChapter: '02 Reglaj',
        imageAlt: 'Manman ak pitit ap souri pandan y ap chwazi chanèl edikatif ansanm',
        metricText: 'Reglaj nan 30s · Chanèl ak Limit Sekirize',
        title: 'Transfòme ekran an rekonpans sante',
        caption: 'Paran chwazi chanèl edikatif ak limit chak jou. Timoun genyen chak videyo ak 2 minit jwèt aktif.',
        narration:
          'Vladistation Kids chanje tout bagay nan trant segonn. Paran chwazi chanèl sekirize ak limit, epi timoun genyen tan videyo pandan y ap jwe.',
        hudLine1: 'Paran Chwazi -> 2 Min Aktif -> Videyo Sekirize',
        hudLine2: 'Kòd PIN · 6 chanèl edikatif pare',
      },
      {
        id: 'exercise',
        actLabel: 'Kijan Li Mache · Etap 1',
        chapter: '03 · Egzèsis',
        shortChapter: '03 Egzèsis',
        imageAlt: 'Timoun k ap fè so devan yon tablèt nan salon an',
        metricText: 'Etap 1 · Kamera Lokal Konte Vrè Mouvman',
        title: 'Bouje kò w anvan w chita',
        caption: 'Kamera prive sou aparèy la konte so, skwat ak etireman—li pa janm anrejistre.',
        narration:
          'Etap en: leve epi bouje kò w! Kamera lokal la konte vrè so ak skwat pou timoun nan fè egzèsis anvan li chita.',
        hudLine1: 'So · Kontè an Dirèk',
        hudLine2: '100% lokal · Pa janm anrejistre',
      },
      {
        id: 'hands',
        actLabel: 'Kijan Li Mache · Etap 2',
        chapter: '04 · Men yo',
        shortChapter: '04 Men yo',
        imageAlt: 'Timoun k ap pratike siy ASL ak men li devan tablèt la',
        metricText: 'Etap 2 · Swivi Men ak Siy ASL',
        title: 'Amelyore kowòdinasyon men ak dwèt',
        caption: 'Imaj men reyalis ede antrene presizyon dwèt ak konsantrasyon an dirèk.',
        narration:
          'Etap de: kowòdinasyon men ak dwèt! Gid men reyalis ede timoun yo pratike siy klè ak kontwòl dwèt.',
        hudLine1: 'Siy ASL · Deteksyon Dwèt',
        hudLine2: '11 siy · Presizyon ak konsantrasyon',
      },
      {
        id: 'brain',
        actLabel: 'Kijan Li Mache · Etap 3',
        chapter: '05 · Lespri',
        shortChapter: '05 Lespri',
        imageAlt: 'Timoun k ap souri pandan li reponn kesyon chif ak legim sou tablèt',
        metricText: 'Etap 3 · Kesyon Vwa ak Manyen nan 7 Lang',
        title: 'Vin pi entèlijan nan 7 lang',
        caption: 'Pale oswa peze repons pou chif, lèt, koulè ak salad fre.',
        narration:
          'Etap twa: antrene lespri w! Kesyon matematik, lèt, koulè ak legim nan sèt lang.',
        hudLine1: '2 + 3 = ?  ->  5 Kòrèk!',
        hudLine2: '7 lang · Vwa ak ekran · 3–12 an',
      },
      {
        id: 'reward',
        actLabel: 'Rezilta a',
        chapter: '06 · Rekonpans',
        shortChapter: '06 Videyo',
        imageAlt: 'Timoun kontan sou sofa k ap gade videyo apwouve bò kote manman li',
        metricText: 'Lektè Pwoteje · Poz Otomatik a 00:00',
        title: 'Videyo sekirize—timoun kontan, paran an pè',
        caption: 'Yo pa ka soti sou YouTube. A 00:00 videyo a pran poz pwòp jiskaske pwochen wonn.',
        narration:
          'Epi rezilta a: videyo sekirize andedan Vladistation, zewo klik sou YouTube ak poz otomatik lè tan an fini. Timoun kontan, paran an pè.',
        hudLine1: 'Videyo Pwoteje · Boukliye YouTube AKTIF',
        hudLine2: 'Poz pwòp a 00:00 · Zewo diskisyon',
      },
    ],
  },
};

export function getHeroVideoScenes(lang: LanguageCode): HeroVideoScene[] {
  const copy = LANDING_STORY_I18N[lang];
  return copy.scenes.map((scene, idx) => ({
    ...scene,
    imageSrc: HERO_SCENE_ASSETS[idx].imageSrc,
    kenBurns: HERO_SCENE_ASSETS[idx].kenBurns,
    durationMs: HERO_SCENE_ASSETS[idx].durationMs,
    act: HERO_SCENE_ASSETS[idx].act,
    hudType: HERO_SCENE_ASSETS[idx].hudType,
  }));
}
