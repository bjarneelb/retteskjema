/* Enkel matematisk notasjon til HTML. Brukes både i lærerappen og i elevfilen.
   x^2 → x², sqrt(49) → √49 med strek over, x_1 → x₁, [1/2] → stablet brøk,
   * → ·, <= >= != +- → ≤ ≥ ≠ ±, og linjer med | blir tabell. */
(function (root) {
  "use strict";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  // finner slutten på et uttrykk etter ^ _ eller sqrt: enten (...) eller en kort bit
  function tak(t, i) {
    if (t[i] === "(") {
      var dyp = 0;
      for (var j = i; j < t.length; j++) {
        if (t[j] === "(") dyp++;
        else if (t[j] === ")" && --dyp === 0) return { inn: t.slice(i + 1, j), slutt: j + 1 };
      }
      return { inn: t.slice(i + 1), slutt: t.length };
    }
    var m = /^-?[0-9]+(?:[.,][0-9]+)?|^-?[A-Za-zÆØÅæøå]'?/.exec(t.slice(i));
    return m ? { inn: m[0], slutt: i + m[0].length } : null;
  }
  function tegn(t) {                      // t er allerede HTML-escapet
    return t
      .replace(/(^|[\s(])\*($|[\s)])/g, "$1·$2")
      .replace(/([0-9A-Za-zÆØÅæøå)\]])\s*\*\s*([0-9A-Za-zÆØÅæøå(\[])/g, "$1 · $2")
      .replace(/&lt;=/g, "≤").replace(/&gt;=/g, "≥").replace(/!=/g, "≠")
      .replace(/(^|\s)\+-(\s|$)/g, "$1±$2")
      .replace(/(^|[^A-Za-zÆØÅæøå])pi(?![A-Za-zÆØÅæøå])/g, "$1π")
      .replace(/(\d)\s*deg(?![A-Za-zÆØÅæøå])/g, "$1°")
      .replace(/(^|[\s(=])-(\d)/g, "$1−$2");
  }
  function uttrykk(rå) {
    var t = esc(rå), ut = "", i = 0;
    while (i < t.length) {
      var rest = t.slice(i);
      if (/^sqrt\(/.test(rest)) {
        var s = tak(t, i + 4);
        if (s) { ut += '<span class="m-rot">√<span class="m-rad">' + uttrykk(s.inn) + "</span></span>"; i = s.slutt; continue; }
      }
      if (t[i] === "[") {                                    // [teller/nevner]
        var s2 = tak("(" + t.slice(i + 1), 0);
        var slutt = t.indexOf("]", i);
        if (slutt > i) {
          var inni = t.slice(i + 1, slutt), del = inni.split("/");
          if (del.length === 2) {
            ut += '<span class="m-brok"><span class="m-t">' + uttrykk(del[0]) + '</span><span class="m-n">' + uttrykk(del[1]) + "</span></span>";
            i = slutt + 1; continue;
          }
        }
      }
      if (t[i] === "^" || t[i] === "_") {
        var e = tak(t, i + 1);
        if (e) { ut += (t[i] === "^" ? "<sup>" : "<sub>") + uttrykk(e.inn) + (t[i] === "^" ? "</sup>" : "</sub>"); i = e.slutt; continue; }
      }
      var neste = t.slice(i).search(/sqrt\(|[\[\^_]/);
      var bit = neste < 0 ? t.slice(i) : t.slice(i, i + Math.max(neste, 1));
      ut += tegn(bit);
      i += bit.length;
    }
    return ut;
  }
  function tabell(linjer) {
    var rader = linjer.map(function (l) {
      return l.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(function (c) { return c.trim(); });
    }).filter(function (r) { return !r.every(function (c) { return /^-{2,}$/.test(c) || c === ""; }); });
    if (!rader.length) return "";
    return '<table class="m-tab"><tr>' + rader[0].map(function (c) { return "<th>" + uttrykk(c) + "</th>"; }).join("") + "</tr>"
      + rader.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + uttrykk(c) + "</td>"; }).join("") + "</tr>"; }).join("")
      + "</table>";
  }
  // Hele blokker: linjer med | blir tabell, resten blir avsnitt.
  function blokk(rå) {
    var linjer = String(rå == null ? "" : rå).split("\n"), ut = "", tab = [];
    var tom = function () { if (tab.length) { ut += tabell(tab); tab = []; } };
    for (var i = 0; i < linjer.length; i++) {
      var l = linjer[i];
      if (l.indexOf("|") >= 0) { tab.push(l); continue; }
      tom();
      if (l.trim()) ut += "<div>" + uttrykk(l) + "</div>";
    }
    tom();
    return ut;
  }
  root.Matte = { uttrykk: uttrykk, blokk: blokk, esc: esc };
  if (typeof module !== "undefined" && module.exports) module.exports = root.Matte;
})(typeof window !== "undefined" ? window : globalThis);
