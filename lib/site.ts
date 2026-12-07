// Central place for contact links and nav items used across the landing page.
export const WHATSAPP_NUMBER = "6285724244474";

export const whatsappLink = (text = "Halo Elevore, aku mau ngobrol soal bisnisku") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const SOCIAL_LINKS = {
  instagram: "https://instagram.com/elevore.company",
  tiktok: "https://tiktok.com/",
};

export const NAV_LINKS = [
  { label: "Cara Kerja", href: "/#cara-kerja" },
  { label: "Portofolio", href: "/#portofolio" },
  { label: "Artikel", href: "/artikel" },
  { label: "FAQ", href: "/#faq" },
] as const;
