document.addEventListener("DOMContentLoaded", function () {

  var html = document.documentElement;

  /* ---------- storage helpers (published pages can throw) ---------- */
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Theme: day / night ---------- */
  function applyTheme(t) {
    html.setAttribute("data-theme", t);
    save("st-theme", t);
    var b = document.querySelector(".theme-toggle");
    if (b) b.setAttribute("aria-pressed", t === "light" ? "true" : "false");
  }
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      applyTheme(html.getAttribute("data-theme") === "light" ? "dark" : "light");
    });
  }

  /* ---------- Language ---------- */
  var DICT = window.ST_I18N || {};
  var LANGS = { en: "English", fr: "Français", ar: "العربية" };
  var pageKey = html.getAttribute("data-page") || "index";

  function applyLang(l) {
    if (!DICT[l]) l = "en";
    var d = DICT[l];

    html.setAttribute("lang", l);
    html.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    save("st-lang", l);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n")];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n-ph")];
      if (v !== undefined) el.setAttribute("placeholder", v);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n-aria")];
      if (v !== undefined) el.setAttribute("aria-label", v);
    });

    var t = d["doc." + pageKey];
    if (t) document.title = t;

    if (window.ST_refreshSize) window.ST_refreshSize();

    var cur = document.querySelector(".lang-current");
    if (cur) cur.textContent = l.toUpperCase();
    document.querySelectorAll(".lang-menu button").forEach(function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-lang") === l ? "true" : "false");
    });
  }

  var langBtn = document.querySelector(".lang-btn");
  var langMenu = document.querySelector(".lang-menu");
  if (langBtn && langMenu) {
    langBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      langMenu.classList.toggle("open");
    });
    langMenu.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        applyLang(b.getAttribute("data-lang"));
        langMenu.classList.remove("open");
      });
    });
    document.addEventListener("click", function () { langMenu.classList.remove("open"); });
  }

  applyLang(html.getAttribute("lang") || "en");

  /* ---------- Package size + price selector ---------- */
  var seg = document.querySelector(".seg");
  var currentSize = "0";
  if (seg) {
    var priceEls = document.querySelectorAll(".pkg-price[data-prices]");
    var unitEls = document.querySelectorAll(".pkg:not(.bespoke) .pkg-unit[data-i18n]");
    var segBtns = seg.querySelectorAll("button");

    function applySize(size) {
      currentSize = size;
      var d = DICT[html.getAttribute("lang") || "en"] || DICT.en;
      var listed = /^[0-2]$/.test(size);

      priceEls.forEach(function (el) {
        if (listed) {
          var p = el.getAttribute("data-prices").split(",");
          el.textContent = Number(p[Number(size)]).toLocaleString("en-US") + " AED";
        } else {
          el.textContent = d["pk.custom"] || "On request";
        }
      });
      unitEls.forEach(function (el) {
        var k = listed ? "pk.unit" : "pk.customUnit";
        el.setAttribute("data-i18n", k);
        if (d[k]) el.textContent = d[k];
      });

      var btn = seg.querySelector('button[data-size="' + size + '"]');
      var label = btn ? btn.textContent : "";
      document.querySelectorAll("[data-size-label]").forEach(function (el) { el.textContent = label; });

      segBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-size") === size ? "true" : "false");
      });
    }

    segBtns.forEach(function (b) {
      b.addEventListener("click", function () { applySize(b.getAttribute("data-size")); });
    });
    applySize("0");
    window.ST_refreshSize = function () { applySize(currentSize); };
  }

  /* ---------- Per-package item list (modal) + shareable links ---------- */
  var packBtns = document.querySelectorAll(".pkg-count[data-pack]");
  if (packBtns.length && window.ST_ITEMS) {
    var PACKS = ["essencia", "elevation", "prestigia", "signature"];
    var NAMES = { essencia: "Essencia", elevation: "Elevation", prestigia: "Prestigia", signature: "Signature Touch" };
    var MARK = { 1: ["y", "✓"], 2: ["o", "◆"], 0: ["n", "–"] };
    var LINK_ICON = '<svg viewBox="0 0 24 24"><path d="M9 15l6-6M10 7l1-1a4 4 0 1 1 6 6l-1 1M14 17l-1 1a4 4 0 1 1-6-6l1-1"/></svg>';

    var sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.innerHTML =
      '<div class="sheet-panel" role="dialog" aria-modal="true">' +
      '<div class="sheet-media"><img alt=""></div>' +
      '<header class="sheet-head">' +
      '<div class="sheet-head-main">' +
      '<button type="button" class="sheet-back" aria-label="Back">&#8592;</button>' +
      '<div><span class="sheet-kicker"></span>' +
      '<h3 class="sheet-title"></h3><div class="sheet-price"></div></div>' +
      '</div>' +
      '<div class="sheet-actions">' +
      '<button type="button" class="copy-link sheet-copy">' + LINK_ICON + '<span class="cl-label"></span></button>' +
      '<button class="sheet-close" aria-label="Close">&#10005;</button>' +
      '</div></header>' +
      '<div class="sheet-preview">' +
      '<button type="button" class="sheet-open-list"></button>' +
      '<p class="sheet-tag"></p>' +
      '<ul class="sheet-feat"></ul>' +
      '<p class="sheet-opt"></p>' +
      '</div>' +
      '<div class="sheet-legend"></div><div class="sheet-body"></div></div>';
    document.body.appendChild(sheet);

    var sPanel = sheet.querySelector(".sheet-panel");
    var sBack = sheet.querySelector(".sheet-back");
    var sTitle = sheet.querySelector(".sheet-title");
    var sKick = sheet.querySelector(".sheet-kicker");
    var sMedia = sheet.querySelector(".sheet-media img");
    var sPrice = sheet.querySelector(".sheet-price");
    var sPreview = sheet.querySelector(".sheet-preview");
    var sTag = sheet.querySelector(".sheet-tag");
    var sFeat = sheet.querySelector(".sheet-feat");
    var sOpt = sheet.querySelector(".sheet-opt");
    var sOpenList = sheet.querySelector(".sheet-open-list");
    var sBody = sheet.querySelector(".sheet-body");
    var sLeg = sheet.querySelector(".sheet-legend");
    var sCopyBtn = sheet.querySelector(".sheet-copy");
    var sCopyLabel = sCopyBtn.querySelector(".cl-label");
    var currentPack = null;
    var currentMode = "preview";

    function t(k, fb) {
      var d = DICT[html.getAttribute("lang") || "en"] || DICT.en;
      return d[k] || fb;
    }

    /* ---- copy to clipboard, with a manual fallback if the browser refuses ---- */
    function copyText(str) {
      return new Promise(function (resolve) {
        function fallback() {
          var ok = false;
          try {
            var ta = document.createElement("textarea");
            ta.value = str;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.top = "0";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.focus(); ta.select();
            ok = document.execCommand("copy");
            document.body.removeChild(ta);
          } catch (e) { ok = false; }
          resolve(ok);
        }
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(str).then(function () { resolve(true); }, fallback);
        } else {
          fallback();
        }
      });
    }

    function flashCopied(btn, labelEl) {
      if (!labelEl) return;
      btn.classList.add("copied");
      labelEl.textContent = t("pk.copied", "Copied!");
      window.clearTimeout(btn._clTimer);
      btn._clTimer = window.setTimeout(function () {
        btn.classList.remove("copied");
        labelEl.textContent = t("pk.copyShort", "Copy link");
      }, 1800);
    }

    function packUrl(pack, withList) {
      var base = window.location.href.split("#")[0].split("?")[0];
      var params = "pack=" + encodeURIComponent(pack);
      if (withList) params += "&view=list";
      return base + "?" + params + "#pkg-" + pack;
    }

    function shareLink(btn, labelEl, pack, withList) {
      var url = packUrl(pack, withList);
      copyText(url).then(function (ok) {
        if (ok) {
          flashCopied(btn, labelEl);
        } else {
          window.prompt(t("pk.copyManual", "Copy this link:"), url);
        }
      });
    }

    function countIncluded(pack) {
      var col = PACKS.indexOf(pack);
      var D = window.ST_ITEMS, inc = 0, tot = 0;
      D.cats.forEach(function (cat) {
        D.items[cat].forEach(function (r) { tot++; if (r[col + 1] === 1) inc++; });
      });
      return { inc: inc, tot: tot };
    }

    function renderList(pack) {
      var col = PACKS.indexOf(pack);
      var D = window.ST_ITEMS, out = "";
      D.cats.forEach(function (cat) {
        var rows = D.items[cat], lis = "";
        rows.forEach(function (r) {
          var v = r[col + 1];
          lis += '<li class="' + MARK[v][0] + '"><i>' + MARK[v][1] + '</i>' + r[0] + "</li>";
        });
        out += '<section class="sheet-cat"><h4>' + t(cat, cat) + "</h4><ul>" + lis + "</ul></section>";
      });
      sLeg.innerHTML =
        '<span><i class="y">✓</i>' + t("it.inc", "Included") + "</span>" +
        '<span><i class="o">◆</i>' + t("it.opt", "Optional / to the design") + "</span>" +
        '<span><i class="n">–</i>' + t("it.no", "Not included") + "</span>";
      sBody.innerHTML = out;
    }

    function render(pack, mode) {
      currentPack = pack;
      currentMode = mode || "preview";
      var counts = countIncluded(pack);
      var card = document.getElementById("pkg-" + pack);

      var media = card && card.querySelector(".pkg-media img");
      if (media) { sMedia.src = media.src; sMedia.alt = media.alt; sMedia.style.display = ""; }
      else { sMedia.removeAttribute("src"); sMedia.style.display = "none"; }
      var priceEl = card && card.querySelector(".pkg-price");
      var unitEl = card && card.querySelector(".pkg-unit");
      sPrice.textContent = (priceEl ? priceEl.textContent : "") + (unitEl ? " · " + unitEl.textContent : "");

      sTitle.textContent = NAMES[pack];
      sOpenList.textContent = counts.inc + " " + t("it.ofTotal", "of " + counts.tot + " items included");

      sPanel.classList.toggle("mode-list", currentMode === "list");
      sBack.style.display = currentMode === "list" ? "" : "none";

      if (currentMode === "list") {
        sKick.textContent = t("it.eyebrow", "Included, item by item");
        renderList(pack);
        sCopyLabel.textContent = t("pk.copyShort", "Copy link");
        sCopyBtn.setAttribute("aria-label", t("pk.copyListAria", "Copy a link to this item list"));
      } else {
        sKick.textContent = "";
        var tagEl = card && card.querySelector(".pkg-tag");
        sTag.textContent = tagEl ? tagEl.textContent : "";
        var feats = card ? card.querySelectorAll(".pkg-list li") : [];
        sFeat.innerHTML = "";
        feats.forEach(function (li) {
          var l = document.createElement("li"); l.textContent = li.textContent; sFeat.appendChild(l);
        });
        var optPara = card ? card.querySelectorAll(".pkg-tag")[1] : null;
        sOpt.textContent = optPara ? optPara.textContent : "";
        sCopyLabel.textContent = t("pk.copyShort", "Copy link");
        sCopyBtn.setAttribute("aria-label", t("pk.copyAria", "Copy a link to this package"));
      }
      sCopyBtn.classList.remove("copied");
    }

    function openSheet(pack, mode) {
      render(pack, mode);
      sheet.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    sOpenList.addEventListener("click", function () { render(currentPack, "list"); });
    sBack.addEventListener("click", function () { render(currentPack, "preview"); });
    function closeSheet() {
      sheet.classList.remove("open");
      document.body.style.overflow = "";
    }

    packBtns.forEach(function (b) {
      b.addEventListener("click", function () { openSheet(b.getAttribute("data-pack"), "list"); });
    });
    sheet.querySelector(".sheet-close").addEventListener("click", closeSheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sheet.classList.contains("open")) closeSheet();
    });
    sCopyBtn.addEventListener("click", function () {
      if (currentPack) shareLink(sCopyBtn, sCopyLabel, currentPack, currentMode === "list");
    });

    /* ---- "copy link to this package" button on each card: opens the preview popup ---- */
    document.querySelectorAll(".pkg-copy[data-pack]").forEach(function (b) {
      var label = b.querySelector(".cl-label");
      b.addEventListener("click", function () {
        shareLink(b, label, b.getAttribute("data-pack"), false);
      });
    });

    /* ---- opening the page on a package link: scroll to it, highlight it, and ----
       ---- re-open its item list if the link asked for that too              ---- */
    var qp = new URLSearchParams(window.location.search);
    var linkedPack = qp.get("pack");
    if (linkedPack && PACKS.indexOf(linkedPack) !== -1) {
      var card = document.getElementById("pkg-" + linkedPack);
      if (card) {
        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(function () {
          var header = document.querySelector(".site-header");
          var offset = (header ? header.getBoundingClientRect().height : 0) + 16;
          var y = card.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: Math.max(y, 0), behavior: reduceMotion ? "auto" : "smooth" });
          card.classList.add("pkg-focus");
          window.setTimeout(function () { card.classList.remove("pkg-focus"); }, 2400);
        }, 60);
        window.setTimeout(function () {
          openSheet(linkedPack, qp.get("view") === "list" ? "list" : "preview");
        }, reduceMotion ? 60 : 420);
      }
    }
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () { nav.classList.toggle("open"); });
  }

  /* ---------- Year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Before / after sliders ---------- */
  document.querySelectorAll(".ba").forEach(function (ba) {
    var after = ba.querySelector(".after");
    var handle = ba.querySelector(".handle");
    if (!after || !handle) return;
    var down = false;
    function set(clientX) {
      var r = ba.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      after.style.clipPath = "inset(0 0 0 " + (p * 100) + "%)";
      handle.style.left = (p * 100) + "%";
    }
    ba.addEventListener("pointerdown", function (e) { down = true; set(e.clientX); });
    window.addEventListener("pointermove", function (e) { if (down) set(e.clientX); });
    window.addEventListener("pointerup", function () { down = false; });
    ba.addEventListener("touchmove", function (e) { set(e.touches[0].clientX); }, { passive: true });
  });

  /* ---------- Lightbox ---------- */
  var shots = Array.prototype.slice.call(
    document.querySelectorAll(".gal img, .stage-extra img, .stage-media img")
  );

  function captionFor(img) {
    var k = img.getAttribute("data-i18n-cap");
    var l = html.getAttribute("lang") || "en";
    if (k && DICT[l] && DICT[l][k]) return DICT[l][k];
    var fig = img.closest("figure");
    var fc = fig && fig.querySelector("figcaption");
    if (fc) return fc.textContent;
    return img.getAttribute("alt") || "";
  }

  if (shots.length) {
    var lb = document.createElement("div");
    lb.className = "lb";
    lb.innerHTML =
      '<span class="lb-count"></span>' +
      '<button class="lb-btn lb-close" aria-label="Close">&#10005;</button>' +
      '<button class="lb-btn lb-prev" aria-label="Previous">&#8249;</button>' +
      '<button class="lb-btn lb-next" aria-label="Next">&#8250;</button>' +
      '<img alt=""><div class="lb-cap"></div>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lb-cap");
    var lbCount = lb.querySelector(".lb-count");
    var idx = 0;

    function show(i) {
      idx = (i + shots.length) % shots.length;
      var s = shots[idx];
      lbImg.src = s.getAttribute("src");
      lbImg.alt = s.getAttribute("alt") || "";
      lbCap.textContent = captionFor(s);
      lbCount.textContent = (idx + 1) + " / " + shots.length;
    }
    function open(i) { show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; }

    shots.forEach(function (s, i) {
      s.style.cursor = "zoom-in";
      s.addEventListener("click", function () { open(i); });
    });

    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbImg) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (t) { t.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- Forms -> prefilled WhatsApp ---------- */
  var f = document.getElementById("quote-form");
  if (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(f);
      var lines = [
        "Hello Signature Touch, I'd like a free quotation:",
        "Name: " + (d.get("name") || ""),
        "Phone: " + (d.get("phone") || ""),
        "Service: " + (d.get("service") || ""),
        "Property: " + (d.get("property") || ""),
        "Details: " + (d.get("details") || "")
      ];
      window.open("https://wa.me/971564671660?text=" + encodeURIComponent(lines.join("\n")), "_blank");
    });
  }
});
