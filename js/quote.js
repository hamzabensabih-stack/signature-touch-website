/* Signature Touch — devis PDF généré depuis le configurateur.
   Appelé par script.js : window.ST_QUOTE.download(data)
   data = { packName, sizeLabel, basePrice, total, kept[], added[], removed[], extras[], lang } */
(function () {
  "use strict";

  var JSPDF_SRC = "js/vendor/jspdf.umd.min.js";
  var jspdfPromise = null;

  // Pour remplacer le monogramme par le vrai logo : coller ici la chaîne
  // "data:image/png;base64,..." du logo Signature Touch. Le reste suit tout seul.
  var LOGO_DATA_URL = "";

  var GREEN = [53, 102, 60];      // --brand (thème clair du site)
  var INK = [28, 25, 23];
  var MUTED = [122, 116, 108];
  var LINE = [214, 208, 198];

  var COMPANY = "SIGNATURE TOUCH TECHNICAL SERVICES";
  var ADDRESS = "Sheikh Zayed Road, White Swan Building, Office 104-435, Trade Center First, Dubai";
  var PHONE = "+971 56 467 1660";
  var EMAIL = "info@signaturetouch.company";
  var WEBSITE = "sitouch.com";

  var L = {
    en: {
      quotation: "QUOTATION", quoteNo: "Quote #", date: "Date", expiry: "Expiry date",
      attn: "Attn", location: "Location", contact: "Contact",
      desc: "Description", unit: "Unit", qty: "Qty", amount: "Amount (AED)",
      s1: "Turnkey furnishing package", s2: "Items removed from the package",
      s3: "Items added by the client", s4: "Optional extras",
      s5: "Items included in the package",
      total: "FINAL TOTAL (AED)", apt: "apartment", item: "item", included: "Included",
      onReq: "On request", excl: "EXCLUSIONS (NOT INCLUDED)",
      svc: "Item-by-item selection, coordination and on-site supervision",
      goods: "Furniture, equipment and installation", svcUnit: "package",
      notes: "Note", terms: "TERMS & CONDITIONS",
      noteLines: [
        "Indicative quotation generated from the online configurator — confirmed after a site visit.",
        "Duration: {dur}, excluding weekends and public holidays. Start and end dates are confirmed with you on WhatsApp.",
        "Team on site: 5 to 7 people.",
        "Payment terms: 50% on order confirmation, 40% on delivery start, 10% on handover."
      ],
      termLines: [
        "All prices are in AED. The final total above is the amount payable — no VAT is charged.",
        "This quotation is valid for 30 days from the date above.",
        "Quantities and finishes are confirmed after a site survey; variations may adjust the final price.",
        "Items marked as added or removed reflect the client's own selection in the online configurator.",
        "Items marked \"On request\" are quoted separately and are not part of the total above.",
        "Any work not listed above is excluded and quoted separately."
      ],
      noteDurUnknown: "Start and end dates are confirmed with you on WhatsApp, excluding weekends and public holidays.",
      sigDate: "Date", sigClient: "Client signature",
      page: "Page", of: "of", generated: "Generated from sitouch.com on"
    },
    fr: {
      quotation: "DEVIS", quoteNo: "Devis n°", date: "Date", expiry: "Date d'expiration",
      attn: "À l'attention de", location: "Adresse", contact: "Contact",
      desc: "Désignation", unit: "Unité", qty: "Qté", amount: "Montant (AED)",
      s1: "Pack d'ameublement clés en main", s2: "Articles retirés du pack",
      s3: "Articles ajoutés par le client", s4: "Extras en option",
      s5: "Articles inclus dans le pack",
      total: "TOTAL FINAL (AED)", apt: "appartement", item: "article", included: "Inclus",
      onReq: "Sur devis", excl: "NON COMPRIS",
      svc: "Sélection article par article, coordination et supervision du chantier",
      goods: "Mobilier, équipement et installation", svcUnit: "forfait",
      notes: "Note", terms: "CONDITIONS GÉNÉRALES",
      noteLines: [
        "Devis indicatif généré depuis le configurateur en ligne — confirmé après visite du logement.",
        "Durée d'exécution : {dur}, hors week-ends et jours fériés. Les dates de début et de fin sont confirmées avec vous sur WhatsApp.",
        "Équipe sur site : 5 à 7 personnes.",
        "Conditions de paiement : 50% à la commande, 40% au démarrage de la livraison, 10% à la remise des clés."
      ],
      termLines: [
        "Tous les prix sont en AED. Le total final ci-dessus est le montant à régler — aucune TVA n'est appliquée.",
        "Ce devis est valable 30 jours à compter de la date indiquée ci-dessus.",
        "Les quantités et finitions sont confirmées après visite ; toute variation peut ajuster le prix final.",
        "Les articles ajoutés ou retirés reflètent la sélection faite par le client dans le configurateur.",
        "Les articles indiqués « Sur devis » sont chiffrés séparément et ne sont pas compris dans le total ci-dessus.",
        "Toute prestation non listée ci-dessus est exclue et fait l'objet d'un devis séparé."
      ],
      noteDurUnknown: "Les dates de début et de fin sont confirmées avec vous sur WhatsApp, hors week-ends et jours fériés.",
      sigDate: "Date", sigClient: "Signature du client",
      page: "Page", of: "sur", generated: "Généré depuis sitouch.com le"
    }
  };

  // durée d'exécution connue, par pack
  var DURATION = {
    en: { essencia: "10 to 15 working days" },
    fr: { essencia: "10 à 15 jours ouvrables" }
  };

  function dict(lang) { return L[lang] || L.en; }

  function loadJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    if (!jspdfPromise) {
      jspdfPromise = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = JSPDF_SRC;
        s.onload = function () {
          if (window.jspdf && window.jspdf.jsPDF) resolve(window.jspdf.jsPDF);
          else reject(new Error("jsPDF not available"));
        };
        s.onerror = function () { reject(new Error("jsPDF failed to load")); };
        document.head.appendChild(s);
      });
    }
    return jspdfPromise;
  }

  function fmt(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function dmy(d) {
    var p = function (v) { return (v < 10 ? "0" : "") + v; };
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
  }

  function quoteNumber(d) {
    var y = String(d.getFullYear()).slice(2);
    var p = function (v) { return (v < 10 ? "0" : "") + v; };
    var rnd = String(Math.floor(Math.random() * 9000) + 1000);
    return "QT-W" + y + p(d.getMonth() + 1) + p(d.getDate()) + "-" + rnd;
  }

  // ascii-safe : les polices de base du PDF ne gèrent pas toutes les diacritiques exotiques
  function safe(s) {
    return String(s == null ? "" : s).replace(/\u00A0/g, " ").replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-");
  }

  function build(jsPDF, data) {
    var T = dict(data.lang === "fr" ? "fr" : "en");
    var doc = new jsPDF({ unit: "mm", format: "a4" });
    var W = 210, M = 14, RIGHT = W - M;
    var y = 0;
    var now = new Date();
    var expiry = new Date(now.getTime() + 30 * 86400000);
    var qno = quoteNumber(now);

    function setFont(size, style, color) {
      doc.setFont("helvetica", style || "normal");
      doc.setFontSize(size);
      var c = color || INK;
      doc.setTextColor(c[0], c[1], c[2]);
    }

    function footer(pageNo) {
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.3);
      doc.line(M, 280, RIGHT, 280);
      setFont(7.5, "normal", MUTED);
      doc.text(safe(ADDRESS), M, 285);
      doc.text(safe(PHONE + "  ·  " + EMAIL + "  ·  " + WEBSITE), M, 289);
      doc.text(T.page + " " + pageNo, RIGHT, 285, { align: "right" });
    }

    function header() {
      // bloc logo : vrai logo si fourni, sinon monogramme vert
      if (LOGO_DATA_URL) {
        try { doc.addImage(LOGO_DATA_URL, "PNG", M, 12, 24, 24); } catch (e) { /* ignore */ }
      } else {
        doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
        doc.roundedRect(M, 12, 20, 20, 3, 3, "F");
        setFont(11, "bold", [255, 255, 255]);
        doc.text("ST", M + 10, 24.5, { align: "center" });
      }
      setFont(12, "bold", GREEN);
      doc.text("SIGNATURE TOUCH", M + 25, 20);
      setFont(8, "normal", MUTED);
      doc.text("TECHNICAL SERVICES L.L.C — DUBAI", M + 25, 25);

      // encadré QUOTATION
      doc.setDrawColor(GREEN[0], GREEN[1], GREEN[2]);
      doc.setLineWidth(0.6);
      doc.roundedRect(RIGHT - 62, 12, 62, 20, 2, 2, "S");
      setFont(14, "bold", GREEN);
      doc.text(T.quotation, RIGHT - 31, 20, { align: "center" });
      setFont(7.5, "normal", MUTED);
      doc.text(safe(PHONE + "  ·  " + EMAIL), RIGHT - 31, 27, { align: "center" });
      return 42;
    }

    var page = 1;
    function newPage() {
      footer(page);
      doc.addPage();
      page++;
      y = header();
    }
    function need(h) { if (y + h > 272) newPage(); }

    y = header();

    // ---- bandeau n° de devis / dates ----
    doc.setFillColor(246, 244, 240);
    doc.rect(M, y, RIGHT - M, 14, "F");
    setFont(8.5, "bold", INK);
    doc.text(T.quoteNo + " " + qno, M + 4, y + 5.5);
    setFont(8.5, "normal", MUTED);
    doc.text(T.date + ": " + dmy(now), M + 4, y + 10.5);
    doc.text(T.expiry + ": " + dmy(expiry), M + 70, y + 10.5);
    setFont(8.5, "bold", GREEN);
    doc.text(safe(data.packName + " — " + data.sizeLabel), RIGHT - 4, y + 5.5, { align: "right" });
    y += 20;

    // ---- infos client (à remplir) ----
    setFont(8.5, "normal", MUTED);
    [T.attn, T.location, T.contact].forEach(function (lab) {
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text(lab + ":", M, y);
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.25);
      doc.line(M + 26, y + 1, RIGHT, y + 1);
      y += 7;
    });
    y += 3;

    // ---- tableau ----
    var COL = { desc: M + 2, unit: 126, qty: 150, amt: RIGHT - 2 };

    function tableHead() {
      doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
      doc.rect(M, y, RIGHT - M, 8, "F");
      setFont(8, "bold", [255, 255, 255]);
      doc.text(T.desc, COL.desc, y + 5.4);
      doc.text(T.unit, COL.unit, y + 5.4);
      doc.text(T.qty, COL.qty, y + 5.4);
      doc.text(T.amount, COL.amt, y + 5.4, { align: "right" });
      y += 8;
    }

    var sectionNo = 0;
    function sectionRow(label) {
      sectionNo++;
      label = sectionNo + " - " + label;
      need(12);
      doc.setFillColor(238, 242, 238);
      doc.rect(M, y, RIGHT - M, 7, "F");
      setFont(8.5, "bold", GREEN);
      doc.text(safe(label), COL.desc, y + 4.8);
      y += 7;
    }

    function row(desc, unit, qty, amount, opts) {
      opts = opts || {};
      var lines = doc.splitTextToSize(safe(desc), 104);
      var h = Math.max(7, lines.length * 4.2 + 2.8);
      need(h);
      if (opts.zebra) {
        doc.setFillColor(250, 249, 246);
        doc.rect(M, y, RIGHT - M, h, "F");
      }
      setFont(8, opts.bold ? "bold" : "normal", opts.muted ? MUTED : INK);
      doc.text(lines, COL.desc, y + 5);
      setFont(8, "normal", MUTED);
      if (unit) doc.text(safe(unit), COL.unit, y + 5);
      if (qty != null) doc.text(String(qty), COL.qty, y + 5);
      if (amount != null) {
        setFont(8, opts.bold ? "bold" : "normal", opts.amountColor || INK);
        doc.text(safe(amount), COL.amt, y + 5, { align: "right" });
      }
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.2);
      doc.line(M, y + h, RIGHT, y + h);
      y += h;
    }

    tableHead();

    // 1 — le pack, décomposé : notre prestation, puis le mobilier
    sectionRow(T.s1);
    var svc = data.service || 0;
    var goods = data.basePrice - svc;
    if (svc > 0 && goods > 0) {
      row(T.svc, T.svcUnit, 1, fmt(svc));
      row(data.packName + " — " + data.sizeLabel + " · " + T.goods, T.apt, 1, fmt(goods), { zebra: true });
    } else {
      row(data.packName + " — " + data.sizeLabel, T.apt, 1, fmt(data.basePrice));
    }

    // 2 — retraits
    if (data.removed.length) {
      sectionRow(T.s2);
      data.removed.forEach(function (it, i) {
        row(it.name, T.item, 1, "- " + fmt(it.price), { zebra: i % 2 === 1, muted: true });
      });
    }

    // 3 — ajouts (sans prix publié : chiffrés séparément)
    if (data.added.length) {
      sectionRow(T.s3);
      data.added.forEach(function (it, i) {
        var amt = it.price == null ? T.onReq : "+ " + fmt(it.price);
        row(it.name, T.item, 1, amt, { zebra: i % 2 === 1, amountColor: it.price == null ? MUTED : GREEN });
      });
    }

    // 4 — extras
    if (data.extras.length) {
      sectionRow(T.s4);
      data.extras.forEach(function (it, i) {
        row(it.name, it.unit || T.item, 1, "+ " + fmt(it.price), { zebra: i % 2 === 1, amountColor: GREEN });
      });
    }

    // 5 — ce que le pack comprend
    if (data.kept.length) {
      need(20);
      sectionRow(T.s5);
      var byCat = {};
      data.kept.forEach(function (it) { (byCat[it.cat] = byCat[it.cat] || []).push(it.name); });
      Object.keys(byCat).forEach(function (cat) {
        need(10);
        setFont(8, "bold", INK);
        doc.text(safe(cat), COL.desc, y + 4.6);
        y += 6;
        var names = byCat[cat].map(safe).join(" · ");
        var lines = doc.splitTextToSize(names, RIGHT - M - 8);
        lines.forEach(function (ln) {
          need(6);
          setFont(7.5, "normal", MUTED);
          doc.text(ln, COL.desc + 2, y + 3.6);
          y += 4.4;
        });
        y += 2.5;
      });
      y += 4;
    }

    // puce dont les lignes suivantes restent alignées sous le texte
    function bullet(mark, text, size, color) {
      setFont(size, "normal", color); // la mesure et la découpe dépendent de la police courante
      var indent = doc.getTextWidth(mark + " ");
      var lines = doc.splitTextToSize(safe(text), RIGHT - M - 4 - indent);
      lines.forEach(function (ln, i) {
        need(6);
        setFont(size, "normal", color);
        if (i === 0) doc.text(safe(mark), M, y);
        doc.text(ln, M + indent, y);
        y += size > 7.9 ? 4.6 : 4.4;
      });
    }

    // total final, en bas de tout ce qui a été sélectionné
    need(16);
    doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
    doc.rect(M, y, RIGHT - M, 11, "F");
    setFont(10.5, "bold", [255, 255, 255]);
    doc.text(T.total, COL.desc, y + 7.2);
    doc.text(fmt(data.total), COL.amt, y + 7.2, { align: "right" });
    y += 18;

    // non compris
    if (data.exclusions && data.exclusions.length) {
      need(26);
      setFont(9, "bold", GREEN);
      doc.text(T.excl, M, y + 4);
      y += 8;
      data.exclusions.forEach(function (n) { bullet("•", n, 8, INK); });
      y += 6;
    }

    // notes
    need(30);
    setFont(9, "bold", GREEN);
    doc.text(T.notes, M, y + 4);
    y += 8;
    var durMap = DURATION[data.lang === "fr" ? "fr" : "en"] || {};
    var dur = durMap[data.pack];
    T.noteLines.forEach(function (n) {
      if (n.indexOf("{dur}") !== -1) n = dur ? n.replace("{dur}", dur) : T.noteDurUnknown;
      bullet("•", n, 8, INK);
    });
    y += 6;

    // conditions
    need(36);
    setFont(9, "bold", GREEN);
    doc.text(T.terms, M, y + 4);
    y += 8;
    T.termLines.forEach(function (n, i) { bullet((i + 1) + ".", n, 7.8, MUTED); });
    y += 12;

    // signature
    need(24);
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.setLineWidth(0.3);
    doc.line(M, y, M + 60, y);
    doc.line(RIGHT - 70, y, RIGHT, y);
    setFont(8, "normal", MUTED);
    doc.text(T.sigDate, M, y + 5);
    doc.text(T.sigClient, RIGHT - 70, y + 5);
    y += 14;
    setFont(7, "normal", MUTED);
    doc.text(safe(T.generated + " " + dmy(now) + " — " + qno), M, y);

    footer(page);
    return { doc: doc, name: "Signature Touch - " + data.packName + " - " + qno + ".pdf" };
  }

  window.ST_QUOTE = {
    download: function (data) {
      return loadJsPDF().then(function (jsPDF) {
        var out = build(jsPDF, data);
        out.doc.save(out.name);
        return out.name;
      });
    }
  };
})();
