import { useEffect, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AuditForm } from './components/AuditForm';
import { AuditResults } from './components/AuditResults';
import { ByokKeyBar } from './components/ByokKeyBar';
import { EmptyAuditState } from './components/EmptyAuditState';
import { LicenseGate } from './components/LicenseGate';
import { BUSINESS_PRESETS } from './data/presets';
import { runDirectGeminiAudit } from './services/geminiAuditClient';
import {
  clearStoredLicense,
  maskLicenseKey,
  readStoredLicense,
  verifyLicenseKey,
  type StoredLicense,
} from './services/licenseClient';
import type { AuditApiResponse, AuditInput } from './types/audit';

const STORAGE_KEY = 'local_offer_audit_gemini_api_key';

function readStoredApiKey(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [isLicenseVerified, setIsLicenseVerified] = useState<boolean>(false);
  const [isCheckingSavedLicense, setIsCheckingSavedLicense] = useState<boolean>(() =>
    Boolean(readStoredLicense())
  );
  const [activeLicense, setActiveLicense] = useState<StoredLicense | null>(null);
  const [licenseGateError, setLicenseGateError] = useState<string | null>(null);

  useEffect(() => {
    if (isLicenseVerified) return;

    const stored = readStoredLicense();
    if (!stored) {
      clearStoredLicense();
      setActiveLicense(null);
      setIsLicenseVerified(false);
      setIsCheckingSavedLicense(false);
      return;
    }

    let isCancelled = false;
    setIsCheckingSavedLicense(true);

    verifyLicenseKey(stored.license_key).then((result) => {
      if (isCancelled) return;

      if (result.valid === true && result.license) {
        setActiveLicense(result.license);
        setLicenseGateError(null);
        setIsLicenseVerified(true);
        setIsCheckingSavedLicense(false);
        return;
      }

      clearStoredLicense();
      setActiveLicense(null);
      setIsLicenseVerified(false);
      setLicenseGateError(
        result.message || 'Lisensi tidak valid atau gagal diverifikasi melalui server.'
      );
      setIsCheckingSavedLicense(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [isLicenseVerified]);

  const handleResetLicense = () => {
    clearStoredLicense();
    setActiveLicense(null);
    setIsLicenseVerified(false);
    setIsCheckingSavedLicense(false);
    setLicenseGateError(null);
  };

  if (isLicenseVerified !== true || !activeLicense) {
    return (
      <LicenseGate
        initialError={licenseGateError}
        isCheckingSavedLicense={isCheckingSavedLicense}
        onActivated={(license) => {
          setActiveLicense(license);
          setLicenseGateError(null);
          setIsCheckingSavedLicense(false);
          setIsLicenseVerified(true);
        }}
      />
    );
  }

  return (
    <MainAuditApp
      activeLicense={activeLicense}
      onResetLicense={handleResetLicense}
    />
  );
}

interface MainAuditAppProps {
  activeLicense: StoredLicense;
  onResetLicense: () => void;
}

function MainAuditApp({ activeLicense, onResetLicense }: MainAuditAppProps) {
  const [savedApiKey, setSavedApiKey] = useState<string>(() => readStoredApiKey());
  const [draftApiKey, setDraftApiKey] = useState<string>(() => readStoredApiKey());

  const [currentInput, setCurrentInput] = useState<AuditInput | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditApiResponse | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSaveKey = (key: string) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Ignore storage quota errors if localStorage is restricted
    }
    setSavedApiKey(key);
    setDraftApiKey(key);
    if (errorMessage) setErrorMessage(null);
  };

  const handleDeleteKey = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSavedApiKey('');
    setDraftApiKey('');
  };

  const handleAuditSubmit = async (input: AuditInput) => {
    const activeKey = draftApiKey.trim() || savedApiKey.trim();

    if (!activeKey) {
      setErrorMessage(
        'Masukkan GEMINI_API_KEY Anda di kotak bagian atas halaman terlebih dahulu sebelum memulai audit.'
      );
      const keyInput = document.getElementById('geminiApiKeyInput');
      keyInput?.focus();
      keyInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setCurrentInput(input);

    try {
      const result = await runDirectGeminiAudit(input, activeKey);
      setAuditResult(result);

      requestAnimationFrame(() => {
        if (window.innerWidth < 1024 && resultsRef.current) {
          resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Audit belum dapat diproses. Periksa kunci API dan data usaha Anda.';
      setErrorMessage(message);
      setAuditResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReaudit = () => {
    setAuditResult(null);
    setErrorMessage(null);
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFillDefaultExample = () => {
    const sample = BUSINESS_PRESETS[0].data;
    setCurrentInput(sample);
    setAuditResult(null);
    setErrorMessage(null);
    setFormKey((k) => k + 1);
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 print:bg-white">
      {/* Top Bar Contract: Single-line Brand — 3 concise nav links — 1 primary action */}
      <header className="bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 truncate max-w-[230px] sm:max-w-none"
          >
            Audit Penawaran &amp; Visibilitas Lokal
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#formulir"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Formulir
            </a>
            <a
              href="#kerangka"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Kerangka Audit
            </a>
            <a
              href="#prinsip"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Standar Data
            </a>
          </nav>

          <div className="shrink-0">
            {auditResult ? (
              <button
                type="button"
                onClick={handleReaudit}
                className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Audit Ulang
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFillDefaultExample}
                disabled={isLoading}
                className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Lihat Contoh
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 print:py-0 print:px-0">
        {/* Active License Strip */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2 mb-4 px-1 text-xs text-slate-600">
          <span>
            Lisensi aktif:{' '}
            <span className="font-mono font-medium text-slate-800">
              {maskLicenseKey(activeLicense.license_key)}
            </span>
          </span>
          <button
            type="button"
            onClick={onResetLicense}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[32px]"
          >
            Ganti / Reset Lisensi
          </button>
        </div>

        {/* BYOK API Key Bar at top of page */}
        <ByokKeyBar
          savedKey={savedApiKey}
          draftKey={draftApiKey}
          onDraftChange={setDraftApiKey}
          onSaveKey={handleSaveKey}
          onDeleteKey={handleDeleteKey}
        />

        {/* Hero Intro */}
        <div className="max-w-3xl mb-8 sm:mb-10 print:hidden">
          <h1
            className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Evaluasi penawaran &amp; visibilitas usaha lokal Anda dalam 1 menit
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Dapatkan diagnosis objektif dari sudut pandang Senior Local Growth &amp; Offer
            Strategist: skor kesiapan, celah penawaran, langkah prioritas minggu ini, hingga draf
            copy siap pakai.
          </p>
        </div>

        {/* Main 2-column Workspace on Desktop, Single-column on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start print:block">
          <div ref={formRef} className="lg:col-span-5 print:hidden">
            <AuditForm
              key={formKey}
              value={currentInput}
              isLoading={isLoading}
              onSubmit={handleAuditSubmit}
              onFillPreset={(preset) => {
                setCurrentInput(preset);
                setErrorMessage(null);
              }}
              onResetForm={() => {
                setCurrentInput(null);
                setErrorMessage(null);
                setAuditResult(null);
              }}
            />
          </div>

          <div ref={resultsRef} className="lg:col-span-7 print:w-full">
            {errorMessage && (
              <div
                role="alert"
                className="mb-5 bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-3.5"
              >
                <AlertCircle
                  className="w-5 h-5 text-rose-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-rose-950">
                    Audit Belum Dapat Diproses
                  </h2>
                  <p className="mt-1 text-sm text-rose-900 leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
              </div>
            )}

            {isLoading ? (
              <div
                aria-live="polite"
                aria-busy="true"
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-teal-800">
                    Sedang menganalisis data usaha Anda langsung melalui Gemini API...
                  </p>
                  <p className="text-sm text-slate-600">
                    Meninjau kejelasan penawaran, kisaran harga, kecocokan kanal, dan menyusun
                    draf headline siap pakai.
                  </p>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="h-5 w-2/5 bg-slate-100 rounded" />
                  <div className="h-10 w-1/4 bg-slate-100 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-5/6 bg-slate-100 rounded" />
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="h-5 w-1/3 bg-slate-100 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-4/5 bg-slate-100 rounded" />
                </div>
              </div>
            ) : auditResult ? (
              <AuditResults data={auditResult} onReaudit={handleReaudit} />
            ) : (
              <EmptyAuditState />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>Audit Penawaran &amp; Visibilitas Lokal · Mode BYOK</p>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onResetLicense}
              className="text-slate-600 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ganti / Reset Lisensi
            </button>
          </div>
          <p>
            Kunci API hanya disimpan di browser Anda · Tanpa klaim kenaikan omset pasti
          </p>
        </div>
      </footer>
    </div>
  );
}
