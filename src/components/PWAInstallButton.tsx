import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import type { LanguageCode } from '../types.ts';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWACopy {
  installBtn: string;
  iosBtn: string;
  iosTitle: string;
  iosSubtitle: string;
  iosStep1: string;
  iosStep2: string;
  iosStep3: string;
  close: string;
  offlineBanner: string;
}

const PWA_I18N: Record<LanguageCode, PWACopy> = {
  en: {
    installBtn: 'Install App',
    iosBtn: 'Add to Home',
    iosTitle: 'Add Vladistation Kids to Home Screen',
    iosSubtitle: 'Launch full-screen on your iPhone or iPad just like a native kids app.',
    iosStep1: 'Tap the Share icon in the Safari toolbar.',
    iosStep2: 'Scroll down and tap "Add to Home Screen".',
    iosStep3: 'Tap "Add" in the top-right corner.',
    close: 'Got it',
    offlineBanner: 'Offline mode — YouTube videos require internet, cached screens remain available.',
  },
  es: {
    installBtn: 'Instalar App',
    iosBtn: 'Añadir a Inicio',
    iosTitle: 'Añadir Vladistation Kids a la pantalla de inicio',
    iosSubtitle: 'Ábrela a pantalla completa en iPhone o iPad como una app infantil.',
    iosStep1: 'Toca el botón Compartir en la barra de Safari.',
    iosStep2: 'Baja y toca "Añadir a la pantalla de inicio".',
    iosStep3: 'Toca "Añadir" arriba a la derecha.',
    close: 'Entendido',
    offlineBanner: 'Sin conexión — los videos de YouTube requieren internet.',
  },
  pt: {
    installBtn: 'Instalar App',
    iosBtn: 'Tela Inicial',
    iosTitle: 'Adicionar Vladistation Kids à Tela de Início',
    iosSubtitle: 'Abra em tela cheia no iPhone ou iPad como um aplicativo infantil.',
    iosStep1: 'Toque no botão Compartilhar na barra do Safari.',
    iosStep2: 'Role para baixo e toque em "Adicionar à Tela de Início".',
    iosStep3: 'Toque em "Adicionar" no canto superior direito.',
    close: 'Entendi',
    offlineBanner: 'Modo offline — vídeos do YouTube precisam de internet.',
  },
  ru: {
    installBtn: 'Установить',
    iosBtn: 'На экран «Домой»',
    iosTitle: 'Добавить Vladistation Kids на экран «Домой»',
    iosSubtitle: 'Запускайте на весь экран на iPhone или iPad как настоящее приложение.',
    iosStep1: 'Нажмите кнопку «Поделиться» в панели Safari.',
    iosStep2: 'Прокрутите вниз и выберите «На экран «Домой»».',
    iosStep3: 'Нажмите «Добавить» в правом верхнем углу.',
    close: 'Понятно',
    offlineBanner: 'Офлайн-режим — для видео YouTube нужен интернет.',
  },
  fr: {
    installBtn: 'Installer l’app',
    iosBtn: 'Écran d’accueil',
    iosTitle: 'Ajouter Vladistation Kids à l’écran d’accueil',
    iosSubtitle: 'Lancez l’app en plein écran sur iPhone ou iPad.',
    iosStep1: 'Appuyez sur le bouton Partager dans la barre Safari.',
    iosStep2: 'Faites défiler et touchez « Sur l’écran d’accueil ».',
    iosStep3: 'Touchez « Ajouter » en haut à droite.',
    close: 'Compris',
    offlineBanner: 'Mode hors ligne — les vidéos YouTube nécessitent internet.',
  },
  it: {
    installBtn: 'Installa App',
    iosBtn: 'Aggiungi a Home',
    iosTitle: 'Aggiungi Vladistation Kids alla schermata Home',
    iosSubtitle: 'Avviala a schermo intero su iPhone o iPad come una vera app.',
    iosStep1: 'Tocca il pulsante Condividi nella barra di Safari.',
    iosStep2: 'Scorri e tocca "Aggiungi alla schermata Home".',
    iosStep3: 'Tocca "Aggiungi" in alto a destra.',
    close: 'Capito',
    offlineBanner: 'Modalità offline — i video YouTube richiedono internet.',
  },
  ht: {
    installBtn: 'Enstale App',
    iosBtn: 'Ajoute sou Ekran',
    iosTitle: 'Ajoute Vladistation Kids sou Ekran Akèy',
    iosSubtitle: 'Louvri li plen ekran sou iPhone oswa iPad tankou yon vrè app.',
    iosStep1: 'Peze bouton Pataje (Share) nan ba Safari a.',
    iosStep2: 'Desann epi peze "Add to Home Screen".',
    iosStep3: 'Peze "Add" anwo adwat.',
    close: 'Mwen konprann',
    offlineBanner: 'San entènèt — videyo YouTube bezwen koneksyon.',
  },
};

export function PWAInstallButton({ uiLang }: { uiLang: LanguageCode }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = PWA_I18N[uiLang];

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{copy.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{copy.iosBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label={copy.iosTitle}
          >
            <div className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                    <Share className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 leading-snug">
                    {copy.iosTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label={copy.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{copy.iosSubtitle}</p>

              <ol className="mt-4 space-y-2.5 text-sm text-slate-800">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-md px-1.5 py-0.5 mt-0.5">
                    1
                  </span>
                  <span>{copy.iosStep1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-md px-1.5 py-0.5 mt-0.5">
                    2
                  </span>
                  <span>{copy.iosStep2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-md px-1.5 py-0.5 mt-0.5">
                    3
                  </span>
                  <span>{copy.iosStep3}</span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ uiLang }: { uiLang: LanguageCode }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const copy = PWA_I18N[uiLang];
  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2 rounded-2xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{copy.offlineBanner}</span>
    </div>
  );
}
