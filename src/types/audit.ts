export type ActiveChannel =
  | 'Instagram'
  | 'Google Maps/Profil Bisnis'
  | 'WhatsApp'
  | 'TikTok'
  | 'Belum Ada';

export const ACTIVE_CHANNELS: ActiveChannel[] = [
  'Instagram',
  'Google Maps/Profil Bisnis',
  'WhatsApp',
  'TikTok',
  'Belum Ada',
];

export interface AuditInput {
  businessName: string;
  categoryLocation: string;
  offerAndPrice: string;
  activeChannel: ActiveChannel;
  mainChallenge: string;
  competitorNotes?: string;
}

export interface PromoOption {
  nama_skema: string;
  detail_penawaran: string;
  alasan_logis: string;
}

export interface VisibilityChecklistItem {
  judul: string;
  langkah_singkat: string;
}

export interface AuditReport {
  skor_kesiapan: number;
  ringkasan_diagnosis: string;
  kekuatan_ada: string[];
  celah_utama: string[];
  langkah_prioritas: string[];
  draf_penawaran_wa: string;
  draf_penawaran_konten: string;
  opsi_promo: PromoOption[];
  skrip_balasan_wa: string;
  draf_caption_promo: string[];
  ceklis_visibilitas: VisibilityChecklistItem[];
  pesan_validasi: string;
}

export interface AuditApiResponse {
  report: AuditReport;
  input: AuditInput;
  generatedAt: string;
}
