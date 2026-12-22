/* Kiril Karadzov — Portfolio interactions */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: shadow on scroll ---------- */
  const header = $("#siteHeader");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });

  /* ---------- Photo fallback (shows KK monogram if kiril.jpg is missing) ---------- */
  $$("[data-photo]").forEach((box) => {
    const img = $("img", box);
    const fail = () => box.classList.add("no-photo");
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Count-up stats ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STUDIO_FOUNDED = 2023;

  $$("[data-count]").forEach((el) => {
    const raw = el.dataset.count;
    const target = raw === "years" ? Math.max(1, new Date().getFullYear() - STUDIO_FOUNDED) : Number(raw);
    el.textContent = reduceMotion ? target : "0";
    if (reduceMotion) return;

    const run = () => {
      const dur = 1200;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      const o = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { run(); o.disconnect(); }
      }, { threshold: 0.6 });
      o.observe(el);
    } else {
      run();
    }
  });

  /* ---------- Active nav link ---------- */
  const links = $$("a[data-link]");
  const targets = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && targets.length) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((t) => so.observe(t));
  }

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");
  const EMAIL = "info@karadzov.mk";

  const say = (msg, type = "") => { status.textContent = msg; status.className = "form-status " + type; };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    let ok = true;
    ["name", "email", "message"].forEach((f) => form.elements[f].classList.remove("invalid"));
    if (!name) { form.elements.name.classList.add("invalid"); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { form.elements.email.classList.add("invalid"); ok = false; }
    if (!message) { form.elements.message.classList.add("invalid"); ok = false; }

    if (!ok) { say("Please fill in your name, a valid email and a short message.", "error"); return; }

    const subject = encodeURIComponent(`Project enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    say("Opening your email app — just press send.", "ok");
    form.reset();
  });
})();
