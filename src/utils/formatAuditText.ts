import type { AuditApiResponse } from '../types/audit';

export function formatAuditReportToText(payload: AuditApiResponse): string {
  const { input, report } = payload;

  const lines: string[] = [
    `AUDIT PENAWARAN & VISIBILITAS LOKAL`,
    `===================================`,
    `Usaha: ${input.businessName}`,
    `Kategori & Lokasi: ${input.categoryLocation}`,
    `Penawaran & Harga: ${input.offerAndPrice}`,
    `Kanal Aktif: ${input.activeChannel}`,
  ];

  if (input.competitorNotes?.trim()) {
    lines.push(`Kompetitor & Catatan: ${input.competitorNotes.trim()}`);
  }

  lines.push(
    ``,
    `1. RINGKASAN DIAGNOSIS & SKOR KESIAPAN`,
    `Skor Kesiapan: ${report.skor_kesiapan}/100`,
    `${report.ringkasan_diagnosis}`,
    ``,
    `2. KEKUATAN YANG SUDAH ADA`,
    ...report.kekuatan_ada.map((item, idx) => `${idx + 1}. ${item}`),
    ``,
    `3. 3 CELAH UTAMA PENAWARAN & VISIBILITAS`,
    ...report.celah_utama.map((gap, idx) => `${idx + 1}. ${gap}`),
    ``,
    `4. 3 LANGKAH PERBAIKAN PRIORITAS MINGGU INI`,
    ...report.langkah_prioritas.map((step, idx) => `${idx + 1}. ${step}`),
    ``,
    `5. 2 DRAF SUDUT PENAWARAN / HEADLINE SIAP PAKAI`,
    `A. Versi WhatsApp / Bio Profil`,
    report.draf_penawaran_wa,
    ``,
    `B. Versi Konten / Landing Page`,
    report.draf_penawaran_konten,
    ``,
    `6. RACIK PROMO & BUNDLING`,
    ...report.opsi_promo.flatMap((promo, idx) => [
      `${idx + 1}. ${promo.nama_skema}`,
      `   Skema: ${promo.detail_penawaran}`,
      `   Alasan: ${promo.alasan_logis}`,
    ]),
    ``,
    `7. SKRIP WA & KONTEN PROMO`,
    `Skrip Balasan WhatsApp:`,
    report.skrip_balasan_wa,
    ``,
    `Draf Caption/Status Promo:`,
    ...report.draf_caption_promo.map((cap, idx) => `${idx + 1}. ${cap}`),
    ``,
    `8. CHECKLIST VISIBILITAS LOKAL`,
    ...report.ceklis_visibilitas.map(
      (item, idx) => `[ ] ${idx + 1}. ${item.judul} — ${item.langkah_singkat}`
    )
  );

  return lines.join('\n');
}
