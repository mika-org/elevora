export type BrandColor = "coral" | "blue" | "teal" | "yellow" | "purple" | "orange";

export type ServiceIllustrationKey =
  | "shop"
  | "website"
  | "orders"
  | "stock"
  | "dashboard"
  | "automation";

export interface BrandingContent {
  logoUrl: string;
  brandName: string;
  showBrandText: boolean;
}

export interface ServiceItem {
  title: string;
  desc: string;
  color: BrandColor;
  illustration: ServiceIllustrationKey;
}

export interface ServicesContent {
  items: ServiceItem[];
  footerPrompt: string;
  footerLinkLabel: string;
  footerWhatsappText: string;
}

export interface HowItWorksStep {
  title: string;
  desc: string;
  color: BrandColor;
}

export interface HowItWorksContent {
  subtitle: string;
  footnote: string;
  steps: HowItWorksStep[];
}

export interface PortfolioItem {
  name: string;
  color: BrandColor;
  logo?: string | null;
  problem: string;
  solution: string;
  result: string;
}

export interface PortfolioContent {
  subtitle: string;
  items: PortfolioItem[];
}

export interface WhyUsItem {
  title: string;
  desc: string;
  color: BrandColor;
}

export interface WhyUsContent {
  items: WhyUsItem[];
}

export interface PricingContent {
  description: string;
  priceText: string;
  ctaSubtitle: string;
  whatsappText: string;
}

export interface TestimonialItem {
  quote: string;
  by: string;
  color: BrandColor;
}

export interface TestimonialsContent {
  items: TestimonialItem[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqContent {
  items: FaqItem[];
}

export interface LandingContent {
  branding: BrandingContent;
  services: ServicesContent;
  howItWorks: HowItWorksContent;
  portfolio: PortfolioContent;
  whyUs: WhyUsContent;
  pricing: PricingContent;
  testimonials: TestimonialsContent;
  faq: FaqContent;
}

export type LandingSectionKey = keyof LandingContent;

export const LANDING_SECTION_KEYS: LandingSectionKey[] = [
  "branding",
  "services",
  "howItWorks",
  "portfolio",
  "whyUs",
  "pricing",
  "testimonials",
  "faq",
];

export const BRAND_COLOR_OPTIONS: { key: BrandColor; label: string; bg: string; text: string; mark: string }[] = [
  { key: "coral", label: "Coral", bg: "bg-coral", text: "text-ink", mark: "text-coral" },
  { key: "blue", label: "Biru", bg: "bg-blue", text: "text-white", mark: "text-blue" },
  { key: "teal", label: "Teal", bg: "bg-teal", text: "text-ink", mark: "text-teal" },
  { key: "yellow", label: "Kuning", bg: "bg-yellow", text: "text-ink", mark: "text-yellow" },
  { key: "purple", label: "Ungu", bg: "bg-purple", text: "text-white", mark: "text-purple" },
  { key: "orange", label: "Oranye", bg: "bg-orange", text: "text-ink", mark: "text-orange" },
];

export function getColorMeta(color: string) {
  return BRAND_COLOR_OPTIONS.find((c) => c.key === color) ?? BRAND_COLOR_OPTIONS[1];
}

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  branding: {
    logoUrl: "/logo.png",
    brandName: "elevore",
    showBrandText: false,
  },
  services: {
    items: [
      {
        title: "Toko online",
        desc: "Pelanggan bisa lihat produk dan pesan kapan aja, bahkan pas toko fisik kamu lagi tutup",
        color: "coral",
        illustration: "shop",
      },
      {
        title: "Website usaha",
        desc: "Wajah usahamu di internet. Rapi, cepat dibuka, dan nyaman dilihat dari HP, jadi calon pelanggan langsung percaya",
        color: "blue",
        illustration: "website",
      },
      {
        title: "Sistem pesanan",
        desc: "Semua pesanan masuk ke satu tempat, bukan tercecer di chat. Jadi nggak ada lagi yang kelewat",
        color: "teal",
        illustration: "orders",
      },
      {
        title: "Pencatatan stok",
        desc: "Stok kecatat otomatis, jadi nggak ada lagi selisih yang bikin pusing",
        color: "yellow",
        illustration: "stock",
      },
      {
        title: "Dashboard laporan",
        desc: "Omzet, pesanan, dan stok bisa kamu lihat sekali buka. Ambil keputusan jadi lebih mantap",
        color: "purple",
        illustration: "dashboard",
      },
      {
        title: "Otomasi",
        desc: "Balasan, notifikasi, dan rekap jalan sendiri. Kamu fokus ngembangin bisnis, bukan ngurusin yang repetitif",
        color: "orange",
        illustration: "automation",
      },
    ],
    footerPrompt: "Nggak ada di daftar?",
    footerLinkLabel: "Kami buatkan custom",
    footerWhatsappText: "Halo Elevore, aku butuh sistem custom untuk bisnisku",
  },
  howItWorks: {
    subtitle: "Nggak perlu ngerti IT. Kamu cukup cerita, sisanya kami yang urus",
    footnote: "*Klik tiap langkah buat lihat detailnya",
    steps: [
      {
        title: "Ngobrol",
        desc: "Ceritain kondisi bisnismu apa adanya. Tenang kok nggak perlu bahas teknis",
        color: "yellow",
      },
      {
        title: "Pemberian Saran",
        desc: "Dari ceritamu, kami kasih beberapa ide solusi yang paling tepat buat bisnismu",
        color: "teal",
      },
      {
        title: "Intip Gambarannya",
        desc: "Kamu lihat rancangan tampilannya dulu. Cocok? Lanjut. Kalo belum? Kita sesuaikan lagi",
        color: "coral",
      },
      {
        title: "Proses Pembuatan",
        desc: "Kalau udah cocok, baru kami mulai buat. Tenang kamu tetap dapat kabar progres pembuatannya kok",
        color: "blue",
      },
      {
        title: "Peluncuran",
        desc: "Web atau aplikasimu sudah jadi dan kami pastikan semuanya jalan lancar",
        color: "purple",
      },
    ],
  },
  portfolio: {
    subtitle:
      "Masalah yang mereka bawa, solusi yang kami buat, dan hasilnya. Ketuk kartu klien untuk melihatnya.",
    items: [
      {
        name: "Warkop Galaksi",
        color: "coral",
        problem: "Pesanan dari WA sering kelewat pas lagi ramai",
        solution: "Menu digital dan sistem pesanan online",
        result: "Pesanan tercatat rapi, nggak ada yang kelewat",
      },
      {
        name: "TK Istiqamah",
        color: "blue",
        problem: "Pendaftaran murid baru masih pakai kertas",
        solution: "Website sekolah dengan formulir pendaftaran online",
        result: "Data pendaftar langsung terkumpul di satu tempat",
      },
      {
        name: "Firma Hukum :(",
        color: "teal",
        problem: "Calon klien susah menemukan info layanan",
        solution: "Website profil yang rapi dan mudah dibuka dari HP",
        result: "Calon klien bisa langsung konsultasi lewat WA",
      },
      {
        name: "Aurvella",
        color: "yellow",
        problem: "Stok sering selisih antara gudang dan catatan",
        solution: "Sistem pencatatan stok otomatis",
        result: "Stok selalu sesuai, nggak perlu hitung ulang",
      },
      {
        name: "Jurnal Polisi",
        color: "purple",
        problem: "Rekap penjualan makan waktu berjam-jam",
        solution: "Dashboard laporan penjualan harian",
        result: "Omzet bisa dicek kapan aja dari HP",
      },
      {
        name: "Barrack Biliard",
        color: "orange",
        problem: "Jadwal booking meja bentrok",
        solution: "Sistem booking meja online",
        result: "Jadwal tertata, pelanggan bisa pesan sendiri",
      },
    ],
  },
  whyUs: {
    items: [
      {
        title: "Ngobrol dulu, bukan ngomongin IT",
        desc: "Ceritain bisnismu apa adanya. Nggak perlu ngerti istilah teknis, kami yang menerjemahkan",
        color: "yellow",
      },
      {
        title: "Intip rancangannya dulu",
        desc: "Kamu lihat gambaran tampilannya sebelum kami mulai membangun. Cocok? Lanjut. Belum? Kita rapikan bareng",
        color: "blue",
      },
      {
        title: "Kelola webnya sendiri",
        desc: "Ganti foto, harga, atau info kapan aja lewat dashboard yang gampang dipahami. Jadi nggak perlu nunggu kami",
        color: "teal",
      },
      {
        title: "Dibuat sesuai bisnismu",
        desc: "Bukan template. Fiturnya kami sesuaikan dengan cara kerja usahamu, bukan sebaliknya",
        color: "coral",
      },
    ],
  },
  pricing: {
    description:
      "Harga menyesuaikan kerumitan dan fitur. Estimasi kami kasih setelah ngobrol.",
    priceText: "Mulai Rp300rb!",
    ctaSubtitle: "Ketuk untuk hubungi kami sekarang",
    whatsappText: "Halo Elevore, aku mau tanya estimasi harga",
  },
  testimonials: {
    items: [
      {
        quote:
          "Awalnya bingung mau mulai dari mana. Eh, malah diajak ngobrol santai soal usahaku dulu, dan tiba-tiba udah ada solusinya",
        by: "Iki, penjual ayam kampung",
        color: "blue",
      },
      {
        quote:
          "Aku bisa lihat tampilannya dulu sebelum jadi. Jadi tenang, nggak takut hasilnya beda dari yang dibayangin.",
        by: "Kang Irpan, Warkop Galaksi",
        color: "coral",
      },
      {
        quote:
          "Sekarang ganti harga dan foto produk bisa sendiri, nggak perlu nunggu dan nanya-nanya lagi.",
        by: "Agus Mulyana, Tukang Fotokopi",
        color: "yellow",
      },
    ],
  },
  faq: {
    items: [
      {
        q: "Harus paham teknis?",
        a: "Nggak kok. Kamu cukup cerita soal bisnismu. Urusan teknis kami yang pegang dan kami pastikan sesuai sama kebutuhan bisnismu.",
      },
      {
        q: "Berapa lama pengerjaannya?",
        a: "Tergantung kerumitan dan fiturnya. Setelah ngobrol, kami kasih perkiraan waktu yang jelas sebelum mulai mengerjakan.",
      },
      {
        q: "Bagaimana kalau mau ubah isi website?",
        a: "Kamu bisa ganti foto, harga, atau info sendiri lewat dashboard yang gampang dipakai. Kalau butuh perubahan yang lebih besar, tinggal kabari kami.",
      },
      {
        q: "Ada pendampingan setelah jadi?",
        a: "Ada. Setelah peluncuran kami bantu jelasin cara pakainya dan siap bantu kalau ada kendala.",
      },
      {
        q: "Bisa untuk sekolah atau usaha non-UMKM?",
        a: "Bisa. Kami juga bikin website dan sistem untuk sekolah, instansi, maupun usaha lain. Ceritain aja kebutuhannya.",
      },
      {
        q: "Bagaimana cara bayarnya?",
        a: "Detail pembayaran kami sampaikan setelah estimasi disepakati. Tanyakan langsung lewat WhatsApp ya.",
      },
    ],
  },
};
