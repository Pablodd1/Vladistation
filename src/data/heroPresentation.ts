import type { LanguageCode } from '../types.ts';
import heroSceneExercise from '../assets/images/hero_scene_exercise_1796742243828.jpg';
import heroSceneHandCoordination from '../assets/images/hero_scene_hand_coordination_1796742244177.jpg';
import heroSceneSmartBrain from '../assets/images/hero_scene_smart_brain_1796742243680.jpg';
import heroSceneSafeReward from '../assets/images/hero_scene_safe_reward_1796742244261.jpg';

export interface HeroVideoScene {
  id: string;
  chapter: string;
  durationMs: number;
  imageSrc: string;
  imageAlt: string;
  metricText: string;
  title: string;
  caption: string;
  narration: string;
  kenBurns: 'zoom-in-left' | 'zoom-in-right' | 'zoom-out-center' | 'pan-right';
}

export interface LandingStoryCopy {
  kicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  videoLabel: string;
  playAudioBtn: string;
  muteAudioBtn: string;
  downloadHdBtn: string;
  renderingHdBtn: string;
  pillarsEyebrow: string;
  pillarsTitle: string;
  pillarsSubtitle: string;
  pillars: Array<{
    num: string;
    title: string;
    outcome: string;
    body: string;
  }>;
  scenes: Omit<HeroVideoScene, 'imageSrc' | 'kenBurns' | 'durationMs'>[];
}

export const HERO_SCENE_ASSETS = [
  {
    imageSrc: heroSceneExercise,
    kenBurns: 'zoom-in-left' as const,
    durationMs: 7000,
  },
  {
    imageSrc: heroSceneHandCoordination,
    kenBurns: 'zoom-in-right' as const,
    durationMs: 7000,
  },
  {
    imageSrc: heroSceneSmartBrain,
    kenBurns: 'pan-right' as const,
    durationMs: 7000,
  },
  {
    imageSrc: heroSceneSafeReward,
    kenBurns: 'zoom-out-center' as const,
    durationMs: 7000,
  },
];

export const LANDING_STORY_I18N: Record<LanguageCode, LandingStoryCopy> = {
  en: {
    kicker: 'Active Screen Time · Free Beta · Ages 3–12',
    heroHeadline: 'Exercise, fine-tune hand coordination, and learn before every video.',
    heroSubheadline:
      'Vladistation Kids turns passive YouTube watching into a healthy reward loop: kids move their body on camera, train precise finger and hand coordination with ASL signs, answer voice and visual brain challenges, and earn parent-approved video time that pauses automatically.',
    videoLabel: 'HD Presentation · 0:28',
    playAudioBtn: 'Play with Voice',
    muteAudioBtn: 'Mute Voice',
    downloadHdBtn: 'Save HD Clip',
    renderingHdBtn: 'Recording HD…',
    pillarsEyebrow: 'What your child trains every round',
    pillarsTitle: 'Four real skills built into every screen-time reward',
    pillarsSubtitle:
      'Instead of arguing over tablets, kids happily complete a 2-minute mix of movement, fine motor hand control, and brain training to earn their approved video.',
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
        body: 'Kids choose whether to play bonus questions or watch their earned video from your approved YouTube channels. When the timer hits 00:00, playback pauses cleanly until the next active round.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Exercise',
        imageAlt: 'Child doing jumping jacks in a sunlit living room in front of a tablet',
        metricText: 'Jumping Jacks · 5/5 Counted On-Device',
        title: 'Move the body before watching',
        caption: 'Live camera counts real reps—jumping jacks, squats, stretches, and more.',
        narration:
          'Step one: move and exercise! Our on-device camera counts real jumping jacks, squats, and stretches so kids burn healthy energy before sitting down.',
      },
      {
        id: 'hands',
        chapter: '02 · Hand Control',
        imageAlt: 'Young child carefully forming an ASL hand sign in front of a tablet',
        metricText: 'ASL Hand Tracking · Fine Motor Focus',
        title: 'Fine-tune hand & finger coordination',
        caption: 'Realistic human hand guides build finger precision and brain-to-hand focus.',
        narration:
          'Step two: fine-tune hand coordination! Realistic human hand guides and live finger tracking help kids practice clear sign language shapes and motor control.',
      },
      {
        id: 'brain',
        chapter: '03 · Smart Brain',
        imageAlt: 'Smiling child answering a tablet quiz about numbers and fresh vegetables',
        metricText: '7 Languages · Numbers, Letters & Healthy Food',
        title: 'Train the brain in 7 languages',
        caption: 'Speak or tap answers for counting, math, letters, colors, and healthy salads.',
        narration:
          'Step three: get smarter! Kids speak or tap answers for math, letters, colors, and fresh vegetables in up to seven languages with an excited human voice.',
      },
      {
        id: 'reward',
        chapter: '04 · Safe Reward',
        imageAlt: 'Happy child relaxing on a sofa watching an approved tablet video while parent smiles',
        metricText: '05:00 Auto-Pause · Parent-Approved Channels',
        title: 'Earn safe video time—parents stay calm',
        caption: 'Plays only your approved YouTube stream and pauses cleanly at 00:00.',
        narration:
          'Step four: enjoy the reward! Kids unlock their parent-approved YouTube video on a strict timer that pauses automatically when time is up.',
      },
    ],
  },

  es: {
    kicker: 'Tiempo de Pantalla Activo · Beta Gratis · 3–12 Años',
    heroHeadline: 'Ejercita el cuerpo, afina las manos y aprende antes de cada video.',
    heroSubheadline:
      'Vladistation Kids convierte YouTube en una recompensa saludable: tu hijo se mueve frente a la cámara, entrena coordinación fina de manos con señas ASL, resuelve retos de voz y gana tiempo de video seguro con pausa automática.',
    videoLabel: 'Presentación HD · 0:28',
    playAudioBtn: 'Reproducir con Voz',
    muteAudioBtn: 'Silenciar Voz',
    downloadHdBtn: 'Guardar Clip HD',
    renderingHdBtn: 'Grabando HD…',
    pillarsEyebrow: 'Qué entrena tu hijo en cada ronda',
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
        body: 'Al terminar, el niño elige si quiere más preguntas o ver su video de tus canales aprobados. Al llegar a 00:00, el video se pausa limpio hasta otra ronda.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Ejercicio',
        imageAlt: 'Niño haciendo saltos de tijera frente a una tableta en la sala',
        metricText: 'Saltos · 5/5 Contados Localmente',
        title: 'Muévete antes de ver videos',
        caption: 'La cámara cuenta repeticiones reales: saltos, sentadillas y estiramientos.',
        narration:
          'Paso uno: ¡ejercicio activo! La cámara cuenta saltos, sentadillas y estiramientos reales para que los niños quemen energía sana antes de ver su video.',
      },
      {
        id: 'hands',
        chapter: '02 · Manos',
        imageAlt: 'Niña practicando coordinación fina con una seña ASL frente a una tableta',
        metricText: 'Señas ASL · Motricidad Fina',
        title: 'Afina la coordinación de manos y dedos',
        caption: 'Guías realistas de manos entrenan precisión de dedos y enfoque visual.',
        narration:
          'Paso dos: ¡afina la coordinación de las manos! Guías realistas y seguimiento de dedos ayudan a practicar señas y motricidad fina.',
      },
      {
        id: 'brain',
        chapter: '03 · Mente',
        imageAlt: 'Niña feliz respondiendo un reto de números y verduras frente a una tableta',
        metricText: '7 Idiomas · Matemáticas, ABC y Ensaladas',
        title: 'Entrena el cerebro en 7 idiomas',
        caption: 'Responde hablando o tocando sobre números, letras, colores y comida saludable.',
        narration:
          'Paso tres: ¡entrena tu mente! Los niños responden retos de números, letras, colores y verduras frescas hasta en siete idiomas.',
      },
      {
        id: 'reward',
        chapter: '04 · Recompensa',
        imageAlt: 'Niña tranquila viendo su video aprobado en el sofá mientras mamá sonríe',
        metricText: '05:00 Auto-Pausa · Canales Aprobados',
        title: 'Gana video seguro y padres tranquilos',
        caption: 'Solo reproduce tus canales aprobados de YouTube y pausa exacto al 00:00.',
        narration:
          'Paso cuatro: ¡disfruta la recompensa! El video aprobado se reproduce con reloj exacto y se pausa automáticamente al terminar el tiempo.',
      },
    ],
  },

  pt: {
    kicker: 'Tempo de Tela Ativo · Beta Grátis · 3–12 Anos',
    heroHeadline: 'Exercite o corpo, treine as mãos e aprenda antes de cada vídeo.',
    heroSubheadline:
      'O Vladistation Kids transforma o YouTube em recompensa saudável: a criança se movimenta na câmera, desenvolve coordenação motora fina com sinais ASL, responde desafios de voz e ganha vídeo aprovado com pausa automática.',
    videoLabel: 'Apresentação HD · 0:28',
    playAudioBtn: 'Assistir com Voz',
    muteAudioBtn: 'Silenciar Voz',
    downloadHdBtn: 'Salvar Clipe HD',
    renderingHdBtn: 'Gravando HD…',
    pillarsEyebrow: 'O que seu filho treina em cada rodada',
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
        body: 'Ao terminar, a criança escolhe fazer mais perguntas ou assistir aos canais aprovados. Quando o relógio zera, pausa limpa até a próxima rodada.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Exercício',
        imageAlt: 'Criança fazendo polichinelos em frente ao tablet na sala iluminada',
        metricText: 'Polichinelos · 5/5 Contados no Aparelho',
        title: 'Mexa o corpo antes de assistir',
        caption: 'A câmera conta repetições reais: polichinelos, agachamentos e alongamentos.',
        narration:
          'Passo um: mexa o corpo! Nossa câmera local conta polichinelos e agachamentos reais para gastar energia saudável antes do vídeo.',
      },
      {
        id: 'hands',
        chapter: '02 · Mãos',
        imageAlt: 'Criança treinando coordenação fina dos dedos com sinal ASL no tablet',
        metricText: 'Sinais ASL · Coordenação Fina',
        title: 'Afine a coordenação das mãos e dedos',
        caption: 'Guias realistas de mãos desenvolvem precisão motora e foco.',
        narration:
          'Passo dois: coordenação motora fina! Guias de mãos realistas e rastreamento dos dedos ajudam a treinar controle e precisão.',
      },
      {
        id: 'brain',
        chapter: '03 · Mente',
        imageAlt: 'Criança sorrindo ao responder desafio de números e legumes no tablet',
        metricText: '7 Idiomas · Números, Letras e Saladas',
        title: 'Fique mais esperto em 7 idiomas',
        caption: 'Fale ou toque respostas de matemática, letras, cores e alimentos saudáveis.',
        narration:
          'Passo três: treine o cérebro! Desafios divertidos de matemática, letras, cores e vegetais em até sete idiomas.',
      },
      {
        id: 'reward',
        chapter: '04 · Recompensa',
        imageAlt: 'Criança feliz assistindo ao vídeo aprovado no sofá enquanto a mãe sorri',
        metricText: '05:00 Auto-Pausa · Canais Aprovados',
        title: 'Recompensa segura e pais tranquilos',
        caption: 'Reproduz apenas seus canais aprovados do YouTube e pausa em 00:00.',
        narration:
          'Passo quatro: hora da recompensa! A criança assiste aos canais aprovados pelos pais com pausa automática no fim do tempo.',
      },
    ],
  },

  ru: {
    kicker: 'Активное экранное время · Бесплатная бета · 3–12 лет',
    heroHeadline: 'Спорт, мелкая моторика рук и умные задания перед каждым видео.',
    heroSubheadline:
      'Vladistation Kids превращает YouTube в здоровую награду: ребёнок делает упражнения перед камерой, тренирует точность пальцев жестами ASL, отвечает на вопросы голосом и получает одобренное видео с авто-паузой.',
    videoLabel: 'HD Презентация · 0:28',
    playAudioBtn: 'Смотреть с озвучкой',
    muteAudioBtn: 'Без звука',
    downloadHdBtn: 'Скачать HD клип',
    renderingHdBtn: 'Запись HD…',
    pillarsEyebrow: 'Что развивает каждый раунд',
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
        body: 'После раунда ребёнок выбирает ещё вопросы или видео с одобренных каналов. На 00:00 просмотр мягко ставится на паузу.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Спорт',
        imageAlt: 'Ребёнок делает прыжки перед планшетом в светлой гостиной',
        metricText: 'Прыжки · 5/5 Локальная камера',
        title: 'Двигайся перед просмотром',
        caption: 'Камера считает реальные прыжки, приседания и разминку.',
        narration:
          'Шаг первый: спорт и движение! Камера на устройстве считает настоящие прыжки и приседания перед просмотром.',
      },
      {
        id: 'hands',
        chapter: '02 · Моторика',
        imageAlt: 'Ребёнок тренирует мелкую моторику пальцев жестом ASL перед планшетом',
        metricText: 'Жесты ASL · Точность пальцев',
        title: 'Развивай мелкую моторику рук',
        caption: 'Реалистичные подсказки рук тренируют координацию пальцев и внимание.',
        narration:
          'Шаг второй: мелкая моторика рук! Реалистичные подсказки и трекинг пальцев развивают точность и координацию.',
      },
      {
        id: 'brain',
        chapter: '03 · Знания',
        imageAlt: 'Улыбающийся ребёнок отвечает на задания по счёту и овощам на планшете',
        metricText: '7 языков · Числа, буквы и салаты',
        title: 'Становись умнее на 7 языках',
        caption: 'Отвечай голосом или касанием: счёт, буквы, цвета и полезная еда.',
        narration:
          'Шаг третий: тренируем ум! Счёт, буквы, цвета и полезные овощи на семи языках.',
      },
      {
        id: 'reward',
        chapter: '04 · Награда',
        imageAlt: 'Счастливый ребёнок смотрит видео на диване рядом с улыбающейся мамой',
        metricText: '05:00 Авто-пауза · Одобренные каналы',
        title: 'Безопасное видео по таймеру',
        caption: 'Только одобренные родителями каналы YouTube и чёткая пауза на 00:00.',
        narration:
          'Шаг четвёртый: заслуженная награда! Ребёнок смотрит одобренное видео по таймеру с автоматической паузой.',
      },
    ],
  },

  fr: {
    kicker: 'Temps d’écran actif · Bêta gratuite · 3–12 ans',
    heroHeadline: 'Bouger, affiner la coordination des mains et apprendre avant chaque vidéo.',
    heroSubheadline:
      'Vladistation Kids transforme YouTube en récompense saine : l’enfant fait du sport devant la caméra, travaille sa motricité fine en signes ASL, répond à des défis vocaux et débloque une vidéo approuvée avec pause automatique.',
    videoLabel: 'Présentation HD · 0:28',
    playAudioBtn: 'Lire avec Voix',
    muteAudioBtn: 'Couper la Voix',
    downloadHdBtn: 'Enregistrer HD',
    renderingHdBtn: 'Export HD…',
    pillarsEyebrow: 'Ce que votre enfant entraîne à chaque manche',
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
        body: 'L’enfant choisit plus de questions ou sa vidéo YouTube approuvée, qui se met en pause proprement à 00:00.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Exercice',
        imageAlt: 'Enfant faisant des sauts devant une tablette dans un salon lumineux',
        metricText: 'Sauts · 5/5 Comptés en Local',
        title: 'Bouger avant de regarder',
        caption: 'La caméra compte de vrais sauts, squats et étirements.',
        narration:
          'Étape un : on bouge ! La caméra compte de vrais exercices pour dépenser une belle énergie avant la vidéo.',
      },
      {
        id: 'hands',
        chapter: '02 · Mains',
        imageAlt: 'Enfant pratiquant un signe ASL devant une tablette pour la motricité fine',
        metricText: 'Signes ASL · Motricité fine',
        title: 'Affiner la coordination des mains',
        caption: 'Des mains humaines réalistes entraînent précision des doigts et concentration.',
        narration:
          'Étape deux : la motricité fine ! Des guides réalistes et le suivi des doigts entraînent la coordination des mains.',
      },
      {
        id: 'brain',
        chapter: '03 · Cerveau',
        imageAlt: 'Enfant souriant répondant à un jeu de chiffres et légumes sur tablette',
        metricText: '7 Langues · Maths, Lettres & Légumes',
        title: 'Apprendre dans 7 langues',
        caption: 'Réponses vocales ou tactiles : maths, alphabet, couleurs et légumes.',
        narration:
          'Étape trois : stimuler l’intelligence ! Maths, lettres, couleurs et légumes sains dans sept langues.',
      },
      {
        id: 'reward',
        chapter: '04 · Récompense',
        imageAlt: 'Enfant détendu regardant sa vidéo sur le canapé près de sa maman',
        metricText: '05:00 Pause Auto · Chaînes sûres',
        title: 'Vidéo sûre et parents sereins',
        caption: 'Uniquement vos chaînes YouTube approuvées, pause nette à 00:00.',
        narration:
          'Étape quatre : la récompense ! La vidéo approuvée se lance avec un minuteur strict et une pause automatique.',
      },
    ],
  },

  it: {
    kicker: 'Tempo Schermo Attivo · Beta Gratis · 3–12 Anni',
    heroHeadline: 'Esercizio, coordinazione fine delle mani e studio prima di ogni video.',
    heroSubheadline:
      'Vladistation Kids trasforma YouTube in un premio sano: il bambino fa movimento davanti alla fotocamera, allena la precisione delle dita con i segni ASL, risponde a quiz vocali e guadagna video sicuri con pausa automatica.',
    videoLabel: 'Presentazione HD · 0:28',
    playAudioBtn: 'Guarda con Voce',
    muteAudioBtn: 'Disattiva Voce',
    downloadHdBtn: 'Salva Clip HD',
    renderingHdBtn: 'Registrazione HD…',
    pillarsEyebrow: 'Cosa allena tuo figlio in ogni round',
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
        body: 'Il bambino può chiedere altre domande o guardare il video dai canali approvati, con pausa automatica allo scadere del timer.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Esercizio',
        imageAlt: 'Bambino che fa salti in soggiorno davanti a un tablet',
        metricText: 'Salti · 5/5 Contati in Locale',
        title: 'Muoviti prima di guardare',
        caption: 'La fotocamera conta ripetizioni reali: salti, squat e allungamenti.',
        narration:
          'Passo uno: muoviti e fai esercizio! La fotocamera locale conta salti e squat veri prima del video.',
      },
      {
        id: 'hands',
        chapter: '02 · Mani',
        imageAlt: 'Bambina che allena la coordinazione fine delle dita con un segno ASL',
        metricText: 'Segni ASL · Motricità Fine',
        title: 'Affina la coordinazione delle mani',
        caption: 'Guide realistiche allenano la precisione delle dita e la concentrazione.',
        narration:
          'Passo due: coordinazione fine delle mani! Guide realistiche e tracciamento dita allenano precisione e controllo.',
      },
      {
        id: 'brain',
        chapter: '03 · Mente',
        imageAlt: 'Bambina sorridente che risponde a quiz di numeri e verdure sul tablet',
        metricText: '7 Lingue · Numeri, Lettere e Verdure',
        title: 'Allena la mente in 7 lingue',
        caption: 'Rispondi a voce o con un tocco su matematica, lettere, colori e insalate.',
        narration:
          'Passo tre: allena la mente! Matematica, lettere, colori e verdure sane in sette lingue.',
      },
      {
        id: 'reward',
        chapter: '04 · Premio',
        imageAlt: 'Bambina felice sul divano che guarda il video approvato accanto alla mamma',
        metricText: '05:00 Pausa Auto · Canali Approvati',
        title: 'Premio sicuro, genitori sereni',
        caption: 'Solo i tuoi canali YouTube approvati e pausa automatica a 00:00.',
        narration:
          'Passo quattro: goditi il premio! Video dai canali approvati dai genitori con pausa automatica allo scadere del timer.',
      },
    ],
  },

  ht: {
    kicker: 'Tan Ekran Aktif · Beta Gratis · 3–12 An',
    heroHeadline: 'Fè egzèsis, antrene men yo, epi aprann anvan chak videyo.',
    heroSubheadline:
      'Vladistation Kids transfòme YouTube an rekonpans ki bon pou sante: timoun nan bouje kò li, antrene kowòdinasyon dwèt ak siy ASL, reponn kesyon entèlijans epi genyen tan videyo ki pran poz otomatikman.',
    videoLabel: 'Prezantasyon HD · 0:28',
    playAudioBtn: 'Jwe ak Vwa',
    muteAudioBtn: 'Koupe Vwa',
    downloadHdBtn: 'Anrejistre HD',
    renderingHdBtn: 'Anrejistreman HD…',
    pillarsEyebrow: 'Sa pitit ou antrene nan chak wonn',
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
        body: 'Timoun nan ka chwazi plis kesyon oswa gade chanèl YouTube ou apwouve yo, epi li pran poz pwòp lè revèy la rive 00:00.',
      },
    ],
    scenes: [
      {
        id: 'exercise',
        chapter: '01 · Egzèsis',
        imageAlt: 'Timoun k ap fè so devan yon tablèt nan salon an',
        metricText: 'So · 5/5 Konte Lokalman',
        title: 'Bouje kò w anvan w gade videyo',
        caption: 'Kamera konte vrè repetisyon: so, skwat ak etireman.',
        narration:
          'Etap en: bouje kò w! Kamera lokal la konte vrè so ak skwat pou timoun nan fè egzèsis anvan li chita.',
      },
      {
        id: 'hands',
        chapter: '02 · Men yo',
        imageAlt: 'Timoun k ap pratike siy ASL ak men li devan tablèt la',
        metricText: 'Siy ASL · Presizyon Dwèt',
        title: 'Amelyore kowòdinasyon men ak dwèt',
        caption: 'Imaj men reyalis ede antrene presizyon dwèt ak konsantrasyon.',
        narration:
          'Etap de: kowòdinasyon men ak dwèt! Gid men reyalis ede timoun yo pratike siy klè ak kontwòl dwèt.',
      },
      {
        id: 'brain',
        chapter: '03 · Lespri',
        imageAlt: 'Timoun k ap souri pandan li reponn kesyon chif ak legim sou tablèt',
        metricText: '7 Lang · Chif, Lèt ak Legim',
        title: 'Vin pi entèlijan nan 7 lang',
        caption: 'Pale oswa peze repons pou chif, lèt, koulè ak salad fre.',
        narration:
          'Etap twa: antrene lespri w! Kesyon matematik, lèt, koulè ak legim nan sèt lang.',
      },
      {
        id: 'reward',
        chapter: '04 · Rekonpans',
        imageAlt: 'Timoun kontan sou sofa k ap gade videyo apwouve bò kote manman li',
        metricText: '05:00 Poz Auto · Chanèl Apwouve',
        title: 'Rekonpans sekirize pou tout fanmi an',
        caption: 'Jwe sèlman chanèl YouTube ou apwouve yo epi li pran poz a 00:00.',
        narration:
          'Etap kat: jwi rekonpans ou! Videyo apwouve a jwe ak revèy egzak epi li pran poz otomatikman.',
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
  }));
}
