import type { AuditInput } from '../types/audit';

export interface BusinessPreset {
  id: string;
  label: string;
  data: AuditInput;
}

export const BUSINESS_PRESETS: BusinessPreset[] = [
  {
    id: 'kafe',
    label: 'Kedai Kopi Lokal',
    data: {
      businessName: 'Kopi Ruang Teduh',
      categoryLocation: 'Kedai Kopi & Pastry, Tebet Jakarta Selatan',
      offerAndPrice:
        'Kopi susu signature & manual brew Rp22.000–Rp38.000, pastry Rp25.000–Rp35.000, dan paket snack box meeting kantor mulai Rp180.000/10 pax.',
      activeChannel: 'Instagram',
      mainChallenge:
        'Pengunjung ramai hanya Jumat malam dan akhir pekan. Di hari kerja Senin–Kamis kursi masih banyak kosong dan belum ada yang pesan paket meeting kantor lewat DM/WA.',
      competitorNotes:
        'Ada 2 coffee shop jaringan besar di jalan utama Tebet yang rutin pasang promo kopi Rp18.000 di jam makan siang.',
    },
  },
  {
    id: 'klinik',
    label: 'Klinik Gigi',
    data: {
      businessName: 'Klinik Gigi Senyum Prima',
      categoryLocation: 'Klinik Dokter Gigi Keluarga, Bekasi Barat',
      offerAndPrice:
        'Scaling & pembersihan karang gigi Rp299.000, tambal gigi mulai Rp350.000, dan pemeriksaan gigi anak Rp150.000.',
      activeChannel: 'Google Maps/Profil Bisnis',
      mainChallenge:
        'Sudah punya profil Google Maps dengan 28 ulasan, tapi banyak calon pasien bertanya harga lalu menghilang di WhatsApp dan jarang jadi booking jadwal.',
      competitorNotes:
        'Klinik kompetitor di ruko sebelah menawarkan cicilan perawatan dan promo scaling Rp199.000 untuk pasien baru.',
    },
  },
  {
    id: 'cuci-sepatu',
    label: 'Cuci Sepatu & Tas',
    data: {
      businessName: 'BersihKilap Care',
      categoryLocation: 'Jasa Cuci & Perawatan Sepatu/Tas, Sleman Yogyakarta',
      offerAndPrice:
        'Deep clean sepatu kanvas/kulit Rp45.000–Rp75.000, antar-jemput gratis radius 5 km minimal 2 pasang, selesai 3 hari kerja.',
      activeChannel: 'WhatsApp',
      mainChallenge:
        'Mayoritas pelanggan lama datang dari mulut ke mulut. Pelanggan baru di sekitar kampus dan kosan jarang tahu layanan antar-jemput gratis kami.',
      competitorNotes: '',
    },
  },
];
