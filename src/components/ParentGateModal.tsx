import { useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';
import type { LanguageCode } from '../types.ts';
import { APP_I18N } from '../data/i18n.ts';

interface ParentGateModalProps {
  expectedPin: string;
  uiLang: LanguageCode;
  onSuccess: () => void;
  onClose: () => void;
}

export function ParentGateModal({
  expectedPin,
  uiLang,
  onSuccess,
  onClose,
}: ParentGateModalProps) {
  const t = APP_I18N[uiLang];
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);

  const pushDigit = (digit: string) => {
    if (entered.length >= 4) return;
    const next = entered + digit;
    setEntered(next);
    setError(false);

    if (next.length === 4) {
      if (next === expectedPin) {
        onSuccess();
      } else {
        setError(true);
        setTimeout(() => {
          setEntered('');
        }, 450);
      }
    }
  };

  const popDigit = () => {
    setEntered((prev) => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'Backspace') popDigit();
      else if (/^\d$/.test(e.key)) pushDigit(e.key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, expectedPin]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 shadow-xl animate-pop">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900">
            <Lock className="w-5 h-5 text-sky-600" />
            <h2 id="parent-gate-title" className="font-display text-xl font-bold">
              {t.gate.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">{t.gate.subtitle}</p>

        {/* PIN Dots */}
        <div className="mt-5 flex items-center justify-center gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center font-mono text-2xl font-bold transition-colors ${
                error
                  ? 'border-rose-500 bg-rose-50 text-rose-600'
                  : idx < entered.length
                    ? 'border-sky-600 bg-sky-50 text-sky-700'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              {idx < entered.length ? '•' : ''}
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-2 text-center text-xs font-semibold text-rose-600">
            {t.gate.incorrectPin}
          </p>
        )}

        {/* Numeric keypad */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pushDigit(d)}
              className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.97] font-display text-2xl font-bold text-slate-900 transition-all cursor-pointer tabular-nums"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => pushDigit('0')}
            className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.97] font-display text-2xl font-bold text-slate-900 transition-all cursor-pointer tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            onClick={popDigit}
            className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.97] flex items-center justify-center text-slate-700 transition-all cursor-pointer"
            aria-label={t.gate.backspace}
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {expectedPin === '1234' && (
          <p className="mt-4 text-center text-xs text-slate-400">
            {t.gate.defaultPinPrefix}{' '}
            <span className="font-mono font-semibold text-slate-600">1234</span>{' '}
            {t.gate.defaultPinSuffix}
          </p>
        )}
      </div>
    </div>
  );
}
