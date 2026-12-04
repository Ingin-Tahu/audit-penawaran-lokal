import { useState, type KeyboardEvent } from 'react';
import { Eye, EyeOff, KeyRound, Trash2, Check } from 'lucide-react';

interface ByokKeyBarProps {
  savedKey: string;
  draftKey: string;
  onDraftChange: (value: string) => void;
  onSaveKey: (key: string) => void;
  onDeleteKey: () => void;
}

export function ByokKeyBar({
  savedKey,
  draftKey,
  onDraftChange,
  onSaveKey,
  onDeleteKey,
}: ByokKeyBarProps) {
  const [showKey, setShowKey] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = () => {
    const cleaned = draftKey.trim();
    if (!cleaned) {
      setFeedback('Masukkan GEMINI_API_KEY terlebih dahulu sebelum menyimpan.');
      return;
    }
    onSaveKey(cleaned);
    setFeedback('Kunci disimpan di localStorage browser ini.');
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
  };

  const handleDelete = () => {
    onDeleteKey();
    setShowKey(false);
    setFeedback('Kunci dihapus dari browser ini.');
    setTimeout(() => setFeedback(null), 2600);
  };

  const hasSavedKey = Boolean(savedKey);

  return (
    <section
      aria-label="Pengaturan Kunci API Pribadi (BYOK)"
      className="print:hidden bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 sm:mb-8"
    >
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
          <label
            htmlFor="geminiApiKeyInput"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900"
          >
            <KeyRound className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>GEMINI_API_KEY</span>
          </label>
          <span className="text-xs font-medium text-slate-600">
            {hasSavedKey
              ? 'Status: Tersimpan di localStorage browser ini'
              : 'Status: Belum ada kunci tersimpan'}
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <input
              id="geminiApiKeyInput"
              name="gemini-api-key"
              type="text"
              value={draftKey}
              onChange={(e) => {
                onDraftChange(e.target.value);
                if (feedback) setFeedback(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Masukkan Gemini API Key (AIza... atau AQ....)"
              autoComplete="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              className={`w-full min-h-[44px] pl-3.5 pr-11 py-2 text-sm font-mono text-slate-900 bg-slate-50 border border-slate-300 rounded-xl placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 transition-colors ${
                showKey ? '' : 'api-key-masked'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'Sembunyikan GEMINI_API_KEY' : 'Lihat GEMINI_API_KEY'}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Simpan Kunci</span>
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={!hasSavedKey && !draftKey}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hapus Kunci</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-slate-500">
          <p>
            Mode BYOK: Kunci disimpan hanya di localStorage browser Anda dan memanggil API resmi Gemini langsung tanpa melewati server. Gunakan key dengan pembatasan kuota/domain di Google AI Studio.
          </p>
          {feedback && (
            <p className="font-medium text-teal-800 shrink-0" role="status">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
