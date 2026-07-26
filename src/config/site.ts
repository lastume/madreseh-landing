/**
 * ──────────────────────────────────────────────────────────────────────────
 *  پیکربندی مرکزی سایت — مدرسه یاسین
 *  Central site configuration for the Salam School landing page.
 *
 *  همهٔ مقادیر جای‌گزین (placeholder) در همین فایل نگه‌داری می‌شوند تا بعداً
 *  به‌سادگی با اطلاعات واقعی مدرسه جایگزین شوند.
 *
 *  All placeholder destinations live here. Replace the values marked with
 *  `PLACEHOLDER` once the school provides real URLs / contact details.
 * ──────────────────────────────────────────────────────────────────────────
 */

export const site = {
  /** نام برند برای نمایش */
  brand: {
    name: "یاسین",
    schoolName: "مدرسه یاسین",
    latin: "Salam Yasin School",
    tagline: "پلتفرم آموزشی اختصاصی مدرسه یاسین",
  },

  /** شرکت سازندهٔ پلتفرم — مرجع رسمی برای ارتباط و پشتیبانی */
  company: {
    name: "مرآت وینا پارسین",
  },

  /** آدرس‌های فراخوان (CTA) — PLACEHOLDER: با نشانی‌های واقعی جایگزین شوند */
  links: {
    /** ورود به پلتفرم (کنش اصلی) */
    platform: "#", // PLACEHOLDER: https://app.salam-school.ir
    /** دانلود اپلیکیشن (کنش دوم) */
    appDownload: "#", // PLACEHOLDER: بازار / مایکت / لینک مستقیم
    appBazaar: "#", // PLACEHOLDER: https://cafebazaar.ir/app/...
    appMyket: "#", // PLACEHOLDER: https://myket.ir/app/...
    appDirect: "#", // PLACEHOLDER: لینک دانلود مستقیم APK
    /** صفحهٔ ارتباط با ما (فرم ارسال درخواست) */
    contact: "/contact",
  },

  /** اطلاعات تماس — PLACEHOLDER */
  contact: {
    phone: "۰۲۱–۸۸۸۸۲۴۲۳", // PLACEHOLDER
    phoneHref: "tel:+982112345678", // PLACEHOLDER
    email: "info@yasin.click", // PLACEHOLDER
    address: "تهران، نلسون ماندلا، خ صانعی، پلاک ۱۳", // PLACEHOLDER
  },

  /** شبکه‌های اجتماعی — PLACEHOLDER (در صورت نبود، خالی بماند) */
  social: {
    instagram: "#", // PLACEHOLDER: https://instagram.com/...
    telegram: "#", // PLACEHOLDER: https://t.me/...
    eitaa: "#", // PLACEHOLDER: https://eitaa.com/...
  },

  /** متادیتای سئو */
  seo: {
    title: "یاسین | پلتفرم آموزشی اختصاصی مدرسه یاسین",
    description:
      "پلتفرم آموزشی دیجیتال مدرسه یاسین؛ تجربه‌ای یکپارچه و منظم برای دانش‌آموزان، معلمان و والدین — مدیریت تکالیف، کلاس‌های آنلاین و آفلاین، سازمان‌دهی منابع و ارتباط مؤثر، همه در یک‌جا.",
    keywords:
      "مدرسه یاسین, پلتفرم آموزشی, آموزش آنلاین, کلاس آنلاین, مدیریت تکالیف, مدرسه دیجیتال, یادگیری الکترونیکی",
    locale: "fa_IR",
    ogImage: "/og-image.svg",
  },
} as const;

/** سال جاری برای درج در فوتر (کپی‌رایت) */
export const currentYear = new Date().toLocaleDateString("fa-IR-u-nu-latn", {
  year: "numeric",
});
