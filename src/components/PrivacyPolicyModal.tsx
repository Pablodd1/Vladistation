import { ShieldCheck, X } from 'lucide-react';
import type { LanguageCode } from '../types.ts';

interface PrivacyPolicyCopy {
  linkLabel: string;
  title: string;
  subtitle: string;
  updated: string;
  sections: Array<{ heading: string; body: string }>;
  contactLabel: string;
  close: string;
}

export const PRIVACY_I18N: Record<LanguageCode, PrivacyPolicyCopy> = {
  en: {
    linkLabel: 'Privacy & Child Safety',
    title: 'Privacy & Child Safety Policy',
    subtitle: 'Built for families first—transparent, minimal data, and zero ad tracking.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Camera & Microphone Stay 100% On Your Device',
        body: 'Exercise pose counting and ASL hand-sign detection run completely locally inside your browser. No video frames, child photos, or voice recordings are ever uploaded, saved, or shared with any server or third party.',
      },
      {
        heading: '2. Minimal Parent-Controlled Account Data',
        body: 'When a parent signs in with Google, we store only your parent preferences (PIN, daily time limits, selected languages, approved YouTube channels) and compact session progress summaries so you can review activity in the Parental Dashboard. Simple username testers only send anonymous, compact progress counts to help improve the free beta.',
      },
      {
        heading: '3. Zero Ads, Zero Selling, Kid-Safe YouTube Controls',
        body: 'Vladistation Kids never shows third-party advertising, never sells or rents family information, and never builds ad profiles for children. Earned videos play strictly from the YouTube channels approved by the parent and pause automatically when the timer reaches 00:00.',
      },
      {
        heading: '4. Parent Control & Instant Data Deletion',
        body: 'Parents stay in full control at all times. You can clear local history immediately inside the Parental Dashboard or email us anytime to permanently delete your cloud family account and logs.',
      },
    ],
    contactLabel: 'Parent privacy questions or deletion requests:',
    close: 'Close',
  },
  es: {
    linkLabel: 'Privacidad y Seguridad Infantil',
    title: 'Política de Privacidad y Seguridad Infantil',
    subtitle: 'Diseñada primero para familias: datos mínimos y cero rastreo publicitario.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Cámara y micrófono 100% en tu dispositivo',
        body: 'El conteo de ejercicios y la detección de señas ASL se procesan localmente en tu navegador. Nunca subimos, guardamos ni compartimos videos, fotos ni grabaciones de voz de los niños.',
      },
      {
        heading: '2. Datos mínimos controlados por los padres',
        body: 'Al iniciar sesión con Google, solo guardamos tus ajustes parentales (PIN, límites diarios, idiomas, canales aprobados) y resúmenes compactos de progreso para el Panel Parental.',
      },
      {
        heading: '3. Sin anuncios ni venta de datos',
        body: 'Vladistation Kids no muestra publicidad de terceros, no vende datos familiares ni crea perfiles comerciales de niños. Los videos solo se reproducen desde canales aprobados por el padre con pausa automática.',
      },
      {
        heading: '4. Control parental y eliminación total',
        body: 'Puedes borrar el historial desde el Panel Parental en cualquier momento o escribirnos para eliminar permanentemente tu cuenta familiar y registros en la nube.',
      },
    ],
    contactLabel: 'Consultas de privacidad o eliminación de datos:',
    close: 'Cerrar',
  },
  pt: {
    linkLabel: 'Privacidade e Segurança Infantil',
    title: 'Política de Privacidade e Segurança Infantil',
    subtitle: 'Feito para famílias: dados mínimos e zero rastreamento de anúncios.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Câmera e microfone 100% no seu aparelho',
        body: 'A contagem de exercícios e o rastreamento de sinais ASL rodam localmente no navegador. Nenhuma imagem, vídeo ou gravação de voz infantil é enviada ou armazenada em servidores.',
      },
      {
        heading: '2. Dados mínimos sob controle dos pais',
        body: 'Ao entrar com o Google, armazenamos apenas suas configurações parentais (PIN, limites diários, idiomas, canais aprovados) e resumos compactos de progresso no Painel dos Pais.',
      },
      {
        heading: '3. Sem anúncios e sem venda de dados',
        body: 'O Vladistation Kids nunca exibe anúncios de terceiros, nunca vende dados familiares e reproduz apenas canais do YouTube aprovados pelos pais com pausa automática.',
      },
      {
        heading: '4. Controle e exclusão de dados',
        body: 'Os pais podem limpar o histórico local no Painel dos Pais a qualquer momento ou nos contatar por e-mail para excluir permanentemente os dados na nuvem.',
      },
    ],
    contactLabel: 'Dúvidas de privacidade ou pedido de exclusão:',
    close: 'Fechar',
  },
  ru: {
    linkLabel: 'Конфиденциальность и безопасность',
    title: 'Политика конфиденциальности и безопасности детей',
    subtitle: 'Создано для семей: минимум данных и никакой рекламы.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Камера и микрофон работают только на устройстве',
        body: 'Подсчёт упражнений и распознавание жестов ASL выполняются локально в браузере. Видео, фото и аудиозаписи детей никогда не отправляются и не сохраняются на сервере.',
      },
      {
        heading: '2. Минимум данных под контролем родителей',
        body: 'При входе через Google сохраняются только настройки родителя (PIN, лимиты времени, языки, одобренные каналы) и краткие сводки прогресса.',
      },
      {
        heading: '3. Без рекламы и продажи данных',
        body: 'В приложении нет сторонней рекламы и профилирования детей. Видео воспроизводятся только с одобренных родителями каналов YouTube с авто-паузой.',
      },
      {
        heading: '4. Полное удаление данных по запросу',
        body: 'Родители могут очистить историю в Панели родителей или написать нам для полного удаления аккаунта и облачных данных.',
      },
    ],
    contactLabel: 'Вопросы о конфиденциальности и удалении данных:',
    close: 'Закрыть',
  },
  fr: {
    linkLabel: 'Confidentialité & Sécurité Enfant',
    title: 'Politique de confidentialité et sécurité des enfants',
    subtitle: 'Conçu pour les familles : données minimales et zéro publicité.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Caméra et micro 100 % sur votre appareil',
        body: 'Le suivi des exercices et des signes ASL s’exécute localement dans le navigateur. Aucune vidéo, photo ou enregistrement vocal d’enfant n’est envoyé ou conservé sur un serveur.',
      },
      {
        heading: '2. Données minimales contrôlées par les parents',
        body: 'Lors de la connexion Google, nous sauvegardons uniquement vos réglages parentaux (PIN, limites quotidiennes, langues, chaînes approuvées) et de courts résumés de progrès.',
      },
      {
        heading: '3. Zéro publicité, zéro revente de données',
        body: 'Vladistation Kids n’affiche aucune pub tierce et ne vend jamais vos données. Seules les chaînes YouTube approuvées par les parents sont lues, avec pause automatique.',
      },
      {
        heading: '4. Contrôle parental et suppression',
        body: 'Vous pouvez effacer l’historique local dans l’Espace Parents ou nous écrire à tout moment pour supprimer définitivement votre compte familial.',
      },
    ],
    contactLabel: 'Questions de confidentialité ou suppression :',
    close: 'Fermer',
  },
  it: {
    linkLabel: 'Privacy e Sicurezza Bambini',
    title: 'Informativa sulla Privacy e Sicurezza dei Bambini',
    subtitle: 'Progettata per le famiglie: dati minimi e zero pubblicità.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Fotocamera e microfono 100% sul dispositivo',
        body: 'Il conteggio degli esercizi e il rilevamento dei segni ASL avvengono localmente nel browser. Nessun video, foto o audio dei bambini viene mai caricato o salvato sui server.',
      },
      {
        heading: '2. Dati minimi gestiti dai genitori',
        body: 'Con l’accesso Google salviamo solo le preferenze dei genitori (PIN, limiti giornalieri, lingue, canali approvati) e brevi riepiloghi dei progressi.',
      },
      {
        heading: '3. Zero pubblicità, nessuna vendita di dati',
        body: 'Nessun annuncio di terze parti e nessuna profilazione dei minori. I video provengono solo dai canali YouTube approvati dai genitori con pausa automatica.',
      },
      {
        heading: '4. Controllo e cancellazione dei dati',
        body: 'I genitori possono cancellare la cronologia nella Dashboard Genitori o scriverci per eliminare definitivamente i dati sul cloud.',
      },
    ],
    contactLabel: 'Domande sulla privacy o richiesta di eliminazione:',
    close: 'Chiudi',
  },
  ht: {
    linkLabel: 'Konfidansyalite ak Sekirite Timoun',
    title: 'Politik Konfidansyalite ak Sekirite Timoun',
    subtitle: 'Fèt pou fanmi yo: ti kantite done epi zewo piblisite.',
    updated: 'Vladistation Kids · vladistation.com',
    sections: [
      {
        heading: '1. Kamera ak mikwo rete 100% sou aparèy ou',
        body: 'Konte egzèsis ak deteksyon siy ASL fèt lokalman nan navigatè ou. Pa gen okenn videyo, foto oswa vwa timoun ki janm voye oswa sove sou sèvè.',
      },
      {
        heading: '2. Done minimòm anba kontwòl paran yo',
        body: 'Lè paran an konekte ak Google, nou sove sèlman paramèt paran yo (PIN, limit tan, lang, chanèl apwouve) ak rezime pwogrè.',
      },
      {
        heading: '3. Zewo piblisite, zewo vann done',
        body: 'Vladistation Kids pa montre piblisite epi li pa vann enfòmasyon fanmi. Videyo jwe sèlman sou chanèl YouTube paran an apwouve ak poz otomatik.',
      },
      {
        heading: '4. Kontwòl paran ak efase done',
        body: 'Paran yo ka efase istorik la nenpòt lè nan Espas Paran oswa voye imèl ba nou pou efase kont lan nèt.',
      },
    ],
    contactLabel: 'Kesyon sou konfidansyalite oswa efase done:',
    close: 'Fèmen',
  },
};

export function PrivacyPolicyModal({
  uiLang,
  onClose,
}: {
  uiLang: LanguageCode;
  onClose: () => void;
}) {
  const copy = PRIVACY_I18N[uiLang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">{copy.title}</h2>
              <p className="mt-0.5 text-xs text-slate-500">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={copy.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {copy.sections.map((section) => (
            <div key={section.heading} className="space-y-1">
              <h3 className="font-display text-sm font-bold text-slate-900">{section.heading}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            <p>{copy.contactLabel}</p>
            <a
              href="mailto:jasmelacosta@gmail.com"
              className="font-semibold text-sky-700 hover:underline"
            >
              jasmelacosta@gmail.com
            </a>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{copy.updated}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
}
