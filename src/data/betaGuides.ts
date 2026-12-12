import type { LanguageCode } from '../types.ts';

export interface BetaGuideStrings {
  usernameLabel: string;
  usernamePlaceholder: string;
  usernameHint: string;
  startWithNameBtn: string;
  signedInAsPrefix: string;
  reportIssueBtn: string;
  reportIssueTitle: string;
  reportIssuePlaceholder: string;
  reportIssueSent: string;
  reportIssueSend: string;
  ytGuideTitle: string;
  ytGuideSubtitle: string;
  ytGuideToggleShow: string;
  ytGuideToggleHide: string;
  ytSteps: Array<{ title: string; body: string }>;
  ytTipEmbed: string;
  starterTitle: string;
  starterSubtitle: string;
  guestFeedbackHint: string;
}

export interface StarterChannelPreset {
  handle: string;
  name: string;
  langTag: string;
}

export const KID_STARTER_CHANNELS: StarterChannelPreset[] = [
  { handle: '@Numberblocks', name: 'Numberblocks · Math', langTag: 'EN' },
  { handle: '@SciShowKids', name: 'SciShow Kids · Science', langTag: 'EN' },
  { handle: '@NatGeoKids', name: 'Nat Geo Kids · Nature', langTag: 'EN' },
  { handle: '@PBSKIDS', name: 'PBS KIDS · Stories', langTag: 'EN' },
  { handle: '@CosmicKidsYoga', name: 'Cosmic Kids Yoga', langTag: 'EN' },
  { handle: '@msrachel', name: 'Ms. Rachel · Speech', langTag: 'EN' },
  { handle: '@SmileandLearnEnglish', name: 'Smile & Learn · School', langTag: 'EN' },
  { handle: '@SmileandLearnEspanol', name: 'Smile & Learn · Escuela', langTag: 'ES' },
  { handle: '@MundoBita', name: 'Mundo Bita · Educação', langTag: 'PT-BR' },
  { handle: '@SuperSimpleSongs', name: 'Super Simple Songs', langTag: 'EN' },
  { handle: '@CantaJuego', name: 'CantaJuego', langTag: 'ES' },
  { handle: '@Titounis', name: 'Monde des Titounis', langTag: 'FR' },
];

export const BETA_GUIDE_I18N: Record<LanguageCode, BetaGuideStrings> = {
  en: {
    usernameLabel: 'Quick Beta Tester Name (optional — no password needed)',
    usernamePlaceholder: 'e.g. Maria & Baby Leo',
    usernameHint: 'Saves lightweight activity & issue logs under your name so we can fix bugs fast.',
    startWithNameBtn: 'Start Free Beta',
    signedInAsPrefix: 'Tester:',
    reportIssueBtn: 'Report an issue',
    reportIssueTitle: 'Spotted a bug or issue?',
    reportIssuePlaceholder: 'Tell us what happened (e.g., mic stopped, camera dim, video blocked)…',
    reportIssueSent: 'Issue logged! Thank you for helping test Vladistation Kids.',
    reportIssueSend: 'Send Issue',
    ytGuideTitle: 'Step-by-Step: Set Up Your Baby’s Safe YouTube Stream',
    ytGuideSubtitle: 'How to create or pick a safe YouTube profile so your child only sees approved videos.',
    ytGuideToggleShow: 'Show 4-Step Guide',
    ytGuideToggleHide: 'Hide Guide',
    ytSteps: [
      {
        title: '1. Choose trusted kids channels (or create a baby YouTube channel)',
        body: 'Pick safe channels your child loves (like @SuperSimpleSongs or @msrachel), or create a dedicated YouTube channel for your baby where you only upload/curate approved videos.',
      },
      {
        title: '2. Copy the @handle, channel link, or any video link',
        body: 'On YouTube, open the channel page and copy the @handle (e.g. @SuperSimpleSongs) or URL. You can also paste any single YouTube video link — we automatically find its channel.',
      },
      {
        title: '3. Paste & approve it in the box on the left',
        body: 'Paste the link into "Add YouTube Channel" and click Add. Use the checkboxes on the right to turn channels ON or OFF anytime for your baby’s stream.',
      },
      {
        title: '4. Lock Safe Mode & set your timer',
        body: 'Keep "Allow kid search" turned OFF so your child can ONLY pick from your approved channels. Then set watch time (e.g. 5 min) and daily cap (30/60/90 min) in Timer & Rules.',
      },
    ],
    ytTipEmbed:
      'Auto-stream tip: If a video finishes early or blocks playback, Vladistation Kids automatically continues to the next approved video until your exact timer hits 00:00.',
    starterTitle: '1-Click Safe Starter Channels',
    starterSubtitle: 'Tap any trusted kids channel below to add it instantly:',
    guestFeedbackHint:
      'Testing with a username? You can submit feedback right here without signing in (or sign in with Google on the left to sync across devices).',
  },
  es: {
    usernameLabel: 'Nombre rápido de evaluador beta (opcional — sin contraseña)',
    usernamePlaceholder: 'Ej. María y Bebé Leo',
    usernameHint: 'Guarda un registro ligero bajo tu nombre para ver qué funcionó y corregir errores rápido.',
    startWithNameBtn: 'Entrar Gratis a la Beta',
    signedInAsPrefix: 'Usuario:',
    reportIssueBtn: 'Reportar problema',
    reportIssueTitle: '¿Viste algún error o problema?',
    reportIssuePlaceholder: 'Cuéntanos qué pasó (ej. micrófono, cámara, video bloqueado)…',
    reportIssueSent: '¡Problema registrado! Gracias por probar Vladistation Kids.',
    reportIssueSend: 'Enviar Reporte',
    ytGuideTitle: 'Paso a Paso: Configura el Perfil de YouTube para tu Bebé',
    ytGuideSubtitle: 'Cómo elegir o crear canales seguros para que tu bebé solo vea videos aprobados.',
    ytGuideToggleShow: 'Ver Guía de 4 Pasos',
    ytGuideToggleHide: 'Ocultar Guía',
    ytSteps: [
      {
        title: '1. Elige canales infantiles seguros (o crea un canal para tu bebé)',
        body: 'Usa canales confiables (como @CantaJuego o @SuperSimpleSongs) o crea un canal propio en YouTube con solo los videos que apruebas para tu bebé.',
      },
      {
        title: '2. Copia el @usuario, enlace del canal o cualquier video',
        body: 'En YouTube, abre el canal y copia su @handle (ej. @CantaJuego) o URL. También puedes pegar el enlace de un solo video y detectamos el canal automáticamente.',
      },
      {
        title: '3. Pégalo y apruébalo a la izquierda',
        body: 'Pega el enlace en "Agregar Canal de YouTube" y toca Agregar. Usa las casillas de la derecha para activar o desactivar canales cuando quieras.',
      },
      {
        title: '4. Bloquea Modo Seguro y ajusta el temporizador',
        body: 'Deja "Permitir búsqueda niño" APAGADO para que solo vea tus canales aprobados. Luego define el tiempo por ronda y límite diario (30/60/90 min) en Tiempo y Reglas.',
      },
    ],
    ytTipEmbed:
      'Consejo de stream continuo: Si un video es corto o bloquea reproducción, la app pasa automáticamente al siguiente video aprobado hasta completar tu reloj exacto.',
    starterTitle: 'Canales Infantiles Seguros en 1 Clic',
    starterSubtitle: 'Toca cualquier canal confiable para agregarlo al instante:',
    guestFeedbackHint:
      '¿Probando solo con nombre? Puedes enviar comentarios aquí sin iniciar sesión (o inicia sesión con Google a la izquierda para sincronizar).',
  },
  pt: {
    usernameLabel: 'Nome rápido do testador beta (opcional — sem senha)',
    usernamePlaceholder: 'Ex. Maria e Bebê Léo',
    usernameHint: 'Salva um registro leve com seu nome para acompanharmos e corrigirmos problemas rápido.',
    startWithNameBtn: 'Começar Beta Grátis',
    signedInAsPrefix: 'Usuário:',
    reportIssueBtn: 'Reportar problema',
    reportIssueTitle: 'Encontrou algum problema?',
    reportIssuePlaceholder: 'Conte o que aconteceu (ex. microfone, câmera, vídeo bloqueado)…',
    reportIssueSent: 'Problema registrado! Obrigado por testar o Vladistation Kids.',
    reportIssueSend: 'Enviar Relato',
    ytGuideTitle: 'Passo a Passo: Configure o Perfil do YouTube do seu Bebê',
    ytGuideSubtitle: 'Como montar uma lista segura de canais para seu bebê ver apenas vídeos aprovados.',
    ytGuideToggleShow: 'Ver Guia de 4 Passos',
    ytGuideToggleHide: 'Ocultar Guia',
    ytSteps: [
      {
        title: '1. Escolha canais infantis confiáveis (ou crie um canal para o bebê)',
        body: 'Escolha canais seguros (como @GalinhaPintadinha ou @MundoBita) ou crie um canal próprio no YouTube apenas com os vídeos que você aprova.',
      },
      {
        title: '2. Copie o @arroba, link do canal ou de qualquer vídeo',
        body: 'No YouTube, abra o canal e copie o @handle (ex. @GalinhaPintadinha) ou URL. Colar o link de um vídeo também encontra o canal automaticamente.',
      },
      {
        title: '3. Cole e aprove no campo à esquerda',
        body: 'Cole o link em "Adicionar Canal do YouTube" e clique em Adicionar. Use as caixas à direita para ligar ou desligar canais a qualquer hora.',
      },
      {
        title: '4. Ative o Modo Seguro e o temporizador',
        body: 'Deixe "Permitir busca para criança" DESLIGADO para exibir só canais aprovados. Ajuste o tempo do vídeo e limite diário (30/60/90 min) em Tempo e Regras.',
      },
    ],
    ytTipEmbed:
      'Dica de stream contínuo: Se um vídeo acabar antes do tempo ou bloquear reprodução, o app pula automaticamente para o próximo vídeo aprovado até o relógio zerar.',
    starterTitle: 'Canais Infantis Seguros em 1 Clique',
    starterSubtitle: 'Toque em qualquer canal confiável abaixo para adicionar:',
    guestFeedbackHint:
      'Testando só com nome? Você pode enviar feedback aqui sem fazer login (ou entre com Google à esquerda para sincronizar).',
  },
  ru: {
    usernameLabel: 'Имя тестера (необязательно — без пароля)',
    usernamePlaceholder: 'Напр. Анна и малыш Лев',
    usernameHint: 'Сохраняет компактный лог под вашим именем, чтобы мы быстро находили и чинили ошибки.',
    startWithNameBtn: 'Начать бесплатную бету',
    signedInAsPrefix: 'Тестер:',
    reportIssueBtn: 'Сообщить о проблеме',
    reportIssueTitle: 'Нашли ошибку или сбой?',
    reportIssuePlaceholder: 'Опишите, что случилось (микрофон, камера, видео не открылось)…',
    reportIssueSent: 'Отчёт сохранён! Спасибо за помощь в тестировании.',
    reportIssueSend: 'Отправить',
    ytGuideTitle: 'Пошагово: Настройка YouTube-потока для малыша',
    ytGuideSubtitle: 'Как собрать безопасную ленту каналов, чтобы ребёнок видел только одобренные видео.',
    ytGuideToggleShow: 'Показать 4 шага',
    ytGuideToggleHide: 'Скрыть гид',
    ytSteps: [
      {
        title: '1. Выберите безопасные детские каналы',
        body: 'Выберите проверенные каналы (например @MashaBearRU или @SuperSimpleSongs) или создайте отдельный канал YouTube для малыша.',
      },
      {
        title: '2. Скопируйте @имя канала или ссылку на видео',
        body: 'Откройте канал на YouTube и скопируйте @handle или ссылку. Можно вставить ссылку на одно видео — мы сами найдём канал.',
      },
      {
        title: '3. Вставьте и добавьте слева',
        body: 'Вставьте ссылку в поле «Добавить канал YouTube» и нажмите Добавить. Справа включайте или отключайте каналы галочками.',
      },
      {
        title: '4. Закройте поиск и задайте таймер',
        body: 'Оставьте «Разрешить поиск» ВЫКЛ, чтобы ребёнок видел только ваши каналы. Настройте таймер и дневной лимит (30/60/90 мин) в разделе Таймер и правила.',
      },
    ],
    ytTipEmbed:
      'Совет: Если видео короче таймера или запрещает встраивание, приложение автоматически включит следующее одобренное видео до конца таймера.',
    starterTitle: 'Безопасные каналы в 1 клик',
    starterSubtitle: 'Нажмите на любой проверенный детский канал, чтобы добавить его:',
    guestFeedbackHint:
      'Тестируете с простым именем? Можно оставить отзыв прямо здесь без входа в Google.',
  },
  fr: {
    usernameLabel: 'Prénom / Pseudo testeur bêta (optionnel — sans mot de passe)',
    usernamePlaceholder: 'Ex. Sophie & Bébé Léo',
    usernameHint: 'Enregistre un journal léger sous votre nom afin de corriger rapidement les bugs.',
    startWithNameBtn: 'Démarrer la Bêta Gratuite',
    signedInAsPrefix: 'Testeur :',
    reportIssueBtn: 'Signaler un souci',
    reportIssueTitle: 'Un bug ou un souci ?',
    reportIssuePlaceholder: 'Décrivez ce qui s’est passé (micro, caméra, vidéo bloquée)…',
    reportIssueSent: 'Merci ! Le souci a été enregistré pour notre équipe.',
    reportIssueSend: 'Envoyer',
    ytGuideTitle: 'Guide en 4 étapes : Profil YouTube sécurisé pour bébé',
    ytGuideSubtitle: 'Comment configurer un flux vidéo 100 % approuvé pour votre enfant.',
    ytGuideToggleShow: 'Afficher le guide',
    ytGuideToggleHide: 'Masquer le guide',
    ytSteps: [
      {
        title: '1. Choisissez des chaînes enfants sûres',
        body: 'Sélectionnez des chaînes fiables (comme @Titounis ou @SuperSimpleSongs) ou créez une chaîne YouTube dédiée à votre bébé.',
      },
      {
        title: '2. Copiez le @handle ou un lien vidéo',
        body: 'Sur YouTube, copiez le @nom de la chaîne ou son URL. Vous pouvez aussi coller un simple lien vidéo.',
      },
      {
        title: '3. Collez et approuvez à gauche',
        body: 'Collez le lien dans « Ajouter une chaîne YouTube » puis cochez/décochez vos chaînes actives à droite.',
      },
      {
        title: '4. Verrouillez le mode sûr et le minuteur',
        body: 'Laissez la recherche enfant DÉSACTIVÉE et réglez la durée et la limite quotidienne (30/60/90 min) dans Minuteur & Règles.',
      },
    ],
    ytTipEmbed:
      'Astuce : Si une vidéo finit tôt ou bloque l’intégration, l’app passe automatiquement à la vidéo approuvée suivante jusqu’à 00:00.',
    starterTitle: 'Chaînes enfants sûres en 1 clic',
    starterSubtitle: 'Touchez une chaîne ci-dessous pour l’ajouter :',
    guestFeedbackHint:
      'Vous testez avec un prénom ? Vous pouvez envoyer votre avis ici sans connexion Google.',
  },
  it: {
    usernameLabel: 'Nome rapido tester beta (opzionale — nessuna password)',
    usernamePlaceholder: 'Es. Giulia e Baby Leo',
    usernameHint: 'Salva un log compatto con il tuo nome così possiamo risolvere subito eventuali problemi.',
    startWithNameBtn: 'Inizia Beta Gratis',
    signedInAsPrefix: 'Tester:',
    reportIssueBtn: 'Segnala problema',
    reportIssueTitle: 'Hai trovato un problema?',
    reportIssuePlaceholder: 'Raccontaci cosa è successo (microfono, fotocamera, video bloccato)…',
    reportIssueSent: 'Segnalazione salvata! Grazie per aver testato Vladistation Kids.',
    reportIssueSend: 'Invia',
    ytGuideTitle: 'Guida in 4 passi: Profilo YouTube sicuro per il tuo bimbo',
    ytGuideSubtitle: 'Come configurare uno stream sicuro con solo i canali che approvi.',
    ytGuideToggleShow: 'Mostra guida',
    ytGuideToggleHide: 'Nascondi guida',
    ytSteps: [
      {
        title: '1. Scegli canali sicuri per bambini',
        body: 'Scegli canali affidabili (come @SuperSimpleSongs o @Cocomelon) oppure crea un canale YouTube dedicato al tuo bimbo.',
      },
      {
        title: '2. Copia il @nome canale o un link video',
        body: 'Su YouTube copia il @handle o l’URL del canale. Anche incollando un singolo video troviamo il canale in automatico.',
      },
      {
        title: '3. Incolla e approva a sinistra',
        body: 'Incolla nel campo "Aggiungi Canale YouTube" e gestisci i canali attivi con le spunte a destra.',
      },
      {
        title: '4. Blocca la modalità sicura e il timer',
        body: 'Lascia la ricerca bambini DISATTIVA e imposta minuti per round e limite giornaliero (30/60/90 min) in Timer e Regole.',
      },
    ],
    ytTipEmbed:
      'Consiglio: Se un video finisce prima o blocca la riproduzione, l’app passa automaticamente al video approvato successivo fino a 00:00.',
    starterTitle: 'Canali Sicuri in 1 Clic',
    starterSubtitle: 'Tocca un canale qui sotto per aggiungerlo subito:',
    guestFeedbackHint:
      'Stai testando solo con un nome? Puoi inviare il feedback qui senza accedere con Google.',
  },
  ht: {
    usernameLabel: 'Non rapid pou tès beta (opsyonèl — san modpas)',
    usernamePlaceholder: 'Egz. Marie ak Bebe Leo',
    usernameHint: 'Anrejistre yon ti jounal tou kout ak non ou pou nou ka korije pwoblèm vit.',
    startWithNameBtn: 'Kòmanse Beta Gratis',
    signedInAsPrefix: 'Itilizatè:',
    reportIssueBtn: 'Rapòte yon pwoblèm',
    reportIssueTitle: 'Ou jwenn yon pwoblèm?',
    reportIssuePlaceholder: 'Di nou sa ki pase (mikwo, kamera, videyo bloke)…',
    reportIssueSent: 'Pwoblèm anrejistre! Mèsi paske ou ede teste Vladistation Kids.',
    reportIssueSend: 'Voye',
    ytGuideTitle: '4 Etap: Mete Pwofil YouTube Sekirize pou Bebe w la',
    ytGuideSubtitle: 'Kijan pou chwazi chanèl ki an sekirite pou pitit ou wè sèlman videyo ou apwouve.',
    ytGuideToggleShow: 'Montre Gid 4 Etap',
    ytGuideToggleHide: 'Kache Gid la',
    ytSteps: [
      {
        title: '1. Chwazi chanèl timoun ki an sekirite',
        body: 'Chwazi bon chanèl (tankou @SuperSimpleSongs oswa @Cocomelon) oswa kreye yon chanèl YouTube espesyal pou bebe w la.',
      },
      {
        title: '2. Kopye @non chanèl la oswa nenpòt lyen videyo',
        body: 'Sou YouTube, kopye @handle la oswa lyen chanèl la. Si ou kole lyen yon sèl videyo, nou jwenn chanèl la otomatikman.',
      },
      {
        title: '3. Kole epi ajoute li agòch',
        body: 'Kole lyen an nan "Ajoute Chanèl YouTube" epi klike Ajoute. Sèvi ak kare adwat yo pou limen oswa etenn chanèl.',
      },
      {
        title: '4. Fèmen rechèch timoun epi mete revèy la',
        body: 'Kite "Pèmèt rechèch timoun" ETEGN pou li wè chanèl ou apwouve sèlman. Mete tan videyo ak limit pa jou (30/60/90 min) nan Revèy ak Règ.',
      },
    ],
    ytTipEmbed:
      'Konsèy: Si yon videyo fini anvan tan an oswa li bloke, app la pase otomatikman nan pwochen videyo apwouve jiskaske revèy la rive 00:00.',
    starterTitle: 'Chanèl Timoun Sekirize an 1 Klik',
    starterSubtitle: 'Peze nenpòt chanèl anba a pou ajoute li touswit:',
    guestFeedbackHint:
      'Ou ap teste ak yon non sèlman? Ou ka voye kòmantè isit la menm san konekte ak Google.',
  },
};
