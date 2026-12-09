/* =====================================================================
   The Council for Industrial Standards and Oversight: motion + interactions
   Lenis smooth scroll + GSAP ScrollTrigger.
   Performance rules: only transform and opacity are animated, covers
   slide instead of clip-paths, and loops sleep when nothing is moving.
   Without JS, or with "reduce motion", every element is simply visible.
   ===================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var animate = hasGSAP && !reduced;
  if (!animate) root.classList.add("no-anim");
  if (hasGSAP) { gsap.registerPlugin(ScrollTrigger); gsap.config({ force3D: true }); }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var ss = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Group name from config ---------- */
  var S = window.SITE || {};
  $$("[data-site]").forEach(function (el) { var v = S[el.getAttribute("data-site")]; if (v) el.textContent = v; });
  if (S.name) document.title = document.title.replace("The Council for Industrial Standards and Oversight", S.name);

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (animate && typeof window.Lenis !== "undefined" && finePointer) {
    lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  function onScroll(fn) { if (lenis) lenis.on("scroll", fn); else window.addEventListener("scroll", fn, { passive: true }); }
  function scrollToY(target, offset) {
    if (lenis) lenis.scrollTo(target, { offset: offset || 0 });
    else {
      var y = typeof target === "number" ? target : target.getBoundingClientRect().top + window.pageYOffset + (offset || 0);
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    }
  }
  // Scroll velocity, shared by the marquee
  var velocity = 0;
  if (lenis) lenis.on("scroll", function (e) { velocity = e.velocity; });

  /* ---------- Header, progress, dark sections ---------- */
  var header = $(".site-header"), prog = $(".ink-progress"), rail = $(".rail");
  var darks = $$("[data-theme='dark']"), lastY = 0, ticking = false;
  function frame() {
    ticking = false;
    var y = window.pageYOffset;
    if (header) {
      header.classList.toggle("scrolled", y > 30);
      if (!document.body.classList.contains("menu-open")) {
        if (y > 400 && y > lastY + 4) header.classList.add("hide");
        else if (y < lastY - 4 || y < 400) header.classList.remove("hide");
      }
      header.classList.toggle("on-dark", darks.some(function (d) { var r = d.getBoundingClientRect(); return r.top <= 36 && r.bottom >= 36; }));
    }
    if (rail) {
      var mid = window.innerHeight / 2;
      rail.classList.toggle("on-dark", darks.some(function (d) { var r = d.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }));
    }
    if (prog) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
    }
    lastY = y;
  }
  onScroll(function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } });
  frame();

  /* ---------- Menus ---------- */
  var toggle = $(".menu-toggle");
  if (toggle) toggle.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open && animate) gsap.fromTo(".mobile-menu a", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power4.out", delay: 0.1 });
  });
  $$(".nav-drop > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.parentElement.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    $$(".nav-drop.open").forEach(function (d) { if (!d.contains(e.target)) { d.classList.remove("open"); $("button", d).setAttribute("aria-expanded", "false"); } });
  });

  /* ---------- In-page links ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href^='#']");
    if (!a) return;
    var t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t) return;
    e.preventDefault();
    if (document.body.classList.contains("menu-open") && toggle) toggle.click();
    scrollToY(t, -80);
    history.replaceState(null, "", a.getAttribute("href"));
  });

  /* =====================================================================
     CURSOR: a dot plus a trailing ring that grows and shows a label
     ===================================================================== */
  var cursor = null;
  function setupCursor() {
    if (!finePointer || !animate) return;
    cursor = document.createElement("div");
    cursor.className = "cursor"; cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<div class="cursor-ring"><span class="cursor-label"></span></div><div class="cursor-dot"></div>';
    document.body.appendChild(cursor);
    root.classList.add("has-cursor");
    var ring = $(".cursor-ring", cursor), dot = $(".cursor-dot", cursor), label = $(".cursor-label", cursor);
    var mx = -100, my = -100, rx = -100, ry = -100, running = false;
    function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.1) requestAnimationFrame(loop); else running = false;
    }
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest("[data-cursor], a, button, label, select, input");
      var txt = t && t.getAttribute("data-cursor");
      cursor.classList.toggle("is-link", !!t && !txt);
      cursor.classList.toggle("has-label", !!txt);
      if (txt) label.textContent = txt;
      cursor.classList.toggle("on-dark", !!e.target.closest("[data-theme='dark']"));
    });
    document.addEventListener("mouseleave", function () { cursor.classList.add("gone"); });
    document.addEventListener("mouseenter", function () { cursor.classList.remove("gone"); });
    document.addEventListener("mousedown", function () { cursor.classList.add("down"); });
    document.addEventListener("mouseup", function () { cursor.classList.remove("down"); });
  }

  /* ---------- Magnetic buttons ---------- */
  function magnetic() {
    if (!finePointer || !animate) return;
    $$(".btn, .magnetic").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.28);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
    });
  }

  /* ---------- 3D tilt on emblems and cards ---------- */
  function tilt() {
    if (!finePointer || !animate) return;
    $$("[data-tilt]").forEach(function (el) {
      var target = $("[data-tilt-target]", el) || el;
      gsap.set(target, { transformPerspective: 700 });
      var rxTo = gsap.quickTo(target, "rotationX", { duration: 0.6, ease: "power3.out" });
      var ryTo = gsap.quickTo(target, "rotationY", { duration: 0.6, ease: "power3.out" });
      var amt = parseFloat(el.getAttribute("data-tilt") || "14");
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        ryTo(((e.clientX - r.left) / r.width - 0.5) * amt);
        rxTo(-((e.clientY - r.top) / r.height - 0.5) * amt);
      });
      el.addEventListener("mouseleave", function () { rxTo(0); ryTo(0); });
    });
  }

  /* =====================================================================
     PAGE TRANSITIONS: a sheet of parchment sweeps over, then lifts away
     ===================================================================== */
  var curtain = $(".curtain");
  function isInternal(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return false;
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) return false;
    try {
      var u = new URL(a.href, location.href);
      return u.origin === location.origin && !(u.pathname === location.pathname && u.hash);
    } catch (e) { return false; }
  }
  function transitions() {
    if (!curtain || !animate) { root.classList.remove("arriving"); return; }
    var panel = $(".curtain-panel", curtain), mark = $(".curtain-mark", curtain), lbl = $(".curtain-label", curtain);
    gsap.set(panel, { y: 0, yPercent: root.classList.contains("arriving") ? 0 : 100 });
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest("a");
      if (!isInternal(a)) return;
      e.preventDefault();
      lbl.textContent = a.getAttribute("data-label") || (a.textContent || "").trim().split("\n")[0].slice(0, 40);
      ss.set("gwc-turn", "1"); ss.set("gwc-label", lbl.textContent);
      if (lenis) lenis.stop();
      gsap.timeline({ onComplete: function () { location.href = a.href; } })
        .set(curtain, { autoAlpha: 1 })
        .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: "power4.inOut" })
        .fromTo([mark, lbl], { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: "power3.out" }, "-=0.2");
    });
    // Arrival: the sheet lifts off the new page
    if (root.classList.contains("arriving")) {
      lbl.textContent = ss.get("gwc-label") || "";
      ss.del("gwc-turn");
      gsap.timeline({ delay: 0.05, onComplete: function () { root.classList.remove("arriving"); gsap.set(curtain, { autoAlpha: 0 }); gsap.set(panel, { yPercent: 100 }); } })
        .to([mark, lbl], { y: -20, opacity: 0, duration: 0.22, ease: "power2.in" })
        .to(panel, { yPercent: -100, duration: 0.6, ease: "power4.inOut" }, "-=0.05");
    }
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      root.classList.remove("arriving");
      gsap.set(curtain, { autoAlpha: 0 }); gsap.set(panel, { yPercent: 100 });
      if (lenis) lenis.start();
    });
  }

  /* ---------- Masked word reveals ---------- */
  function splitWords(el) {
    if (el.classList.contains("reveal-words")) return $$(".wi", el);
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var m = document.createElement("span"); m.className = "wm";
            var i = document.createElement("span"); i.className = "wi"; i.textContent = w;
            m.appendChild(i); frag.appendChild(m);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && n.tagName.toLowerCase() !== "svg") walk(n);
      });
    })(el);
    el.classList.add("reveal-words");
    return $$(".wi", el);
  }

  /* ---------- Counters ---------- */
  function counters() {
    var fmt = function (n, d) { return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); };
    $$("[data-count]").forEach(function (el) {
      var to = parseFloat(el.getAttribute("data-count")), d = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var from = parseFloat(el.getAttribute("data-from") || "0"), pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "";
      if (!animate) { el.textContent = pre + fmt(to, d) + suf; return; }
      var o = { v: from };
      el.textContent = pre + fmt(from, d) + suf;
      ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: function () {
        gsap.to(o, { v: to, duration: 1.2, ease: "power3.out", onUpdate: function () { el.textContent = pre + fmt(o.v, d) + suf; } });
      } });
    });
  }

  /* ---------- Image curtain: a paper cover slides off, the photo settles ---------- */
  function coverReveal(box, opts) {
    opts = opts || {};
    var img = $("img", box);
    var cover = document.createElement("div");
    cover.className = "img-cover" + (opts.dark ? " dark-cover" : "");
    box.appendChild(cover);
    var tl = gsap.timeline({ paused: true, defaults: { ease: "power4.inOut" } });
    tl.fromTo(cover, { yPercent: 0 }, { yPercent: -101, duration: 0.9 })
      .fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.2, ease: "expo.out" }, 0.1);
    if (opts.immediate) tl.delay(opts.delay || 0).play();
    else ScrollTrigger.create({ trigger: box, start: "top 85%", once: true, onEnter: function () { tl.play(); } });
    return tl;
  }

  /* ---------- Photographs that unfold along a crease ---------- */
  function unfold(fig) {
    var media = $(".media", fig), img = $("img", media);
    var holder = document.createElement("div"); holder.className = "fold-holder";
    var flap = document.createElement("div"); flap.className = "fold-flap";
    var shade = document.createElement("div"); shade.className = "fold-shade";
    flap.appendChild(shade); holder.appendChild(flap); media.appendChild(holder);
    var setBg = function () { flap.style.backgroundImage = "url('" + (img.currentSrc || img.src) + "')"; };
    if (img.complete) setBg(); else img.addEventListener("load", setBg);
    gsap.set(media, { opacity: 0, y: 40 });
    gsap.set(img, { opacity: 0 });
    ScrollTrigger.create({ trigger: fig, start: "top 82%", once: true, onEnter: function () {
      setBg();
      gsap.timeline({ onComplete: function () { holder.remove(); } })
        .to(media, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" })
        .set(img, { opacity: 1 }, 0)
        .set(holder, { opacity: 1 }, 0)
        .fromTo(flap, { rotationX: -178 }, { rotationX: 0, duration: 0.95, ease: "power3.inOut" }, 0.15)
        .fromTo(shade, { opacity: 0.85 }, { opacity: 0, duration: 0.95, ease: "power2.in" }, 0.15);
    } });
  }

  /* ---------- Scroll reveals ---------- */
  function reveals() {
    if (!animate) return;
    $$("[data-reveal]").forEach(function (el) {
      var type = el.getAttribute("data-reveal"), delay = parseFloat(el.getAttribute("data-delay") || "0");
      var st = { trigger: el, start: "top 87%", once: true };
      if (type === "words") {
        var w = splitWords(el);
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(w, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.035, ease: "expo.out", delay: delay, scrollTrigger: st });
      } else if (type === "stagger") {
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(el.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: "expo.out", delay: delay, scrollTrigger: st });
      } else if (type === "fold") {
        gsap.set(el, { transformPerspective: 1200, transformOrigin: "50% 0%" });
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", delay: delay, scrollTrigger: st });
      } else if (type === "scale") {
        gsap.fromTo(el, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out", delay: delay, scrollTrigger: st });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", delay: delay, scrollTrigger: st });
      }
    });
    // Scroll-scrubbed ink fill on pull quotes
    $$(".pull").forEach(function (q) {
      var cite = $("cite", q); if (cite) cite.remove();
      var spans = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
              else { var s = document.createElement("span"); s.className = "ink-w"; s.textContent = w; frag.appendChild(s); spans.push(s); }
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      })(q);
      if (cite) q.appendChild(cite);
      gsap.fromTo(spans, { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: q, start: "top 80%", end: "bottom 55%", scrub: 0.4 } });
    });
    $$(".fig").forEach(unfold);
    $$(".label-lab .media").forEach(function (m) { coverReveal(m); });
    $$("[data-parallax]").forEach(function (el) {
      var amt = parseFloat(el.getAttribute("data-parallax") || "10");
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: -amt, ease: "none", scrollTrigger: { trigger: el.closest("section") || el, start: "top top", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- Section rail ---------- */
  function sectionRail() {
    var links = $$(".rail a");
    if (!links.length) return;
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var busy = false;
    function upd() {
      busy = false;
      var mid = window.innerHeight * 0.45, idx = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= mid) idx = i; });
      links.forEach(function (a, i) { a.classList.toggle("active", i === idx); });
    }
    onScroll(function () { if (!busy) { busy = true; requestAnimationFrame(upd); } });
    upd();
  }

  /* ---------- Horizontal timelines ---------- */
  function timelines() {
    $$(".timeline-sec").forEach(function (sec) {
      var track = $(".timeline-track", sec), pin = $(".timeline-pin", sec), bar = $(".timeline-bar i", sec);
      if (!animate || window.innerWidth < 900 || !finePointer) { sec.classList.add("static"); return; }
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return -dist(); }, ease: "none",
        scrollTrigger: {
          trigger: pin, start: "top top", end: function () { return "+=" + dist(); },
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (s) { if (bar) bar.style.transform = "scaleX(" + s.progress.toFixed(3) + ")"; }
        }
      });
      $$(".t-event", sec).forEach(function (ev) {
        var tl = gsap.timeline({ scrollTrigger: { trigger: ev, containerAnimation: tween, start: "left 95%", end: "left 62%", scrub: true } });
        tl.fromTo($(".t-year", ev), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "power2.out" }, 0)
          .fromTo($(".t-dot", ev), { scale: 0 }, { scale: 1, ease: "back.out(3)" }, 0.1)
          .fromTo([$(".t-tag", ev), $("h4", ev), $("p", ev)], { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease: "power2.out" }, 0.15);
      });
    });
  }

  /* ---------- Marquee of laws: speeds up and leans with scroll velocity ---------- */
  function marquee() {
    $$(".marquee").forEach(function (mq) {
      var track = $(".marquee-track", mq), skewEl = $(".marquee-skew", mq);
      if (!animate) return;
      var w = 0, x = 0, dir = 1, skewTo = gsap.quickTo(skewEl, "skewX", { duration: 0.6, ease: "power3.out" });
      var measure = function () { w = $(".marquee-group", track).offsetWidth; };
      measure(); window.addEventListener("resize", measure);
      var visible = false;
      ScrollTrigger.create({ trigger: mq, start: "top bottom", end: "bottom top", onToggle: function (s) { visible = s.isActive; } });
      gsap.ticker.add(function (t, dt) {
        if (!visible || !w) return;
        var v = velocity || 0;
        if (Math.abs(v) > 0.2) dir = v > 0 ? 1 : -1;
        x -= (0.045 * dt + Math.abs(v) * 0.6) * dir;
        if (x <= -w) x += w; if (x > 0) x -= w;
        track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
        skewTo(Math.max(-8, Math.min(8, -v * 0.35)));
      });
    });
  }

  /* =====================================================================
     HOME
     ===================================================================== */
  function home() {
    var hero = $(".ahero");
    if (!hero) return null;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // Start at the top, but never yank a visitor who has already started scrolling
    var touched = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, function () { touched = true; }, { once: true, passive: true }); });
    var toTop = function () { if (location.hash || touched) return; window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); };
    toTop(); window.addEventListener("load", toTop);
    if (!animate) return null;

    var media = $(".ahero-media", hero), img = $("img", media), cap = $(".ahero-cap", media);
    var small = window.matchMedia("(max-width: 640px)").matches;
    var startClip = small ? "inset(10% 5% 10% 5% round 20px)" : "inset(6% 7% 6% 7% round 28px)";

    // Entrance: one calm sequence, top to bottom
    var intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out", duration: 0.9 } });
    intro.fromTo(".ahero-name", { opacity: 0, y: 12 }, { opacity: 1, y: 0 }, 0)
      .fromTo(".ahero-title .ln", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.08)
      .fromTo(".ahero-sub", { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, 0.3)
      .fromTo(".ahero-cta", { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, 0.38)
      .fromTo(media, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.2 }, 0.45);

    // Scroll: the framed image opens up to full width, and the photo settles
    gsap.set(cap, { opacity: 0, y: 16 });
    var tl = gsap.timeline({ scrollTrigger: { trigger: ".ahero-stage", start: "top top", end: "bottom bottom", scrub: 0.6 } });
    tl.fromTo(media, { clipPath: startClip }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", duration: 1 }, 0)
      .fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", duration: 1 }, 0)
      .to(cap, { opacity: 1, y: 0, ease: "power2.out", duration: 0.3 }, 0.7);
    // The headline drifts up and fades as the image takes over
    gsap.to(".ahero-copy", { y: -60, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "+=55%", scrub: true } });

    gsap.fromTo(".lineup-card", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".lineup-grid", start: "top 85%", once: true } });
    return intro;
  }

  // Floating photo that follows the cursor across the four industry tiles
  function tilePreview() {
    var row = $(".industries-row"), box = $(".tile-preview");
    if (!row || !box || !finePointer) return;
    // Switching tiles wipes the new photo into the frame while the old one
    // slides out, so two photos never cross-fade into a muddy blend.
    var imgs = $$("img", box), cur = -1, shown = false;
    gsap.set(box, { xPercent: -50, yPercent: -100, scale: 0.7, autoAlpha: 0 });
    gsap.set(imgs, { yPercent: 100, opacity: 1 });
    var xTo = gsap.quickTo(box, "x", { duration: 0.6, ease: "power3.out" });
    var yTo = gsap.quickTo(box, "y", { duration: 0.6, ease: "power3.out" });
    var rTo = gsap.quickTo(box, "rotation", { duration: 0.9, ease: "power3.out" });
    var lastX = 0;
    row.addEventListener("mousemove", function (e) {
      xTo(e.clientX); yTo(e.clientY - 24);
      rTo(Math.max(-5, Math.min(5, (e.clientX - lastX) * 0.35))); lastX = e.clientX;
    });
    function show(i, e) {
      if (!shown) {
        gsap.set(box, { x: e.clientX, y: e.clientY - 24 }); lastX = e.clientX;
        gsap.to(box, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out", overwrite: true });
        shown = true;
      }
      if (i === cur) return;
      var dir = cur === -1 || i > cur ? 1 : -1;
      if (cur !== -1) gsap.to(imgs[cur], { yPercent: -100 * dir, duration: 0.55, ease: "power3.inOut", overwrite: true });
      gsap.fromTo(imgs[i], { yPercent: 100 * dir, scale: 1.15 }, { yPercent: 0, scale: 1, duration: 0.55, ease: "power3.inOut", overwrite: true });
      cur = i;
    }
    $$(".ind-tile", row).forEach(function (tile, i) { tile.addEventListener("mouseenter", function (e) { show(i, e); }); });
    row.addEventListener("mouseleave", function () {
      shown = false; rTo(0);
      gsap.to(box, { scale: 0.7, autoAlpha: 0, duration: 0.35, ease: "power3.in", overwrite: true,
        onComplete: function () { if (!shown) { gsap.set(imgs, { yPercent: 100 }); cur = -1; } } });
    });
  }

  // First visit this session: a brief seal draw, then the curtain lifts
  function preloader(intro) {
    var pre = $(".preloader");
    var run = function () { if (intro) intro.play(); };
    if (!pre) { run(); return; }
    var first = !ss.get("gwc-seen");
    if (!animate || !first || root.classList.contains("arriving")) { pre.remove(); run(); return; }
    ss.set("gwc-seen", "1");
    if (lenis) lenis.stop();
    var ring = $(".pl-ring", pre), count = $(".pl-count", pre), o = { v: 1776 };
    var L = ring.getTotalLength();
    gsap.set(ring, { strokeDasharray: L, strokeDashoffset: L });
    gsap.timeline({ onComplete: function () { pre.remove(); if (lenis) lenis.start(); } })
      .to(ring, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0)
      .to(o, { v: 1787, duration: 0.8, ease: "power2.inOut", onUpdate: function () { count.textContent = Math.round(o.v); } }, 0)
      .fromTo(".pl-word", { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: "expo.out" }, 0.1)
      .to(".pl-inner", { y: -20, opacity: 0, duration: 0.3, ease: "power2.in" }, "+=0.05")
      .to(pre, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, "-=0.05")
      .add(run, "-=0.55");
  }

  function preamble() {
    var p = $(".preamble-text");
    if (!p) return;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
            else { var s = document.createElement("span"); s.className = "w"; s.textContent = w; frag.appendChild(s); }
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName.toLowerCase() !== "svg") walk(n);
      });
    })(p);
    if (!animate) return;
    gsap.to($$(".w", p), { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 50%", scrub: 0.4 } });
    var path = $(".mark path", p);
    if (path) {
      var L = path.getTotalLength();
      gsap.set(path, { strokeDasharray: L, strokeDashoffset: L });
      gsap.to(path, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: $(".mark", p), start: "top 68%", end: "top 52%", scrub: 0.4 } });
    }
  }

  // The exhibit: each photo enters from the corner where the next one peeks
  function exhibit() {
    var ex = $(".exhibit");
    if (!ex) return;
    var stage = $(".exhibit-stage", ex), rooms = $$(".room", ex), btns = $$(".exhibit-rail button", ex);
    var countEl = $(".exhibit-count b", ex), peek = $(".next-peek", ex), peekImgs = peek ? $$("img", peek) : [];
    if (!animate || window.innerWidth < 861 || !finePointer) { ex.classList.add("static"); return; }
    var n = rooms.length;
    gsap.set(rooms.slice(1), { autoAlpha: 0 });
    var tl = gsap.timeline({ defaults: { ease: "power3.inOut" } }), marks = [0];
    rooms.forEach(function (room, i) {
      if (i === 0) return;
      var prev = rooms[i - 1];
      tl.to({}, { duration: 1.1 });
      var at = tl.duration();
      tl.to($(".room-media", prev), { yPercent: -18, scale: 0.92, autoAlpha: 0, duration: 1 }, at)
        .to($(".room-copy", prev), { y: -50, autoAlpha: 0, duration: 0.7 }, at)
        .set(room, { autoAlpha: 1 }, at)
        .fromTo($(".room-media", room), { xPercent: 70, yPercent: 55, scale: 0.3, autoAlpha: 0.4 }, { xPercent: 0, yPercent: 0, scale: 1, autoAlpha: 1, duration: 1.2 }, at + 0.1)
        .fromTo($(".room-media img", room), { scale: 1.3 }, { scale: 1, duration: 1.4 }, at + 0.1)
        .fromTo($(".room-copy", room), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, at + 0.45);
      if (peek) {
        tl.to(peek, { autoAlpha: 0, y: 30, duration: 0.3 }, at);
        if (i < n - 1) tl.to(peek, { autoAlpha: 1, y: 0, duration: 0.4 }, at + 1.1);
      }
      marks.push(tl.duration());
    });
    tl.to({}, { duration: 0.6 });
    var total = tl.duration(), active = -1;
    function setActive(i) {
      if (i === active) return; active = i;
      btns.forEach(function (b, j) { b.classList.toggle("active", j === i); });
      if (countEl) countEl.textContent = ("0" + (i + 1)).slice(-2);
      peekImgs.forEach(function (im, j) { gsap.set(im, { opacity: j === i + 1 ? 1 : 0 }); });
    }
    var st = ScrollTrigger.create({
      animation: tl, trigger: stage, start: "top top", end: "+=" + (n * 110) + "%", pin: true, scrub: 0.8, anticipatePin: 1,
      onUpdate: function (s) {
        var t = s.progress * total, idx = 0;
        marks.forEach(function (m, i) { if (t >= m - 0.4) idx = i; });
        setActive(idx);
      }
    });
    btns.forEach(function (b, i) { b.addEventListener("click", function () { scrollToY(st.start + (st.end - st.start) * (marks[i] / total) + 2); }); });
    if (peek) peek.addEventListener("click", function () { var i = Math.min(n - 1, active + 1); scrollToY(st.start + (st.end - st.start) * (marks[i] / total) + 2); });
    setActive(0);
    // Room photos glide with the cursor
    if (finePointer) stage.addEventListener("mousemove", function (e) {
      var px = e.clientX / window.innerWidth - 0.5, py = e.clientY / window.innerHeight - 0.5;
      $$(".room-media img", stage).forEach(function (im) { gsap.to(im, { xPercent: -px * 4, yPercent: -py * 4, duration: 1, ease: "power3.out", overwrite: "auto" }); });
    });
  }

  /* ---------- ABOUT ---------- */
  function about() {
    $$(".signer").forEach(function (s, i) {
      var t = $("text", s);
      if (!t) return;
      if (!animate) { s.classList.add("signed"); return; }
      gsap.set(t, { strokeDasharray: 900, strokeDashoffset: 900 });
      ScrollTrigger.create({ trigger: s, start: "top 88%", once: true, onEnter: function () {
        s.classList.add("signed");
        gsap.to(t, { strokeDashoffset: 0, duration: 2.2, delay: i * 0.3, ease: "power1.inOut" });
      } });
    });
    var seal = $(".big-seal"), items = $$(".logo-parts li");
    items.forEach(function (li) {
      var b = $("button", li);
      b.addEventListener("click", function () {
        var was = li.classList.contains("active");
        items.forEach(function (x) { x.classList.remove("active"); $("button", x).setAttribute("aria-expanded", "false"); });
        $$(".part", seal).forEach(function (p) { p.classList.remove("on"); });
        if (was) { seal.classList.remove("focus"); return; }
        li.classList.add("active"); b.setAttribute("aria-expanded", "true"); seal.classList.add("focus");
        $$(".part[data-part='" + li.getAttribute("data-part") + "']", seal).forEach(function (p) { p.classList.add("on"); });
        if (animate) gsap.fromTo($("p", b), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
      });
    });
    if (seal && animate) {
      gsap.fromTo(seal, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: seal, start: "top 85%", once: true } });
      gsap.fromTo($(".spin", seal), { rotation: -30 }, { rotation: 30, svgOrigin: "200 200", ease: "none", scrollTrigger: { trigger: seal, start: "top bottom", end: "bottom top", scrub: true } });
    }
  }

  /* ---------- PROCESS: tabs (disabled while the Design Process page is removed; uncomment to restore) ----------
  function tabs() {
    $$("[role='tablist']").forEach(function (list) {
      var ts = $$("[role='tab']", list);
      function select(i) {
        ts.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
          var p = document.getElementById(t.getAttribute("aria-controls"));
          if (p) { p.hidden = !on; if (on && animate) gsap.fromTo($$(".p-step, .note-card", p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "power3.out" }); }
        });
        if (hasGSAP) ScrollTrigger.refresh();
      }
      ts.forEach(function (t, i) {
        t.addEventListener("click", function () { select(i); });
        t.addEventListener("keydown", function (e) {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          var j = (i + (e.key === "ArrowRight" ? 1 : -1) + ts.length) % ts.length; select(j); ts[j].focus();
        });
      });
    });
  } ---------- end PROCESS: tabs ---------- */

  /* ---------- INTERACTIVES ---------- */
  function interactives() {
    $$(".flip").forEach(function (f) {
      f.addEventListener("click", function () { f.setAttribute("aria-pressed", f.classList.toggle("flipped") ? "true" : "false"); });
    });
    $$("[data-seg]").forEach(function (seg) {
      var target = document.getElementById(seg.getAttribute("data-seg")), bs = $$("button", seg);
      bs.forEach(function (b) {
        b.addEventListener("click", function () {
          bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          if (target) target.dispatchEvent(new CustomEvent("seg", { detail: b.getAttribute("data-value") }));
        });
      });
    });
    var lab = $("#label-lab");
    if (lab) lab.addEventListener("seg", function (e) {
      $$(".lab-panel", lab).forEach(function (p) {
        var on = p.getAttribute("data-panel") === e.detail;
        p.hidden = !on;
        if (on && animate) gsap.fromTo($$("li, .lab-verdict", p), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.06, ease: "power3.out" });
      });
    });
    var week = $("#week");
    if (week) {
      var data = JSON.parse(week.getAttribute("data-weeks"));
      var render = function (key) {
        var d = data[key];
        $$(".day", week).forEach(function (row, i) {
          var h = d.hours[i];
          $(".bar i", row).style.setProperty("--w", (h / 13).toFixed(3));
          $(".hrs", row).textContent = h ? h + " hrs" : "off";
        });
        $$("[data-k]", week).forEach(function (el) {
          el.textContent = d[el.getAttribute("data-k")];
          if (animate) gsap.fromTo(el, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
        });
      };
      week.addEventListener("seg", function (e) { render(e.detail); });
      var first = Object.keys(data)[0];
      if (animate) ScrollTrigger.create({ trigger: week, start: "top 80%", once: true, onEnter: function () { render(first); } });
      else render(first);
    }
    var tos = $("#tos");
    if (tos) {
      var box = $(".tos-scroll", tos), pct = $(".tos-pct", tos), chk = $("input", tos), res = $(".tos-result", tos);
      var words = box.textContent.trim().split(/\s+/).length, maxRead = 0;
      var upd = function () {
        maxRead = Math.max(maxRead, Math.min(1, (box.scrollTop + box.clientHeight) / box.scrollHeight));
        pct.textContent = Math.round(maxRead * 100) + "%";
      };
      box.addEventListener("scroll", upd, { passive: true }); upd();
      chk.addEventListener("change", function () {
        tos.classList.toggle("revealed", chk.checked);
        res.innerHTML = chk.checked ? "<strong>You read " + Math.round(maxRead * 100) + "% of " + words.toLocaleString() + " words, then agreed to:</strong><ul>" +
          $$("mark", box).map(function (m) { return "<li>" + m.getAttribute("data-plain") + "</li>"; }).join("") + "</ul>" : "";
        if (chk.checked && animate) gsap.fromTo($$("li", res), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" });
      });
    }
    var chart = $("#road-chart");
    if (chart) roadChart(chart);
  }

  function roadChart(wrap) {
    var data = JSON.parse(wrap.getAttribute("data-points")), notes = JSON.parse(wrap.getAttribute("data-notes"));
    var W = 760, H = 340, m = { l: 40, r: 16, t: 24, b: 32 }, x0 = data[0][0], x1 = data[data.length - 1][0], yMax = 6;
    var X = function (yr) { return m.l + (yr - x0) / (x1 - x0) * (W - m.l - m.r); };
    var Y = function (v) { return m.t + (1 - v / yMax) * (H - m.t - m.b); };
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("class", "road-chart"); svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Line chart: U.S. traffic deaths per 100 million vehicle miles fell from " + data[0][1] + " in " + x0 + " to " + data[data.length - 1][1] + " in " + x1 + ".");
    var h = '<defs><linearGradient id="roadFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d5140" stop-opacity=".2"/><stop offset="1" stop-color="#2d5140" stop-opacity="0"/></linearGradient></defs><g class="axis">';
    for (var v = 0; v <= yMax; v++) h += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (m.l - 10) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    for (var yr = 1970; yr <= x1; yr += 10) h += '<text x="' + X(yr) + '" y="' + (H - 8) + '" text-anchor="middle">' + yr + '</text>';
    h += '</g>';
    var d = data.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(" ");
    h += '<path class="area" d="' + d + ' L' + X(x1) + ' ' + Y(0) + ' L' + X(x0) + ' ' + Y(0) + 'Z"/><path class="line" d="' + d + '"/>';
    notes.forEach(function (n, i) {
      var p = data.reduce(function (a, b) { return Math.abs(b[0] - n[0]) < Math.abs(a[0] - n[0]) ? b : a; });
      var ny = Y(p[1]), ty = Math.max(m.t + 8, ny - 46 - (i % 2) * 34);
      h += '<g class="note"><line x1="' + X(n[0]) + '" x2="' + X(n[0]) + '" y1="' + ny + '" y2="' + (ty + 6) + '"/><circle cx="' + X(n[0]) + '" cy="' + ny + '" r="4"/>' +
        '<text class="yr" x="' + (X(n[0]) + 6) + '" y="' + (ty - 8) + '">' + n[0] + '</text><text x="' + (X(n[0]) + 6) + '" y="' + (ty + 7) + '">' + n[1] + '</text></g>';
    });
    h += '<circle class="hover-dot" r="5.5" cx="-20" cy="-20"/><rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + (W - m.l - m.r) + '" height="' + (H - m.t - m.b) + '" fill="transparent"/>';
    svg.innerHTML = h;
    $(".chart-host", wrap).appendChild(svg);
    var line = $(".line", svg), area = $(".area", svg), dot = $(".hover-dot", svg), read = $(".chart-readout", wrap);
    if (animate) {
      var L = line.getTotalLength();
      gsap.set(line, { strokeDasharray: L, strokeDashoffset: L });
      var tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 78%", end: "bottom 50%", scrub: 0.5 } });
      tl.to(line, { strokeDashoffset: 0, ease: "none", duration: 1 }).fromTo(area, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6);
      $$(".note", svg).forEach(function (g, i) { gsap.set(g, { opacity: 0 }); tl.to(g, { opacity: 1, duration: 0.08 }, (notes[i][0] - x0) / (x1 - x0) * 0.95); });
    }
    var hit = $(".hit", svg);
    hit.addEventListener("mousemove", function (e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      var yx = x0 + (loc.x - m.l) / (W - m.l - m.r) * (x1 - x0);
      var p = data.reduce(function (a, b) { return Math.abs(b[0] - yx) < Math.abs(a[0] - yx) ? b : a; });
      dot.setAttribute("cx", X(p[0])); dot.setAttribute("cy", Y(p[1]));
      read.textContent = p[0] + ": " + p[1].toFixed(2) + " deaths per 100 million vehicle miles";
    });
    hit.addEventListener("mouseleave", function () { dot.setAttribute("cx", -20); read.textContent = read.getAttribute("data-default"); });
  }

  /* ---------- CALL TO ACTION ---------- */
  function action() {
    var cards = $$(".w-card");
    function setRepeal(c, on) {
      var b = $(".toggle", c), stamp = $(".stamp", c);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      $(".toggle-text", b).textContent = on ? "Regulation removed" : "Remove regulation";
      c.classList.toggle("repealed", on);
      if (!animate || !stamp) return;
      if (on) {
        gsap.timeline()
          .fromTo(stamp, { scale: 2.2, rotation: -24, opacity: 0 }, { scale: 1, rotation: -9, opacity: 1, duration: 0.45, ease: "power4.in" })
          .fromTo(c, { x: 0 }, { x: 5, duration: 0.05, yoyo: true, repeat: 3, ease: "none", clearProps: "x" });
      } else gsap.to(stamp, { opacity: 0, scale: 0.8, duration: 0.3 });
    }
    cards.forEach(function (c) { var b = $(".toggle", c); if (b) b.addEventListener("click", function () { setRepeal(c, b.getAttribute("aria-pressed") !== "true"); }); });
    var all = $("#repeal-all");
    if (all) all.addEventListener("click", function () {
      var on = all.getAttribute("aria-pressed") !== "true";
      all.setAttribute("aria-pressed", on ? "true" : "false");
      $("span", all).textContent = on ? "Restore every rule" : "Remove every rule at once";
      cards.forEach(function (c, i) { setTimeout(function () { setRepeal(c, on); }, i * 160); });
    });
    if (animate) $$(".cta-hero .bg img").forEach(function (im) { gsap.fromTo(im, { scale: 1.1 }, { scale: 1, duration: 1.6, ease: "expo.out" }); });

    var lb = $("#letter-builder");
    if (!lb) return;
    var form = $("form", lb), out = $(".letter-out", lb), copyBtn = $("#copy-letter", lb), copied = $(".copied", lb);
    var asks = {
      technology: "pass a national data-privacy law and fully fund antitrust enforcement at the FTC and the Department of Justice, so no single company can buy or bury its competition",
      healthcare: "protect the FDA's authority to require safety and effectiveness testing before any drug reaches a pharmacy shelf, and keep protections for patients with pre-existing conditions",
      manufacturing: "fund OSHA inspections, strengthen penalties for child-labor violations, and keep the workplace-safety standards that have cut on-the-job deaths since 1970",
      transportation: "pass the Railway Safety Act and keep independent FAA oversight of aircraft certification, so companies are never left to inspect their own safety"
    };
    var stories = {
      technology: "In 2019, the FTC fined Facebook $5 billion after data from up to 87 million users was harvested without their consent.",
      healthcare: "In 1937, more than 100 people died after taking Elixir Sulfanilamide, a medicine no law required anyone to test.",
      manufacturing: "In 1911, 146 garment workers died in the Triangle Shirtwaist fire, many of them trapped behind a locked exit door.",
      transportation: "In 2023, a Norfolk Southern train carrying hazardous chemicals derailed in East Palestine, Ohio, forcing families from their homes."
    };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    function build() {
      var name = form.elements.name.value.trim() || "A concerned constituent", state = form.elements.state.value;
      var picks = $$("input[name='issue']:checked", form).map(function (i) { return i.value; });
      if (!picks.length) picks = Object.keys(asks);
      var today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      out.innerHTML = '<p class="addr">' + esc(today) + "<br>The Honorable [Your Representative or Senator]<br>Washington, D.C.</p>" +
        "<p>Dear Member of Congress,</p><p>My name is " + esc(name) + (state ? ", and I am your constituent in " + esc(state) : "") + ". I am writing to ask you to defend the regulations that keep Americans safe.</p>" +
        "<p>History shows what happens without them. " + picks.map(function (k) { return stories[k]; }).join(" ") + "</p>" +
        "<p>I respectfully ask that you " + picks.map(function (k) { return asks[k]; }).join("; and that you ") + ".</p>" +
        "<p>The Constitution gives Congress the power to regulate commerce so that it serves the general welfare. Please use it.</p>" +
        '<p>Sincerely,</p><p class="sig">' + esc(name) + "</p>";
    }
    form.addEventListener("input", build); form.addEventListener("change", build);
    form.addEventListener("submit", function (e) { e.preventDefault(); build(); });
    build();
    copyBtn.addEventListener("click", function () {
      var text = out.innerText;
      var done = function () { copied.classList.add("show"); setTimeout(function () { copied.classList.remove("show"); }, 2200); };
      var fallback = function () {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    });
  }

  /* ---------- Industry hero image curtain ---------- */
  function pageHeroes() {
    if (!animate) return;
    $$(".page-hero .hero-media").forEach(function (box) { coverReveal(box, { immediate: true, dark: true, delay: 0.15 }); });
    $$(".room-media").forEach(function (box, i) { if (i === 0) coverReveal(box, { dark: true }); });
  }

  /* ---------- Boot ---------- */
  function boot() {
    setupCursor(); transitions();
    var intro = home();
    preamble(); exhibit(); counters(); reveals(); pageHeroes(); sectionRail(); timelines(); marquee();
    about(); /* tabs(); */ interactives(); action(); magnetic(); tilt();
    preloader(intro);
    if (hasGSAP) {
      window.addEventListener("load", function () { ScrollTrigger.refresh(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
