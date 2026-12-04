const AUDIT_OUTLINE = [
  {
    number: '01',
    title: 'Ringkasan Diagnosis & Skor Kesiapan',
    description: 'Penilaian 1–100 terhadap ketajaman penawaran, kejelasan harga, dan kesesuaian kanal saat ini.',
  },
  {
    number: '02',
    title: 'Kekuatan yang Sudah Ada',
    description: 'Maksimal 2 aset atau keunggulan nyata dari data usaha Anda untuk dipertahankan.',
  },
  {
    number: '03',
    title: '3 Celah Penawaran & Visibilitas',
    description: 'Identifikasi titik gesekan pada penawaran, penemuan lokal, maupun alur konversi calon pembeli.',
  },
  {
    number: '04',
    title: '3 Langkah Prioritas Minggu Ini',
    description: 'Tindakan taktis yang realistis dikerjakan dalam 7 hari tanpa ketergantungan pada budget iklan besar.',
  },
  {
    number: '05',
    title: '2 Draf Headline & Copy Siap Pakai',
    description: 'Draf langsung pakai untuk bio/WhatsApp dan pembuka konten atau landing page lokal.',
  },
];

export function EmptyAuditState() {
  return (
    <section
      id="kerangka"
      aria-label="Kerangka Laporan Audit"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
    >
      <div className="mb-6">
        <p className="text-xs font-medium text-teal-700 tracking-wide mb-2">
          Hasil Audit Terstruktur
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
          Lima bagian diagnosis praktis untuk usaha lokal Anda
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Isi 5 kolom di formulir untuk mendapatkan analisis strategis yang disusun khusus
          berdasarkan penawaran, kisaran harga, dan kendala usaha Anda.
        </p>
      </div>

      <ol className="divide-y divide-slate-100 border-t border-slate-100">
        {AUDIT_OUTLINE.map((item) => (
          <li key={item.number} className="py-4 flex items-start gap-4">
            <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums pt-1 shrink-0">
              {item.number}
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div
        id="prinsip"
        className="mt-6 pt-5 border-t border-slate-200 text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2"
      >
        <p className="font-semibold text-slate-900">Standar Objektivitas Audit</p>
        <p>
          Audit ini disusun khusus berdasarkan data usaha yang Anda isi, dilihat dari sudut pandang
          calon pembeli lokal yang sensitif terhadap harga, jarak, dan kepercayaan—tanpa mengarang
          metrik kompetitor maupun janji kenaikan omset pasti.
        </p>
      </div>
    </section>
  );
}
