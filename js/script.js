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
    if (window.ST_refreshCounts) window.ST_refreshCounts();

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
      '<div class="sheet-legend"></div><div class="sheet-body"></div>' +
      '<div class="sheet-footer">' +
      '<div><span class="sheet-footer-label"></span>' +
      '<span class="sheet-footer-price"></span></div>' +
      '<div class="sheet-footer-btns">' +
      '<button type="button" class="sheet-footer-quote"></button>' +
      '<button type="button" class="sheet-footer-cta"></button>' +
      '</div></div></div>';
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
    var sFooter = sheet.querySelector(".sheet-footer");
    var sFootLabel = sheet.querySelector(".sheet-footer-label");
    var sFootPrice = sheet.querySelector(".sheet-footer-price");
    var sFootCta = sheet.querySelector(".sheet-footer-cta");
    var sFootQuote = sheet.querySelector(".sheet-footer-quote");
    var currentPack = null;
    var currentMode = "preview";
    var PUBLIC_API = "https://admin.sitouch.com/api/public";
    var publicData = null, publicPromise = null;
    var selection = {}; // per pack: { "cat|en": {flag, sell, checked} }
    var extraSelection = null; // { key: {fr, en, unit, price, checked} }

    function t(k, fb) {
      var d = DICT[html.getAttribute("lang") || "en"] || DICT.en;
      return d[k] || fb;
    }

    function loadPublicData() {
      if (!publicPromise) {
        publicPromise = fetch(PUBLIC_API, { cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error("no data"); return r.json(); })
          .then(function (d) { publicData = d; return d; })
          .catch(function () { publicData = false; return null; });
      }
      return publicPromise;
    }

    function packBasePrice(pack) {
      var card = document.getElementById("pkg-" + pack);
      var priceEl = card && card.querySelector(".pkg-price[data-prices]");
      if (!priceEl || !/^[0-2]$/.test(currentSize)) return null;
      var prices = priceEl.getAttribute("data-prices").split(",");
      return Number(prices[Number(currentSize)]);
    }

    function fmtAED(n) {
      return Math.round(n).toLocaleString("en-US") + " AED";
    }

    /* Part fixe du prix : notre travail de sélection, de coordination et de
       supervision. Elle reste toujours au devis, même si le client décoche tout.
       Le montant vient de l'admin ; 4 500 AED tant qu'il n'a pas été publié. */
    var SERVICE_FEE = 4500;
    function serviceFee(pack) {
      var live = livePack(pack);
      return (live && live.service) || SERVICE_FEE;
    }

    // articles de service : ils font partie de la prestation, on ne les retire pas
    var LOCKED_ITEMS = [
      "cat.civil|Hanging of paintings & mirrors",
      "cat.civil|Basic cleaning & move-in preparation",
      "cat.civil|Full functional check + report"
    ];

    // charges à la charge du client, affichées dans la liste et reprises sur le devis
    var EXCLUSIONS = [
      ["it.excl1", "Building management approvals and permits are arranged by the client — we help with the paperwork, but those fees are not included."],
      ["it.excl2", "Access to the unit, lifts, power and water, provided at no cost to us."]
    ];

    var OF_TOTAL_TPL = { en: "of {tot} items included", fr: "articles inclus sur {tot}",
                         ar: "بنداً مشمولاً من {tot}" };
    function ofTotalText(tot) {
      var l = html.getAttribute("lang") || "en";
      return (OF_TOTAL_TPL[l] || OF_TOTAL_TPL.en).replace("{tot}", tot);
    }

    function livePack(pack) {
      return publicData && publicData.packs && publicData.packs[pack];
    }

    /* builds (or rebuilds) the selection state for a pack straight from the live
       dispatch data (what Hamza's "Dispatch" button published) — this is what
       makes the checklist react immediately to changes made in the admin.
       window.ST_ITEMS (the static catalogue snapshot) is used only to order items
       into categories, and as a read-only fallback if live data can't be reached. */
    function ensureSelection(pack) {
      if (selection[pack]) return selection[pack];
      var D = window.ST_ITEMS, sel = {};
      var order = {}, n = 0;
      D.cats.forEach(function (cat) {
        D.items[cat].forEach(function (r) { order[cat + "|" + r[0]] = n++; });
      });
      var live = livePack(pack);
      if (live) {
        // le catalogue complet d'abord : tout ce que la dernière publication ne
        // mentionne pas reste visible, en gris, et peut être demandé en option.
        D.cats.forEach(function (cat) {
          D.items[cat].forEach(function (r) {
            var key = cat + "|" + r[0];
            sel[key] = { cat: cat, name: r[0], included: false, sell: null,
                         order: order[key], checked: false };
          });
        });
        live.items.forEach(function (it) {
          var key = it.cat + "|" + it.en;
          sel[key] = { cat: it.cat, name: it.en, nameFr: it.fr, included: it.status === "included",
                       sell: it.sell, order: order[key] !== undefined ? order[key] : 1e6,
                       checked: it.status === "included" };
        });
      } else {
        var col = PACKS.indexOf(pack);
        D.cats.forEach(function (cat) {
          D.items[cat].forEach(function (r) {
            var key = cat + "|" + r[0];
            sel[key] = { cat: cat, name: r[0], included: r[col + 1] === 1,
                         sell: null, order: order[key], checked: r[col + 1] === 1 };
          });
        });
      }
      LOCKED_ITEMS.forEach(function (k) {
        if (sel[k] && sel[k].included) sel[k].locked = true; // inclus => jamais retirable
      });
      selection[pack] = sel;
      return sel;
    }

    function ensureExtras() {
      if (extraSelection) return extraSelection;
      extraSelection = {};
      var extras = (publicData && publicData.extras) || [];
      extras.forEach(function (e, i) {
        if (e.price == null) return; // not priced yet in admin — can't offer it here
        extraSelection["x" + i] = { fr: e.fr, en: e.en, unit: e.unit, price: e.price, checked: false };
      });
      return extraSelection;
    }

    function computeTotal(pack) {
      var base = packBasePrice(pack);
      if (base == null) return null;
      var sel = ensureSelection(pack), delta = 0;
      Object.keys(sel).forEach(function (k) {
        var it = sel[k];
        if (it.sell == null) return;
        if (it.included && !it.checked) delta -= it.sell; // removed
        if (!it.included && it.checked) delta += it.sell; // added
      });
      var ex = ensureExtras();
      Object.keys(ex).forEach(function (k) { if (ex[k].checked) delta += ex[k].price; });
      // notre travail de sélection et de coordination reste dû quoi qu'il arrive
      return Math.max(base + delta, serviceFee(pack));
    }

    // tout ce que le client a sous les yeux, mis en forme pour le devis PDF
    function quoteData(pack) {
      var base = packBasePrice(pack), total = computeTotal(pack);
      if (base == null || total == null) return null;
      var sel = ensureSelection(pack), ex = ensureExtras();
      var lang = html.getAttribute("lang") || "en";
      var kept = [], added = [], removed = [], extras = [];
      Object.keys(sel).sort(function (a, b) { return (sel[a].order || 0) - (sel[b].order || 0); })
        .forEach(function (k) {
          var it = sel[k], cat = t(it.cat, it.cat);
          if (it.checked && it.included) kept.push({ cat: cat, name: dispName(it) });
          if (it.checked && !it.included) added.push({ name: dispName(it), price: it.sell });
          if (!it.checked && it.included && it.sell != null) removed.push({ name: dispName(it), price: it.sell });
        });
      Object.keys(ex).forEach(function (k) {
        if (!ex[k].checked) return;
        var e = ex[k];
        extras.push({ name: (lang === "fr" ? e.fr : e.en) || e.fr, unit: e.unit, price: e.price });
      });
      var sizeBtn = document.querySelector('.seg button[data-size="' + currentSize + '"]');
      return {
        pack: pack, packName: NAMES[pack], sizeLabel: sizeBtn ? sizeBtn.textContent.trim() : "",
        basePrice: base, service: serviceFee(pack), total: total,
        kept: kept, added: added, removed: removed,
        extras: extras, lang: lang,
        exclusions: EXCLUSIONS.map(function (k) { return t(k[0], k[1]); })
      };
    }

    function waInquiryText(pack) {
      var base = packBasePrice(pack), total = computeTotal(pack);
      var sel = ensureSelection(pack), ex = ensureExtras();
      var removed = [], added = [];
      Object.keys(sel).forEach(function (k) {
        var it = sel[k];
        if (it.included && !it.checked) removed.push(it.name);
        if (!it.included && it.checked) added.push(it.name);
      });
      Object.keys(ex).forEach(function (k) { if (ex[k].checked) added.push(ex[k].en); });
      var sizeBtn = document.querySelector('.seg button[data-size="' + currentSize + '"]');
      var lines = ["Hello Signature Touch, I'd like to request a package:",
                   "Package: " + NAMES[pack], "Size: " + (sizeBtn ? sizeBtn.textContent : currentSize)];
      if (base != null) lines.push("Base price: " + fmtAED(base));
      if (removed.length) lines.push("Remove: " + removed.join(", "));
      if (added.length) lines.push("Add: " + added.join(", "));
      if (total != null) lines.push("Indicative total: " + fmtAED(total) + " (to confirm)");
      return lines.join("\n");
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
      var live = livePack(pack);
      if (live) {
        var inc = 0;
        live.items.forEach(function (it) { if (it.status === "included") inc++; });
        return { inc: inc, tot: live.items.length };
      }
      var col = PACKS.indexOf(pack);
      var D = window.ST_ITEMS, inc2 = 0, tot = 0;
      D.cats.forEach(function (cat) {
        D.items[cat].forEach(function (r) { tot++; if (r[col + 1] === 1) inc2++; });
      });
      return { inc: inc2, tot: tot };
    }

    // l'admin fournit les deux langues : on affiche le nom français quand il existe
    function dispName(it) {
      return (html.getAttribute("lang") === "fr" && it.nameFr) ? it.nameFr : it.name;
    }

    // ordre d'affichage dans une catégorie : d'abord tout ce qui est coché (inclus
    // d'origine + ajouts du client, à leur place naturelle dans la liste), puis les
    // articles qu'on peut encore ajouter, puis les retirés, puis les indisponibles.
    function itemRank(it) {
      if (it.checked) return 0;
      if (!it.included) return 1; // gris, juste après les inclus : ajoutable
      return 2;                   // inclus mais retiré par le client
    }

    function itemMarkup(key, it) {
      // tout ce qui n'est pas inclus peut être ajouté ; sans prix publié, l'article
      // part sur le devis en "sur devis" au lieu de changer le total.
      var pickable = !it.locked && (!it.included || it.sell != null);
      var onReq = it.sell == null && !it.included;
      var cls, mark;
      // un article ajouté par le client est vert lui aussi, mais un ton plus soutenu
      if (it.checked) { cls = it.included ? "y" : "y added"; mark = "✓"; }
      else if (it.included) { cls = "off"; mark = "✕"; } // was included, client removed it
      else { cls = "o"; mark = "+"; }                    // not included, can be added
      return '<li><button type="button" class="sheet-item ' + cls + (pickable ? " pick" : "") +
        '" data-key="' + key.replace(/"/g, "&quot;") + '"' +
        (pickable ? "" : " disabled") +
        "><i>" + mark + "</i><span>" + dispName(it) + "</span>" +
        (onReq ? '<em class="oq">' + t("it.onReq", "on request") + "</em>" : "") +
        "</button></li>";
    }

    function renderList(pack) {
      var sel = ensureSelection(pack), out = "";
      var live = livePack(pack);
      var interactive = packBasePrice(pack) != null && !!live;
      if (interactive) {
        out += '<p class="sheet-extras-hint" style="margin-bottom:18px">' +
          t("it.hint", "Tap an item to include or remove it — the price below updates as you go.") + "</p>";
      } else if (!live && publicData !== null) {
        out += '<p class="sheet-extras-hint" style="margin-bottom:18px">' +
          t("it.readOnly", "Live pricing isn't available right now — this list is for reference only.") + "</p>";
      }
      // notre propre travail, en tête de liste et jamais décochable
      out += '<section class="sheet-cat sheet-svc"><h4>' + t("it.svcTitle", "Our service") + "</h4><ul>" +
        '<li><button type="button" class="sheet-item y locked" disabled><i>&#10003;</i><span>' +
        t("it.svcItem", "Item-by-item selection, coordination and on-site supervision") + "</span>" +
        (packBasePrice(pack) != null ? '<em class="oq">' + fmtAED(serviceFee(pack)) + "</em>" : "") +
        "</button></li></ul></section>";

      var byCat = {};
      Object.keys(sel).forEach(function (k) {
        var it = sel[k];
        (byCat[it.cat] = byCat[it.cat] || []).push([k, it]);
      });
      var catOrder = window.ST_ITEMS.cats;
      var cats = Object.keys(byCat).sort(function (a, b) {
        var ia = catOrder.indexOf(a), ib = catOrder.indexOf(b);
        if (ia === -1) ia = 999;
        if (ib === -1) ib = 999;
        return ia - ib;
      });
      cats.forEach(function (cat) {
        var rows = byCat[cat].sort(function (a, b) {
          var ra = itemRank(a[1]), rb = itemRank(b[1]);
          if (ra !== rb) return ra - rb;
          return (a[1].order || 0) - (b[1].order || 0);
        });
        var lis = rows.map(function (pair) { return itemMarkup(pair[0], pair[1]); }).join("");
        out += '<section class="sheet-cat"><h4>' + t(cat, cat) + "</h4><ul>" + lis + "</ul></section>";
      });

      var ex = ensureExtras(), exKeys = Object.keys(ex);
      if (exKeys.length) {
        var exLis = "";
        exKeys.forEach(function (k) {
          var e = ex[k];
          var name = (html.getAttribute("lang") === "fr" ? e.fr : e.en) || e.fr;
          var cls = e.checked ? "y" : "o";
          exLis += '<li><button type="button" class="sheet-item pick ' + cls + '" data-extra="' + k + '">' +
            "<i>" + (e.checked ? "✓" : "+") + "</i><span>" + name + "</span>" +
            '<span class="px">' + fmtAED(e.price) + "</span></button></li>";
        });
        out += '<div class="sheet-extras"><h4>' + t("it.extras", "Optional extras") + "</h4>" +
          '<p class="sheet-extras-hint">' + t("it.extrasHint", "Not included by default — add any you'd like a quote for.") + "</p>" +
          "<ul>" + exLis + "</ul></div>";
      }

      // ce que le pack ne couvre jamais : le client doit le savoir avant de demander
      out += '<div class="sheet-excl"><h4>' + t("it.exclTitle", "Not included") + "</h4><ul>" +
        EXCLUSIONS.map(function (k) {
          return "<li>" + t(k[0], k[1]) + "</li>";
        }).join("") + "</ul></div>";

      sLeg.innerHTML =
        '<span><i class="y">✓</i>' + t("it.inc", "Included") + "</span>" +
        '<span><i class="o">+</i>' + t("it.add", "Available to add") + "</span>";
      sBody.innerHTML = out;

      sBody.querySelectorAll(".sheet-item.pick[data-key]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-key");
          sel[key].checked = !sel[key].checked;
          renderList(pack);
          updateFooter(pack);
        });
      });
      sBody.querySelectorAll(".sheet-item.pick[data-extra]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var k = btn.getAttribute("data-extra");
          ex[k].checked = !ex[k].checked;
          renderList(pack);
          updateFooter(pack);
        });
      });
    }

    // articles ajoutés par le client mais pas encore chiffrés dans l'admin
    function onRequestCount(pack) {
      var sel = ensureSelection(pack), n = 0;
      Object.keys(sel).forEach(function (k) {
        var it = sel[k];
        if (it.checked && !it.included && it.sell == null) n++;
      });
      return n;
    }

    function updateFooter(pack) {
      var total = computeTotal(pack);
      var nReq = onRequestCount(pack);
      var reqNote = nReq ? " · " + t("it.nOnReq", "+{n} on request").replace("{n}", nReq) : "";
      if (total == null) {
        sFootLabel.textContent = "";
        sFootPrice.innerHTML = t("it.onRequest", "Price on request") + "<small></small>";
      } else {
        sFootLabel.textContent = t("it.estTotal", "Estimated total");
        sFootPrice.innerHTML = fmtAED(total) +
          "<small>" + t("it.estNote", "Indicative — confirmed on request") + reqNote + "</small>";
      }
      sFootCta.textContent = t("it.requestBtn", "Request this");
      // le devis n'a de sens que s'il y a un prix en face de la sélection
      sFootQuote.textContent = t("it.quoteBtn", "Download quote");
      sFootQuote.hidden = total == null || !window.ST_QUOTE;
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
      sOpenList.textContent = counts.inc + " " + ofTotalText(counts.tot);

      sPanel.classList.toggle("mode-list", currentMode === "list");
      sBack.style.display = currentMode === "list" ? "" : "none";

      if (currentMode === "list") {
        sKick.textContent = t("it.eyebrow", "Included, item by item");
        renderList(pack);
        updateFooter(pack);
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
    sFootQuote.addEventListener("click", function () {
      if (!currentPack || !window.ST_QUOTE) return;
      var data = quoteData(currentPack);
      if (!data) return;
      var label = sFootQuote.textContent;
      sFootQuote.disabled = true;
      sFootQuote.textContent = t("it.quoteWait", "Preparing…");
      window.ST_QUOTE.download(data)["catch"](function () {
        sFootQuote.textContent = t("it.quoteErr", "Couldn't generate");
      }).then(function () {
        setTimeout(function () {
          sFootQuote.disabled = false;
          sFootQuote.textContent = label;
        }, 1200);
      });
    });
    sFootCta.addEventListener("click", function () {
      if (!currentPack) return;
      window.open("https://wa.me/971564671660?text=" + encodeURIComponent(waInquiryText(currentPack)), "_blank");
    });

    function refreshCardCounts() {
      PACKS.forEach(function (p) {
        var counts = countIncluded(p);
        var btn = document.querySelector('.pkg-count[data-pack="' + p + '"]');
        if (!btn) return;
        var strong = btn.querySelector("strong"), span = btn.querySelector("span");
        if (strong) strong.textContent = counts.inc;
        if (span) span.textContent = ofTotalText(counts.tot);
      });
    }
    window.ST_refreshCounts = refreshCardCounts;

    loadPublicData().then(function () {
      refreshCardCounts();
      if (sheet.classList.contains("open") && currentPack) {
        delete selection[currentPack];
        extraSelection = null;
        render(currentPack, currentMode);
      }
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
