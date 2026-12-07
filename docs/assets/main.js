/* OptiSentry site. No cookies, no storage, no network requests. */
(function () {
  "use strict";

  var root = document.documentElement;
  var motion = root.classList.contains("motion");
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- Hero demo: question, answer, loupe on the chart point ---------- */
  var demo = document.getElementById("demo");
  var frame = document.getElementById("demo-frame");
  var page = document.getElementById("demo-page");
  var img = document.getElementById("demo-img");
  var lens = document.getElementById("loupe-lens");
  var loupe = document.getElementById("loupe");
  var answer = document.getElementById("answer");
  var leader = document.getElementById("leader");
  var leaderPath = document.getElementById("leader-path");
  var question = document.getElementById("question");
  var replay = document.getElementById("replay");
  var POINT = { x: 0.5623, y: 0.553 };
  var ZOOM = 2.6;
  var fullQuestion = question ? question.textContent : "";
  var timers = [];

  function layoutDemo() {
    if (!page || !img) return;
    var pw = page.clientWidth;
    var ph = page.clientHeight;
    if (!pw || !ph) return;
    var size = loupe.offsetWidth || 168;
    var src = img.currentSrc || img.src;
    lens.style.backgroundImage = "url(\"" + src + "\")";
    lens.style.backgroundSize = Math.round(pw * ZOOM) + "px " + Math.round(ph * ZOOM) + "px";
    var bx = -(POINT.x * pw * ZOOM - size / 2);
    var by = -(POINT.y * ph * ZOOM - size / 2);
    lens.style.backgroundPosition = bx.toFixed(1) + "px " + by.toFixed(1) + "px";

    // Leader line from the loupe's rim to the answer card, in frame coordinates.
    if (getComputedStyle(leader).display === "none") return;
    var fr = frame.getBoundingClientRect();
    var pr = page.getBoundingClientRect();
    var ar = answer.getBoundingClientRect();
    var cx = pr.left - fr.left + POINT.x * pw;
    var cy = pr.top - fr.top + POINT.y * ph;
    var ex = ar.left - fr.left - 4;
    var ey = ar.top - fr.top + ar.height * 0.62;
    var dx = ex - cx;
    var dy = ey - cy;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var sx = cx + (dx / dist) * (size / 2 + 2);
    var sy = cy + (dy / dist) * (size / 2 + 2);
    var mx = sx + (ex - sx) * 0.55;
    var d = "M" + sx.toFixed(1) + " " + sy.toFixed(1) + " C" + mx.toFixed(1) + " " + sy.toFixed(1) + " " + mx.toFixed(1) + " " + ey.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1);
    leaderPath.setAttribute("d", d);
    var len = Math.ceil(leaderPath.getTotalLength ? leaderPath.getTotalLength() : dist * 1.2);
    leaderPath.style.setProperty("--len", String(len));
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function play() {
    if (!demo || !motion) return;
    clearTimers();
    replay.hidden = true;
    demo.classList.remove("is-answered", "is-thinking");
    demo.classList.add("is-armed", "is-typing");
    question.textContent = "";
    var i = 0;
    function type() {
      i += 1;
      question.textContent = fullQuestion.slice(0, i);
      if (i < fullQuestion.length) {
        var ch = fullQuestion.charAt(i - 1);
        later(type, ch === " " ? 34 : 22 + Math.random() * 18);
      } else {
        later(think, 260);
      }
    }
    function think() {
      demo.classList.remove("is-typing");
      demo.classList.add("is-thinking");
      later(land, 1000);
    }
    function land() {
      demo.classList.remove("is-thinking", "is-armed");
      demo.classList.add("is-answered");
      layoutDemo();
      later(function () { replay.hidden = false; }, 1400);
    }
    later(type, 500);
  }

  if (demo) {
    layoutDemo();
    if (img.complete) layoutDemo(); else img.addEventListener("load", layoutDemo);
    window.addEventListener("resize", function () { raf(layoutDemo); });
    if (motion && "IntersectionObserver" in window) {
      demo.classList.add("is-armed");
      question.textContent = "";
      var started = false;
      var heroIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !started) {
            started = true;
            play();
            heroIO.disconnect();
          }
        });
      }, { threshold: 0.3 });
      heroIO.observe(demo);
      replay.addEventListener("click", play);
    }
  }

  /* ---------- Navigation tone follows the section under it ---------- */
  var navWrap = document.getElementById("nav");
  var toned = Array.prototype.slice.call(document.querySelectorAll("main [data-tone], footer[data-tone]")).filter(function (el) {
    return el !== navWrap && !el.closest("#nav");
  });
  var ticking = false;
  function updateTone() {
    ticking = false;
    var probe = 40;
    for (var i = 0; i < toned.length; i++) {
      var r = toned[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) {
        var tone = toned[i].getAttribute("data-tone");
        if (navWrap.getAttribute("data-tone") !== tone) navWrap.setAttribute("data-tone", tone);
        return;
      }
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; raf(updateTone); }
  }
  if (navWrap) {
    updateTone();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  /* ---------- Mobile menu ---------- */
  var menu = document.querySelector(".menu");
  if (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) menu.removeAttribute("open");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.hasAttribute("open")) {
        menu.removeAttribute("open");
        menu.querySelector("summary").focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (menu.hasAttribute("open") && !menu.contains(e.target)) menu.removeAttribute("open");
    });
  }

  /* ---------- Gallery paddles ---------- */
  var track = document.getElementById("gallery-track");
  var prev = document.getElementById("prev");
  var next = document.getElementById("next");
  function step() {
    var slide = track.querySelector(".slide");
    var gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    return slide ? slide.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
  }
  function updatePaddles() {
    var max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }
  if (track && prev && next) {
    prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: motion ? "smooth" : "auto" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: motion ? "smooth" : "auto" }); });
    track.addEventListener("scroll", function () { raf(updatePaddles); }, { passive: true });
    window.addEventListener("resize", updatePaddles);
    updatePaddles();
  }

  /* ---------- Reveals: visible by default, animated only when below the fold at load ---------- */
  if (motion && "IntersectionObserver" in window) {
    var targets = [];
    Array.prototype.forEach.call(document.querySelectorAll(".slide"), function (el, i) {
      el.setAttribute("data-reveal", "");
      el.style.transitionDelay = (i * 0.08).toFixed(2) + "s";
      targets.push(el);
    });
    ["docs", "meter"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) targets.push(el);
    });
    var vh = window.innerHeight;
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.remove("is-pending");
          revealIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.25 });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add("is-pending");
        revealIO.observe(el);
      }
    });
  }

  /* ---------- Mobile action dock ---------- */
  var dock = document.getElementById("dock");
  if (dock && "IntersectionObserver" in window) {
    var pill = dock.querySelector("a");
    var state = { heroCta: true, end: false };
    function renderDock() {
      var show = !state.heroCta && !state.end;
      dock.classList.toggle("is-shown", show);
      if (show) { dock.removeAttribute("aria-hidden"); pill.tabIndex = 0; }
      else { dock.setAttribute("aria-hidden", "true"); pill.tabIndex = -1; }
    }
    var heroActions = document.querySelector(".hero .actions");
    var ends = [document.getElementById("pilot"), document.getElementById("contact"), document.querySelector(".footer")];
    var visibleEnds = new Set();
    var dockIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target === heroActions) state.heroCta = e.isIntersecting || e.boundingClientRect.top > 0;
        else if (e.isIntersecting) visibleEnds.add(e.target); else visibleEnds.delete(e.target);
      });
      state.end = visibleEnds.size > 0;
      renderDock();
    });
    if (heroActions) dockIO.observe(heroActions);
    ends.forEach(function (el) { if (el) dockIO.observe(el); });
  }
})();
