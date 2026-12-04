import { useState } from 'react';
import { Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import type { AuditApiResponse } from '../types/audit';
import { formatAuditReportToText } from '../utils/formatAuditText';

interface AuditResultsProps {
  data: AuditApiResponse;
  onReaudit: () => void;
}

type ToolkitTab = 'promo' | 'skrip' | 'ceklis';

function getScoreTone(score: number): { barClass: string; textClass: string; label: string } {
  if (score >= 75) {
    return {
      barClass: 'bg-teal-700',
      textClass: 'text-teal-800',
      label: 'Fondasi Kuat, Siap Optimasi',
    };
  }
  if (score >= 50) {
    return {
      barClass: 'bg-amber-600',
      textClass: 'text-amber-800',
      label: 'Cukup Potensial, Perlu Penajaman',
    };
  }
  return {
    barClass: 'bg-rose-700',
    textClass: 'text-rose-800',
    label: 'Perlu Pembenahan Fondasi',
  };
}

function CopyableBlock({
  label,
  content,
  copyButtonLabel = 'Salin',
}: {
  label: string;
  content: string;
  copyButtonLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-teal-800 tracking-tight">
          {label}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className="print:hidden inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copyButtonLabel}</span>
            </>
          )}
        </button>
      </div>

      <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
        {content}
      </p>
    </div>
  );
}

export function AuditResults({ data, onReaudit }: AuditResultsProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeTab, setActiveTab] = useState<ToolkitTab>('promo');
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const { input, report } = data;
  const score = report.skor_kesiapan;
  const tone = getScoreTone(score);

  const handleCopyAll = async () => {
    const formatted = formatAuditReportToText(data);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const completedChecklistCount = report.ceklis_visibilitas.filter(
    (_, idx) => Boolean(checkedItems[idx])
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4 sm:space-y-5"
    >
      {/* Header Metadata & Action Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
            {input.businessName}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span>{input.categoryLocation}</span>
            <span aria-hidden="true">·</span>
            <span>Kanal: {input.activeChannel}</span>
            {input.competitorNotes?.trim() && (
              <>
                <span aria-hidden="true">·</span>
                <span>Pembanding kompetitor aktif</span>
              </>
            )}
          </div>
        </div>

        <div className="print:hidden flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {copiedAll ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hasil Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Salin Hasil Audit</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrintReport}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cetak / Simpan Laporan</span>
          </button>

          <button
            type="button"
            onClick={onReaudit}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Audit Ulang</span>
          </button>
        </div>
      </div>

      {/* 1. Ringkasan Diagnosis & Skor Kesiapan (Full-width title -> Big score + bar -> Diagnosis text) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="w-full text-base sm:text-lg font-semibold tracking-tight text-slate-900">
          01. Ringkasan Diagnosis &amp; Skor Kesiapan
        </h3>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-mono text-4xl sm:text-5xl font-semibold text-slate-900 tabular-nums leading-none">
                {score}
              </span>
              <span className="font-mono text-sm sm:text-base text-slate-500 tabular-nums">
                / 100
              </span>
            </div>
            <span
              className={`text-xs sm:text-sm font-semibold leading-snug max-w-full ${tone.textClass}`}
            >
              {tone.label}
            </span>
          </div>

          <div
            className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={score}
            aria-valuemin={1}
            aria-valuemax={100}
            aria-label="Skor kesiapan penawaran dan visibilitas"
          >
            <div
              className={`h-full rounded-full ${tone.barClass}`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed pt-1">
          {report.ringkasan_diagnosis}
        </p>
      </section>

      {/* 2. Kekuatan yang Sudah Ada (maks 2 poin) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 mb-4">
          02. Kekuatan yang Sudah Ada
        </h3>
        <ul className="divide-y divide-slate-100">
          {report.kekuatan_ada.map((item, idx) => (
            <li
              key={idx}
              className={idx === 0 ? 'pb-3.5' : 'pt-3.5'}
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums pt-1 shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {item}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. 3 Celah Utama Penawaran & Visibilitas */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 mb-4">
          03. 3 Celah Utama Penawaran &amp; Visibilitas
        </h3>
        <ol className="divide-y divide-slate-100">
          {report.celah_utama.map((gap, idx) => (
            <li
              key={idx}
              className={
                idx === 0
                  ? 'pb-3.5'
                  : idx === report.celah_utama.length - 1
                  ? 'pt-3.5'
                  : 'py-3.5'
              }
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-amber-800 tabular-nums pt-1 shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {gap}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. 3 Langkah Perbaikan Prioritas Minggu Ini */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 mb-4">
          04. 3 Langkah Perbaikan Prioritas Minggu Ini
        </h3>
        <ol className="divide-y divide-slate-100">
          {report.langkah_prioritas.map((step, idx) => (
            <li
              key={idx}
              className={
                idx === 0
                  ? 'pb-3.5'
                  : idx === report.langkah_prioritas.length - 1
                  ? 'pt-3.5'
                  : 'py-3.5'
              }
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums pt-1 shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {step}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. 2 Draf Sudut Penawaran / Headline Siap Pakai */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
            05. 2 Draf Sudut Penawaran / Headline Siap Pakai
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Salin dan sesuaikan detail promo atau jam operasional sebelum dipublikasikan.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CopyableBlock
            label="Versi WhatsApp / Bio Profil"
            content={report.draf_penawaran_wa}
            copyButtonLabel="Salin Draf"
          />
          <CopyableBlock
            label="Versi Konten / Landing Page"
            content={report.draf_penawaran_konten}
            copyButtonLabel="Salin Draf"
          />
        </div>
      </section>

      {/* Toolkit Eksekusi Lanjutan (3 Tabs on Screen, All Expanded on Print) */}
      <section
        id="toolkit"
        aria-label="Toolkit Eksekusi Lanjutan"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div>
          <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
            Toolkit Eksekusi Lanjutan
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Rencana promo, skrip balasan calon pembeli, dan ceklis visibilitas yang disesuaikan dengan usaha Anda.
          </p>
        </div>

        {/* Interactive Tab Selector */}
        <div
          role="tablist"
          aria-label="Pilihan Toolkit Eksekusi"
          className="print:hidden flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-full"
        >
          <button
            type="button"
            role="tab"
            id="tab-promo"
            aria-selected={activeTab === 'promo'}
            aria-controls="panel-promo"
            onClick={() => setActiveTab('promo')}
            className={`flex-1 min-w-fit min-h-[40px] px-3 py-2 text-xs xl:text-[13px] font-medium text-center rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              activeTab === 'promo'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Racik Promo &amp; Bundling
          </button>
          <button
            type="button"
            role="tab"
            id="tab-skrip"
            aria-selected={activeTab === 'skrip'}
            aria-controls="panel-skrip"
            onClick={() => setActiveTab('skrip')}
            className={`flex-1 min-w-fit min-h-[40px] px-3 py-2 text-xs xl:text-[13px] font-medium text-center rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              activeTab === 'skrip'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Skrip WA &amp; Konten
          </button>
          <button
            type="button"
            role="tab"
            id="tab-ceklis"
            aria-selected={activeTab === 'ceklis'}
            aria-controls="panel-ceklis"
            onClick={() => setActiveTab('ceklis')}
            className={`flex-1 min-w-fit min-h-[40px] px-3 py-2 text-xs xl:text-[13px] font-medium text-center rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              activeTab === 'ceklis'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Checklist Visibilitas Lokal
          </button>
        </div>

        {/* Panel 1: Racik Promo & Bundling */}
        <div
          id="panel-promo"
          role="tabpanel"
          aria-labelledby="tab-promo"
          className={activeTab === 'promo' ? 'block space-y-4' : 'hidden print:block print:space-y-4 print:pt-2'}
        >
          <p className="hidden print:block text-sm font-semibold text-slate-900">
            A. Racik Promo &amp; Bundling
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.opsi_promo.map((opsi, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2.5"
              >
                <p className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
                  Opsi 0{idx + 1}
                </p>
                <h4 className="text-sm sm:text-base font-semibold text-slate-900">
                  {opsi.nama_skema}
                </h4>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {opsi.detail_penawaran}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1 border-t border-slate-200/80">
                  <span className="font-semibold text-slate-800">Alasan logis: </span>
                  {opsi.alasan_logis}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Skrip WA & Konten */}
        <div
          id="panel-skrip"
          role="tabpanel"
          aria-labelledby="tab-skrip"
          className={activeTab === 'skrip' ? 'block space-y-4' : 'hidden print:block print:space-y-4 print:pt-4'}
        >
          <p className="hidden print:block text-sm font-semibold text-slate-900">
            B. Skrip WA &amp; Konten Promo
          </p>
          <CopyableBlock
            label="Skrip Balasan WhatsApp (Saat Calon Pembeli Tanya Harga / Ongkir)"
            content={report.skrip_balasan_wa}
            copyButtonLabel="Salin Skrip"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.draf_caption_promo.map((caption, idx) => (
              <CopyableBlock
                key={idx}
                label={`Draf Caption / Status Promo 0${idx + 1}`}
                content={caption}
                copyButtonLabel="Salin Caption"
              />
            ))}
          </div>
        </div>

        {/* Panel 3: Checklist Visibilitas Lokal */}
        <div
          id="panel-ceklis"
          role="tabpanel"
          aria-labelledby="tab-ceklis"
          className={activeTab === 'ceklis' ? 'block space-y-3' : 'hidden print:block print:space-y-3 print:pt-4'}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-slate-900">
              Ceklis Praktis Kehadiran Lokal
            </p>
            <span className="print:hidden font-mono text-xs font-medium text-slate-600 tabular-nums">
              {completedChecklistCount} / {report.ceklis_visibilitas.length} selesai
            </span>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {report.ceklis_visibilitas.map((item, idx) => {
              const isChecked = Boolean(checkedItems[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => toggleCheck(idx)}
                  className="w-full text-left p-4 sm:px-5 flex items-start gap-3.5 bg-white hover:bg-slate-50 transition-colors cursor-pointer min-h-[56px] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm sm:text-base font-semibold transition-colors ${
                        isChecked ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {item.judul}
                    </p>
                    <p
                      className={`mt-1 text-sm leading-relaxed transition-colors ${
                        isChecked ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {item.langkah_singkat}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Action Bar for Mobile & Desktop */}
      <div className="print:hidden grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {copiedAll ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hasil Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Salin Hasil Audit</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handlePrintReport}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Cetak / Simpan Laporan</span>
        </button>

        <button
          type="button"
          onClick={onReaudit}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Audit Ulang</span>
        </button>
      </div>
    </motion.div>
  );
}
