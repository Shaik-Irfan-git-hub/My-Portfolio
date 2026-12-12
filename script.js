/* Portfolio interactions — Shaik Irfan Sharieff */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Sticky nav shadow + scroll-to-top ---------- */
  const nav = $("#nav");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 10);
    if (toTop) toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
  }

  /* ---------- Mobile menu ---------- */
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const closeMenu = () => {
    if (!links || !toggle) return;
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", links).forEach((a) => a.addEventListener("click", closeMenu));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Active section highlighting ---------- */
  // Only real in-page anchors (skip href="#", which is not a valid selector).
  const navAnchors = $$('.nav__links a[href^="#"]').filter(
    (a) => (a.getAttribute("href") || "").length > 1
  );
  const sections = navAnchors
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            navAnchors.forEach((a) =>
              a.classList.toggle(
                "active",
                a.getAttribute("href") === "#" + en.target.id
              )
            );
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            reveal.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => reveal.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Project filtering ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filters.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      projects.forEach((p) => {
        const show = f === "all" || (p.dataset.cat || "").split(" ").includes(f);
        p.classList.toggle("hidden", !show);
      });
    })
  );

  /* ---------- Contact form (validation + mailto handoff) ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");
  if (form && status) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const rules = {
      name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
      email: (v) =>
        emailRe.test(v.trim()) ? "" : "Please enter a valid email address.",
      subject: (v) => (v.trim().length >= 3 ? "" : "Please add a subject."),
      message: (v) =>
        v.trim().length >= 10 ? "" : "Message should be at least 10 characters.",
    };
    const check = (input) => {
      const msg = rules[input.name](input.value);
      const field = input.closest(".field");
      field.classList.toggle("invalid", !!msg);
      input.setAttribute("aria-invalid", String(!!msg));
      $(".err", field).textContent = msg;
      return !msg;
    };
    $$("input, textarea", form).forEach((i) =>
      i.addEventListener(
        "input",
        () => i.closest(".field").classList.contains("invalid") && check(i)
      )
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputs = $$("input, textarea", form);
      const ok = inputs.map(check).every(Boolean);
      status.className = "form__status";
      if (!ok) {
        status.textContent = "Please fix the highlighted fields.";
        status.classList.add("error");
        const bad = inputs.find((i) => i.getAttribute("aria-invalid") === "true");
        if (bad) bad.focus();
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      const body = `${d.message}\n\n— ${d.name} (${d.email})`;
      window.location.href =
        "mailto:irfan.skss786@gmail.com?subject=" +
        encodeURIComponent(d.subject) +
        "&body=" +
        encodeURIComponent(body);
      status.textContent =
        "Your email app should open with the message ready — press send there to deliver it.";
      status.classList.add("success");
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* =========================================================
     DOCUMENT PREVIEW (resume + certificates) — single system
     One modal (#documentModal), one set of listeners.
  ========================================================= */
  const modal = $("#documentModal");
  const frame = $("#documentFrame");
  const docTitle = $("#documentTitle");
  const downloadBtn = $("#documentDownload");
  const downloadLabel = $("#documentDownloadLabel");
  const openBtn = $("#documentOpen");
  const closeBtn = modal ? $(".document-modal__close", modal) : null;

  const DEFAULT_RESUME_TITLE = "Shaik Irfan Sharieff — Resume";
  const PDF_PARAMS = "#toolbar=1&navpanes=0&view=FitH";

  let lastFocus = null;

  const isOpen = () => !!modal && modal.classList.contains("is-open");

  function openDocument(file, title, kind) {
    if (!modal || !file) return;

    lastFocus = document.activeElement;

    if (docTitle) docTitle.textContent = title || "Document Preview";

    // Inline preview inside the iframe (no download is triggered).
    if (frame) frame.src = file + PDF_PARAMS;

    // Separate download action for the currently opened document.
    if (downloadBtn) {
      downloadBtn.setAttribute("href", file);
      downloadBtn.setAttribute("download", file.split("/").pop());
    }
    if (downloadLabel) {
      downloadLabel.textContent =
        kind === "resume" ? "Download Resume" : "Download Certificate";
    }
    if (openBtn) openBtn.setAttribute("href", file);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (closeBtn) closeBtn.focus();
  }

  function closeDocument() {
    if (!isOpen()) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    // Unload the PDF after the closing transition so nothing keeps running.
    window.setTimeout(() => {
      if (!isOpen() && frame) frame.src = "about:blank";
    }, 320);

    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  if (modal) {
    // Resume links (nav, mobile nav, hero)
    $$("[data-document-preview]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openDocument(
          link.dataset.documentPreview,
          link.dataset.title || DEFAULT_RESUME_TITLE,
          "resume"
        );
      });
    });

    // Certificate cards
    $$(".cert--interactive[data-document]").forEach((card) => {
      const preview = () =>
        openDocument(card.dataset.document, card.dataset.title, "certificate");

      card.addEventListener("click", preview);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          preview();
        }
      });
    });

    // Close button, footer Close button and backdrop (outside click)
    $$("[data-modal-close]", modal).forEach((el) =>
      el.addEventListener("click", closeDocument)
    );

    // Escape closes the modal; Tab is kept inside it while open
    document.addEventListener("keydown", (event) => {
      if (!isOpen()) return;

      if (event.key === "Escape") {
        closeDocument();
        return;
      }

      if (event.key === "Tab") {
        const focusable = $$(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          modal
        ).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Certificate card glow + subtle tilt ---------- */
  $$("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      card.style.setProperty("--mouse-x", x + "px");
      card.style.setProperty("--mouse-y", y + "px");

      if (event.pointerType === "mouse") {
        const rotateY = (x / rect.width - 0.5) * 4;
        const rotateX = (y / rect.height - 0.5) * -4;
        card.style.transform =
          "perspective(900px) translateY(-8px) rotateX(" +
          rotateX +
          "deg) rotateY(" +
          rotateY +
          "deg)";
      }
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
})();