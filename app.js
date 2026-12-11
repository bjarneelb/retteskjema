(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
  const fmt = n => String(Math.round(n * 100) / 100).replace(".", ",");
  const NIVA = ["Lav", "Middels", "Høy"];
  // Sorterer del 1 før del 2, og 2 før 10: tall sammenlignes som tall, bokstaver som tekst.
  const nrDeler = s => String(s == null ? "" : s).toLowerCase().trim().match(/\d+|\D+/g) || [];
  function cmpNr(a, b) {
    const A = nrDeler(a), B = nrDeler(b);
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const x = A[i], y = B[i];
      if (x === undefined) return -1;
      if (y === undefined) return 1;
      const tallX = /^\d/.test(x), tallY = /^\d/.test(y);
      if (tallX && tallY) { const d = parseInt(x, 10) - parseInt(y, 10); if (d) return d; }
      else if (tallX !== tallY) { return tallX ? -1 : 1; }
      else { const d = x.localeCompare(y, "nb"); if (d) return d; }
    }
    return 0;
  }
  const cmpOppg = (a, b) => (a.del - b.del) || cmpNr(a.nr, b.nr);
  const LS = "retteskjema.v1";
  const use = n => (window.claude && typeof window.claude.use === "function") ? window.claude.use(n).catch(() => null) : Promise.resolve(null);

  /* ---------- tilstand ---------- */
  function example() {
    const t = ["Tall og regning", "Brøk", "Algebra", "Likninger", "Praktiske oppgaver"].map(n => ({ id: uid(), navn: n }));
    const [tall, brok, alg, lik, prak] = t.map(x => x.id);
    const o = (nr, del, maks, fasit, niva, tema, tekst, losning, ingenUtregning) => ({ id: uid(), nr, del, maks, fasit, niva, tema, tekst: tekst || "", losning: losning || "", ok: !!losning, losningsbilde: "", ingenUtregning: !!ingenUtregning });
    return {
      id: uid(), navn: "Terminprøve vår – 8. trinn", tema: t, grenser: [90, 70, 50, 30, 10],
      oppgaver: [
        o("1a", 1, 1, "-2", "Lav", [tall], "Regn ut: 3 − 5", "3 − 5 = −2 | Du starter på 3 og går 5 steg nedover på tallinja.\nSvar: −2", true),
        o("1b", 1, 1, "-7", "Lav", [tall], "Regn ut: −2 − 5", "−2 − 5 = −7 | Du starter på −2 og går 5 steg til nedover.\nSvar: −7", true),
        o("2", 1, 2, "1/3, 0,5, 3/4", "Middels", [tall, brok], "Sorter tallene fra minst til størst: 3/4, 1/3 og 0,5", "[3/4] = 0,75 | Gjør om alle tallene til desimaltall, så blir de lette å sammenligne.\n[1/3] ≈ 0,33 | Del 1 på 3.\n0,33 < 0,5 < 0,75 | Sorter desimaltallene fra minst til størst.\nSvar: [1/3], 0,5, [3/4]"),
        o("3a", 1, 1, "1/2", "Lav", [brok], "Regn ut: 1/4 + 1/4", "[1/4] + [1/4] = [2/4] | Nevnerne er like, så du legger bare sammen tellerne.\n[2/4] = [1/2] | Forkort med 2: både teller og nevner deles på 2.\nSvar: [1/2]"),
        o("3b", 1, 1, "14/15", "Middels", [brok], "Regn ut: 2/3 + 4/15", "[2/3] = [10/15] | Felles nevner er 15, så du utvider den første brøken med 5.\n[10/15] + [4/15] = [14/15] | Nå er nevnerne like, og du legger sammen tellerne.\nSvar: [14/15]"),
        o("4a", 1, 1, "x+5y", "Lav", [alg], "Trekk sammen: x + 2y + 3y", "2y + 3y = 5y | Du kan bare trekke sammen ledd som har samme bokstav.\nx + 5y | x står alene, så det blir stående.\nSvar: x + 5y"),
        o("4b", 1, 1, "15x", "Høy", [alg], "Trekk sammen: 3x + 4(3x − 2x) + 2x·2", "3x − 2x = x | Regn ut inni parentesen først.\n4 · x = 4x | Gang tallet foran parentesen med det du fikk.\n2x · 2 = 4x | Gang sammen det siste leddet.\n3x + 4x + 4x = 11x | Legg sammen alle leddene med x.\nSvar: 11x"),
        o("5", 1, 2, "8a+6", "Middels", [alg], "Multipliser ut: 2(4a + 3)", "2 · 4a = 8a | Gang tallet foran parentesen med det første leddet inni.\n2 · 3 = 6 | Gang det samme tallet med det andre leddet.\n8a + 6 | Sett sammen de to svarene.\nSvar: 8a + 6"),
        o("6", 2, 2, "5, 9, 18", "Middels", [prak], "I en klasse er det 18 elever. Halvparten spiller fotball, og av disse spiller 5 også håndball. Hvor mange spiller fotball?", "18 : 2 = 9 | Halvparten av 18 finner du ved å dele på 2.\n | Svar med hele setninger når oppgaven spør om et antall elever.\nSvar: 9 spiller fotball"),
        o("7a", 2, 1, "x+25", "Lav", [lik], "Lisa er x år. Hennes mor er 25 år eldre. Skriv et uttrykk for morens alder.", "x + 25 | Moren er 25 år eldre, så du legger 25 til Lisas alder.\nSvar: x + 25"),
        o("7b", 2, 1, "45", "Middels", [lik, prak], "Til sammen er Lisa og moren 65 år. Hvor gammel er moren?", "x + (x + 25) = 65 | Sett opp en likning: begge aldrene til sammen er 65.\n2x + 25 = 65 | Trekk sammen de to x-ene.\n2x = 40 | Trekk 25 fra på begge sider av likhetstegnet.\nx = 20 | Del på 2 på begge sider. Dette er Lisas alder.\n20 + 25 = 45 | Moren er 25 år eldre enn Lisa.\nSvar: Moren er 45 år"),
        o("8", 2, 2, "s=2g+2", "Høy", [alg, prak], "I figur nummer 1 er det 4 sirkler, i figur 2 er det 6, og i figur 3 er det 8. Skriv et uttrykk for antall sirkler s i figur nummer g.", "4, 6, 8 | Se hvor mange flere sirkler det blir for hver figur: det øker med 2.\n2g | Når det øker med 2 hver gang, inneholder uttrykket 2 ganger figurnummeret.\n2 · 1 = 2 | Prøv med figur 1. Du får 2, men figuren har 4 sirkler.\ns = 2g + 2 | Du mangler 2, så legg til 2 i uttrykket.\nSvar: s = 2g + 2"),
      ],
    };
  }
  const blank = () => ({ id: uid(), navn: "", tema: [], grenser: [90, 70, 50, 30, 10], oppgaver: [] });
  let state = { test: example(), klasser: [{ id: uid(), navn: "8a", antall: 24 }], eksempel: true };
  try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.test && Array.isArray(s.test.oppgaver)) state = s; } catch (e) { }

  function clean(t) {   // gjør innlest prøve trygg å bruke
    const tema = (Array.isArray(t.tema) ? t.tema : []).map(x => ({ id: String(x.id || uid()), navn: String(x.navn || "").slice(0, 80) })).filter(x => x.navn);
    const ids = new Set(tema.map(x => x.id));
    return {
      id: /^[A-Za-z0-9_-]{4,40}$/.test(t.id || "") ? t.id : uid(), navn: String(t.navn || "").slice(0, 120), tema,
      grenser: Array.isArray(t.grenser) && t.grenser.length === 5 ? t.grenser.map(num) : [90, 70, 50, 30, 10],
      oppgaver: (Array.isArray(t.oppgaver) ? t.oppgaver : []).slice(0, 200).map(o => ({
        id: uid(), nr: String(o.nr == null ? "" : o.nr).slice(0, 12), del: Number(o.del) === 2 ? 2 : 1, maks: num(o.maks) || 1,
        fasit: String(o.fasit == null ? "" : o.fasit).slice(0, 120), niva: NIVA.includes(o.niva) ? o.niva : "Middels",
        tema: (Array.isArray(o.tema) ? o.tema : []).map(String).filter(x => ids.has(x)),
        tekst: String(o.tekst == null ? "" : o.tekst).slice(0, 1200), losning: String(o.losning == null ? "" : o.losning).slice(0, 3000), ok: !!o.ok,
        bilde: typeof o.bilde === "string" && o.bilde.startsWith("data:image/") ? o.bilde : "",
        losningsbilde: typeof o.losningsbilde === "string" && o.losningsbilde.startsWith("data:image/") ? o.losningsbilde : "",
        ingenUtregning: !!o.ingenUtregning,
      })),
    };
  }

  const openRows = new Set();
  if (!state.retting || typeof state.retting !== "object") state.retting = {};
  let saveT;
  let bildeAdvart = false;
  function persist() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(LS, JSON.stringify(state)); return; } catch (e) { }
      try {                                   // for stort: lagre uten utklippsbildene
        localStorage.setItem(LS, JSON.stringify({ ...state, test: { ...state.test, oppgaver: state.test.oppgaver.map(o => ({ ...o, bilde: "" })) } }));
        if (!bildeAdvart) { bildeAdvart = true; msg("msgAi", "Oppgavebildene er for store til å huskes her. De følger med i elevfilen og i prøvefilen, men forsvinner hvis du laster siden på nytt.", ""); }
      } catch (e) { }
    }, 300);
  }
  function msg(id, text, kind) { const el = $(id); el.textContent = text || ""; el.className = "msg" + (kind ? " " + kind : ""); }

  let undo = null;
  function replaceTest(t, label, eksempel) {
    undo = { test: state.test, eksempel: state.eksempel };
    state.test = t; state.eksempel = !!eksempel;
    $("undoText").textContent = label; $("undoBar").hidden = false;
    renderAll(); persist();
  }
  $("btnUndo").onclick = () => { if (!undo) return; state.test = undo.test; state.eksempel = undo.eksempel; undo = null; $("undoBar").hidden = true; renderAll(); persist(); };

  /* ---------- tegning ---------- */
  function renderTema() {
    const T = state.test;
    $("temaer").innerHTML = T.tema.length ? T.tema.map(t => {
      const p = T.oppgaver.filter(o => o.tema.includes(t.id));
      return `<span class="tema"><input type="text" id="tema-${t.id}" data-tema="${t.id}" value="${esc(t.navn)}" aria-label="Temanavn"><small>${p.length} oppg.</small><button type="button" class="icon" data-deltema="${t.id}" aria-label="Fjern tema ${esc(t.navn)}">✕</button></span>`;
    }).join("") : `<span class="note">Ingen tema ennå. Legg til de temaene prøven dekker.</span>`;
  }
  function rowHtml(o, i, n) {
    const T = state.test;
    const seg = (cls, field, vals, cur, lab) => `<span class="seg ${cls}" role="group" aria-label="${lab}">${vals.map(v => `<button type="button" data-set="${field}" data-v="${v[0]}" aria-pressed="${String(cur) === String(v[0])}">${v[1]}</button>`).join("")}</span>`;
    return `<tr data-id="${o.id}" class="d${o.del}">
      <td><input type="text" class="nr" id="nr-${o.id}" data-f="nr" value="${esc(o.nr)}" aria-label="Oppgavenummer" autocomplete="off"></td>
      <td>${seg("", "del", [[1, "1"], [2, "2"]], o.del, "Del")}</td>
      <td><input type="text" class="maks" id="maks-${o.id}" data-f="maks" value="${esc(fmt(o.maks))}" inputmode="decimal" aria-label="Maks poeng" autocomplete="off"></td>
      <td><input type="text" class="fasit" id="fasit-${o.id}" data-f="fasit" value="${esc(o.fasit)}" aria-label="Fasit" autocomplete="off"></td>
      <td>${seg("niva", "niva", NIVA.map(v => [v, v]), o.niva, "Nivå")}</td>
      <td><div class="chips">${T.tema.length ? T.tema.map(t => `<button type="button" class="chip" data-chip="${t.id}" aria-pressed="${o.tema.includes(t.id)}">${esc(t.navn)}</button>`).join("") : '<span class="note">Legg til tema i steg 2</span>'}</div></td>
      <td style="white-space:nowrap"><button type="button" class="st ${losStatus(o)[1]}" data-open="1" aria-expanded="${openRows.has(o.id)}">${losStatus(o)[0]}</button><button type="button" class="icon" data-move="-1" aria-label="Flytt opp" ${i === 0 ? "disabled" : ""}>↑</button><button type="button" class="icon" data-move="1" aria-label="Flytt ned" ${i === n - 1 ? "disabled" : ""}>↓</button><button type="button" class="icon" data-del="1" aria-label="Slett oppgave ${esc(o.nr)}">✕</button></td></tr>`
      + (openRows.has(o.id) ? detailHtml(o) : "");
  }
  const losStatus = o => !o.losning ? ["Løsning mangler", "mangler"] : o.ok ? ["Løsning godkjent", "godkjent"] : ["Løsning utkast", "utkast"];
  function detailHtml(o) {
    return `<tr class="detail" data-id="${o.id}"><td colspan="7"><div class="det">
      <label class="f">Oppgavetekst, slik elevene ser den<textarea data-f="tekst" rows="3" placeholder="Skriv eller lim inn oppgaveteksten">${esc(o.tekst)}</textarea></label>
      ${o.bilde ? `<div class="utklipp"><img src="${o.bilde}" alt="Utklipp av oppgave ${esc(o.nr)}"><div class="row"><span class="note">Utklipp fra oppgavesettet. Elevene ser dette bildet.</span><button type="button" data-fjernbilde="1">Fjern bildet</button></div></div>` : ""}
      <label class="f">Løsningsforslag, ett steg per linje på formen <code>utregning | forklaring</code><textarea data-f="losning" rows="7" placeholder="3 − 5 = −2 | Du starter på 3 og går 5 steg nedover på tallinja.">${esc(o.losning)}</textarea></label>
      <div class="fasitnote note">Skriv <code>x^2</code>, <code>sqrt(49)</code>, <code>x_1</code>, <code>[1/2]</code> for stablet brøk, <code>*</code>, <code>&lt;=</code>. Tabell: én rad per linje med loddrette streker mellom cellene.</div>
      <div class="forhand" data-forhand="1">${o.losning ? forhandsvis(o.losning) : '<span class="note">Slik ser løsningen ut for eleven.</span>'}</div>
      ${o.losningsbilde ? `<div class="utklipp"><img src="${o.losningsbilde}" alt="Løsning for hånd, oppgave ${esc(o.nr)}"><div class="row"><span class="note">Bilde av løsningen. Eleven ser dette sammen med stegene.</span><button type="button" data-fjernlosbilde="1">Fjern bildet</button></div></div>` : ""}
      <div class="row">
        <button type="button" data-gen="1">${o.losning ? "Lag nytt forslag" : "Lag forslag"}</button>
        <label class="file"><span>${o.losningsbilde ? "Bytt bilde av løsning" : "Last opp bilde av løsning"}</span><input type="file" data-losbilde="1" accept="image/png,image/jpeg,image/webp"></label>
        <label class="chk"><input type="checkbox" data-f="ok" ${o.ok ? "checked" : ""}> Godkjent av meg</label>
        <label class="chk"><input type="checkbox" data-f="ingenUtregning" ${o.ingenUtregning ? "checked" : ""}> Trenger ikke utregning</label>
      </div>
      <span class="note">Kontroller regnestykket. Forslaget kan inneholde feil. «Trenger ikke utregning» brukes der eleven bare skal krysse av eller skrive et svar.</span>
      </div></td></tr>`;
  }
  function forhandsvis(tekst) {
    const M = window.Matte;
    const linjer = String(tekst || "").split(/\n+/).map(l => l.trim()).filter(Boolean);
    if (!linjer.length || !M) return '<span class="note">Slik ser løsningen ut for eleven.</span>';
    return linjer.map(l => {
      if (/^svar\s*:/i.test(l)) return `<div class="steg svar"><div class="u">${M.blokk(l)}</div></div>`;
      const k = l.indexOf("|");
      const u = k >= 0 ? l.slice(0, k).trim() : (/[=<>≈]/.test(l) && l.length < 60 ? l : "");
      const f = k >= 0 ? l.slice(k + 1).trim() : (u ? "" : l);
      return `<div class="steg">${u ? `<div class="u">${M.blokk(u)}</div>` : ""}${f ? `<div class="f">${M.blokk(f)}</div>` : ""}</div>`;
    }).join("");
  }
  function renderTasks() {
    const os = state.test.oppgaver;
    $("tbody").innerHTML = os.length ? os.map((o, i) => rowHtml(o, i, os.length)).join("") : `<tr><td colspan="7" class="empty">Ingen oppgaver ennå. Legg til oppgaver under${sample ? ", eller les inn oppgavesettet" : ""}.</td></tr>`;
    renderLos();
  }
  function renderSummary() {
    const T = state.test, os = T.oppgaver, sum = f => os.filter(f).reduce((a, o) => a + num(o.maks), 0), tot = sum(() => true);
    $("tiles").innerHTML = [[os.length, "oppgaver"], [fmt(sum(o => o.del === 1)), "poeng del 1"], [fmt(sum(o => o.del === 2)), "poeng del 2"], [fmt(tot), "poeng totalt"]]
      .map(([b, s]) => `<div class="tile"><b>${b}</b><span>${s}</span></div>`).join("");
    const rows = [...NIVA.map(n => ["Nivå: " + n, sum(o => o.niva === n)]), ...T.tema.map(t => [t.navn, sum(o => o.tema.includes(t.id))])];
    $("bars").innerHTML = os.length ? rows.map(([l, p]) => `<span>${esc(l)}</span><span class="bar"><i style="width:${tot ? Math.min(100, p / tot * 100) : 0}%"></i></span><span>${fmt(p)} p</span>`).join("") : "";
    const w = [];
    const utenTema = os.filter(o => !o.tema.length).map(o => o.nr || "?");
    if (T.tema.length && utenTema.length) w.push("Uten tema: " + utenTema.join(", "));
    const tomme = T.tema.filter(t => !os.some(o => o.tema.includes(t.id))).map(t => t.navn);
    if (os.length && tomme.length) w.push("Tema uten oppgaver: " + tomme.join(", "));
    const seen = new Set(), dup = new Map();
    os.forEach(o => { const n = o.nr.trim(); if (!n) return; const k = o.del + "|" + n.toLowerCase(); if (seen.has(k)) dup.set(k, `${n} i del ${o.del}`); else seen.add(k); });
    if (dup.size) w.push("Samme oppgavenummer flere ganger i samme del: " + [...dup.values()].join(", "));
    if (os.some(o => !o.nr.trim())) w.push("Noen oppgaver mangler nummer.");
    [1, 2].forEach(del => {
      const tall = [...new Set(os.filter(o => o.del === del).map(o => parseInt(o.nr, 10)).filter(n => n > 0 && n < 100))];
      if (tall.length < 3) return;
      const hull = [];
      for (let n = Math.min(...tall); n < Math.max(...tall); n++) if (!tall.includes(n)) hull.push(n);
      if (hull.length && hull.length <= 12) w.push(`Hull i nummereringen i del ${del}: oppgave ${hull.join(", ")} mangler. Les gjennom oppgavesettet og legg dem inn.`);
    });
    if (os.some(o => !(num(o.maks) > 0))) w.push("Noen oppgaver har 0 poeng som maks.");
    const utenFasit = os.filter(o => !o.fasit.trim()).map(o => o.nr || "?");
    if (utenFasit.length && utenFasit.length < os.length) w.push("Uten fasit: " + utenFasit.join(", "));
    let seen2 = false; if (os.some(o => { if (o.del === 2) seen2 = true; return o.del === 1 && seen2; })) w.push("Del 1-oppgaver står etter del 2. I retteskjemaet sorteres del 1 først.");
    $("warns").innerHTML = w.map(x => `<div>${esc(x)}</div>`).join("");
    renderPrev();
    T.tema.forEach(t => { const el = $("tema-" + t.id); if (el) el.nextElementSibling.textContent = os.filter(o => o.tema.includes(t.id)).length + " oppg."; });
  }
  function renderPrev() {
    const os = state.test.oppgaver.slice().sort((a, b) => a.del - b.del).slice(0, 40);
    if (!os.length) { $("prev").innerHTML = `<tr><td class="dim">Legg til oppgaver for å se forhåndsvisning.</td></tr>`; return; }
    const c = o => "d" + o.del, n1 = os.filter(o => o.del === 1).length, n2 = os.length - n1;
    const demo = os.map((o, i) => i % 5 === 2 ? 0 : i % 4 === 1 ? num(o.maks) / 2 : num(o.maks));
    const cls = (v, o) => v <= 0 ? "r" : v >= num(o.maks) ? "g" : "y";
    $("prev").innerHTML =
      `<tr><th class="l"></th><th class="l"></th>${n1 ? `<th class="d1" colspan="${n1}">Del 1</th>` : ""}${n2 ? `<th class="d2" colspan="${n2}">Del 2</th>` : ""}<th class="s" colspan="3">Sum</th></tr>` +
      `<tr><th class="l">Kand.</th><th class="l">Navn</th>${os.map(o => `<th class="${c(o)}">${esc(o.nr)}</th>`).join("")}<th class="s">Totalt</th><th class="s">Prosent</th><th class="s">Karakter</th></tr>` +
      `<tr><td class="l"></td><td class="l">Fasit</td>${os.map(o => `<td class="fas">${esc(o.fasit)}</td>`).join("")}<td></td><td></td><td></td></tr>` +
      `<tr><td class="l"></td><td class="l">Maks poeng</td>${os.map(o => `<th>${fmt(num(o.maks))}</th>`).join("")}<th>${fmt(os.reduce((a, o) => a + num(o.maks), 0))}</th><th>100 %</th><th>6</th></tr>` +
      `<tr><td>1</td><td style="text-align:left">Eksempelelev</td>${os.map((o, i) => `<td class="${cls(demo[i], o)}">${fmt(demo[i])}</td>`).join("")}<td>${fmt(demo.reduce((a, b) => a + b, 0))}</td><td></td><td></td></tr>` +
      `<tr><td class="dim">2</td><td></td>${os.map(o => `<td class="dim">${fmt(num(o.maks))}</td>`).join("")}<td></td><td></td><td></td></tr>`;
  }
  function renderKlasser() {
    $("klasser").innerHTML = state.klasser.map((k, i) => `<div class="klasse" data-k="${k.id}">
      <label class="f">Klassenavn<input type="text" id="kn-${k.id}" data-kf="navn" value="${esc(k.navn)}" placeholder="f.eks. 8a" autocomplete="off"></label>
      <label class="f">Antall elever<input type="number" id="ka-${k.id}" data-kf="antall" min="1" max="200" value="${esc(k.antall)}"></label>
      ${state.klasser.length > 1 ? `<button type="button" class="icon" data-delk="1" aria-label="Fjern klasse">✕</button>` : "<span></span>"}</div>`).join("");
    $("grenser").innerHTML = [6, 5, 4, 3, 2].map((g, i) => `<label class="f">Karakter ${g}<input type="number" id="gr-${g}" data-gr="${i}" min="0" max="100" value="${esc(state.test.grenser[i])}"></label>`).join("");
  }
  function renderAll() {
    $("navn").value = state.test.navn;
    $("exBanner").hidden = !state.eksempel;
    renderTema(); renderTasks(); renderKlasser(); renderSummary(); settModusValg(); renderRetting(); settSammendrag();
  }

  /* ---------- hendelser ---------- */
  const touched = () => { if (state.eksempel) { state.eksempel = false; $("exBanner").hidden = true; } persist(); };
  function sorter(tegnOpp) {
    state.test.oppgaver.sort(cmpOppg);
    if (tegnOpp) { renderTasks(); renderSummary(); }
  }
  $("navn").oninput = e => { state.test.navn = e.target.value; touched(); };
  const startNew = () => replaceTest(blank(), "Startet en ny tom prøve.");
  $("btnNew").onclick = startNew; $("btnNew2").onclick = startNew;

  $("temaForm").onsubmit = e => {
    e.preventDefault(); const v = $("nyttTema").value.trim(); if (!v) return;
    v.split(/[;,\n]+/).map(s => s.trim()).filter(Boolean).forEach(n => state.test.tema.push({ id: uid(), navn: n.slice(0, 80) }));
    $("nyttTema").value = ""; renderTema(); renderTasks(); renderSummary(); touched(); $("nyttTema").focus();
  };
  $("temaer").addEventListener("change", e => {
    const id = e.target.dataset.tema; if (!id) return;
    const t = state.test.tema.find(x => x.id === id); const v = e.target.value.trim();
    if (v) t.navn = v; else e.target.value = t.navn;
    renderTasks(); renderSummary(); touched();
  });
  $("temaer").addEventListener("click", e => {
    const id = e.target.dataset.deltema; if (!id) return;
    state.test.tema = state.test.tema.filter(t => t.id !== id);
    state.test.oppgaver.forEach(o => { o.tema = o.tema.filter(x => x !== id); });
    renderTema(); renderTasks(); renderSummary(); touched();
  });

  const task = el => { const tr = el.closest("tr[data-id]"); return tr && state.test.oppgaver.find(o => o.id === tr.dataset.id); };
  function setStatus(o) {
    const row = $("tbody").querySelector(`tr[data-id="${o.id}"]:not(.detail) button[data-open]`);
    if (row) { const [t, k] = losStatus(o); row.textContent = t; row.className = "st " + k; }
    renderLos();
  }
  $("tbody").addEventListener("input", e => {
    const o = task(e.target), f = e.target.dataset.f; if (!o || !f) return;
    o[f] = f === "maks" ? num(e.target.value) : e.target.value;
    if (f === "losning" || f === "tekst") {
      if (f === "losning") {
        o.ok = false;
        const det = e.target.closest(".det");
        det.querySelector("[data-f=ok]").checked = false;
        det.querySelector("[data-forhand]").innerHTML = forhandsvis(o.losning);
      }
      setStatus(o); touched(); return;
    }
    renderSummary(); touched();
  });
  $("tbody").addEventListener("change", e => {
    const o = task(e.target); if (!o) return;
    if (e.target.dataset.f === "ok") { o.ok = e.target.checked; setStatus(o); touched(); return; }
    if (e.target.dataset.f === "ingenUtregning") { o.ingenUtregning = e.target.checked; touched(); renderLos(); return; }
    if (e.target.dataset.losbilde) { lastOppLosningsbilde(o, e.target); return; }
    if (e.target.dataset.f === "nr") { sorter(true); touched(); }
  });
  $("tbody").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const o = task(b); if (!o) return;
    const os = state.test.oppgaver, i = os.indexOf(o), tr = b.closest("tr");
    if (b.dataset.set) {
      o[b.dataset.set] = b.dataset.set === "del" ? Number(b.dataset.v) : b.dataset.v;
      b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (b.dataset.set === "del") { tr.className = "d" + o.del; sorter(true); renderSummary(); touched(); return; }
    } else if (b.dataset.chip) {
      const id = b.dataset.chip, on = !o.tema.includes(id);
      o.tema = on ? [...o.tema, id] : o.tema.filter(x => x !== id); b.setAttribute("aria-pressed", String(on));
    } else if (b.dataset.open) {
      if (openRows.has(o.id)) openRows.delete(o.id); else openRows.add(o.id);
      renderTasks(); return;
    } else if (b.dataset.fjernbilde) { o.bilde = ""; renderTasks(); touched(); return;
    } else if (b.dataset.fjernlosbilde) { o.losningsbilde = ""; renderTasks(); touched(); return;
    } else if (b.dataset.gen) { lagLosninger([o], b); return;
    } else if (b.dataset.move) {
      const j = i + Number(b.dataset.move); if (j < 0 || j >= os.length) return;
      [os[i], os[j]] = [os[j], os[i]]; renderTasks();
    } else if (b.dataset.del) { os.splice(i, 1); openRows.delete(o.id); renderTasks(); }
    renderSummary(); touched();
  });
  $("tbody").addEventListener("keydown", e => {   // pil opp/ned flytter mellom rader i samme kolonne
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") || !e.target.dataset.f) return;
    const tr = e.target.closest("tr"), nx = e.key === "ArrowUp" ? tr.previousElementSibling : tr.nextElementSibling;
    if (nx) { const el = nx.querySelector(`[data-f="${e.target.dataset.f}"]`); if (el) { e.preventDefault(); el.focus(); el.select(); } }
  });

  let addDel = 1;
  $("addDel").onclick = e => { const b = e.target.closest("button"); if (!b) return; addDel = Number(b.dataset.v); $("addDel").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
  $("addForm").onsubmit = e => {
    e.preventDefault();
    const names = $("addNr").value.split(/[\s,;]+/).map(s => s.trim()).filter(Boolean); if (!names.length) { $("addNr").focus(); return; }
    const maks = num($("addMaks").value) || 1;
    names.slice(0, 100).forEach(nr => state.test.oppgaver.push({ id: uid(), nr: nr.slice(0, 12), del: addDel, maks, fasit: "", niva: "Middels", tema: [], tekst: "", losning: "", ok: false }));
    sorter(false);
    $("addNr").value = ""; renderTasks(); renderSummary(); touched(); $("addNr").focus();
  };

  $("klasser").addEventListener("input", e => {
    const row = e.target.closest("[data-k]"), f = e.target.dataset.kf; if (!row || !f) return;
    const k = state.klasser.find(x => x.id === row.dataset.k); k[f] = e.target.value; persist(); renderRetting();
  });
  $("klasser").addEventListener("click", e => {
    if (!e.target.dataset.delk) return; const row = e.target.closest("[data-k]");
    state.klasser = state.klasser.filter(x => x.id !== row.dataset.k); renderKlasser(); renderRetting(); persist();
  });
  $("btnSorter").onclick = () => { sorter(true); touched(); msg("msgProve", ""); };
  $("del2Form").onsubmit = e => {
    e.preventDefault();
    const v = $("del2Nr").value.trim().toLowerCase(), os = state.test.oppgaver;
    if (!v) { $("del2Nr").focus(); return; }
    const i = os.findIndex(o => o.nr.trim().toLowerCase() === v);
    if (i < 0) { msg("msgAi", `Fant ingen oppgave som heter ${v}.`, "err"); return; }
    let n = 0;
    for (let j = i; j < os.length; j++) if (os[j].del !== 2) { os[j].del = 2; n++; }
    sorter(true); touched(); $("del2Nr").value = "";
    msg("msgAi", `Flyttet ${n} ${n === 1 ? "oppgave" : "oppgaver"} til del 2.`, "ok");
  };
  $("btnAddKlasse").onclick = () => { state.klasser.push({ id: uid(), navn: "", antall: 24 }); renderKlasser(); persist(); const k = state.klasser[state.klasser.length - 1]; $("kn-" + k.id).focus(); };
  $("grenser").addEventListener("input", e => { const i = e.target.dataset.gr; if (i == null) return; state.test.grenser[i] = num(e.target.value); persist(); });

  /* ---------- nedlasting ---------- */
  let downloads = null;
  async function saveFile(filename, data, mime) {
    if (downloads) { await downloads.save({ filename, data: new Blob([data]) }); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: mime })); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const slug = s => (String(s || "").replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s+/g, "_").slice(0, 60)) || "retteskjema";
  const dlError = e => e && e.code === "declined" ? "Nedlastingen ble avbrutt." : "Kunne ikke laste ned filen her. Åpne siden i Claude og prøv igjen.";

  $("btnXlsx").onclick = async () => {
    const T = state.test, err = [];
    if (!T.oppgaver.length) err.push("Legg til minst én oppgave.");
    if (T.oppgaver.some(o => !o.nr.trim())) err.push("Alle oppgaver må ha et nummer.");
    const ks = state.klasser.map(k => {
      const r = state.retting[k.id] || {}, rettet = {};
      for (const kand of Object.keys(r)) {
        if (!r[kand] || !r[kand].godkjent) continue;
        const poeng = {};                       // nøkkelen må ha med delen: del 2 kan begynne på 1a igjen
        for (const o of state.test.oppgaver) { const p = poengFor(r[kand], o); if (typeof p === "number") poeng[pkey(o)] = p; }
        rettet[kand] = { navn: r[kand].navn, poeng };
      }
      return { navn: k.navn.trim(), antall: Math.round(num(k.antall)), rettet };
    });
    if (ks.some(k => !k.navn)) err.push("Skriv inn klassenavn.");
    if (ks.some(k => !(k.antall >= 1 && k.antall <= 200))) err.push("Antall elever må være mellom 1 og 200.");
    const g = T.grenser.map(num);
    if (!g.every((x, i) => x > 0 && x <= 100 && (i === 0 || x < g[i - 1]))) err.push("Karaktergrensene må synke fra karakter 6 til 2.");
    if (err.length) { msg("msgXlsx", err.join(" "), "err"); return; }
    try {
      const bytes = window.Retteskjema.build({ ...T, grenser: g.map(x => x / 100) }, ks);
      const name = `Retteskjema_${slug(T.navn)}_${slug(ks.map(k => k.navn).join("-"))}.xlsx`;
      msg("msgXlsx", "Lager fil …");
      await saveFile(name, bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      const ferdig = ks.reduce((a2, k) => a2 + Object.keys(k.rettet).length, 0);
      msg("msgXlsx", `Retteskjema for ${ks.map(k => `${k.navn} (${k.antall} elever)`).join(" og ")} er klart.`
        + (ferdig ? ` Poengene er fylt ut for ${ferdig} ${ferdig === 1 ? "kandidat" : "kandidater"} du har godkjent.` : ""), "ok");
    } catch (e) { msg("msgXlsx", e && e.code ? dlError(e) : "Noe gikk galt: " + (e && e.message || e), "err"); }
  };

  const exportTest = () => { const t = JSON.parse(JSON.stringify(state.test)); return { format: "retteskjema-prove", versjon: 1, test: t }; };
  $("btnSaveFile").onclick = async () => {
    try { await saveFile(`Prove_${slug(state.test.navn)}.json`, JSON.stringify(exportTest(), null, 1), "application/json"); msg("msgProve", "Prøvefilen er lagret. Send den til kolleger som skal bruke samme prøve.", "ok"); }
    catch (e) { msg("msgProve", dlError(e), "err"); }
  };
  $("openFile").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const t = j && j.test ? j.test : j;
      if (!t || !Array.isArray(t.oppgaver)) throw 0;
      const c = clean(t); c.oppgaver.forEach((o, i) => { o.tema = (t.oppgaver[i].tema || []).filter(x => c.tema.some(y => y.id === x)); });
      replaceTest(c, `Åpnet «${c.navn || "prøve"}» fra fil.`); msg("msgProve", "");
    } catch (x) { msg("msgProve", "Filen er ikke en prøvefil fra denne siden.", "err"); }
  };

  /* ---------- delte prøver ---------- */
  let db = null, shared = [];
  function renderShared() {
    $("sharedList").innerHTML = shared.length ? shared.map(s => `<div data-s="${esc(s.id)}"><span class="n">${esc(s.navn || "Uten navn")}</span><small>${esc(s.antall)} oppgaver · ${esc((s.oppdatert || "").slice(0, 10))}</small><button type="button" data-open="1">Åpne</button><button type="button" class="icon" data-rm="1" aria-label="Slett delt prøve">✕</button></div>`).join("")
      : `<div><small>Ingen delte prøver ennå. Lagre prøven din med knappen over.</small></div>`;
  }
  async function initDb() {
    db = await use("db"); if (!db) return;
    $("btnShare").hidden = false; const box = $("sharedBox"); box.hidden = false; box.style.display = "flex";
    $("sharedList").innerHTML = `<div><small>Henter delte prøver …</small></div>`;
    const timer = setTimeout(() => { $("sharedList").innerHTML = `<div><small>Får ikke kontakt med delte prøver akkurat nå.</small></div>`; }, 10000);
    try {
      db.collection("prover").onSnapshot(snap => {
        clearTimeout(timer);
        shared = snap.docs.map(d => ({ id: d.id, ...(d.data() || {}) })).sort((a, b) => String(b.oppdatert || "").localeCompare(String(a.oppdatert || "")));
        renderShared();
      }, () => { clearTimeout(timer); $("sharedList").innerHTML = `<div><small>Delte prøver er ikke tilgjengelige i denne visningen.</small></div>`; });
    } catch (e) { clearTimeout(timer); }
  }
  $("btnShare").onclick = async () => {
    const T = state.test; if (!T.oppgaver.length) { msg("msgProve", "Legg til oppgaver før du deler prøven.", "err"); return; }
    if (!T.navn.trim()) { msg("msgProve", "Gi prøven et navn før du deler den.", "err"); $("navn").focus(); return; }
    $("btnShare").disabled = true;
    try {
      const utenBilder = { ...T, oppgaver: T.oppgaver.map(o => ({ ...o, bilde: "" })) };
      await db.doc("prover/" + T.id).set({ navn: T.navn, antall: T.oppgaver.length, oppdatert: new Date().toISOString(), test: JSON.parse(JSON.stringify(utenBilder)) });
      msg("msgProve", `«${T.navn}» er lagret i delte prøver.${T.oppgaver.some(o => o.bilde) ? " Utklippsbildene er ikke med, de er for store til å deles slik. Bruk prøvefil hvis kollegene skal ha dem." : ""}`, "ok");
    } catch (e) { msg("msgProve", "Kunne ikke lagre. Du trenger skrivetilgang til siden for å dele prøver.", "err"); }
    $("btnShare").disabled = false;
  };
  $("sharedList").addEventListener("click", async e => {
    const row = e.target.closest("[data-s]"); if (!row) return; const s = shared.find(x => x.id === row.dataset.s); if (!s) return;
    if (e.target.dataset.open) {
      const c = clean(s.test || {}); c.id = s.id;
      c.oppgaver.forEach((o, i) => { o.tema = ((s.test.oppgaver[i] || {}).tema || []).filter(x => c.tema.some(y => y.id === x)); });
      replaceTest(c, `Åpnet «${c.navn}» fra delte prøver.`); window.scrollTo({ top: 0 });
    } else if (e.target.dataset.rm) {
      if (e.target.dataset.rm === "1") { e.target.dataset.rm = "2"; e.target.textContent = "Slett?"; e.target.style.color = "var(--bad)"; return; }
      try { await db.doc("prover/" + s.id).delete(); } catch (x) { msg("msgProve", "Kunne ikke slette. Du trenger skrivetilgang.", "err"); }
    }
  });

  /* ---------- les inn oppgavesett med Claude ---------- */
  let sample = null, aiCtl = null;
  const iClaude = !!(window.claude && typeof window.claude.use === "function");

  /* ----- mellomtjeneste med skolens API-nøkkel (brukes når siden kjører utenfor Claude) ----- */
  const TJ = "retteskjema.tjeneste";
  function lesTjeneste() { try { return JSON.parse(localStorage.getItem(TJ)) || null; } catch (e) { return null; } }
  function lagProxySample(url, passord) {
    const feilKode = st => st === 401 ? "not_granted" : st === 429 ? "rate_limited" : st === 413 ? "prompt_too_large" : "upstream_error";
    async function base64(blob) {
      const d = await new Promise((ok, nei) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = nei; r.readAsDataURL(blob); });
      return { media_type: (String(d).match(/^data:([^;]+)/) || [])[1] || "image/jpeg", data: String(d).split(",")[1] };
    }
    async function kall(prompt, opts) {
      opts = opts || {};
      const innhold = [];
      for (const b of [].concat(opts.images || [])) {
        const { media_type, data } = await base64(b);
        innhold.push({ type: "image", source: { type: "base64", media_type, data } });
      }
      innhold.push({ type: "text", text: String(prompt) });
      let r;
      try {
        r = await fetch(url, {
          method: "POST", signal: opts.signal,
          headers: { "content-type": "application/json", "x-passord": passord },
          body: JSON.stringify({ tier: opts.modelTier === "complex" ? "complex" : "default", max_tokens: 8000, messages: [{ role: "user", content: innhold }] }),
        });
      } catch (e) {
        if (e && e.name === "AbortError") throw { code: "cancelled", message: "avbrutt" };
        throw { code: "upstream_error", message: "Fikk ikke kontakt med tjenesten. Kontroller at adressen stemmer og at du er på nett." };
      }
      if (!r.ok) {
        let d = "", det = "";
        try { const j = await r.json(); d = String(j.feil || ""); det = String(j.detaljer || ""); } catch (e) { }
        let fra = "";
        if (det) {                                  // detaljer er Anthropics eget feilsvar
          try { const j2 = JSON.parse(det); fra = (j2.error && j2.error.message) || ""; } catch (e) { }
          if (!fra) fra = det.slice(0, 300);
        }
        const hint = /credit balance|insufficient|quota|spend|billing|payment/i.test(fra)
          ? " Det ser ut som kontoen har gått tom for penger eller truffet forbrukstaket. Se fakturering i console.anthropic.com."
          : /not_found|model/i.test(fra) ? " Modellnavnet i worker.js ser ut til å være ukjent for kontoen." : "";
        throw { code: feilKode(r.status), message: (d || `Tjenesten svarte ${r.status}.`) + (fra ? ` Fra Anthropic: ${fra}` : "") + hint };
      }
      const leser = r.body.getReader(), dek = new TextDecoder();
      let buffer = "", tekst = "", stopp = "";
      for (; ;) {
        const { done, value } = await leser.read();
        if (done) break;
        buffer += dek.decode(value, { stream: true });
        const biter = buffer.split("\n");
        buffer = biter.pop();
        for (const linje of biter) {
          if (!linje.startsWith("data:")) continue;
          let h; try { h = JSON.parse(linje.slice(5).trim()); } catch (e) { continue; }
          if (h.type === "content_block_delta" && h.delta && typeof h.delta.text === "string") { tekst += h.delta.text; if (opts.onText) opts.onText({ text: tekst, delta: h.delta.text }); }
          else if (h.type === "message_delta" && h.delta && h.delta.stop_reason) stopp = h.delta.stop_reason;
          else if (h.type === "error") throw { code: (h.error && h.error.type) === "rate_limit_error" ? "rate_limited" : "upstream_error", message: (h.error && h.error.message) || "Feil fra Anthropic" };
        }
      }
      if (!tekst.trim()) throw { code: "empty_completion", message: "Tomt svar" };
      return { text: tekst, truncated: stopp === "max_tokens" };
    }
    const sample = async (p, o) => kall(p, o);
    sample.json = async (p, o) => {
      const { text, truncated } = await kall(p, o);
      const kandidater = [text];
      const gjerde = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (gjerde) kandidater.push(gjerde[1]);
      const i = text.search(/[{[]/), j = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
      if (i >= 0 && j > i) kandidater.push(text.slice(i, j + 1));
      for (const k of kandidater) { try { return JSON.parse(k.trim()); } catch (e) { } }
      throw { code: "invalid_json", message: truncated ? "Svaret ble kuttet." : "Svaret kunne ikke tolkes.", text };
    };
    sample.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 5, maxInputBytes: 9e6, mediaTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"] } });
    return sample;
  }
  function settTjenesteFelt() {
    const t = lesTjeneste();
    $("tjenesteRad").hidden = iClaude;
    if (iClaude) return;
    $("tjenesteUrl").value = t ? t.url : "";
    $("tjenestePassord").value = t ? t.passord : "";
    $("tjenesteKnapp").textContent = t ? "Koble fra" : "Koble til";
  }
  async function koble() {
    if (lesTjeneste()) { localStorage.removeItem(TJ); sample = null; settTjenesteFelt(); settAiStatus(); renderLos(); renderRetting(); return; }
    const url = $("tjenesteUrl").value.trim(), passord = $("tjenestePassord").value.trim();
    if (!url || !passord) { settAiStatus("Skriv inn både adressen til tjenesten og passordet du har fått."); return; }
    if (!/^https:\/\/\S+$/.test(url) && !/^http:\/\/localhost(:\d+)?(\/|$)/.test(url)) { settAiStatus("Adressen må begynne med https://"); return; }
    settAiStatus("Kobler til …");
    const prove = lagProxySample(url, passord);
    try {
      await prove("Svar med ordet klar.", { modelTier: "default" });
      try { localStorage.setItem(TJ, JSON.stringify({ url, passord })); } catch (e) { }
      sample = prove; settTjenesteFelt(); settAiStatus("Koblet til. Innlesing og løsningsforslag virker nå."); renderLos(); renderRetting();
    } catch (e) {
      sample = null; settAiStatus((e && e.message) || "Fikk ikke kontakt med tjenesten.");
    }
  }
  function settAiStatus(tekst) {
    const av = !sample;
    $("aiFile").disabled = av;
    $("aiKnapp").classList.toggle("av", av);
    $("aiStatus").textContent = tekst != null ? tekst
      : !av ? "Leser dokumentet noen sider om gangen og foreslår oppgaver, poeng, nivå og tema. Et sett på 12 sider tar noen minutter. Du kontrollerer og retter etterpå."
        : iClaude ? "Claude svarte ikke da siden ble lastet, så innlesing er ikke tilgjengelig nå. Last siden på nytt, så kobler den til igjen."
          : "Koble til skolens tjeneste over for å lese inn oppgavesett og lage løsningsforslag. Uten den legger du inn oppgavene manuelt, eller åpner en prøvefil du har fått.";
  }
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("script")); document.head.appendChild(s); }); }
  async function lastPdfJs() {
    if (window.pdfjsLib) return;
    const base = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
    await loadScript(base + "pdf.worker.min.js"); await loadScript(base + "pdf.min.js");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.js";
  }
  async function tegnSide(doc, p, bredde) {              // ett sidebilde, tegnet når det trengs
    const side = await doc.getPage(p);
    const vp0 = side.getViewport({ scale: 1 }), vp = side.getViewport({ scale: Math.min(2, (bredde || 1300) / vp0.width) });
    const cv = document.createElement("canvas");
    cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
    await side.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.85));
    cv.width = cv.height = 0;
    side.cleanup && side.cleanup();
    return blob;
  }
  // Én side, enten fra PDF eller en opplastet bildefil, i ønsket bredde.
  async function tegnBilde(side, bredde) {
    if (!side.fil) return tegnSide(side.doc, side.p, bredde);
    if (!bredde || bredde >= 1300) return side.fil;
    const bit = await createImageBitmap(side.fil);
    const skala = Math.min(1, bredde / bit.width);
    const cv = document.createElement("canvas");
    cv.width = Math.round(bit.width * skala); cv.height = Math.round(bit.height * skala);
    cv.getContext("2d").drawImage(bit, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.85));
    cv.width = cv.height = 0; bit.close && bit.close();
    return blob;
  }
  // Hvor mye blekk er det på siden? Brukes til å finne tomme sider lokalt, uten modellen.
  async function blekkandel(side) {
    try {
      const bit = await createImageBitmap(await tegnBilde(side, 200));
      const cv = document.createElement("canvas");
      cv.width = bit.width; cv.height = bit.height;
      cv.getContext("2d").drawImage(bit, 0, 0);
      const m = Math.round(Math.min(cv.width, cv.height) * 0.05);   // hopp over skannekanten
      const d = cv.getContext("2d").getImageData(m, m, Math.max(1, cv.width - 2 * m), Math.max(1, cv.height - 2 * m)).data;
      let moerk = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] < 200 && d[i + 1] < 200 && d[i + 2] < 200) moerk++;
      cv.width = cv.height = 0; bit.close && bit.close();
      return moerk / (d.length / 4);
    } catch (e) { return 1; }                                        // i tvil: regn siden som brukt
  }
  // Kjør flere kall samtidig, men ikke flere enn n.
  async function kjorIPuljer(liste, n, fn) {
    let i = 0;
    const arbeidere = Array.from({ length: Math.min(n, liste.length) }, async () => {
      for (; ;) {
        const k = i++;
        if (k >= liste.length) return;
        await fn(liste[k], k);
      }
    });
    await Promise.all(arbeidere);
  }
  // Ett kall med tidsgrense og ett nytt forsøk, så ett tregt kall ikke stopper alt.
  async function medTidsgrense(lagKall, ms, ytre) {
    for (let forsok = 0; forsok < 2; forsok++) {
      const ctl = new AbortController();
      const stopp = () => ctl.abort();
      if (ytre) { if (ytre.aborted) throw { code: "cancelled", message: "avbrutt" }; ytre.addEventListener("abort", stopp); }
      const klokke = setTimeout(stopp, ms);
      try { return await lagKall(ctl.signal); }
      catch (x) {
        if (ytre && ytre.aborted) throw { code: "cancelled", message: "avbrutt" };
        if (forsok || !(x && (x.code === "cancelled" || x.code === "upstream_error"))) throw x;
      }
      finally { clearTimeout(klokke); if (ytre) ytre.removeEventListener("abort", stopp); }
    }
  }
  async function readPdf(file, wantImages, onPage) {
    await lastPdfJs();
    const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const n = Math.min(pdf.numPages, 40), pages = [];
    for (let p = 1; p <= n; p++) {
      if (onPage) onPage(p, n);
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const text = tc.items.map(i => i.str + (i.hasEOL ? "\n" : " ")).join("").slice(0, 8000);
      let image = null, linjer = null, hoyde = 0, bredde = 0;
      if (wantImages) {
        const vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: Math.min(2, 1300 / vp0.width) });
        const cv = document.createElement("canvas"); cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
        await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
        image = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.85));
        bredde = cv.width; hoyde = cv.height;
        linjer = tc.items.filter(it => it.str && it.str.trim()).map(it => ({ s: it.str, y: vp.convertToViewportPoint(it.transform[4], it.transform[5])[1] }));
        cv.width = cv.height = 0;
      }
      pages.push({ n: p, text, images: image ? [image] : [], linjer, hoyde, bredde });
    }
    return { pages, truncated: pdf.numPages > n };
  }
  /* ----- Word (.docx) ----- */
  async function pakkUt(buf, filter) {              // leser zip-en uten eksternt bibliotek
    const dv = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder();
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("zip");
    const antall = dv.getUint16(eocd + 10, true), filer = new Map();
    let p = dv.getUint32(eocd + 16, true);
    for (let k = 0; k < antall; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const metode = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true),
        nLen = dv.getUint16(p + 28, true), eLen = dv.getUint16(p + 30, true), kLen = dv.getUint16(p + 32, true),
        lokal = dv.getUint32(p + 42, true);
      const navn = td.decode(u8.subarray(p + 46, p + 46 + nLen));
      const start = lokal + 30 + dv.getUint16(lokal + 26, true) + dv.getUint16(lokal + 28, true);
      const data = u8.subarray(start, start + csize);
      if ((filter || /^word\/(document\.xml|_rels\/document\.xml\.rels|media\/)/).test(navn)) {
        filer.set(navn, metode === 0 ? data : new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()));
      }
      p += 46 + nLen + eLen + kLen;
    }
    return filer;
  }
  function mattTekst(el) {                          // formler i Word (OMML) til vanlig skrivemåte
    const navn = el.localName, barn = [...el.children];
    const sammen = liste => liste.map(mattTekst).join("");
    const arg = n => { const d = barn.find(c => c.localName === n); return d ? sammen([...d.children]) : ""; };
    const pakk = t => /^[\wÆØÅæøå.,]+$/.test(t) || /^\(.*\)$/.test(t) ? t : "(" + t + ")";
    if (navn === "t") return el.textContent;
    if (navn === "f") return pakk(arg("num")) + "/" + pakk(arg("den"));
    if (navn === "sSup") return pakk(arg("e")) + "^" + arg("sup");
    if (navn === "sSub") return pakk(arg("e")) + "_" + arg("sub");
    if (navn === "rad") return "√" + pakk(arg("e"));
    if (navn === "d") return "(" + sammen(barn.filter(c => c.localName === "e")) + ")";
    return sammen(barn);
  }
  async function lesDocx(file, maksBilder) {
    const filer = await pakkUt(await file.arrayBuffer());
    const doc = filer.get("word/document.xml");
    if (!doc) throw new Error("docx");
    const xml = new DOMParser().parseFromString(new TextDecoder().decode(doc), "application/xml");
    const relXml = filer.get("word/_rels/document.xml.rels");
    const rel = new Map();
    if (relXml) for (const r of new DOMParser().parseFromString(new TextDecoder().decode(relXml), "application/xml").getElementsByTagName("Relationship"))
      rel.set(r.getAttribute("Id"), "word/" + String(r.getAttribute("Target") || "").replace(/^\.?\//, ""));
    const body = xml.getElementsByTagName("*");
    let kropp = null;
    for (const el of body) if (el.localName === "body") { kropp = el; break; }
    if (!kropp) throw new Error("docx");
    const blokker = [], GRENSE = 3500;
    let tekst = "", bilder = [], nr = 1;
    const lukk = () => { if (tekst.trim() || bilder.length) { blokker.push({ n: nr++, text: tekst.slice(0, 8000), images: bilder }); } tekst = ""; bilder = []; };
    const avsnitt = el => {
      let ut = "";
      for (const node of el.getElementsByTagName("*")) {
        const n = node.localName;
        if (n === "oMath") { ut += mattTekst(node) + " "; [...node.getElementsByTagName("*")].forEach(x => x.setAttribute("data-brukt", "1")); }
        else if (n === "t" && !node.closest("oMath") && !node.hasAttribute("data-brukt")) ut += node.textContent;
        else if (n === "tab") ut += "  ";
        else if (n === "br") ut += "\n";
        else if (n === "blip") {
          const sti = rel.get(node.getAttribute("r:embed") || node.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "embed"));
          const data = sti && filer.get(sti);
          if (data && bilder.length < 6 && /\.(png|jpe?g|gif|webp)$/i.test(sti)) {
            ut += " [Figur " + (bilder.length + 1) + "] ";
            if (maksBilder) bilder.push(new Blob([data], { type: /\.png$/i.test(sti) ? "image/png" : /\.gif$/i.test(sti) ? "image/gif" : /\.webp$/i.test(sti) ? "image/webp" : "image/jpeg" }));
          }
        }
      }
      return ut;
    };
    let del2Nr = 0;
    for (const el of kropp.children) {
      if (el.localName === "p") {
        const ren = el.textContent.trim();
        if (!del2Nr && ren.length < 80 && (/^del\s*2\b/i.test(ren) || /^(oppgaver\s+)?med\s+(hjelpemidler|kalkulator)/i.test(ren))) { lukk(); del2Nr = nr; }
        tekst += avsnitt(el) + "\n";
      }
      else if (el.localName === "tbl") {
        tekst += "[Tabell]\n";
        for (const rad of el.children) if (rad.localName === "tr") tekst += [...rad.children].filter(c => c.localName === "tc").map(c => avsnitt(c).trim()).join(" | ") + "\n";
      }
      if (tekst.length > GRENSE) lukk();
      if (blokker.length >= 40) break;
    }
    lukk();
    return { pages: blokker, truncated: false, del2: del2Nr };
  }
  /* ----- klipp ut hver oppgave fra sidebildet ----- */
  const norm = t => String(t || "").toLowerCase().replace(/[\s.,:;()\-–—]/g, "");
  function finnLinje(pages, fraSide, nr, tekst) {
    const nrN = norm(nr), tekstN = norm(tekst).slice(0, 14);
    for (const p of pages) {
      if (p.n < fraSide || !p.linjer) continue;
      for (let k = 0; k < p.linjer.length; k++) {
        const l = norm(p.linjer[k].s);
        const treff = nrN && (l === nrN || l.startsWith(nrN) || l.startsWith("oppgave" + nrN));
        if (treff) return { side: p.n, y: p.linjer[k].y, sikker: true };
      }
      if (tekstN.length > 6) {
        let samlet = "", start = -1;
        for (let k = 0; k < p.linjer.length; k++) {
          samlet = (samlet + norm(p.linjer[k].s)).slice(-60);
          if (start < 0) start = k;
          if (samlet.includes(tekstN)) return { side: p.n, y: p.linjer[Math.max(0, k - 1)].y, sikker: false };
          if (samlet.length > 50) start = -1;
        }
      }
    }
    return null;
  }
  async function lagUtklipp(oppgaver, pages, melding) {
    if (!pages.some(p => p.linjer && p.images.length)) return 0;
    const treff = [];
    let side = 1;
    for (const o of oppgaver) {
      const t = finnLinje(pages, side, o.nr, o.tekst);
      if (t) { side = t.side; treff.push({ o, ...t }); } else treff.push({ o, side: 0 });
    }
    let laget = 0;
    for (const p of pages) {
      const pa = treff.filter(t => t.side === p.n).sort((a, b) => a.y - b.y);
      if (!pa.length || !p.images.length) continue;
      if (melding) melding(p.n, pages.length);
      let bitmap;
      try { bitmap = await createImageBitmap(p.images[0]); } catch (e) { continue; }
      for (let k = 0; k < pa.length; k++) {
        const topp = Math.max(0, pa[k].y - 26);
        const neste = pa[k + 1] ? pa[k + 1].y - 24 : p.hoyde - 30;
        const h = Math.min(neste, p.hoyde) - topp;
        if (h < 40) continue;
        const skala = Math.min(1, 900 / p.bredde);
        const cv = document.createElement("canvas");
        cv.width = Math.round(p.bredde * skala); cv.height = Math.round(h * skala);
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(bitmap, 0, topp, p.bredde, h, 0, 0, cv.width, cv.height);
        let slutt = cv.height;                      // trim bort tomt område nederst
        try {
          const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
          for (let y = cv.height - 1; y >= 0; y--) {
            let blekk = false;
            for (let x = 0; x < cv.width; x += 3) { const i = (y * cv.width + x) * 4; if (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240) { blekk = true; break; } }
            if (blekk) { slutt = Math.min(cv.height, y + 14); break; }
          }
        } catch (e) { }
        let ut = cv;
        if (slutt < cv.height - 8 && slutt > 30) {
          ut = document.createElement("canvas"); ut.width = cv.width; ut.height = slutt;
          const c2 = ut.getContext("2d"); c2.fillStyle = "#fff"; c2.fillRect(0, 0, ut.width, ut.height); c2.drawImage(cv, 0, 0);
        }
        pa[k].o.bilde = ut.toDataURL("image/jpeg", 0.7);
        cv.width = cv.height = 0; if (ut !== cv) { ut.width = ut.height = 0; }
        laget++;
      }
      bitmap.close && bitmap.close();
    }
    return laget;
  }
  const AI_FEIL = {
    not_granted: "Du må tillate at siden bruker Claude for å lese inn oppgavesett.",
    rate_limited: "For mange forespørsler akkurat nå. Vent litt og prøv igjen.",
    refused: "Claude kunne ikke lese dette dokumentet.",
    invalid_json: "Svaret kunne ikke tolkes. Prøv igjen.",
    image_rejected: "Bildet kunne ikke leses. Prøv en annen fil.",
    cancelled: "Innlesingen ble stoppet.",
    prompt_too_large: "Forespørselen ble for stor. Prøv færre sider om gangen.",
  };
  // Har feilen en egen norsk tekst, bruk den. Ellers vis det tjenesten faktisk svarte,
  // for den teksten er som regel det eneste som sier hva som er galt.
  const aiErr = (c, melding) => AI_FEIL[c] || melding || "Innlesingen feilet. Prøv igjen, eller legg inn oppgavene manuelt.";
  function finnDel2Side(pages, erWord) {
    for (const p of pages) {
      if (p.n === 1 && !erWord) continue;                       // forsiden nevner ofte begge delene
      const t = (p.text || "").toLowerCase();
      if (/\bdel\s*1\b/.test(t)) continue;
      if (/\bdel\s*2\b/.test(t) || /med\s+hjelpemidler/.test(t) || /med\s+kalkulator/.test(t)) return p.n;
    }
    return 0;
  }
  let aiModus = "ny";
  function settModusValg() {
    const har = state.test.oppgaver.length > 0;
    $("aiModus").hidden = !har;
    if (!har) aiModus = "ny";
    $("aiModus").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === aiModus)));
  }
  $("aiModus").onclick = e => { const b = e.target.closest("button"); if (!b) return; aiModus = b.dataset.v; settModusValg(); };
  $("aiStop").onclick = () => aiCtl && aiCtl.abort();
  function chunkPrompt(part, total, temaNavn, lasteTema, funnet, sisteDel, forstePart, del2Side, enhet) {
    const E = enhet || "side", Ebest = E === "side" ? "siden" : "bolken", Ebestfl = E === "side" ? "sidene" : "bolkene";
    const fra = part[0].n, til = part[part.length - 1].n;
    const del2Hint = !del2Side ? ""
      : fra >= del2Side ? `Del 2 begynner i ${E} ${del2Side}, så ALLE oppgavene her hører til del 2. Sett del=2 på hver eneste av dem.`
        : til >= del2Side ? `Del 2 begynner i ${E} ${del2Side}. Oppgaver der og senere er del 2, oppgaver før er del 1.`
          : `Del 2 begynner først i ${E} ${del2Side}, så alle oppgavene her er del 1.`;
    const harBilde = part.some(p => p.images && p.images.length);
    const tekst = part.map(p => `\n--- ${E} ${p.n} ---\n${p.text}`).join("");
    const sisteNr = funnet.slice(-8).map(o => o.nr).join(", ");
    return `Du leser et oppgavesett til en terminprøve i matematikk for norsk ungdomsskole, side for side.
Dette er ${E.toUpperCase()} ${fra}${til > fra ? " til " + til : ""} av ${total}${harBilde ? ", med bilder av figurene som hører til" : ""}. Teksten under er hentet ut maskinelt og kan ha rot i formler og figurer${harBilde ? " – bildene gjelder foran teksten" : ""}.
Finn ALLE oppgaver og deloppgaver som står her, i den rekkefølgen de står. Ta med oppgaver som begynner helt på slutten, og ta med hver eneste deloppgave (a, b, c, d) – det er lett å hoppe over en. Ikke gjett på oppgaver du ikke ser.
Begynnelsen kan du ha sett før. Ta likevel med oppgavene der hvis de ikke står i listen under.
${funnet.length ? `Fra tidligere er disse allerede funnet: ${sisteNr}${funnet.length > 8 ? " (og " + (funnet.length - 8) + " til før dem)" : ""}. Ta ikke med de samme oppgavene en gang til. Hvis en oppgave som alt er funnet fortsetter her med nye deloppgaver, ta bare med de nye deloppgavene.` : ""}
Bruk ALLTID oppgavenummeret slik det står trykt i oppgavesettet. Du skal aldri fortsette nummereringen selv eller finne på nye numre. Del 2 begynner ofte på nytt med oppgave 1: står det 1a på den første oppgaven i del 2, skal den hete 1a, ikke et høyere tall.
Deloppgaver skrives som 1a, 1b; oppgaver uten deloppgaver som 2, 3.
Svar kun med JSON på denne formen:
{${forstePart ? '"navn":"kort navn på prøven",' : ""}"tema":["..."],"oppgaver":[{"nr":"1a","del":${sisteDel},"maks":1,"fasit":"-2","niva":"Lav","tema":["..."],"tekst":"Regn ut 3 - 5","ingenUtregning":false}]}
Regler:
- tekst: oppgaveteksten ordrett, uten oppgavenummeret. Har oppgaven en figur, tabell eller graf, beskriv den kort i hakeparenteser til slutt, for eksempel [Figur: rektangel med sidene 4 cm og 7 cm]. Høyst 300 tegn.
- del: 1 for delen uten hjelpemidler, 2 for delen med hjelpemidler (kalkulator). ${del2Hint || `Forrige ${E} var i del ${sisteDel}. Bruk ${sisteDel} til du ser en overskrift som «Del 2», «Med hjelpemidler» eller «Med kalkulator»; fra og med den overskriften er alle oppgaver del 2.`}
- maks: poeng slik det står i oppgavesettet. Står det ikke, bruk 1 for korte oppgaver og 2 for større.
- fasit: BARE hvis svaret står trykt i dokumentet, for eksempel i en fasit- eller løsningsdel. Du skal ikke regne ut oppgaven selv her. Står ikke svaret der, skriv tom streng.
- niva: "Lav", "Middels" eller "Høy", vurdert for trinnet.
- ingenUtregning: true bare for oppgaver i del 1 der eleven ikke skal vise utregning, altså der oppgaven bare har avkryssingsbokser, en utfyllingslinje, et lite svarfelt eller ber om å sette strek mellom/ringe rundt. Er det satt av plass til utregning, et rutenett eller står det "vis utregning", "forklar" eller "begrunn", skal den være false. I del 2 skal den alltid være false.
- tema: ${lasteTema
        ? `bruk bare disse temaene, skrevet nøyaktig slik: ${JSON.stringify(temaNavn)}. Sett "tema" øverst til den samme listen.`
        : temaNavn.length
          ? `bruk temaene fra tidligere sider der de passer, skrevet nøyaktig slik: ${JSON.stringify(temaNavn)}. Legg bare til et nytt tema hvis ingen av dem passer. Sett "tema" øverst til listen du har brukt, nye inkludert.`
          : `foreslå tema ut fra læreplanen i matematikk, og bruk bare dem. Sett "tema" øverst til listen du har brukt.`} En oppgave kan ha flere tema.

Teksten:${tekst}`;
  }

  $("aiFile").onchange = async e => {
    const file = e.target.files[0]; e.target.value = ""; if (!file || !sample) return;
    aiCtl = new AbortController(); $("aiStop").hidden = false;
    try {
      const lim = await sample.limits().catch(() => null), maxImg = lim && lim.images ? lim.images.maxCount : 0;
      let pages = [], avkuttet = false, erWord = false, wordDel2 = 0;
      if (/\.docx$/i.test(file.name) || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        erWord = true;
        msg("msgAi", "Pakker opp Word-filen …");
        try { const r = await lesDocx(file, maxImg); pages = r.pages; wordDel2 = r.del2; }
        catch (x) { msg("msgAi", "Filen kunne ikke leses som Word-dokument. Er det en gammel .doc-fil, må du lagre den som .docx eller PDF først.", "err"); return; }
        if (!pages.length) { msg("msgAi", "Fant ingen tekst i Word-dokumentet.", "err"); return; }
      } else if (/\.docx?$/i.test(file.name) || /\.(odt|rtf|pages)$/i.test(file.name)) {
        msg("msgAi", "Dette filformatet kan ikke leses her. Lagre dokumentet som .docx eller PDF, og prøv igjen.", "err"); return;
      } else if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
        msg("msgAi", "Gjør klar PDF-en …");
        const r = await readPdf(file, maxImg > 0, (p, n) => msg("msgAi", `Gjør klar side ${p} av ${n} …`));
        pages = r.pages; avkuttet = r.truncated;
        const tekstMengde = pages.reduce((a, p) => a + p.text.replace(/\s|\d/g, "").length, 0);
        if (!maxImg && tekstMengde < 80) { msg("msgAi", "PDF-en er skannet uten tekst og kan ikke leses i denne visningen.", "err"); return; }
      } else {
        if (!maxImg) { msg("msgAi", "Bilder kan ikke leses i denne visningen. Last opp en PDF med tekst.", "err"); return; }
        pages = [{ n: 1, text: "", image: file }];
      }
      if (!pages.length) { msg("msgAi", "Fant ingen sider i filen.", "err"); return; }

      const T = state.test, lasteTema = T.tema.length > 0, modus = T.oppgaver.length ? aiModus : "ny";
      let tema = lasteTema ? T.tema.map(t => ({ ...t })) : [];
      const byName = new Map(tema.map(t => [t.navn.toLowerCase(), t.id]));
      const funnet = [], settNr = new Set(), del2Side = wordDel2 || finnDel2Side(pages, erWord);
      let navn = "", sisteDel = 1, stoppetPa = 0, feil = null;
      const CH = Math.max(1, Math.min(maxImg || 3, 3)), STEG = CH >= 3 ? CH - 1 : CH;   // overlapp én side når bolken er stor nok

      const grense = del2Side ? pages.findIndex(p => p.n >= del2Side) : -1;
      for (let i = 0; i < pages.length;) {
        let slutt = Math.min(i + CH, pages.length);
        if (grense > i && grense < slutt) slutt = grense;        // la aldri en bolk krysse skillet mellom del 1 og del 2
        const part = pages.slice(i, slutt), fra = part[0].n, til = part[part.length - 1].n;
        const tvungenDel = del2Side ? (fra >= del2Side ? 2 : 1) : 0;
        const nesteI = slutt < i + CH ? slutt : i + STEG;
        msg("msgAi", `Leser ${erWord ? "bolk" : "side"} ${fra}${til > fra ? "–" + til : ""} av ${pages.length} … ${funnet.length} oppgaver funnet hittil. Dette tar litt tid.`);
        let r;
        try {
          const opts = { signal: aiCtl.signal, cache: false };
          const bilder = part.flatMap(p => p.images || []).slice(0, maxImg);
          if (bilder.length) opts.images = bilder;
          r = await sample.json(chunkPrompt(part, pages.length, tema.map(t => t.navn), lasteTema, funnet, sisteDel, i === 0, del2Side, erWord ? "bolk" : "side"), opts);
        } catch (x) {
          if (x && x.code === "cancelled") throw x;
          feil = x; stoppetPa = fra; break;
        }
        const erForste = i === 0;
        i = nesteI;
        if (r) {
        if (erForste && r.navn) navn = String(r.navn).slice(0, 120);
        if (!lasteTema) for (const nv of (Array.isArray(r.tema) ? r.tema : [])) {
          const s = String(nv).slice(0, 80).trim(), k = s.toLowerCase();
          if (s && !byName.has(k) && tema.length < 24) { const t = { id: uid(), navn: s }; tema.push(t); byName.set(k, t.id); }
        }
        for (const o of (Array.isArray(r.oppgaver) ? r.oppgaver : [])) {
          const nr = String(o && o.nr != null ? o.nr : "").trim().slice(0, 12);
          if (!nr || funnet.length >= 300) continue;
          sisteDel = tvungenDel || (Number(o.del) === 2 ? 2 : sisteDel);
          const k = sisteDel + "|" + nr.toLowerCase();   // del 2 kan begynne på oppgave 1 igjen
          if (settNr.has(k)) continue;
          settNr.add(k);
          funnet.push({ nr, del: sisteDel, maks: o.maks, fasit: o.fasit, niva: o.niva, tekst: o.tekst, ingenUtregning: sisteDel === 1 && o.ingenUtregning === true, temaNavn: Array.isArray(o.tema) ? o.tema : [] });
        }
        }
        if (slutt >= pages.length) break;
      }

      if (!funnet.length) { msg("msgAi", feil ? aiErr(feil.code, feil.message) : "Fant ingen oppgaver i dokumentet.", "err"); return; }
      if (modus === "del2") funnet.forEach(o => { o.del = 2; });
      const nt = clean({ id: T.id, navn: T.navn || navn, tema, grenser: T.grenser, oppgaver: funnet });
      nt.oppgaver.forEach((o, i) => { o.tema = [...new Set(funnet[i].temaNavn.map(nv => byName.get(String(nv).toLowerCase().trim())).filter(Boolean))]; });
      if (pages.some(p => p.linjer)) {
        msg("msgAi", "Klipper ut bilde av hver oppgave …");
        await lagUtklipp(nt.oppgaver, pages, (p, n) => msg("msgAi", `Klipper ut bilder fra side ${p} av ${n} …`));
      }
      let lagtTil = nt.oppgaver.length;
      if (modus !== "ny") {                       // behold det som alt står i listen
        const fins = new Set(T.oppgaver.map(o => o.del + "|" + o.nr.trim().toLowerCase()));
        const nye = nt.oppgaver.filter(o => !fins.has(o.del + "|" + o.nr.trim().toLowerCase()));
        lagtTil = nye.length;
        nt.oppgaver = T.oppgaver.concat(nye);
      }
      nt.oppgaver.sort(cmpOppg);
      const sider = (stoppetPa ? ` Stoppet på ${erWord ? "bolk" : "side"} ${stoppetPa}.` : avkuttet ? " Bare de 40 første sidene ble lest." : "")
        + (del2Side ? ` Del 2 ble funnet fra ${erWord ? "bolk" : "side"} ${del2Side}.` : nt.oppgaver.every(o => o.del === 1) ? " Alle oppgavene ble lagt i del 1. Har prøven en del 2, bruk «Del 2 fra og med» under listen." : "");
      const utklipp = nt.oppgaver.filter(o => o.bilde).length;
      replaceTest(nt, modus === "ny" ? `Claude foreslo ${nt.oppgaver.length} oppgaver. Kontroller poeng, fasit, nivå og tema.` : `La til ${lagtTil} oppgaver fra ${file.name}.`);
      msg("msgAi", `${modus === "ny" ? `Leste inn ${nt.oppgaver.length}` : `La til ${lagtTil}`} oppgaver fra ${stoppetPa ? stoppetPa - 1 : pages.length} ${erWord ? "bolker" : "sider"}.${sider}${utklipp ? ` ${utklipp} av oppgavene har utklippsbilde.` : ""} Dette er et forslag – gå gjennom listen før du lager retteskjema.${feil ? " (" + aiErr(feil.code, feil.message) + ")" : ""}`, feil || stoppetPa ? "" : "ok");
    } catch (x) {
      if (x && x.code && ["sampling_disabled", "not_declared", "capability_disabled"].includes(x.code)) { sample = null; settAiStatus("Innlesing er ikke tilgjengelig i denne visningen. Legg inn oppgavene manuelt."); }
      msg("msgAi", x && x.code ? aiErr(x.code, x.message) : "Kunne ikke lese filen. Prøv en annen fil, eller legg inn oppgavene manuelt.", "err");
    } finally { $("aiStop").hidden = true; aiCtl = null; }
  };

  async function lastOppLosningsbilde(o, input) {
    const fil = input.files && input.files[0]; input.value = "";
    if (!fil) return;
    try {
      const bit = await createImageBitmap(fil);
      const skala = Math.min(1, 1200 / bit.width);
      const cv = document.createElement("canvas");
      cv.width = Math.round(bit.width * skala); cv.height = Math.round(bit.height * skala);
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(bit, 0, 0, cv.width, cv.height);
      o.losningsbilde = cv.toDataURL("image/jpeg", 0.75);
      cv.width = cv.height = 0; bit.close && bit.close();
      renderTasks(); touched();
      msg("msgLos", `La inn bilde av løsningen for oppgave ${o.nr}.`, "ok");
    } catch (e) { msg("msgLos", "Kunne ikke lese bildet. Prøv en JPG eller PNG.", "err"); }
  }

  /* ---------- løsningsforslag ---------- */
  let genCtl = null;
  function renderLos() {
    const os = state.test.oppgaver, med = os.filter(o => o.losning).length, ok = os.filter(o => o.ok).length, utenTekst = os.filter(o => !o.tekst.trim()).length;
    $("losTall").innerHTML = !os.length ? "Legg til oppgaver først."
      : `<b>${med}</b> av <b>${os.length}</b> oppgaver har løsningsforslag, <b>${ok}</b> er godkjent av deg.`
      + (utenTekst ? ` <b>${utenTekst}</b> mangler oppgavetekst.` : "")
      + (os.some(o => o.ingenUtregning) ? ` <b>${os.filter(o => o.ingenUtregning).length}</b> er merket «trenger ikke utregning».` : "")
      + (sample ? "" : iClaude ? " Claude er ikke tilgjengelig nå, så forslag må skrives for hånd." : " Koble til skolens tjeneste i steg 3 for å lage forslag automatisk, eller skriv dem for hånd i panelet under hver oppgave.");
    $("btnGenAlle").disabled = !sample || !os.length;
    $("btnElevfil").disabled = !os.length;
  }
  function stegTilTekst(steg, fasit) {
    const linjer = (Array.isArray(steg) ? steg : []).map(st => {
      const u = String(st && st.utregning || "").trim().replace(/\s*\|\s*/g, " "), f = String(st && st.forklaring || "").trim().replace(/\s*\|\s*/g, " ");
      return u && f ? u + " | " + f : (u || f);
    }).filter(Boolean);
    if (!linjer.length) return "";
    if (fasit && !linjer.some(l => /^svar\s*:/i.test(l))) linjer.push("Svar: " + fasit);
    return linjer.join("\n");
  }
  function temaNavnFor(o) { return o.tema.map(id => (state.test.tema.find(t => t.id === id) || {}).navn).filter(Boolean); }
  async function lagLosninger(liste, knapp) {
    if (!sample) { msg("msgLos", "Claude er ikke tilgjengelig i denne visningen. Skriv løsningsforslagene selv.", "err"); return; }
    if (genCtl) { msg("msgLos", "Vent til den forrige kjøringen er ferdig.", "err"); return; }
    const jobb = liste.filter(o => o.nr.trim());
    if (!jobb.length) { msg("msgLos", "Ingen oppgaver å lage forslag til.", "err"); return; }
    genCtl = new AbortController(); $("btnGenStop").hidden = false; if (knapp) knapp.disabled = true;
    const CH = 3, ferdige = new Set(); let laget = 0, nyFasit = 0, feil = null;
    try {
      for (let i = 0; i < jobb.length; i += CH) {
        const del = jobb.slice(i, i + CH);
        msg("msgLos", `Lager løsningsforslag … ${laget} av ${jobb.length} ferdig. Dette tar litt tid.`);
        const data = del.map(o => ({ nr: o.nr, maks: o.maks, fasit: o.fasit, niva: o.niva, tema: temaNavnFor(o), tekst: o.tekst }));
        let r;
        try {
          r = await sample.json(`Du er mattelærer på norsk ungdomsskole og skriver løsningsforslag som elevene selv skal bruke når de retter sin egen besvarelse etter en terminprøve.
Skriv ett løsningsforslag for hver oppgave under.
Løsningen skal deles i korte steg, slik regneapper som Photomath gjør det: eleven henter fram ett steg om gangen.
Svar kun med JSON: {"losninger":[{"nr":"1a","steg":[{"utregning":"3 − 5 = −2","forklaring":"Du starter på 3 og går 5 steg nedover på tallinja."}],"fasit":"-2"}]}
Krav til hvert steg:
- Ett steg er én ting som skjer. Slå aldri sammen flere regneoperasjoner i samme steg, og hopp aldri over et mellomregnestykke.
- "utregning": bare selve matematikken på den linja, ført slik eleven skal føre den. Ingen forklarende ord her. Er steget et resonnement uten regning, for eksempel å sette opp en likning eller lese av en figur, skriv uttrykket du setter opp, eller la feltet stå tomt.
- "forklaring": én kort setning i du-form som sier hva du gjør og hvorfor. Bruk ord eleven kjenner fra ungdomsskolen, og nevn regelen når det finnes en, for eksempel felles nevner, gange inn i parentesen, eller flytte over likhetstegnet og bytte fortegn.
- Vanligvis 2 til 6 steg. En helt enkel oppgave kan ha 1 steg. Aldri mer enn 8.
- Bruk norsk desimalkomma.
- Skriv matematikken slik: potens som x^2 eller 10^(-3), kvadratrot som sqrt(49), indeks som x_1, stablet brøk som [1/2], gangetegn som *, mindre enn eller lik som <=, større enn eller lik som >=, ulik som !=, pi som pi, grader som deg etter tallet. En enkel brøk inne i en tekst kan stå som 3/4. Trenger du en liten tabell, skriv én rad per linje med loddrett strek mellom cellene, første rad er overskrifter.
- Er oppgaven verdt mer enn 1 poeng, legg til et siste steg der "utregning" er tom og "forklaring" sier hva eleven må ha med av utregning eller forklaring for å få full uttelling.
- Mangler oppgaveteksten, eller er den så uklar at du må gjette: svar med ett steg der "utregning" er tom og "forklaring" er "Oppgaveteksten mangler, så her må læreren fylle inn.", og tom streng som fasit.
- Regn oppgaven ut nøye, og regn den etter en gang til før du svarer. Oppgaver med figur eller flere steg er lette å regne feil på.
- fasit: bare det endelige svaret, kort, med norsk desimalkomma. Det skal være det samme som det siste steget ender på. Er du i tvil om du har forstått oppgaven riktig, skriv tom streng som fasit og legg til et siste steg som sier "Dette er jeg usikker på – kontroller oppgaven."
- Er det alt lagt inn en fasit nedenfor og den ikke stemmer med din egen utregning: behold den fasiten som står der, følg din egen utregning i stegene, og legg til et siste steg som sier "Merk: dette stemmer ikke med fasiten som er lagt inn."
Oppgavene:
${JSON.stringify(data, null, 1)}`, { signal: genCtl.signal, cache: false, modelTier: "complex" });
        } catch (x) { if (x && x.code === "cancelled") throw x; feil = x; break; }
        for (const l of (r && Array.isArray(r.losninger) ? r.losninger : [])) {
          const o = del.find(o2 => o2.nr.trim().toLowerCase() === String(l && l.nr || "").trim().toLowerCase());
          if (!o || ferdige.has(o.id)) continue;
          const tekst = (l.steg ? stegTilTekst(l.steg, l.fasit) : String(l.losning || "").trim()).slice(0, 3000);
          if (!tekst) continue;
          o.losning = tekst; o.ok = false; ferdige.add(o.id); laget++;
          const f = String(l.fasit == null ? "" : l.fasit).trim().slice(0, 120);
          if (f && f !== o.fasit) { o.fasit = f; nyFasit++; }
        }
      }
    } catch (x) { feil = x; }
    genCtl = null; $("btnGenStop").hidden = true; if (knapp) knapp.disabled = false;
    renderTasks(); persist();
    msg("msgLos", laget ? `Laget ${laget} løsningsforslag${nyFasit ? `, og fylte inn fasit på ${nyFasit} av dem` : ""}. Les gjennom hvert av dem og huk av for godkjent.${feil ? " (" + aiErr(feil.code, feil.message) + ")" : ""}`
      : (feil ? aiErr(feil.code, feil.message) : "Ingen forslag ble laget."), laget && !feil ? "ok" : laget ? "" : "err");
  }
  $("btnGenStop").onclick = () => genCtl && genCtl.abort();
  $("btnGenAlle").onclick = () => lagLosninger(state.test.oppgaver.filter(o => !o.losning), null);
  $("btnGenMangler").onclick = () => lagLosninger(state.test.oppgaver, null);

  $("btnElevfil").onclick = async () => {
    const T = state.test, os = T.oppgaver;
    if (!os.length) { msg("msgElev", "Legg til oppgaver først.", "err"); return; }
    if (!window.ELEV_MAL) { msg("msgElev", "Malen for elevfilen kunne ikke lastes. Last siden på nytt.", "err"); return; }
    const data = {
      id: T.id, navn: T.navn || "Terminprøve", grenser: T.grenser.map(num), tema: T.tema.map(t => t.navn),
      oppgaver: os.slice().sort(cmpOppg).map(o => ({ nr: o.nr, del: o.del, maks: num(o.maks), fasit: o.fasit, niva: o.niva, tema: temaNavnFor(o), tekst: o.tekst, losning: o.losning, bilde: o.bilde, losningsbilde: o.losningsbilde, ingenUtregning: !!o.ingenUtregning })),
    };
    const json = JSON.stringify(data).replace(/</g, "\\u003c");
    const html = window.ELEV_MAL
      .replace(/(<script id="data" type="application\/json">)[\s\S]*?(<\/script>)/, (m, a, b) => a + json + b)
      .replace("<title>Egenvurdering</title>", `<title>Egenvurdering – ${esc(data.navn)}</title>`);
    try {
      msg("msgElev", "Lager elevfil …");
      await saveFile(`Egenvurdering_${slug(data.navn)}.html`, html, "text/html");
      const uten = os.filter(o => !o.losning).length;
      msg("msgElev", `Elevfilen er klar. Del den i Teams, og be elevene laste den ned og åpne den.${uten ? ` ${uten} oppgaver er uten løsningsforslag.` : ""}`, "ok");
    } catch (e) { msg("msgElev", dlError(e), "err"); }
  };

  /* ----- elevenes sider lagres lokalt, utenfor den vanlige lagringen, som er for liten ----- */
  const SIDELAGER = "retteskjema-sider";
  let sideDb = null;
  function apneSideDb() {
    if (sideDb) return sideDb;
    sideDb = new Promise((ok, nei) => {
      try {
        const r = indexedDB.open(SIDELAGER, 1);
        r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("sider")) r.result.createObjectStore("sider"); };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => nei(r.error);
      } catch (e) { nei(e); }
    }).catch(() => null);
    return sideDb;
  }
  async function sideKall(modus, fn) {
    const db = await apneSideDb(); if (!db) return null;
    return new Promise(ok => {
      try {
        const t = db.transaction("sider", modus), s2 = t.objectStore("sider"), r = fn(s2);
        t.oncomplete = () => ok(r && r.result !== undefined ? r.result : true);
        t.onerror = t.onabort = () => ok(null);
      } catch (e) { ok(null); }
    });
  }
  const sideNokkel = (kid, kand, del) => `${kid}|${kand}|${del}`;
  async function lagreSider(kid, kand, del, bilder) {
    try { await sideKall("readwrite", s2 => s2.put(bilder.slice(0, 20), sideNokkel(kid, kand, del))); } catch (e) { }
  }
  async function hentLagredeSider(kid, kand, del) { return (await sideKall("readonly", s2 => s2.get(sideNokkel(kid, kand, del)))) || null; }
  async function slettSiderFor(kid) {
    const db = await apneSideDb(); if (!db) return;
    const nokler = await sideKall("readonly", s2 => s2.getAllKeys());
    if (!nokler || !nokler.length) return;
    await sideKall("readwrite", s2 => { for (const n of nokler) if (String(n).startsWith(kid + "|")) s2.delete(n); });
  }

  /* ---------- rette skannet besvarelse ----------
     Modellen leser elevens svar og foreslår poeng. Læreren godkjenner hver oppgave.
     Bildene sendes til modellen, men lagres ikke. Navn lagres bare lokalt. */
  let retteKlasse = null, retteKand = 1, retteCtl = null, rettePages = [];

  function rettingFor(kid, kand) {
    const k = state.retting[kid] || (state.retting[kid] = {});
    const r = k[kand] || (k[kand] = { navn: "", poeng: {}, svar: {}, merknad: {}, usikker: {}, utregning: {}, godkjent: false });
    if (r.lest !== undefined) { r.lest1 = r.lest1 || r.lest === true; delete r.lest; }   // eldre lagring
    r.lest1 = !!r.lest1; r.lest2 = !!r.lest2;
    return r;
  }
  function del1() { return state.test.oppgaver.filter(o => o.del === 1); }
  function del2() { return state.test.oppgaver.filter(o => o.del === 2); }
  // Fram til nå ble del 1 lagret på oppgavenummeret alene. Nå brukes del og nummer,
  // så 1a i del 1 og 1a i del 2 ikke blandes. Begge former leses.
  function felt(kart, o) {
    if (!kart) return undefined;
    const a = kart[pkey(o)];
    return a !== undefined ? a : (o.del === 1 ? kart[o.nr] : undefined);
  }
  function settFelt(kart, o, verdi) { delete kart[o.nr]; kart[pkey(o)] = verdi; }
  function poengFor(r, o) { const p = felt(r.poeng, o); return typeof p === "number" ? p : undefined; }
  function erLest(r, del) { return del === 2 ? !!r.lest2 : !!r.lest1; }
  const pkey = o => o.del + "|" + o.nr;
  function renderRetting() {
    const ks = state.klasser.filter(k => k.navn.trim());
    const d1 = del1();
    $("retteKlasse").innerHTML = ks.map(k => `<option value="${k.id}">${esc(k.navn)}</option>`).join("");
    if (!ks.length) { retteKlasse = null; } else if (!ks.some(k => k.id === retteKlasse)) retteKlasse = ks[0].id;
    if (retteKlasse) $("retteKlasse").value = retteKlasse;
    const klasse = ks.find(k => k.id === retteKlasse);
    const antall = klasse ? Math.max(1, Math.min(200, Math.round(num(klasse.antall)) || 1)) : 0;
    if (retteKand > antall) retteKand = 1;

    $("retteAdvarsel").textContent = !state.test.oppgaver.length ? "Prøven har ingen oppgaver ennå."
      : !klasse ? "Skriv inn klassenavn i steg 4 først."
        : !sample ? "Innlesing av skannede besvarelser er ikke tilgjengelig nå. Du kan fortsatt føre inn poeng for hånd, laste opp et utfylt retteskjema og lage oppsummeringer." : "";
    $("retteHoved").hidden = !state.test.oppgaver.length || !klasse;
    $("retteFil").disabled = !sample; $("bunkeFil").disabled = !sample;
    document.querySelectorAll("#retteFil, #bunkeFil").forEach(i => i.closest(".file").classList.toggle("av", !sample));
    if ($("retteHoved").hidden) { $("retteTall").textContent = ""; $("retteKand").innerHTML = ""; return; }
    if (typeof settBunkeTall === "function") settBunkeTall();

    const data = state.retting[retteKlasse] || {};
    const ferdig = Object.values(data).filter(x => x.godkjent).length;
    const lest2 = Object.values(data).filter(x => x.lest2).length;
    $("retteTall").innerHTML = `<b>${ferdig}</b> av <b>${antall}</b> kandidater er ferdig godkjent.${lest2 ? ` ${lest2} har også del 2 lest inn.` : " Du kan lese inn del 1, del 2 eller begge."}`;
    const sok = ($("retteSok").value || "").trim().toLowerCase();
    let treff = 0;
    $("retteKand").innerHTML = Array.from({ length: antall }, (_, i) => {
      const n = i + 1, r = data[n];
      const st = r && r.godkjent ? "godkjent" : r && (r.lest1 || r.lest2) ? "utkast" : "";
      const navn = (r && r.navn) || "";
      const passer = !sok || String(n) === sok || navn.toLowerCase().includes(sok);
      if (sok && !passer) return "";
      if (sok) treff++;
      return `<button type="button" data-kand="${n}" class="kand ${st}${sok ? " treff" : ""}" aria-current="${n === retteKand}" title="${esc(navn || "Uten navn")}">${n}</button>`;
    }).join("") || `<span class="note">Ingen kandidat heter noe som ligner på «${esc(sok)}».</span>`;
    const medNavn = Object.values(data).filter(x => x.navn).length;
    if (sok) $("retteTall").innerHTML += ` <b>${treff}</b> passer søket.`;
    else if (medNavn) $("retteTall").innerHTML += ` <b>${medNavn}</b> har navn. Hold pekeren over et nummer for å se navnet.`;

    const r = rettingFor(retteKlasse, retteKand);
    $("retteNavn").value = r.navn || "";
    $("retteTittel").textContent = `Kandidat ${retteKand}`;
    $("retteGodkjenn").hidden = !(r.lest1 || r.lest2);
    $("retteGodkjenn").textContent = r.godkjent ? "Godkjent – åpne på nytt" : "Godkjenn og gå videre";
    $("retteSum").innerHTML = "";
    $("retteLest").textContent = r.lest1 && r.lest2 ? "Begge deler er lest inn." : r.lest1 ? "Del 1 er lest inn. Del 2 kan lastes opp eller føres inn for hånd."
      : r.lest2 ? "Del 2 er lest inn. Del 1 kan lastes opp eller føres inn for hånd." : "Ingen deler er lest inn ennå. Last opp en besvarelse, eller før inn poengene for hånd.";
    const feilKand = r.lestKandidat && String(retteKand) !== r.lestKandidat.replace(/^0+/, "");
    $("retteSum").innerHTML = (feilKand ? `<span class="flagg">Arket sier kandidat ${esc(r.lestKandidat)}.</span> · ` : "")
      + sumTekst(r) + (() => { const n2 = state.test.oppgaver.filter(o => felt(r.usikker, o)).length; return n2 ? ` · <span class="flagg">${n2} oppgaver er modellen usikker på</span>` : ""; })();
    $("oppsumTall").textContent = `${Object.values(state.retting[retteKlasse] || {}).filter(x => x.godkjent).length} godkjente kandidater blir med i samledokumentet.`;
    visSider();
    $("retteTabell").innerHTML = `<tr><th>Oppg.</th><th>Fasit</th><th>Elevens svar</th><th class="n">Poeng</th><th class="n">Maks</th><th>Merknad</th></tr>`
      + state.test.oppgaver.slice().sort(cmpOppg).map(o => {
        const p = poengFor(r, o), us = felt(r.usikker, o), svar = felt(r.svar, o), lest = erLest(r, o.del);
        const kl = typeof p !== "number" ? "" : p >= num(o.maks) ? "g" : p > 0 ? "y" : "rd";
        const utr = felt(r.utregning, o), merk = felt(r.merknad, o);
        return `<tr class="${us ? "usikker" : ""}${o.del === 2 ? " del2" : ""}" data-oppg="${esc(pkey(o))}">
          <td><b>${esc(o.nr)}</b><br><span class="note">del ${o.del}${o.ingenUtregning ? ", bare svar" : ""}</span></td>
          <td class="fas">${window.Matte ? window.Matte.uttrykk(o.fasit) : esc(o.fasit)}</td>
          <td class="elevsvar ${kl}">${lest ? (window.Matte ? window.Matte.uttrykk(svar || "–") : esc(svar || "–")) : '<span class="note">føres inn her</span>'}</td>
          <td class="n"><input type="text" inputmode="decimal" data-poeng="${esc(pkey(o))}" value="${typeof p === "number" ? esc(fmt(p)) : ""}" aria-label="Poeng oppgave ${esc(o.nr)} del ${o.del}"></td>
          <td class="n">${fmt(num(o.maks))}</td>
          <td class="note">${us ? "<b>Usikker.</b> " : ""}${esc(merk || "")}${!o.ingenUtregning && utr ? ` <i>(${esc(utr)} utregning)</i>` : ""}</td></tr>`;
      }).join("");
  }

  function summer(r) {
    const os = state.test.oppgaver;
    const del = f => os.filter(f).reduce((a, o) => {
      const p = poengFor(r, o);
      a.maks += num(o.maks); a.poeng += typeof p === "number" ? p : 0; a.mangler += typeof p === "number" ? 0 : 1;
      return a;
    }, { poeng: 0, maks: 0, mangler: 0 });
    return {
      d1: del(o => o.del === 1), d2: del(o => o.del === 2), alt: del(() => true),
      niva: NIVA.map(n => ({ navn: n, ...del(o => o.niva === n) })),
      tema: state.test.tema.map(t => ({ navn: t.navn, ...del(o => o.tema.includes(t.id)) })),
    };
  }
  function karakterFor(p) {
    const g = state.test.grenser.map(num);
    return p >= g[0] ? 6 : p >= g[1] ? 5 : p >= g[2] ? 4 : p >= g[3] ? 3 : p >= g[4] ? 2 : 1;
  }
  const pst = (p, m) => m > 0 ? Math.round(p / m * 100) : 0;
  function sumTekst(r) {
    const s2 = summer(r), p = pst(s2.alt.poeng, s2.alt.maks);
    return `<b>${fmt(s2.alt.poeng)}</b> av <b>${fmt(s2.alt.maks)}</b> poeng, ${p} %, karakter ${karakterFor(p)}`
      + ` · del 1: ${fmt(s2.d1.poeng)} av ${fmt(s2.d1.maks)} · del 2: ${fmt(s2.d2.poeng)} av ${fmt(s2.d2.maks)}`
      + (s2.alt.mangler ? ` · <span class="flagg">${s2.alt.mangler} oppgaver er ikke rettet</span>` : "");
  }
  function oppdaterSum() { try { $("retteSum").innerHTML = sumTekst(rettingFor(retteKlasse, retteKand)); } catch (e) { } }

  function oppsumFor(kand) {
    const r = rettingFor(retteKlasse, kand), s2 = summer(r), p = pst(s2.alt.poeng, s2.alt.maks);
    const rad = x => `<tr><td>${esc(x.navn)}</td><td class="n">${fmt(x.poeng)}</td><td class="n">${fmt(x.maks)}</td><td class="n">${x.maks ? pst(x.poeng, x.maks) + " %" : "–"}</td></tr>`;
    const tab = (tittel, rader) => `<h3>${tittel}</h3><table><tr><th>Område</th><th class="n">Poeng</th><th class="n">Maks</th><th class="n">Prosent</th></tr>${rader.map(rad).join("")}</table>`;
    return `<section class="elev">
      <h2>${esc(state.test.navn || "Terminprøve")}</h2>
      <p class="hode">Kandidat ${kand}${r.navn ? " · " + esc(r.navn) : ""} · ${new Date().toLocaleDateString("nb-NO")}</p>
      <p class="stor">${fmt(s2.alt.poeng)} av ${fmt(s2.alt.maks)} poeng · ${p} % · karakter <b>${karakterFor(p)}</b></p>
      ${s2.alt.mangler ? `<p class="merk">${s2.alt.mangler} oppgaver er ikke rettet, så totalen er ikke endelig.</p>` : ""}
      ${tab("Poeng", [{ navn: "Del 1", ...s2.d1 }, { navn: "Del 2", ...s2.d2 }, { navn: "Totalt", ...s2.alt }])}
      ${tab("Nivå", s2.niva)}
      ${state.test.tema.length ? tab("Tema", s2.tema) : ""}
      <h3>Oppgavene</h3><table><tr><th>Oppgave</th><th class="n">Del</th><th class="n">Poeng</th><th class="n">Maks</th><th class="n">Nivå</th><th>Tema</th></tr>
      ${state.test.oppgaver.slice().sort(cmpOppg).map(o => { const pp = poengFor(r, o); return `<tr><td><b>${esc(o.nr)}</b></td><td class="n">${o.del}</td><td class="n">${typeof pp === "number" ? fmt(pp) : "–"}</td><td class="n">${fmt(num(o.maks))}</td><td class="n">${esc(o.niva)}</td><td>${esc(temaNavnFor(o).join(", "))}</td></tr>`; }).join("")}
      </table></section>`;
  }
  function oppsumDok(kandidater) {
    return `<!DOCTYPE html><html lang="nb"><head><meta charset="utf-8"><title>Vurdering – ${esc(state.test.navn || "Terminprøve")}</title><style>
      body{font:15px/1.5 'Segoe UI',system-ui,sans-serif;color:#1B2A2F;max-width:780px;margin:0 auto;padding:24px 16px}
      section.elev{page-break-after:always;break-after:page}
      section.elev:last-child{page-break-after:auto;break-after:auto}
      h2{font-size:21px;margin:0 0 2px} h3{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#5A6A6F;margin:20px 0 6px}
      .hode{color:#5A6A6F;margin:0 0 10px} .stor{font-size:19px;font-weight:600;margin:0 0 6px}
      .merk{background:#FFE99A;color:#8A6500;padding:6px 10px;border-radius:6px;display:inline-block;font-size:14px}
      table{border-collapse:collapse;width:100%;font-size:14px}
      th,td{border:1px solid #D3DAD6;padding:5px 9px;text-align:left} th{background:#E9EEEB} .n{text-align:center}
      @media print{body{padding:0}}
    </style></head><body>${kandidater.map(oppsumFor).join("")}</body></html>`;
  }
  async function lastNedOppsum(kandidater, navn) {
    if (!kandidater.length) { msg("msgOppsum", "Ingen kandidater å lage oppsummering for.", "err"); return; }
    try {
      msg("msgOppsum", "Lager dokumentet …");
      await saveFile(navn, oppsumDok(kandidater), "text/html");
      msg("msgOppsum", `Oppsummering for ${kandidater.length} ${kandidater.length === 1 ? "kandidat" : "kandidater"} er lastet ned. Åpne filen og skriv ut, én side per elev.`, "ok");
    } catch (e) { msg("msgOppsum", dlError(e), "err"); }
  }
  $("oppsumEn").onclick = () => lastNedOppsum([retteKand], `Vurdering_kandidat_${retteKand}_${slug(state.test.navn)}.html`);
  $("oppsumAlle").onclick = () => {
    const data = state.retting[retteKlasse] || {};
    const kand = Object.keys(data).filter(k => data[k].godkjent).map(Number).sort((a, b) => a - b);
    lastNedOppsum(kand.length ? kand : [retteKand], `Vurderinger_${slug(state.test.navn)}.html`);
  };

  let sideUrler = [];
  async function visSider() {
    sideUrler.forEach(u => URL.revokeObjectURL(u)); sideUrler = [];
    const boks = $("retteSider");
    boks.innerHTML = "";
    const deler = [];
    for (const del of [1, 2]) {
      const b2 = await hentLagredeSider(retteKlasse, retteKand, del);
      if (b2 && b2.length) deler.push({ del, bilder: b2 });
    }
    $("retteSiderBoks").hidden = !deler.length;
    if (!deler.length) return;
    boks.innerHTML = deler.map(d => `<div class="sidedel"><span class="note">Del ${d.del}</span><div class="miniark">`
      + d.bilder.map((b3, i) => { const u = URL.createObjectURL(b3); sideUrler.push(u); return `<img src="${u}" alt="Del ${d.del}, side ${i + 1}" data-stor="${u}" loading="lazy">`; }).join("")
      + "</div></div>").join("");
  }
  $("retteSider").addEventListener("click", e => {
    const u = e.target.dataset && e.target.dataset.stor; if (!u) return;
    $("storBilde").src = u; $("storOverlegg").hidden = false;
  });
  $("storOverlegg").onclick = () => { $("storOverlegg").hidden = true; $("storBilde").removeAttribute("src"); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("storOverlegg").hidden) $("storOverlegg").click(); });
  $("slettSider").onclick = async e => {
    if (e.target.dataset.bekreft !== "1") { e.target.dataset.bekreft = "1"; e.target.textContent = "Slett alle sidene for klassen?"; return; }
    e.target.dataset.bekreft = ""; e.target.textContent = "Slett lagrede sider";
    await slettSiderFor(retteKlasse); await visSider();
    msg("msgRette", "Slettet de lagrede sidene for klassen.", "ok");
  };

  $("retteKlasse").onchange = e => { retteKlasse = e.target.value; retteKand = 1; renderRetting(); };
  $("retteKand").addEventListener("click", e => {
    const b2 = e.target.closest("[data-kand]"); if (!b2) return;
    retteKand = Number(b2.dataset.kand); renderRetting();
  });
  $("retteNavn").oninput = e => { rettingFor(retteKlasse, retteKand).navn = e.target.value.slice(0, 60); persist(); };
  $("retteTabell").addEventListener("input", e => {
    const nokkel = e.target.dataset.poeng; if (!nokkel) return;
    const r = rettingFor(retteKlasse, retteKand);
    const o = state.test.oppgaver.find(x => pkey(x) === nokkel) || del1().find(x => x.nr === nokkel);
    const v = e.target.value.trim();
    if (!o) return;
    if (v === "") { delete r.poeng[pkey(o)]; delete r.poeng[o.nr]; } else settFelt(r.poeng, o, Math.max(0, Math.min(num(o.maks), num(v))));
    r.godkjent = false; persist(); oppdaterSum();
  });
  $("retteSok").oninput = () => renderRetting();
  $("retteGodkjenn").onclick = () => {
    const r = rettingFor(retteKlasse, retteKand);
    if (r.godkjent) { r.godkjent = false; renderRetting(); persist(); return; }
    r.godkjent = true;
    const klasse = state.klasser.find(k => k.id === retteKlasse);
    const antall = klasse ? Math.round(num(klasse.antall)) : 1;
    if (retteKand < antall) retteKand++;
    renderRetting(); persist();
    msg("msgRette", `Kandidat ${r === rettingFor(retteKlasse, retteKand) ? retteKand : retteKand - 1} er godkjent.`, "ok");
  };
  $("retteNullstill").onclick = () => {
    if (state.retting[retteKlasse]) delete state.retting[retteKlasse][retteKand];
    renderRetting(); persist(); msg("msgRette", "");
  };
  $("retteStop").onclick = () => retteCtl && retteCtl.abort();

  const MAKS_SIDER = 1000;
  // En bunke kan være hundrevis av sider. Vi teller dem nå, men tegner hver side
  // først når den skal leses, ellers fylles minnet av sidebilder ingen bruker ennå.
  async function sidekilde(filer) {
    const sider = [];
    for (const f of filer) {
      if (/\.pdf$/i.test(f.name) || f.type === "application/pdf") {
        await lastPdfJs();
        const doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
        for (let p = 1; p <= doc.numPages && sider.length < MAKS_SIDER; p++) sider.push({ doc, p });
      } else if (sider.length < MAKS_SIDER) sider.push({ fil: f });
    }
    return sider;
  }
  async function hentBilder(sider) {
    const ut = [];
    for (const s of sider) ut.push(s.fil ? s.fil : await tegnSide(s.doc, s.p));
    return ut;
  }

  // Leser én kandidats sider og fyller inn forslag. Returnerer antall flagg.
  async function lesKandidat(kand, bilder, maxImg, melding, delNr) {
    delNr = delNr === 2 ? 2 : 1;
    const d1 = state.test.oppgaver.filter(o => o.del === delNr), r = rettingFor(retteKlasse, kand);
    for (const o of d1) { delete r.poeng[pkey(o)]; delete r.poeng[o.nr]; delete r.svar[pkey(o)]; delete r.svar[o.nr]; delete r.merknad[pkey(o)]; delete r.merknad[o.nr]; delete r.usikker[pkey(o)]; delete r.usikker[o.nr]; delete r.utregning[pkey(o)]; delete r.utregning[o.nr]; }
    r.godkjent = false; if (delNr === 1) r.lestKandidat = "";
    const liste = d1.map(o => ({ nr: o.nr, maks: num(o.maks), fasit: o.fasit, oppgave: o.tekst, kunSvar: delNr === 2 ? false : !!o.ingenUtregning }));
    for (let i = 0; i < bilder.length; i += maxImg) {
      const del = bilder.slice(i, i + maxImg);
      melding(`side ${i + 1}${del.length > 1 ? "–" + (i + del.length) : ""} av ${bilder.length}`);
      const svar = await medTidsgrense(signal => sample.json(`Du retter del ${delNr} av en terminprøve i matematikk for norsk ungdomsskole. Bildene er én elevs håndskrevne besvarelse.${delNr === 2 ? " På del 2 har eleven hatt kalkulator og andre hjelpemidler, og skal vise utregning eller forklaring på alle oppgaver." : ""}
Finn elevens svar på hver oppgave i listen nedenfor, vurder det, og foreslå poeng. Ta bare med oppgaver du faktisk finner et svar eller en utregning til på disse sidene.
Svar kun med JSON: {"kandidat":"3","oppgaver":[{"nr":"1a","svar":"-2","poeng":1,"utregning":"god","sikker":true,"merknad":""}]}
Regler:
- kandidat: kandidatnummeret som står skrevet på arket, hvis du finner det. Ellers tom streng. Ikke gjett.
- svar: skriv av nøyaktig det eleven har svart, med elevens egne tall og tegn. Ikke rett opp skrivefeil, og ikke fyll inn det du tror eleven mente.
- Regn oppgaven ut selv før du vurderer. Fasiten i listen er lærerens, og den kan i sjeldne tilfeller være feil; er du uenig, si det i merknad og sett sikker til false.
- poeng: et tall fra 0 til maks, i hele eller halve poeng. Full pott når svaret er riktig. Er svaret feil, men framgangsmåten i hovedsak riktig, gi delvis uttelling og forklar kort i merknad. Er svaret riktig, men utregningen mangler der oppgaven krever den, kan du trekke, og si fra i merknad.
- utregning: "ingen", "litt" eller "god", om hvor mye eleven har vist. For oppgaver der kunSvar er true: skriv "trengs ikke".
- sikker: false når håndskriften er vanskelig å lese, svaret står et uventet sted, det finnes flere svar eller utstrekninger, eller du er i tvil om poengene. Vær ærlig her: læreren går gjennom alt du er usikker på, og et falskt "true" er verre enn et ærlig "false".
- merknad: høyst 15 ord, bare når det er noe læreren bør vite.
Oppgavene:
${JSON.stringify(liste, null, 1)}`, { signal, cache: false, modelTier: "complex", images: del }), 300000, retteCtl && retteCtl.signal);
      if (svar && svar.kandidat && !r.lestKandidat) r.lestKandidat = String(svar.kandidat).trim().slice(0, 12);
      for (const x of (svar && Array.isArray(svar.oppgaver) ? svar.oppgaver : [])) {
        const o = d1.find(y => y.nr.trim().toLowerCase() === String(x && x.nr || "").trim().toLowerCase());
        if (!o || felt(r.svar, o)) continue;
        settFelt(r.svar, o, String(x.svar == null ? "" : x.svar).slice(0, 120));
        if (typeof x.poeng === "number" || (x.poeng && !isNaN(num(x.poeng)))) settFelt(r.poeng, o, Math.max(0, Math.min(num(o.maks), Math.round(num(x.poeng) * 2) / 2)));
        settFelt(r.merknad, o, String(x.merknad == null ? "" : x.merknad).slice(0, 120));
        settFelt(r.utregning, o, ["ingen", "litt", "god", "trengs ikke"].includes(x.utregning) ? x.utregning : "");
        settFelt(r.usikker, o, x.sikker === false);
      }
    }
    for (const o of d1) if (felt(r.svar, o) === undefined) { settFelt(r.svar, o, ""); settFelt(r.usikker, o, true); settFelt(r.merknad, o, "Fant ikke svar på denne oppgaven."); }
    if (delNr === 2) r.lest2 = true; else r.lest1 = true;
    return d1.filter(o => felt(r.usikker, o)).length;
  }

  function antallKandidater() {
    const k = state.klasser.find(x => x.id === retteKlasse);
    return k ? Math.max(1, Math.min(200, Math.round(num(k.antall)) || 1)) : 0;
  }

  $("retteFil").onchange = async e => {
    const filer = [...e.target.files]; e.target.value = "";
    if (!filer.length || !sample) return;
    retteCtl = new AbortController(); $("retteStop").hidden = false;
    try {
      const lim = await sample.limits().catch(() => null), maxImg = lim && lim.images ? lim.images.maxCount : 0;
      if (!maxImg) { msg("msgRette", "Denne visningen kan ikke sende bilder, så besvarelser kan ikke leses her.", "err"); return; }
      msg("msgRette", "Gjør klar sidene …");
      const sider = (await sidekilde(filer)).slice(0, 12);
      if (!sider.length) { msg("msgRette", "Fant ingen sider i filen.", "err"); return; }
      const bilder = await hentBilder(sider);
      const kand = retteKand, delNr = retteDel;
      const us = await lesKandidat(kand, bilder, maxImg, t => msg("msgRette", `Leser del ${delNr} … ${t}. Dette tar litt tid.`), delNr);
      await lagreSider(retteKlasse, kand, delNr, bilder);
      renderRetting(); persist();
      msg("msgRette", `Leste del ${delNr} for kandidat ${kand}.${us ? ` ${us} oppgaver er markert som usikre.` : ""} Gå gjennom forslagene og godkjenn.`, us ? "" : "ok");
    } catch (x) {
      renderRetting();
      msg("msgRette", x && x.code ? aiErr(x.code, x.message) : "Kunne ikke lese besvarelsen. Prøv et tydeligere bilde.", "err");
    } finally { $("retteStop").hidden = true; retteCtl = null; }
  };

  /* ----- hele klassen i én bunke -----
     Først et lokalt søk etter tomme sider, så et billig gjennomsyn som finner
     forsidene og leser navnene. Oppdelingen følger forsidene, ikke et fast
     sidetall, så den går ikke i utakt om en elev har en side mer eller mindre. */
  let bunke = null, bunkeMaks = 5, blanke = [], andeler = [], grupper = null, bunkeDel = 1, retteDel = 1;
  function settDelValg(id, verdi) {
    document.querySelectorAll(`#${id} button`).forEach(b2 => b2.setAttribute("aria-pressed", String(Number(b2.dataset.v) === verdi)));
  }
  $("retteDel").onclick = e => { const b2 = e.target.closest("button"); if (!b2) return; retteDel = Number(b2.dataset.v); settDelValg("retteDel", retteDel); };
  $("bunkeDel").onclick = e => { const b2 = e.target.closest("button"); if (!b2) return; bunkeDel = Number(b2.dataset.v); settDelValg("bunkeDel", bunkeDel); renderBunke(); };

  function nullstillBunke() { bunke = null; blanke = []; andeler = []; grupper = null; }
  // Hvor mye blekk en tom side har, varierer med skanneren. Derfor sammenlignes
  // hver side med resten av bunken i stedet for mot et fast tall.
  function settBlanke() {
    if (!$("bunkeTomme").checked) { blanke = andeler.map(() => false); return; }
    const sortert = andeler.slice().sort((a, b) => a - b);
    const median = sortert.length ? sortert[Math.floor(sortert.length / 2)] : 0;
    const grense = Math.max(0.0004, median * 0.15);
    blanke = andeler.map(a => a < grense);
  }
  $("bunkeTomme").onchange = () => {
    if (!bunke) return;
    settBlanke(); grupper = null; renderBunke();
    msg("msgBunke", `${blanke.filter(Boolean).length} av ${bunke.length} sider regnes som tomme. Del opp bunken på nytt.`, "");
  };

  $("bunkeFil").onchange = async e => {
    const filer = [...e.target.files]; e.target.value = "";
    if (!filer.length || !sample) return;
    nullstillBunke(); renderBunke();
    try {
      msg("msgBunke", "Åpner filen …");
      const sider = await sidekilde(filer);
      if (!sider.length) { msg("msgBunke", "Fant ingen sider i filen.", "err"); return; }
      bunke = sider;
      const lim = await sample.limits().catch(() => null);
      bunkeMaks = lim && lim.images && lim.images.maxCount ? lim.images.maxCount : 5;
      andeler = [];
      for (let i = 0; i < bunke.length; i++) {
        if (i % 5 === 0) msg("msgBunke", `Ser gjennom sidene … ${i} av ${bunke.length}. Dette gjøres i nettleseren din, uten kostnad.`);
        andeler.push(await blekkandel(bunke[i]));
      }
      settBlanke();
      msg("msgBunke", `${bunke.length} sider lest inn. ${blanke.filter(Boolean).length} av dem ser tomme ut.`, "ok");
      renderBunke();
    } catch (x) { nullstillBunke(); renderBunke(); msg("msgBunke", "Kunne ikke lese filen.", "err"); }
  };

  function renderBunke() {
    const n = bunke ? bunke.length : 0;
    $("bunkeValg").hidden = !n;
    $("bunkeGrupper").innerHTML = "";
    $("bunkeStart").hidden = !grupper;
    $("bunkeTall").textContent = !n
      ? "Last opp hele bunken, alle elevene i én PDF. Sidene tegnes først når de brukes, så en stor fil åpnes med én gang."
      : `${n} sider, ${blanke.filter(Boolean).length} ser tomme ut.` + (grupper ? "" : " Velg hvordan bunken skal deles i elever.");
    if (!grupper) return;
    const med = grupper.filter(g => g.med);
    $("bunkeGrupper").innerHTML = `<tr><th class="n">Kandidat</th><th>Navn</th><th class="n">Sider</th><th>Sidetall</th><th class="n">Ta med</th></tr>`
      + grupper.map((g, k) => `<tr data-g="${k}" class="${g.med ? "" : "ute"}">
        <td class="n"><input type="number" min="1" max="200" data-gkand="${k}" value="${g.kand}" aria-label="Kandidatnummer"></td>
        <td><input type="text" data-gnavn="${k}" value="${esc(g.navn)}" placeholder="Ikke lest" aria-label="Navn"></td>
        <td class="n">${g.sider.length}</td>
        <td class="note">${g.sider.length ? `side ${g.sider[0] + 1}–${g.sider[g.sider.length - 1] + 1}` : "ingen oppgavesider"}${g.forside != null ? `, forside ${g.forside + 1}` : ""}</td>
        <td class="n"><input type="checkbox" data-gmed="${k}" ${g.med ? "checked" : ""} aria-label="Ta med"></td></tr>`).join("");
    const kall = med.reduce((a, g) => a + Math.ceil(g.sider.length / bunkeMaks), 0);
    $("bunkeStart").textContent = `Rett del ${bunkeDel} for ${med.length} ${med.length === 1 ? "elev" : "elever"}`;
    $("bunkeStart").disabled = !med.length;
    $("bunkeOppsett").textContent = `${med.length} elever, ${kall} kall i alt. Tomme sider og forsider sendes ikke.`;
  }
  const settBunkeTall = renderBunke;

  $("bunkeGrupper").addEventListener("input", e => {
    const t = e.target;
    const k = Number(t.dataset.gkand != null ? t.dataset.gkand : t.dataset.gnavn != null ? t.dataset.gnavn : t.dataset.gmed);
    if (!grupper || !grupper[k]) return;
    if (t.dataset.gkand != null) grupper[k].kand = Math.max(1, Math.min(200, Math.round(num(t.value)) || 1));
    else if (t.dataset.gnavn != null) grupper[k].navn = t.value.slice(0, 60);
    else if (t.dataset.gmed != null) { grupper[k].med = t.checked; renderBunke(); }
    if (t.dataset.gmed == null) $("bunkeOppsett").textContent = $("bunkeOppsett").textContent;
  });

  function byggGrupper(klass, fra) {
    const ut = [];
    for (let i = 0; i < bunke.length; i++) {
      if (blanke[i]) continue;
      const erForside = klass && klass[i] && klass[i].type === "forside";
      if (erForside || !ut.length) {
        ut.push({ kand: fra + ut.length, navn: (klass && klass[i] && klass[i].navn) || "", sider: [], forside: erForside ? i : null, med: true });
        if (erForside) continue;
      }
      ut[ut.length - 1].sider.push(i);
    }
    return ut.filter(g => g.sider.length);
  }

  $("bunkeFast").onclick = () => {
    if (!bunke) return;
    const per = Math.max(1, Math.round(num($("bunkeSider").value)) || 1);
    const fra = Math.max(1, Math.round(num($("bunkeFra").value)) || 1);
    const brukte = bunke.map((_, i) => i).filter(i => !blanke[i]);
    grupper = [];
    for (let i = 0; i < brukte.length; i += per) grupper.push({ kand: fra + grupper.length, navn: "", sider: brukte.slice(i, i + per), forside: null, med: true });
    renderBunke();
    msg("msgBunke", `Delte bunken i ${grupper.length} elever etter ${per} sider hver, tomme sider holdt utenfor. Kontroller tabellen.`, "");
  };

  $("bunkeAnalyser").onclick = async () => {
    if (!bunke || !sample) return;
    const fra = Math.max(1, Math.round(num($("bunkeFra").value)) || 1);
    retteCtl = new AbortController();
    $("bunkeStop").hidden = false; $("bunkeAnalyser").disabled = true; $("bunkeFast").disabled = true;
    const aktuelle = bunke.map((_, i) => i).filter(i => !blanke[i]);
    const puljer = [];
    for (let i = 0; i < aktuelle.length; i += 5) puljer.push(aktuelle.slice(i, i + 5));
    const klass = [];
    let ferdig = 0, feilet = 0;
    try {
      await kjorIPuljer(puljer, 3, async pulje => {
        const bilder = [];
        for (const i of pulje) bilder.push(await tegnBilde(bunke[i], 700));
        try {
          const svar = await medTidsgrense(signal => sample.json(`Du ser ${pulje.length} sider fra en skannet bunke med elevbesvarelser fra en matematikkprøve, i rekkefølge. Sidene har numrene ${pulje.map(i => i + 1).join(", ")}.
For hver side, avgjør hva slags side det er:
- "forside": et omslag eller en førsteside med felt for navn, klasse eller kandidatnummer, og ingen oppgaver som skal rettes.
- "oppgave": en side med oppgaver eller elevens besvarelse.
- "blank": siden er tom eller har bare en overskrift eller et sidetall.
Svar kun med JSON: {"sider":[{"nr":${pulje[0] + 1},"type":"forside","navn":"Kari Nordmann","kandidat":"3"}]}
Regler:
- nr: sidetallet fra listen over, ikke din egen telling.
- navn og kandidat: bare for forsider, og bare det som faktisk er skrevet der. Finner du ikke navnet, skriv tom streng. Ikke gjett.
- Bruk "forside" bare når siden tydelig er et omslag. En oppgaveside med navn øverst er en oppgaveside.`,
            { signal, cache: false, modelTier: "default", images: bilder }), 180000, retteCtl.signal);
          for (const x of (svar && Array.isArray(svar.sider) ? svar.sider : [])) {
            const i = Math.round(num(x && x.nr)) - 1;
            if (!(i >= 0 && i < bunke.length)) continue;
            klass[i] = { type: ["forside", "oppgave", "blank"].includes(x.type) ? x.type : "oppgave", navn: String(x.navn || "").slice(0, 60), kand: String(x.kandidat || "").slice(0, 12) };
          }
        } catch (x) { if (x && x.code === "cancelled") throw x; feilet++; }
        ferdig += pulje.length;
        msg("msgBunke", `Ser etter forsider og navn … ${ferdig} av ${aktuelle.length} sider.`);
      });
    } catch (x) {
      $("bunkeStop").hidden = true; $("bunkeAnalyser").disabled = false; $("bunkeFast").disabled = false; retteCtl = null;
      msg("msgBunke", x && x.code === "cancelled" ? "Stoppet." : aiErr(x && x.code, x && x.message), "err");
      return;
    }
    $("bunkeStop").hidden = true; $("bunkeAnalyser").disabled = false; $("bunkeFast").disabled = false; retteCtl = null;
    for (let i = 0; i < bunke.length; i++) if (klass[i] && klass[i].type === "blank") blanke[i] = true;
    grupper = byggGrupper(klass, fra);
    renderBunke();
    const forsider = klass.filter(x => x && x.type === "forside").length;
    const navn = grupper.filter(g => g.navn).length;
    msg("msgBunke", !forsider
      ? `Fant ingen forsider.${feilet ? ` ${feilet} ${feilet === 1 ? "pulje" : "puljer"} feilet underveis, så gjennomsynet er ufullstendig. Prøv igjen.` : ""} Du kan dele bunken etter fast sidetall i stedet, eller rette tabellen under for hånd.`
      : `Fant ${forsider} forsider og ${navn} navn, og delte bunken i ${grupper.length} elever.${feilet ? ` ${feilet} puljer feilet og kan mangle.` : ""} Kontroller tabellen før du starter.`, forsider ? "ok" : "err");
  };

  $("bunkeStart").onclick = async () => {
    if (!bunke || !grupper || !sample) return;
    const med = grupper.filter(g => g.med);
    if (!med.length) return;
    const hopp = $("bunkeHopp").checked;
    const data = state.retting[retteKlasse] || {};
    const kø = med.filter(g => !(hopp && data[g.kand] && (bunkeDel === 2 ? data[g.kand].lest2 : data[g.kand].lest1)));
    if (!kø.length) { msg("msgBunke", "Alle de valgte kandidatene er alt lest. Fjern avkrysningen for å lese dem om igjen.", ""); return; }
    retteCtl = new AbortController();
    $("bunkeStop").hidden = false; $("bunkeStart").disabled = true;
    let ferdig = 0, flagg = 0;
    const feil = [];
    try {
      await kjorIPuljer(kø, 3, async g => {
        try {
          const bilder = await hentBilder(g.sider.map(i => bunke[i]));
          const us = await lesKandidat(g.kand, bilder, bunkeMaks, () => { }, bunkeDel);
          await lagreSider(retteKlasse, g.kand, bunkeDel, bilder);
          const r = rettingFor(retteKlasse, g.kand);
          if (g.navn) r.navn = g.navn;
          if (us) flagg++;
        } catch (x) {
          if (x && x.code === "cancelled") throw x;
          feil.push(`${g.kand} (${aiErr(x && x.code, x && x.message)})`);
        }
        ferdig++;
        msg("msgBunke", `Retter … ${ferdig} av ${kø.length} ferdig.${feil.length ? ` ${feil.length} feilet.` : ""} Du kan la fanen stå åpen og komme tilbake.`);
        retteKand = g.kand; renderRetting(); persist();
      });
    } catch (x) {
      $("bunkeStop").hidden = true; $("bunkeStart").disabled = false; retteCtl = null;
      renderRetting(); persist();
      msg("msgBunke", `Stoppet. ${ferdig} av ${kø.length} ble rettet, og de er beholdt. Start på nytt med «hopp over» for å ta resten.`, "err");
      return;
    }
    $("bunkeStop").hidden = true; $("bunkeStart").disabled = false; retteCtl = null;
    renderRetting(); persist();
    msg("msgBunke", `Rettet ${ferdig - feil.length} av ${kø.length} elever.${flagg ? ` ${flagg} har oppgaver modellen er usikker på.` : ""}`
      + (feil.length ? ` Disse feilet: ${feil.join(", ")}. Start på nytt med «hopp over» for å ta bare dem.` : "")
      + " Gå gjennom hver kandidat over og godkjenn.", feil.length ? "err" : "ok");
  };
  $("bunkeStop").onclick = () => retteCtl && retteCtl.abort();

  /* ----- lese poeng tilbake fra et utfylt retteskjema ----- */
  function regnearkCeller(xml, delte) {
    const doc = new DOMParser().parseFromString(xml, "application/xml"), ut = new Map();
    for (const c of doc.getElementsByTagName("c")) {
      const ref = c.getAttribute("r"); if (!ref) continue;
      const v = c.getElementsByTagName("v")[0], f = c.getElementsByTagName("f")[0], t = c.getAttribute("t");
      const vTekst = v ? v.textContent : "";          // en formel uten regnet verdi har ofte en tom <v>
      let verdi;
      if (t === "inlineStr") { const it = c.getElementsByTagName("t")[0]; verdi = it ? it.textContent : ""; }
      else if (vTekst !== "") verdi = t === "s" ? (delte[Number(vTekst)] || "") : vTekst;
      else if (f) verdi = { formel: f.textContent || "" };
      if (verdi !== undefined) ut.set(ref, verdi);
    }
    return ut;
  }
  const kolBokstav = n => { let s2 = ""; while (n > 0) { const m = (n - 1) % 26; s2 = String.fromCharCode(65 + m) + s2; n = (n - m - 1) / 26; } return s2; };

  $("lesArk").onchange = async e => {
    const fil = e.target.files[0]; e.target.value = ""; if (!fil) return;
    try {
      msg("msgArk", "Leser regnearket …");
      const filer = await pakkUt(await fil.arrayBuffer(), /^xl\//);
      const td = new TextDecoder();
      const wb = filer.get("xl/workbook.xml"), rels = filer.get("xl/_rels/workbook.xml.rels");
      if (!wb || !rels) throw new Error("ikke xlsx");
      const wbDoc = new DOMParser().parseFromString(td.decode(wb), "application/xml");
      const relDoc = new DOMParser().parseFromString(td.decode(rels), "application/xml");
      const mål = new Map();
      for (const r of relDoc.getElementsByTagName("Relationship")) {
        const t = String(r.getAttribute("Target") || "");            // kan være både xl/... og /xl/...
        mål.set(r.getAttribute("Id"), t.startsWith("/") ? t.slice(1) : "xl/" + t.replace(/^\.\//, ""));
      }
      const ark = new Map();
      for (const sh of wbDoc.getElementsByTagName("sheet")) {
        const id = sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || sh.getAttribute("r:id");
        const sti = mål.get(id);
        if (sti && filer.get(sti)) ark.set(sh.getAttribute("name"), td.decode(filer.get(sti)));
      }
      const delteXml = filer.get("xl/sharedStrings.xml");
      const delte = delteXml ? [...new DOMParser().parseFromString(td.decode(delteXml), "application/xml").getElementsByTagName("si")].map(si => [...si.getElementsByTagName("t")].map(t => t.textContent).join("")) : [];
      if (!ark.has("Oppsett")) throw new Error("mangler Oppsett");

      const oppsett = regnearkCeller(ark.get("Oppsett"), delte);
      const kolonner = [];                                   // kolonne i arket -> oppgave
      for (let c = 3; c <= 400; c++) {
        const nr = oppsett.get(kolBokstav(c) + "1"), del = oppsett.get(kolBokstav(c) + "2");
        if (nr === undefined || typeof nr === "object") break;
        const d = Number(del) === 2 ? 2 : 1;
        const o = state.test.oppgaver.find(x => x.del === d && x.nr.trim().toLowerCase() === String(nr).trim().toLowerCase());
        kolonner.push({ c, o });
      }
      if (!kolonner.filter(k => k.o).length) throw new Error("fant ingen oppgaver som passer");

      const klasse = state.klasser.find(k => k.id === retteKlasse);
      const arkNavn = [...ark.keys()].find(n => klasse && n.trim().toLowerCase() === klasse.navn.trim().toLowerCase()) || [...ark.keys()].find(n => !["Oppsett", "Statistikk", "Egenvurdering"].includes(n) && !n.startsWith("Elevark"));
      if (!arkNavn) throw new Error("fant ikke klassearket");
      const celler = regnearkCeller(ark.get(arkNavn), delte);

      let elever = 0, satt = 0, navn = 0;
      for (let rad = 5; rad < 5 + 200; rad++) {
        const kand = celler.get("A" + rad), elevnavn = celler.get("B" + rad);
        if (kand === undefined || typeof kand === "object") break;
        if (elevnavn === undefined || typeof elevnavn === "object" || !String(elevnavn).trim()) continue;
        const k = Math.round(num(kand)); if (!(k >= 1 && k <= 200)) continue;
        const r = rettingFor(retteKlasse, k);
        r.navn = String(elevnavn).slice(0, 60); navn++;
        for (const { c, o } of kolonner) {
          if (!o) continue;
          const v = celler.get(kolBokstav(c) + rad);
          if (v === undefined) continue;
          const p = typeof v === "object" ? num(o.maks) : num(v);       // urørt celle betyr full pott
          settFelt(r.poeng, o, Math.max(0, Math.min(num(o.maks), p))); satt++;
        }
        elever++;
      }
      renderRetting(); persist();
      msg("msgArk", elever ? `Leste ${elever} elever fra arket «${arkNavn}», ${navn} med navn og ${satt} poeng i alt. Kontroller en kandidat eller to, og husk at celler du aldri har rørt leses som full pott.`
        : `Fant ingen elevrader med navn i arket «${arkNavn}». Bare rader der navnefeltet er fylt ut, leses inn.`, elever ? "ok" : "err");
    } catch (x) {
      msg("msgArk", `Kunne ikke lese regnearket: ${(x && x.message) || x}. Det må være et retteskjema laget her, i xlsx-format, med arket Oppsett i behold.`, "err");
    }
  };

  /* ----- slå sammen de stegene man er ferdig med ----- */
  const FOLD = "retteskjema.foldet";
  function lesFoldet() { try { return new Set(JSON.parse(localStorage.getItem(FOLD)) || []); } catch (e) { return new Set(); } }
  function settSammendrag() {
    const T = state.test, ks = state.klasser.filter(k => k.navn.trim());
    const tekst = {
      1: T.navn || "Uten navn",
      2: `${T.tema.length} tema`,
      3: `${T.oppgaver.length} oppgaver, ${fmt(T.oppgaver.reduce((a, o) => a + num(o.maks), 0))} poeng`,
      4: ks.length ? ks.map(k => `${k.navn} (${k.antall})`).join(", ") : "ingen klasser",
      5: "elevfil",
      6: (() => { const d = state.retting[retteKlasse] || {}; const g = Object.values(d).filter(x => x.godkjent).length; return g ? `${g} kandidater godkjent` : "ingen rettet ennå"; })(),
    };
    document.querySelectorAll("[data-fold]").forEach(b2 => {
      const el = b2.parentNode.querySelector(".foldsum");
      if (el) el.textContent = tekst[b2.dataset.fold] || "";
    });
  }
  function settFolding() {
    const f = lesFoldet();
    document.querySelectorAll("[data-fold]").forEach(b2 => {
      const kort = b2.closest(".card"), lukket = f.has(b2.dataset.fold);
      kort.classList.toggle("lukket", lukket);
      b2.setAttribute("aria-expanded", String(!lukket));
    });
    settSammendrag();
  }
  document.addEventListener("click", e => {
    const b2 = e.target.closest("[data-fold]"); if (!b2) return;
    const f = lesFoldet();
    if (f.has(b2.dataset.fold)) f.delete(b2.dataset.fold); else f.add(b2.dataset.fold);
    try { localStorage.setItem(FOLD, JSON.stringify([...f])); } catch (err) { }
    settFolding();
  });

  /* ---------- start ---------- */
  renderAll();
  settFolding();
  use("downloads").then(d => { downloads = d; });
  settTjenesteFelt();
  $("tjenesteKnapp").onclick = koble;
  if (iClaude) use("sample").then(s => { sample = s; settAiStatus(); if (s && !state.test.oppgaver.length) renderTasks(); renderLos(); renderRetting(); });
  else {
    const t = lesTjeneste();
    if (t) sample = lagProxySample(t.url, t.passord);
    settAiStatus(); renderLos(); renderRetting();
  }
  initDb();
})();
