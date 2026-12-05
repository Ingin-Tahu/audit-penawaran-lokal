import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, KeyRound, Loader2 } from 'lucide-react';
import { getOrCreateDeviceId, verifyLicenseKey, type StoredLicense } from '../services/licenseClient';

interface LicenseGateProps {
  onActivated: (license: StoredLicense) => void;
  initialError?: string | null;
  isCheckingSavedLicense?: boolean;
}

export function LicenseGate({
  onActivated,
  initialError = null,
  isCheckingSavedLicense = false,
}: LicenseGateProps) {
  const [licenseInput, setLicenseInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [deviceId] = useState(() => getOrCreateDeviceId());

  useEffect(() => {
    setErrorMessage(initialError);
  }, [initialError]);

  const busy = isVerifying || isCheckingSavedLicense;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    const normalized = licenseInput.trim().toUpperCase();
    if (!normalized) {
      setErrorMessage('Masukkan kode lisensi Anda terlebih dahulu.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    const result = await verifyLicenseKey(normalized);
    setIsVerifying(false);

    if (result.valid === true && result.license) {
      onActivated(result.license);
      return;
    }

    setErrorMessage(
      result.message || 'Kode lisensi tidak valid atau sudah digunakan di perangkat lain.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 truncate">
            Audit Penawaran &amp; Visibilitas Lokal
          </span>
          <span className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap shrink-0">
            Aktivasi Lisensi
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <section
          aria-label="Aktivasi Kode Lisensi"
          className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-teal-700 mb-3">
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Aktifkan Lisensi Aplikasi
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Masukkan kode lisensi pembelian Anda untuk membuka akses ke{' '}
              <span className="font-medium text-slate-900">
                Audit Penawaran &amp; Visibilitas Lokal
              </span>
              .
            </p>
          </div>

          {isCheckingSavedLicense && !errorMessage && (
            <div
              role="status"
              aria-live="polite"
              className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-3"
            >
              <Loader2 className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
              <p className="text-sm text-slate-700 leading-relaxed">
                Memeriksa lisensi tersimpan di perangkat ini ke server...
              </p>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3"
            >
              <AlertCircle
                className="w-4 h-4 text-rose-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm text-rose-900 leading-relaxed">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="licenseKeyInput"
                className="block text-sm font-medium text-slate-900 mb-1.5"
              >
                Kode Lisensi
              </label>
              <input
                id="licenseKeyInput"
                name="license_key"
                type="text"
                required
                disabled={busy}
                value={licenseInput}
                onChange={(e) => {
                  setLicenseInput(e.target.value.toUpperCase());
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: ZTR-XXXX-XXXX-XXXX"
                autoComplete="off"
                spellCheck={false}
                className="w-full min-h-[48px] px-3.5 py-2.5 text-sm sm:text-base font-mono uppercase text-slate-900 bg-slate-50 border border-slate-300 rounded-xl placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:opacity-60 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer disabled:bg-teal-700/75 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Memverifikasi Lisensi...</span>
                </>
              ) : (
                <>
                  <span>Aktifkan Lisensi</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <p>Lisensi diverifikasi dan terhubung ke perangkat ini secara otomatis.</p>
            <p className="font-mono text-[11px] text-slate-400 truncate">
              ID Perangkat: {deviceId}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
