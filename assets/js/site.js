/* Mariage Anne-Sophie & Benjamin — scripts communs
   1. Porte d'entrée (mot de passe de courtoisie)
   2. Menu mobile
   3. Compte à rebours
   4. Boule à facettes (bande « soirée »)
   5. Formulaire RSVP Tally
*/
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     1. Porte d'entrée
     Le mot de passe n'est pas écrit en clair : on compare son empreinte
     SHA-256. Pour le changer : voir README.md, section « Mot de passe ».
     Lien magique pour un QR code : https://<site>/?code=<mot de passe>
     ------------------------------------------------------------------ */
  var EMPREINTE = "3fd8ff338b9bc15bb2706cc6829a1336bfba9b12f74418d29631f960678a3115";
  var CLE = "ab-acces-2027-v2";
  var racine = document.documentElement;

  function lire() {
    try { return localStorage.getItem(CLE) || sessionStorage.getItem(CLE); } catch (e) { return null; }
  }
  function ecrire() {
    try { localStorage.setItem(CLE, "ok"); } catch (e) {
      try { sessionStorage.setItem(CLE, "ok"); } catch (e2) {}
    }
  }
  function normaliser(txt) {
    return (txt || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function empreinte(txt) {
    var octets = new TextEncoder().encode(normaliser(txt));
    return crypto.subtle.digest("SHA-256", octets).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return b.toString(16).padStart(2, "0");
      }).join("");
    });
  }
  function ouvrir() {
    ecrire();
    racine.classList.remove("verrouille");
    var porte = document.querySelector(".porte");
    if (porte) porte.remove();
    lancerApresOuverture();
  }

  function construirePorte() {
    var porte = document.createElement("div");
    porte.className = "porte";
    porte.innerHTML =
      '<div class="porte__carte">' +
        '<span class="monogramme" aria-hidden="true">AS<span class="esperluette">&amp;</span>B</span>' +
        '<h1>Anne-Sophie &amp; Benjamin</h1>' +
        '<p class="date">12 juin 2027</p>' +
        '<form novalidate>' +
          '<label for="mdp">Mot de passe</label>' +
          '<input id="mdp" name="mdp" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>' +
          '<button class="bouton" type="submit">Entrer</button>' +
          '<p class="erreur" role="alert"></p>' +
        '</form>' +
        '<p class="aide">Le mot de passe est écrit sur votre faire-part.</p>' +
      '</div>';
    document.body.appendChild(porte);
    var form = porte.querySelector("form");
    var champ = porte.querySelector("input");
    var erreur = porte.querySelector(".erreur");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!champ.value.trim()) { erreur.textContent = "Saisissez le mot de passe du faire-part."; champ.focus(); return; }
      empreinte(champ.value).then(function (h) {
        if (h === EMPREINTE) { ouvrir(); }
        else {
          erreur.textContent = "Ce n'est pas le bon mot de passe. Vérifiez celui de votre faire-part.";
          champ.select();
        }
      });
    });
    champ.focus();
  }

  function demarrer() {
    if (lire() === "ok") { racine.classList.remove("verrouille"); lancerApresOuverture(); return; }
    var params = new URLSearchParams(location.search);
    var code = params.get("code");
    if (code) {
      params.delete("code");
      var propre = location.pathname + (params.toString() ? "?" + params : "") + location.hash;
      history.replaceState(null, "", propre);
      empreinte(code).then(function (h) {
        if (h === EMPREINTE) ouvrir(); else construirePorte();
      });
      return;
    }
    if (!window.crypto || !crypto.subtle) { racine.classList.remove("verrouille"); lancerApresOuverture(); return; }
    construirePorte();
  }

  /* ------------------------------------------------------------------
     2. Menu mobile
     ------------------------------------------------------------------ */
  function menu() {
    var bouton = document.querySelector(".menu-bouton");
    var nav = document.getElementById("nav");
    if (!bouton || !nav) return;
    var fermer = nav.querySelector(".menu-fermer");
    function basculer(ouvrirMenu) {
      nav.classList.toggle("ouvert", ouvrirMenu);
      bouton.setAttribute("aria-expanded", ouvrirMenu ? "true" : "false");
      document.body.style.overflow = ouvrirMenu ? "hidden" : "";
      if (ouvrirMenu) nav.querySelector("a").focus(); else bouton.focus();
    }
    bouton.addEventListener("click", function () { basculer(true); });
    if (fermer) fermer.addEventListener("click", function () { basculer(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && nav.classList.contains("ouvert")) basculer(false);
    });
  }

  /* ------------------------------------------------------------------
     3. Compte à rebours
     ------------------------------------------------------------------ */
  function compte() {
    var el = document.querySelector("[data-compte]");
    if (!el) return;
    var jourJ = new Date(2027, 5, 12);
    var auj = new Date(); auj.setHours(0, 0, 0, 0);
    var n = Math.round((jourJ - auj) / 86400000);
    if (n > 1) el.textContent = "Plus que " + n + " jours.";
    else if (n === 1) el.textContent = "C'est demain.";
    else if (n >= -1) el.textContent = "C'est ce week-end.";
    else el.textContent = "Merci d'avoir été là.";
  }

  /* ------------------------------------------------------------------
     4. Boule à facettes
     Dessinée au canvas : elle tourne lentement et projette des éclats
     de lumière sur la bande noire. Immobile si « réduire les animations ».
     ------------------------------------------------------------------ */
  function bouleAFacettes() {
    var canvas = document.querySelector(".nuit canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var w, h, dpr, cx, cy, R;

    // Facettes : graines fixes pour un éclat irrégulier, comme un vrai miroir
    var BANDES = 15;
    var graines = [];
    for (var i = 0; i < BANDES * 48; i++) graines.push(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1);

    // Éclats projetés sur les murs
    var eclats = [];
    for (var k = 0; k < 90; k++) {
      eclats.push({ lon: (graines[k * 3] * Math.PI * 2), y: graines[k * 3 + 1], r: 0.8 + graines[k * 3 + 2] * 2.4, p: graines[k * 5 % graines.length] * 6.28 });
    }

    var L = norm([-0.45, 0.55, 0.7]);
    var H = norm([L[0], L[1], L[2] + 1]);
    function norm(v) { var m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }

    function dimensionner() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(w * 0.2, h * 0.2, 130);
      cx = w / 2; cy = R + Math.max(36, h * 0.1);
    }

    function proj(lat, lon) {
      return [cx + R * Math.cos(lat) * Math.sin(lon), cy - R * Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
    }

    function dessiner(t) {
      var rot = calme ? 0.6 : t * 0.00011;
      ctx.clearRect(0, 0, w, h);

      // éclats sur les murs
      for (var e = 0; e < eclats.length; e++) {
        var f = eclats[e];
        var a = ((f.lon + rot * 1.6) % (Math.PI * 2));
        var x = (a / (Math.PI * 2)) * (w + 40) - 20;
        var y = (0.04 + f.y * 0.5) * h;
        var alpha = 0.12 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.002 + f.p));
        if (calme) alpha = 0.35;
        ctx.fillStyle = "rgba(255,255,255," + alpha.toFixed(3) + ")";
        ctx.fillRect(x, y, f.r * 1.6, f.r);
      }

      // fil de suspension
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - R); ctx.stroke();

      // corps de la boule
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#1a1a1a"; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);

      var etoiles = [];
      for (var b = 0; b < BANDES; b++) {
        var lat0 = -Math.PI / 2 + (b / BANDES) * Math.PI;
        var lat1 = -Math.PI / 2 + ((b + 1) / BANDES) * Math.PI;
        var latM = (lat0 + lat1) / 2;
        var n = Math.max(6, Math.round(34 * Math.cos(latM)));
        for (var j = 0; j < n; j++) {
          var lon0 = (j / n) * Math.PI * 2 + rot;
          var lon1 = ((j + 1) / n) * Math.PI * 2 + rot;
          var lonM = (lon0 + lon1) / 2;
          if (Math.cos(lonM) * Math.cos(latM) <= -0.05) continue;
          var nx = Math.cos(latM) * Math.sin(lonM), ny = Math.sin(latM), nz = Math.cos(latM) * Math.cos(lonM);
          var g = graines[(b * 48 + j) % graines.length];
          var diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
          var spec = Math.pow(Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]), 60);
          var v = 40 + g * 70 + diff * 120 + spec * 255;
          if (g > 0.93) v += 60;
          v = Math.min(255, Math.round(v));
          var p1 = proj(lat0, lon0), p2 = proj(lat0, lon1), p3 = proj(lat1, lon1), p4 = proj(lat1, lon0);
          ctx.beginPath();
          ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]);
          ctx.closePath();
          ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
          ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineWidth = 0.8; ctx.stroke();
          if (spec > 0.6 || (g > 0.985 && nz > 0.4)) etoiles.push([(p1[0] + p3[0]) / 2, (p1[1] + p3[1]) / 2]);
        }
      }
      // ombre propre de la sphère
      var grad = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
      grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(0.75, "rgba(0,0,0,0.1)"); grad.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx.fillStyle = grad; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      ctx.restore();

      // éclats en étoile sur la boule
      for (var s = 0; s < etoiles.length && s < 4; s++) etoile(etoiles[s][0], etoiles[s][1], R * 0.16 * (calme ? 1 : 0.7 + 0.3 * Math.sin(t * 0.004 + s)));
    }

    function etoile(x, y, r) {
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
      ctx.restore();
    }

    var visible = false, enCours = false;
    function boucle(t) {
      if (!visible) { enCours = false; return; }
      dessiner(t);
      requestAnimationFrame(boucle);
    }
    dimensionner();
    dessiner(0);
    window.addEventListener("resize", function () { dimensionner(); dessiner(performance.now()); });
    if (calme || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entrees) {
      visible = entrees[0].isIntersecting;
      if (visible && !enCours) { enCours = true; requestAnimationFrame(boucle); }
    }).observe(canvas);
  }

  /* ------------------------------------------------------------------
     5. Formulaire RSVP (Tally)
     ------------------------------------------------------------------ */
  function tally() {
    var iframe = document.querySelector("iframe[data-tally-src]");
    if (!iframe) return;
    var s = document.createElement("script");
    s.src = "https://tally.so/widgets/embed.js";
    s.onload = function () { if (window.Tally) window.Tally.loadEmbeds(); };
    s.onerror = function () { iframe.src = iframe.dataset.tallySrc; };
    document.body.appendChild(s);
  }

  var lance = false;
  function lancerApresOuverture() {
    if (lance) return; lance = true;
    compte();
    bouleAFacettes();
    tally();
  }

  document.addEventListener("DOMContentLoaded", function () {
    menu();
    demarrer();
  });
})();
