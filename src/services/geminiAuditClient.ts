import {
  ACTIVE_CHANNELS,
  type AuditApiResponse,
  type AuditInput,
  type AuditReport,
  type PromoOption,
  type VisibilityChecklistItem,
} from '../types/audit';

const GEMINI_REST_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function isGibberishOrIncomplete(text: string, minLength: number): boolean {
  const cleaned = text.trim();
  if (cleaned.length < minLength) return true;

  const lettersOnly = cleaned.replace(/[^a-zA-Z\u00C0-\u024F]/g, '');
  if (lettersOnly.length < 3) return true;

  if (/(.)\1{4,}/i.test(cleaned)) return true;

  const lower = cleaned.toLowerCase();
  const blockedExact = new Set([
    'test',
    'testing',
    'asdf',
    'asdfg',
    'qwerty',
    'zxcv',
    'abcd',
    'abcde',
    'none',
    'tidak ada',
    'tidak tahu',
    'gatau',
    'ga tau',
    'bebas',
    'apa aja',
    'apa saja',
    'lorem ipsum',
    'dummy',
    'coba',
    'coba aja',
  ]);
  if (blockedExact.has(lower)) return true;

  return false;
}

function validateInputPayload(input: AuditInput): string | null {
  const businessName = input.businessName.trim();
  const categoryLocation = input.categoryLocation.trim();
  const offerAndPrice = input.offerAndPrice.trim();
  const activeChannel = input.activeChannel;
  const mainChallenge = input.mainChallenge.trim();

  if (!businessName || !categoryLocation || !offerAndPrice || !activeChannel || !mainChallenge) {
    return 'Semua 5 kolom wajib harus diisi sebelum memulai audit.';
  }

  if (!ACTIVE_CHANNELS.includes(activeChannel)) {
    return 'Pilihan Kanal Aktif Saat Ini tidak valid. Pilih salah satu opsi yang tersedia.';
  }

  if (
    isGibberishOrIncomplete(businessName, 2) ||
    isGibberishOrIncomplete(categoryLocation, 4) ||
    isGibberishOrIncomplete(offerAndPrice, 5) ||
    isGibberishOrIncomplete(mainChallenge, 8)
  ) {
    return 'Input terlihat terlalu singkat, acak, atau belum spesifik. Mohon isi nama usaha, kategori beserta kota/area, penawaran & kisaran harga, serta kendala nyata yang sedang dihadapi.';
  }

  return null;
}

const SYSTEM_INSTRUCTION = `Anda adalah Senior Local Growth & Offer Strategist yang skeptis, tajam, dan praktis. Anda menilai usaha lokal dari sudut pandang pembeli lokal yang sibuk, sensitif terhadap harga, jarak/ongkir, dan bukti kepercayaan.

TUGAS ANDA:
Evaluasi input usaha lokal dan kembalikan JSON terstruktur dalam Bahasa Indonesia berisi laporan audit 5 bagian + toolkit eksekusi lanjutan.

ATURAN WAJIB (TIDAK BOLEH DILANGGAR):
1. VALIDASI INPUT:
   - Jika input wajib (kolom 1-5) acak, ngawur, ketikan asal (mis. "asdf", "wkwk", "xxx", "12345"), tidak serius, atau terlalu kabur, isi "pesan_validasi" dengan pesan penolakan singkat yang jelas.
   - Jika valid, "pesan_validasi" WAJIB string kosong "".

2. ANTI-GENERAL (WAJIB SPESIFIK KE INPUT):
   - SETIAP poin pada seluruh bagian (kekuatan_ada, celah_utama, langkah_prioritas, draf_penawaran_wa, draf_penawaran_konten, opsi_promo, skrip_balasan_wa, draf_caption_promo, ceklis_visibilitas) WAJIB menyebut detail spesifik dari input pengguna (nama usaha, kota/area, produk/harga, kanal aktif, atau kendala nyata).
   - DILARANG menulis kalimat generik seperti "perlu penawaran menarik", "tingkatkan kualitas konten", atau "manfaatkan media sosial" tanpa mengaitkannya ke fakta input.

3. KOMPETITOR OPSIONAL & ASUMSI NATURAL (TANPA LABEL TEKNIS):
   - Jika kolom "Kompetitor Utama di Area & Catatan Singkat" diisi, jadikan bahan pembanding posisi penawaran dan diferensiasi harga/nilai secara konkret.
   - Jika kolom kompetitor kosong atau pengguna tidak menyebutkan detail tertentu (mis. belum mencantumkan foto katalog/Maps), abaikan bagian kompetitor secara natural dan sampaikan asumsi praktis kategori secara mengalir dalam kalimat konsultasi (contoh: "Karena belum mencantumkan profil Google Maps atau katalog foto...").
   - DILARANG KERAS menampilkan frasa "[Data belum disebutkan...]", tanda kurung siku "[...]", atau catatan teknis/sistem apa pun ke output pengguna.

4. RINGKAS & TAJAM:
   - Maksimal 2 kalimat padat (20-35 kata per poin) pada ringkasan_diagnosis, kekuatan_ada, celah_utama, langkah_prioritas, alasan_logis promo, dan langkah_singkat ceklis agar cepat dibaca di layar HP.
   - Pada ringkasan_diagnosis, jangan mengulang nama lokasi berkali-kali.

5. SUDUT PANDANG PEMBELI LOKAL SKEPTIS & TANPA JANJI OMSET:
   - Evaluasi apakah harga terasa sepadan, jarak/ongkir jelas, dan bukti kepercayaan meyakinkan pembeli lokal.
   - Jangan mengarang metrik internal (followers, CTR, pencarian bulanan) atau data kompetitor di luar catatan pengguna, dan jangan menjanjikan kenaikan omset pasti.`;

const AUDIT_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    skor_kesiapan: {
      type: 'INTEGER',
      description: 'Skor kesiapan penawaran dan visibilitas usaha dari 1 hingga 100.',
    },
    ringkasan_diagnosis: {
      type: 'STRING',
      description:
        'Maksimal 2 kalimat padat (20-35 kata), natural tanpa tanda kurung siku atau pengulangan lokasi.',
    },
    kekuatan_ada: {
      type: 'ARRAY',
      description:
        '1 sampai 2 poin singkat (20-35 kata/poin) yang wajib menyebut detail input secara natural.',
      items: { type: 'STRING' },
    },
    celah_utama: {
      type: 'ARRAY',
      description:
        'Wajib 3 poin singkat (20-35 kata/poin) dari sudut pandang pembeli lokal skeptis (harga, jarak/ongkir, kepercayaan).',
      items: { type: 'STRING' },
    },
    langkah_prioritas: {
      type: 'ARRAY',
      description: 'Wajib 3 poin singkat (20-35 kata/poin) langkah perbaikan konkret minggu ini.',
      items: { type: 'STRING' },
    },
    draf_penawaran_wa: {
      type: 'STRING',
      description:
        'Draf penawaran siap pakai untuk WhatsApp atau bio profil dengan detail produk, harga, area, dan CTA.',
    },
    draf_penawaran_konten: {
      type: 'STRING',
      description:
        'Draf headline dan sudut penawaran siap pakai untuk konten atau landing page dengan detail input.',
    },
    opsi_promo: {
      type: 'ARRAY',
      description:
        'Wajib 2 opsi skema penawaran/promo praktis (paket hemat, paket percobaan, atau skema ongkir/minimal order) sesuai produk & harga usaha.',
      items: {
        type: 'OBJECT',
        properties: {
          nama_skema: { type: 'STRING' },
          detail_penawaran: { type: 'STRING' },
          alasan_logis: { type: 'STRING' },
        },
        required: ['nama_skema', 'detail_penawaran', 'alasan_logis'],
      },
    },
    skrip_balasan_wa: {
      type: 'STRING',
      description:
        '1 skrip balasan WhatsApp siap copy-paste untuk calon pembeli yang ragu atau tanya harga/ongkir, spesifik ke produk & lokasi usaha.',
    },
    draf_caption_promo: {
      type: 'ARRAY',
      description:
        'Wajib 2 draf caption/status promo singkat siap pakai sesuai lokasi dan produk usaha.',
      items: { type: 'STRING' },
    },
    ceklis_visibilitas: {
      type: 'ARRAY',
      description:
        'Wajib 4 poin ceklis praktis untuk memperkuat kehadiran lokal (profil bisnis/maps, foto produk, jam operasional/respon, ajakan ulasan pelanggan).',
      items: {
        type: 'OBJECT',
        properties: {
          judul: { type: 'STRING' },
          langkah_singkat: { type: 'STRING' },
        },
        required: ['judul', 'langkah_singkat'],
      },
    },
    pesan_validasi: {
      type: 'STRING',
      description:
        'String kosong jika input valid, atau pesan penolakan singkat jika input ngawur/tidak lengkap.',
    },
  },
  required: [
    'skor_kesiapan',
    'ringkasan_diagnosis',
    'kekuatan_ada',
    'celah_utama',
    'langkah_prioritas',
    'draf_penawaran_wa',
    'draf_penawaran_konten',
    'opsi_promo',
    'skrip_balasan_wa',
    'draf_caption_promo',
    'ceklis_visibilitas',
    'pesan_validasi',
  ],
};

function cleanConsultativeText(text: string): string {
  return text
    .replace(/\[[^\]]*(?:belum disebutkan|asumsi|catatan sistem|data kategori)[^\]]*\]/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;!?])/g, '$1')
    .trim();
}

function sanitizeStringArray(arr: unknown, maxItems: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string')
    .map((item) => cleanConsultativeText(item))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function sanitizePromoOptions(arr: unknown): PromoOption[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      nama_skema: cleanConsultativeText(String(item.nama_skema ?? '')),
      detail_penawaran: cleanConsultativeText(String(item.detail_penawaran ?? '')),
      alasan_logis: cleanConsultativeText(String(item.alasan_logis ?? '')),
    }))
    .filter((item) => item.nama_skema && item.detail_penawaran && item.alasan_logis)
    .slice(0, 2);
}

function sanitizeVisibilityChecklist(arr: unknown): VisibilityChecklistItem[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      judul: cleanConsultativeText(String(item.judul ?? '')),
      langkah_singkat: cleanConsultativeText(String(item.langkah_singkat ?? '')),
    }))
    .filter((item) => item.judul && item.langkah_singkat)
    .slice(0, 4);
}

interface GeminiRestResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export async function runDirectGeminiAudit(
  input: AuditInput,
  apiKey: string
): Promise<AuditApiResponse> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error(
      'Masukkan dan simpan GEMINI_API_KEY Anda terlebih dahulu di bagian atas halaman.'
    );
  }

  const validationError = validateInputPayload(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const competitorLine = input.competitorNotes?.trim()
    ? `6. Kompetitor Utama di Area & Catatan Singkat: ${input.competitorNotes.trim()}`
    : `6. Kompetitor Utama di Area & Catatan Singkat: (Tidak diisi — abaikan bagian kompetitor tanpa menyebut catatan atau tag teknis)`;

  const prompt = `Lakukan Local Offer & Visibility Quick-Audit (tajam, ringkas 20-35 kata/poin, skeptis dari sisi pembeli lokal) beserta toolkit lanjutan:

1. Nama Usaha: ${input.businessName.trim()}
2. Kategori & Lokasi Usaha: ${input.categoryLocation.trim()}
3. Penawaran Utama & Kisaran Harga: ${input.offerAndPrice.trim()}
4. Kanal Aktif Saat Ini: ${input.activeChannel}
5. Kendala Utama Saat Ini: ${input.mainChallenge.trim()}
${competitorLine}

Pastikan seluruh bagian terisi lengkap:
- 5 bagian audit inti (skor_kesiapan, ringkasan_diagnosis, 1-2 kekuatan_ada, 3 celah_utama, 3 langkah_prioritas, draf_penawaran_wa, draf_penawaran_konten).
- 2 opsi_promo praktis + alasan logisnya.
- 1 skrip_balasan_wa siap copy-paste + 2 draf_caption_promo singkat.
- 4 ceklis_visibilitas lokal (profil bisnis/maps, foto produk, jam operasional/respon, ajakan ulasan pelanggan).
- Tanpa tanda kurung siku atau tag teknis apa pun, dan tanpa janji kenaikan omset pasti.`;

  try {
    const response = await fetch(GEMINI_REST_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: AUDIT_RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingBudget: 0,
          },
        },
      }),
    });

    const rawBody = await response.text();
    let payload: GeminiRestResponse = {};
    if (rawBody) {
      try {
        payload = JSON.parse(rawBody) as GeminiRestResponse;
      } catch {
        if (!response.ok) {
          const safeBody = trimmedKey ? rawBody.split(trimmedKey).join('***') : rawBody;
          throw new Error(
            `HTTP ${response.status}: ${safeBody.slice(0, 300)}`
          );
        }
        throw new Error('Respons dari Gemini API bukan format JSON yang valid.');
      }
    }

    if (!response.ok || payload.error) {
      const apiMsg = payload.error?.message ?? '';
      const apiStatus = payload.error?.status ? `${payload.error.status}: ` : '';
      const rawErrorText = apiMsg
        ? `${apiStatus}${apiMsg}`
        : `Permintaan ke Gemini API gagal (HTTP ${response.status}).`;
      const safeErrorText = trimmedKey
        ? rawErrorText.split(trimmedKey).join('***')
        : rawErrorText;

      throw new Error(safeErrorText);
    }

    const rawText = (payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '').trim();
    if (!rawText) {
      throw new Error('Gemini API tidak mengembalikan respons audit. Silakan coba lagi.');
    }

    const parsed = JSON.parse(rawText) as Partial<AuditReport>;
    const validationMsg =
      typeof parsed.pesan_validasi === 'string' ? parsed.pesan_validasi.trim() : '';

    if (validationMsg.length > 0) {
      throw new Error(validationMsg);
    }

    const kekuatanAda = sanitizeStringArray(parsed.kekuatan_ada, 2);
    const celahUtama = sanitizeStringArray(parsed.celah_utama, 3);
    const langkahPrioritas = sanitizeStringArray(parsed.langkah_prioritas, 3);
    const ringkasanDiagnosis = cleanConsultativeText(parsed.ringkasan_diagnosis ?? '');
    const opsiPromo = sanitizePromoOptions(parsed.opsi_promo);
    const skripBalasanWa = cleanConsultativeText(parsed.skrip_balasan_wa ?? '');
    const drafCaptionPromo = sanitizeStringArray(parsed.draf_caption_promo, 2);
    const ceklisVisibilitas = sanitizeVisibilityChecklist(parsed.ceklis_visibilitas);

    if (
      kekuatanAda.length === 0 ||
      celahUtama.length === 0 ||
      langkahPrioritas.length === 0 ||
      !ringkasanDiagnosis ||
      opsiPromo.length === 0 ||
      !skripBalasanWa ||
      drafCaptionPromo.length === 0 ||
      ceklisVisibilitas.length === 0
    ) {
      throw new Error(
        'Hasil audit yang diterima belum lengkap. Silakan klik "Mulai Audit Sekarang" kembali.'
      );
    }

    const normalizedReport: AuditReport = {
      skor_kesiapan: Math.max(1, Math.min(100, Math.round(Number(parsed.skor_kesiapan) || 50))),
      ringkasan_diagnosis: ringkasanDiagnosis,
      kekuatan_ada: kekuatanAda,
      celah_utama: celahUtama,
      langkah_prioritas: langkahPrioritas,
      draf_penawaran_wa: cleanConsultativeText(parsed.draf_penawaran_wa ?? ''),
      draf_penawaran_konten: cleanConsultativeText(parsed.draf_penawaran_konten ?? ''),
      opsi_promo: opsiPromo,
      skrip_balasan_wa: skripBalasanWa,
      draf_caption_promo: drafCaptionPromo,
      ceklis_visibilitas: ceklisVisibilitas,
      pesan_validasi: '',
    };

    return {
      report: normalizedReport,
      input: {
        businessName: input.businessName.trim(),
        categoryLocation: input.categoryLocation.trim(),
        offerAndPrice: input.offerAndPrice.trim(),
        activeChannel: input.activeChannel,
        mainChallenge: input.mainChallenge.trim(),
        competitorNotes: input.competitorNotes?.trim() || undefined,
      },
      generatedAt: new Date().toISOString(),
    };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : '';
    const safeMsg = trimmedKey ? rawMsg.split(trimmedKey).join('***') : rawMsg;

    if (safeMsg.includes('Failed to fetch') || safeMsg.includes('NetworkError')) {
      throw new Error(
        'Tidak dapat terhubung ke endpoint resmi Gemini API dari browser. Periksa koneksi internet Anda lalu coba lagi.'
      );
    }

    throw new Error(
      safeMsg || 'Terjadi kendala saat memproses audit langsung ke Gemini API. Silakan coba lagi.'
    );
  }
}
