(function () {
  "use strict";
  var d = document, root = d.body.getAttribute("data-root"), box = d.getElementById("q"), hits = d.getElementById("hits"), said = d.getElementById("said"), pick = -1;
  var FILL = " a an and are as at be by can do does for from get how i if in is it my not of on or the there this to was what when where which why will with you your ".split(" ");
  function split(s) { return s.toLowerCase().split(/[^a-z0-9.]+/).map(function (w) { return w.replace(/^\.+|\.+$/g, ""); }).filter(Boolean); }
  function stem(w) { var x = w.replace(/(ing|ed|es|s|e)$/, ""); return w.length > 4 && x.length > 2 ? x : w; }
  function words(s) {
    var all = split(s), w = all.filter(function (x) { return FILL.indexOf(x) < 0; });
    return (w.length ? w : all).map(function (x) {
      var same = [stem(x)];
      (window.SITE_SAME || []).forEach(function (g) { if (g.indexOf(x) >= 0 || g.indexOf(stem(x)) >= 0) same = same.concat(g.map(stem)); });
      return same;
    });
  }

  function search(text) {
    var q = words(text), out = [];
    if (!q.length) return null;
    (window.SITE_INDEX || []).forEach(function (e, i) {
      var t = " " + split(e.t).join(" "), b = " " + split(e.b).join(" "), score = 0, found = 0;
      q.forEach(function (same) {
        var best = 0;
        same.forEach(function (w, k) {
          var s = t.indexOf(" " + w) >= 0 ? 12 : t.indexOf(w) >= 0 ? 6 : b.indexOf(" " + w) >= 0 ? 3 : b.indexOf(w) >= 0 ? 1 : 0;
          best = Math.max(best, k ? s * 0.7 : s);
        });
        score += best; found += best > 0;
      });
      if (/: (tips|good to know)$/i.test(e.t)) score -= 8;
      if (found) out.push([found * 100 + score + (t.trim() === split(text).join(" ") ? 50 : 0), i, found]);
    });
    var most = out.reduce(function (m, x) { return Math.max(m, x[2]); }, 0);
    out = out.filter(function (x) { return x[2] === most; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    return out.slice(0, 8).map(function (x) { return window.SITE_INDEX[x[1]]; });
  }

  function part(text, word) {
    var at = Math.max(0, text.toLowerCase().indexOf(word[0]) - 40);
    if (at) at = text.indexOf(" ", at) + 1;
    return (at ? "... " : "") + text.slice(at, at + 110) + (text.length > at + 110 ? "..." : "");
  }

  function show() {
    var r = search(box.value);
    pick = -1; hits.textContent = ""; box.removeAttribute("aria-activedescendant");
    said.textContent = r && !r.length ? "Nothing found. Try a single word." : "";
    hits.hidden = !(r && r.length); box.setAttribute("aria-expanded", String(!hits.hidden));
    if (hits.hidden) return;
    r.forEach(function (e, i) {
      var li = d.createElement("li"), a = d.createElement("a");
      li.id = "hit" + i; li.setAttribute("role", "option"); a.href = root + e.u; a.tabIndex = -1;
      [["i", e.p], ["b", e.t], ["span", part(e.b, words(box.value)[0])]].forEach(function (x) {
        var el = d.createElement(x[0]); el.textContent = x[1]; a.appendChild(el);
      });
      li.appendChild(a); hits.appendChild(li);
    });
  }
  function close() { hits.hidden = true; said.textContent = ""; box.setAttribute("aria-expanded", "false"); }
  function move(by) {
    var li = hits.querySelectorAll("[role=option]");
    if (!li.length) return;
    if (li[pick]) li[pick].removeAttribute("aria-selected");
    pick = pick < 0 && by < 0 ? li.length - 1 : (pick + by + li.length) % li.length;
    li[pick].setAttribute("aria-selected", "true"); li[pick].scrollIntoView({ block: "nearest" });
    box.setAttribute("aria-activedescendant", li[pick].id);
  }
  box.addEventListener("input", show);
  box.addEventListener("focus", show);
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") { var a = hits.querySelectorAll("a")[Math.max(pick, 0)]; if (a && !hits.hidden) { close(); location.href = a.href; } }
    else if (e.key === "Escape") { close(); }
  });
  hits.addEventListener("click", close);
  d.addEventListener("click", function (e) { if (!e.target.closest(".find")) close(); });
  d.addEventListener("keydown", function (e) {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && d.activeElement !== box) { e.preventDefault(); box.focus(); }
  });

  var menu = d.getElementById("menu");
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && d.body.classList.contains("open")) { d.body.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.focus(); }
  });
  menu.addEventListener("click", function () { menu.setAttribute("aria-expanded", String(d.body.classList.toggle("open"))); });

  var toc = [].slice.call(d.querySelectorAll(".toc a"));
  var heads = toc.map(function (a) { return d.getElementById(a.hash.slice(1)); });
  function here() {
    var on = 0;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 130) on = i; });
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= d.documentElement.scrollHeight - 4) on = toc.length - 1;
    toc.forEach(function (a, i) { a.classList.toggle("on", i === on); });
  }
  if (toc.length) { window.addEventListener("scroll", here, { passive: true }); here(); }

  function open() {
    var t = location.hash && d.getElementById(location.hash.slice(1));
    if (t && t.tagName === "DETAILS") { t.open = true; t.scrollIntoView(); }
  }
  window.addEventListener("hashchange", open); open();

  var side = d.querySelector(".side"), cur = side.querySelector("[aria-current]");
  if (cur && cur.offsetTop > side.clientHeight - 60) side.scrollTop = cur.offsetTop - side.clientHeight / 2;
})();
