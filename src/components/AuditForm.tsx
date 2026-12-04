import { useState, type FormEvent } from 'react';
import { ChevronDown, Loader2, ArrowRight, RotateCcw } from 'lucide-react';
import { ACTIVE_CHANNELS, type ActiveChannel, type AuditInput } from '../types/audit';
import { BUSINESS_PRESETS } from '../data/presets';

interface AuditFormProps {
  value: AuditInput | null;
  isLoading: boolean;
  onSubmit: (input: AuditInput) => void;
  onFillPreset: (preset: AuditInput) => void;
  onResetForm: () => void;
}

interface FormState {
  businessName: string;
  categoryLocation: string;
  offerAndPrice: string;
  activeChannel: ActiveChannel | '';
  mainChallenge: string;
  competitorNotes: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function AuditForm({
  value,
  isLoading,
  onSubmit,
  onFillPreset,
  onResetForm,
}: AuditFormProps) {
  const [form, setForm] = useState<FormState>({
    businessName: value?.businessName ?? '',
    categoryLocation: value?.categoryLocation ?? '',
    offerAndPrice: value?.offerAndPrice ?? '',
    activeChannel: value?.activeChannel ?? '',
    mainChallenge: value?.mainChallenge ?? '',
    competitorNotes: value?.competitorNotes ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  // Sync external preset fills or resets into local state
  const applyPreset = (presetData: AuditInput) => {
    setForm({
      businessName: presetData.businessName,
      categoryLocation: presetData.categoryLocation,
      offerAndPrice: presetData.offerAndPrice,
      activeChannel: presetData.activeChannel,
      mainChallenge: presetData.mainChallenge,
      competitorNotes: presetData.competitorNotes ?? '',
    });
    setErrors({});
    onFillPreset(presetData);
  };

  const handleClear = () => {
    setForm({
      businessName: '',
      categoryLocation: '',
      offerAndPrice: '',
      activeChannel: '',
      mainChallenge: '',
      competitorNotes: '',
    });
    setErrors({});
    onResetForm();
  };

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};

    if (!form.businessName.trim()) {
      nextErrors.businessName = 'Nama usaha wajib diisi.';
    } else if (form.businessName.trim().length < 2) {
      nextErrors.businessName = 'Nama usaha terlalu singkat.';
    }

    if (!form.categoryLocation.trim()) {
      nextErrors.categoryLocation = 'Kategori dan lokasi usaha wajib diisi.';
    } else if (form.categoryLocation.trim().length < 4) {
      nextErrors.categoryLocation = 'Sebutkan kategori usaha beserta kota atau area.';
    }

    if (!form.offerAndPrice.trim()) {
      nextErrors.offerAndPrice = 'Penawaran utama dan kisaran harga wajib diisi.';
    } else if (form.offerAndPrice.trim().length < 5) {
      nextErrors.offerAndPrice = 'Mohon jelaskan produk/jasa utama beserta kisaran harganya.';
    }

    if (!form.activeChannel) {
      nextErrors.activeChannel = 'Pilih salah satu kanal aktif saat ini.';
    }

    if (!form.mainChallenge.trim()) {
      nextErrors.mainChallenge = 'Kendala utama saat ini wajib diisi.';
    } else if (form.mainChallenge.trim().length < 8) {
      nextErrors.mainChallenge = 'Jelaskan kendala utama Anda minimal dalam satu kalimat singkat.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    if (!validate()) return;

    onSubmit({
      businessName: form.businessName.trim(),
      categoryLocation: form.categoryLocation.trim(),
      offerAndPrice: form.offerAndPrice.trim(),
      activeChannel: form.activeChannel as ActiveChannel,
      mainChallenge: form.mainChallenge.trim(),
      competitorNotes: form.competitorNotes.trim() || undefined,
    });
  };

  const hasAnyValue =
    Boolean(form.businessName) ||
    Boolean(form.categoryLocation) ||
    Boolean(form.offerAndPrice) ||
    Boolean(form.activeChannel) ||
    Boolean(form.mainChallenge) ||
    Boolean(form.competitorNotes);

  return (
    <section
      id="formulir"
      aria-label="Formulir Data Usaha"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
            Data Usaha Anda
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi 5 kolom wajib dan 1 kolom opsional di bawah ini untuk memulai audit.
          </p>
        </div>
        {hasAnyValue && (
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-[40px] px-2.5 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kosongkan</span>
          </button>
        )}
      </div>

      {/* Quick Preset Bar */}
      <div className="mb-6 pb-5 border-b border-slate-100">
        <p className="text-xs font-medium text-slate-500 mb-2.5">
          Coba isi cepat dengan contoh usaha:
        </p>
        <div className="flex flex-wrap gap-2">
          {BUSINESS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isLoading}
              onClick={() => applyPreset(preset.data)}
              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* 1. Nama Usaha */}
        <div>
          <label
            htmlFor="businessName"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            1. Nama Usaha <span className="text-teal-700" aria-hidden="true">*</span>
          </label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            required
            disabled={isLoading}
            value={form.businessName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, businessName: e.target.value }));
              if (errors.businessName) setErrors((prev) => ({ ...prev, businessName: undefined }));
            }}
            placeholder="Contoh: Kopi Ruang Teduh"
            aria-invalid={Boolean(errors.businessName)}
            className="w-full min-h-[48px] px-3.5 py-2.5 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
          />
          {errors.businessName && (
            <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">
              {errors.businessName}
            </p>
          )}
        </div>

        {/* 2. Kategori & Lokasi Usaha */}
        <div>
          <label
            htmlFor="categoryLocation"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            2. Kategori &amp; Lokasi Usaha{' '}
            <span className="text-teal-700" aria-hidden="true">*</span>
          </label>
          <input
            id="categoryLocation"
            name="categoryLocation"
            type="text"
            required
            disabled={isLoading}
            value={form.categoryLocation}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, categoryLocation: e.target.value }));
              if (errors.categoryLocation) {
                setErrors((prev) => ({ ...prev, categoryLocation: undefined }));
              }
            }}
            placeholder="Contoh: Klinik Gigi Keluarga, Bekasi Barat"
            aria-invalid={Boolean(errors.categoryLocation)}
            className="w-full min-h-[48px] px-3.5 py-2.5 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
          />
          {errors.categoryLocation && (
            <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">
              {errors.categoryLocation}
            </p>
          )}
        </div>

        {/* 3. Penawaran Utama & Kisaran Harga */}
        <div>
          <label
            htmlFor="offerAndPrice"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            3. Penawaran Utama &amp; Kisaran Harga{' '}
            <span className="text-teal-700" aria-hidden="true">*</span>
          </label>
          <textarea
            id="offerAndPrice"
            name="offerAndPrice"
            rows={3}
            required
            disabled={isLoading}
            value={form.offerAndPrice}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, offerAndPrice: e.target.value }));
              if (errors.offerAndPrice) {
                setErrors((prev) => ({ ...prev, offerAndPrice: undefined }));
              }
            }}
            placeholder="Contoh: Paket deep clean sepatu Rp45.000–Rp75.000, gratis antar-jemput radius 5 km minimal 2 pasang."
            aria-invalid={Boolean(errors.offerAndPrice)}
            className="w-full px-3.5 py-3 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors resize-y leading-relaxed"
          />
          {errors.offerAndPrice && (
            <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">
              {errors.offerAndPrice}
            </p>
          )}
        </div>

        {/* 4. Kanal Aktif Saat Ini */}
        <div>
          <label
            htmlFor="activeChannel"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            4. Kanal Aktif Saat Ini{' '}
            <span className="text-teal-700" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <select
              id="activeChannel"
              name="activeChannel"
              required
              disabled={isLoading}
              value={form.activeChannel}
              onChange={(e) => {
                setForm((prev) => ({
                  ...prev,
                  activeChannel: e.target.value as ActiveChannel | '',
                }));
                if (errors.activeChannel) {
                  setErrors((prev) => ({ ...prev, activeChannel: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.activeChannel)}
              className={`w-full min-h-[48px] appearance-none px-3.5 pr-10 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors cursor-pointer ${
                form.activeChannel ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              <option value="" disabled>
                Pilih kanal utama yang sedang berjalan...
              </option>
              {ACTIVE_CHANNELS.map((channel) => (
                <option key={channel} value={channel} className="text-slate-900">
                  {channel}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
          {errors.activeChannel && (
            <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">
              {errors.activeChannel}
            </p>
          )}
        </div>

        {/* 5. Kendala Utama Saat Ini */}
        <div>
          <label
            htmlFor="mainChallenge"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            5. Kendala Utama Saat Ini{' '}
            <span className="text-teal-700" aria-hidden="true">*</span>
          </label>
          <textarea
            id="mainChallenge"
            name="mainChallenge"
            rows={3}
            required
            disabled={isLoading}
            value={form.mainChallenge}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, mainChallenge: e.target.value }));
              if (errors.mainChallenge) {
                setErrors((prev) => ({ ...prev, mainChallenge: undefined }));
              }
            }}
            placeholder="Contoh: Banyak yang tanya harga di WhatsApp tapi jarang lanjut booking jadwal."
            aria-invalid={Boolean(errors.mainChallenge)}
            className="w-full px-3.5 py-3 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors resize-y leading-relaxed"
          />
          {errors.mainChallenge && (
            <p className="mt-1.5 text-xs font-medium text-rose-700" role="alert">
              {errors.mainChallenge}
            </p>
          )}
        </div>

        {/* 6. Kompetitor Utama di Area & Catatan Singkat (Opsional) */}
        <div>
          <label
            htmlFor="competitorNotes"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            6. Kompetitor Utama di Area &amp; Catatan Singkat{' '}
            <span className="font-normal text-slate-500">(Opsional)</span>
          </label>
          <textarea
            id="competitorNotes"
            name="competitorNotes"
            rows={2}
            disabled={isLoading}
            value={form.competitorNotes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, competitorNotes: e.target.value }))
            }
            placeholder="Contoh: Ada 2 kedai kopi jaringan besar di jalan utama yang pasang promo Rp18.000 saat jam makan siang."
            className="w-full px-3.5 py-3 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50 disabled:text-slate-500 transition-colors resize-y leading-relaxed"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Isi jika ingin posisi penawaran Anda dibandingkan langsung dengan pesaing sekitar.
          </p>
        </div>

        {/* Submit CTA */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:bg-teal-700/75 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Menyusun Diagnosis Audit...</span>
              </>
            ) : (
              <>
                <span>Mulai Audit Sekarang</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
