(function () {
  "use strict";
  var clips = document.querySelectorAll("video[data-src]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.matchMedia && window.matchMedia("(max-width: 600px)").matches) {
    Array.prototype.forEach.call(clips, function (v) {
      if (!v.getAttribute("data-phone-src")) return;
      v.setAttribute("data-src", v.getAttribute("data-phone-src")); v.poster = v.getAttribute("data-phone-poster"); v.width = 1080; v.height = 1340;
    });
  }

  function load(v) {
    if (v.getAttribute("src")) return;
    v.src = v.getAttribute("data-src");
  }
  function play(v) {
    load(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () { v.controls = true; });
  }

  Array.prototype.forEach.call(clips, function (v) {
    v.muted = true;
    if (reduce) { v.controls = true; v.preload = "none"; v.addEventListener("play", function () { load(v); }, { once: true }); }
  });
  if (reduce) {
    Array.prototype.forEach.call(clips, function (v) { load(v); v.pause(); });
    return;
  }
  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(clips, play);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) play(e.target); else if (!e.target.paused) e.target.pause();
    });
  }, { rootMargin: "120px 0px", threshold: 0.25 });
  Array.prototype.forEach.call(clips, function (v) { io.observe(v); });
})();

(function () {
  "use strict";
  if (window.self === window.top) return;
  var page = document.querySelector(".page"), parts = Array.prototype.slice.call(page.children, 1), last = 0;
  function fit() {
    parts.forEach(function (p) { p.style.marginTop = ""; });
    var spare = window.innerHeight - Math.ceil(page.getBoundingClientRect().height);
    if (spare < 1 || spare > 1600) return;
    var each = spare / parts.length;
    parts.forEach(function (p) { p.style.marginTop = parseFloat(getComputedStyle(p).marginTop) + each + "px"; });
  }
  function soon() { clearTimeout(last); last = setTimeout(fit, 60); }
  fit(); window.addEventListener("load", fit); window.addEventListener("resize", soon);
  if (document.fonts) document.fonts.ready.then(fit);
})();
