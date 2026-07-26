/**
 * تعامل‌های سمت کاربر — سلام یاسین
 * هدر چسبان، کشوی موبایل، برجسته‌سازی بخش فعال،
 * نمایان‌شدن هنگام اسکرول (GSAP)، پارالاکس/تیلت قهرمان، و بارگذاری تنبل سه‌بعدی.
 */
const prefersReduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

/* ---------- هدر: تغییر حالت هنگام اسکرول ---------- */
function initHeader() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;
  const onScroll = () => {
    if (window.scrollY > 12) header.setAttribute("data-scrolled", "");
    else header.removeAttribute("data-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- کشوی موبایل ---------- */
function initDrawer() {
  const drawer = document.querySelector<HTMLElement>("[data-drawer]");
  const overlay = document.querySelector<HTMLElement>("[data-drawer-overlay]");
  const openBtn = document.querySelector<HTMLElement>("[data-drawer-open]");
  const closeEls = document.querySelectorAll<HTMLElement>(
    "[data-drawer-close], [data-drawer-link]",
  );
  if (!drawer || !overlay || !openBtn) return;

  let lastFocus: HTMLElement | null = null;

  const open = () => {
    lastFocus = document.activeElement as HTMLElement;
    drawer.setAttribute("data-open", "");
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.setAttribute("data-open", ""));
    drawer.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    const firstLink = drawer.querySelector<HTMLElement>("a, button");
    firstLink?.focus();
  };
  const close = () => {
    drawer.removeAttribute("data-open");
    overlay.removeAttribute("data-open");
    drawer.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => (overlay.hidden = true), 320);
    lastFocus?.focus();
  };

  openBtn.addEventListener("click", open);
  overlay.addEventListener("click", close);
  closeEls.forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.hasAttribute("data-open")) close();
  });
}

/* ---------- نمایان‌شدن هنگام اسکرول (IntersectionObserver سبک) ---------- */
function initReveals() {
  const els = Array.from(
    document.querySelectorAll<HTMLElement>("[data-reveal]"),
  );
  if (!els.length) return;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("reveal-in"));
    return;
  }

  const obs = new IntersectionObserver(
    (entries, observer) => {
      // گروه‌بندی موارد هم‌زمان برای ایجاد اثر پلکانی (stagger)
      const shown = entries.filter((e) => e.isIntersecting);
      shown.forEach((entry, i) => {
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(i * 70, 350)}ms`;
        el.classList.add("reveal-in");
        observer.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
  );
  els.forEach((el) => obs.observe(el));
}

/* ---------- برجسته‌سازی بخش/صفحهٔ فعال در ناوبری ----------
   لینک‌های ناوبری مسیرمحورند (`/#id` یا `/contact`)؛ بنابراین ابتدا مسیر هر
   لینک با مسیر صفحهٔ جاری سنجیده می‌شود و فقط لنگرهای همین صفحه با
   IntersectionObserver دنبال می‌شوند. */
function normalizePath(pathname: string) {
  return pathname.replace(/\/+$/, "") || "/";
}

function initActiveNav() {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(".nav-link"),
  );
  if (!links.length) return;

  const here = normalizePath(window.location.pathname);
  const map = new Map<string, HTMLAnchorElement>();

  links.forEach((l) => {
    const url = new URL(l.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const path = normalizePath(url.pathname);

    if (!url.hash) {
      // لینکِ یک صفحهٔ مستقل (مثلاً /contact) — در همان صفحه فعال بماند
      if (path !== "/" && path === here) l.setAttribute("data-active", "");
      return;
    }
    // لنگرِ بخش — فقط وقتی هدف در همین صفحه است
    if (path !== here) return;
    try {
      map.set(decodeURIComponent(url.hash.slice(1)), l);
    } catch {
      map.set(url.hash.slice(1), l);
    }
  });

  const sectionLinks = Array.from(map.values());
  const sections = Array.from(map.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean) as HTMLElement[];
  if (!sections.length) return;

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          sectionLinks.forEach((l) => l.removeAttribute("data-active"));
          map.get(entry.target.id)?.setAttribute("data-active", "");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => obs.observe(s));
}

/* ---------- تیلت و پارالاکس قهرمان (فقط دسکتاپ) ---------- */
function initHeroParallax() {
  if (prefersReduced || !isDesktop) return;
  const stage = document.querySelector<HTMLElement>("[data-parallax-stage]");
  const hero = document.querySelector<HTMLElement>("#hero");
  if (!stage || !hero) return;

  const layers = stage.querySelectorAll<HTMLElement>("[data-depth]");
  let raf = 0;
  let tx = 0,
    ty = 0,
    cx = 0,
    cy = 0;

  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(loop);
  });
  hero.addEventListener("mouseleave", () => {
    tx = 0;
    ty = 0;
    if (!raf) raf = requestAnimationFrame(loop);
  });

  function loop() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    stage!.style.transform = `rotateY(${cx * 6}deg) rotateX(${-cy * 5}deg)`;
    layers.forEach((el) => {
      const depth = parseFloat(el.dataset.depth || "0");
      el.style.setProperty("--px", `${cx * depth * 0.5}px`);
      el.style.setProperty("--py", `${cy * depth * 0.5}px`);
      el.style.translate = `${cx * depth * 0.35}px ${cy * depth * 0.35}px`;
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0;
    }
  }
}

/* ---------- بارگذاری تنبل صحنهٔ سه‌بعدی (فقط دسکتاپ) ---------- */
function initHeroScene() {
  if (prefersReduced || !isDesktop) return;
  const canvas = document.querySelector("[data-hero-canvas]");
  if (!canvas) return;
  const start = () =>
    import("./heroScene").then((m) =>
      m.mountHeroScene(canvas as HTMLCanvasElement),
    );
  const ric = (window as any).requestIdleCallback as
    ((cb: () => void, opts?: { timeout: number }) => void) | undefined;
  if (typeof ric === "function") {
    ric(start, { timeout: 2500 });
  } else {
    setTimeout(start, 1200);
  }
}

/* ---------- راه‌اندازی ---------- */
function init() {
  initHeader();
  initDrawer();
  initReveals();
  initActiveNav();
  initHeroParallax();
  initHeroScene();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
