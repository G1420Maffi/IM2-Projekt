const API_ADRESSE =
  "https://daten.stadt.sg.ch/api/explore/v2.1/catalog/datasets/fussganger-stgaller-innenstadt-vadianstrasse/records";
const API_DATENSATZ_GRENZE = 20;
const ERSATZ_ECHTER_WERT = 95;
const MAXIMALE_SPIELER = 5;
const ENTHUELLUNG_DAUER = 2200;
const REDUZIERTE_ENTHUELLUNG_DAUER = 80;

const LOTTIE_PFADE = {
  trend: "assets/lottie/TREND.json?v=4",
  spieler: "assets/lottie/PLAYER.json?v=2",
  pokal: "assets/lottie/TROPHY.json?v=3"
};

const ansichten = {
  start: document.getElementById("startAnsicht"),
  schaetzung: document.getElementById("schaetzAnsicht"),
  laden: document.getElementById("ladeAnsicht"),
  ergebnis: document.getElementById("ergebnisAnsicht")
};

const knoepfe = {
  spielerOeffnen: document.getElementById("spielerOeffnenKnopf"),
  spielStarten: document.getElementById("spielStartenKnopf"),
  schaetzungSpeichern: document.getElementById("schaetzungSpeichernKnopf"),
  zuruecksetzen: document.getElementById("zuruecksetzenKnopf"),
  zurueckPfeil: document.getElementById("zurueckPfeilKnopf")
};

const symbole = {
  start: document.getElementById("startSymbol"),
  ergebnis: document.getElementById("ergebnisSymbol")
};

const schaetzElemente = {
  aktuellerSpieler: document.getElementById("aktuellerSpielerName"),
  fortschritt: document.getElementById("spielerFortschritt"),
  eingabe: document.getElementById("schaetzEingabe"),
  wert: document.getElementById("schaetzWert")
};

const ergebnisElemente = {
  echterWert: document.getElementById("echterWert"),
  schaetzungsListe: document.getElementById("schaetzungsListe"),
  rangliste: document.getElementById("rangliste")
};

const timerElemente = {
  stundenTimerWert: document.getElementById("stundenTimerWert")
};

let spieler = [];
let aktuellerSpielerIndex = 0;
let spielerEinrichtungGestartet = false;
let startAnimation = null;
let startAnimationsPfad = "";
let pokalAnimation = null;
let aktiveAnsicht = ansichten.start;
let ansichtsVerlauf = [];
let ergebnisAnfrageNummer = 0;

function aktualisiereZurueckPfeil() {
  knoepfe.zurueckPfeil.disabled =
    ansichtsVerlauf.length === 0 && !spielerEinrichtungGestartet && spieler.length === 0;
}

function zeigeNur(neueAnsicht, verlaufSpeichern = true) {
  if (neueAnsicht !== aktiveAnsicht && verlaufSpeichern && aktiveAnsicht !== ansichten.laden) {
    ansichtsVerlauf.push(aktiveAnsicht);
  }

  Object.values(ansichten).forEach((ansicht) => {
    ansicht.classList.toggle("versteckt", ansicht !== neueAnsicht);
  });

  aktiveAnsicht = neueAnsicht;
  aktualisiereZurueckPfeil();
}

function springeEineAnsichtZurueck() {
  if (aktiveAnsicht === ansichten.start && spieler.length > 0) {
    spieler.pop();
    aktualisiereSpielerKnopf();
    return;
  }

  if (aktiveAnsicht === ansichten.start && spielerEinrichtungGestartet) {
    spielerEinrichtungGestartet = false;
    aktualisiereSpielerKnopf();
    return;
  }

  const vorherigeAnsicht = ansichtsVerlauf.pop();

  if (!vorherigeAnsicht) return;

  if (aktiveAnsicht === ansichten.laden) {
    ergebnisAnfrageNummer++;
  }

  zeigeNur(vorherigeAnsicht, false);
}

function ladeLottie(container, pfad) {
  if (!window.lottie) return null;

  container.innerHTML = "";

  return window.lottie.loadAnimation({
    container,
    renderer: "svg",
    loop: true,
    autoplay: true,
    path: pfad
  });
}

function aktualisiereStartSymbol() {
  const pfad = spielerEinrichtungGestartet ? LOTTIE_PFADE.spieler : LOTTIE_PFADE.trend;
  const symbolKlasse = spielerEinrichtungGestartet
    ? "symbol-plakette spieler-lottie"
    : "symbol-plakette start-trend-plakette";

  symbole.start.className = symbolKlasse;

  if (startAnimation && startAnimationsPfad === pfad) return;

  if (startAnimation) {
    startAnimation.destroy();
  }

  startAnimationsPfad = pfad;
  startAnimation = ladeLottie(symbole.start, pfad);
}

function aktualisierePokalSymbol() {
  if (pokalAnimation) return;

  pokalAnimation = ladeLottie(symbole.ergebnis, LOTTIE_PFADE.pokal);
}

function formatiereZweistellig(zahl) {
  return String(zahl).padStart(2, "0");
}

function berechneMillisekundenBisZurVollenStunde() {
  const jetzt = new Date();
  const naechsteVolleStunde = new Date(jetzt);

  naechsteVolleStunde.setHours(jetzt.getHours() + 1, 0, 0, 0);

  return Math.max(0, naechsteVolleStunde - jetzt);
}

function aktualisiereStundenTimer() {
  const restMillisekunden = berechneMillisekundenBisZurVollenStunde();
  const restSekunden = Math.ceil(restMillisekunden / 1000);
  const minuten = Math.floor(restSekunden / 60);
  const sekunden = restSekunden % 60;

  timerElemente.stundenTimerWert.textContent =
    formatiereZweistellig(minuten) + ":" + formatiereZweistellig(sekunden);
}

function aktualisiereSpielerKnopf() {
  const naechsteSpielerNummer = Math.min(spieler.length + 1, MAXIMALE_SPIELER);
  const maximaleSpielerErreicht = spieler.length >= MAXIMALE_SPIELER;

  aktualisiereStartSymbol();

  knoepfe.spielerOeffnen.classList.toggle("spieler-knopf", spielerEinrichtungGestartet);
  knoepfe.spielerOeffnen.classList.toggle("gefuellt", maximaleSpielerErreicht);

  if (!spielerEinrichtungGestartet) {
    knoepfe.spielerOeffnen.textContent = "START";
    knoepfe.spielerOeffnen.disabled = false;
  } else if (maximaleSpielerErreicht) {
    knoepfe.spielerOeffnen.innerHTML = `
      <span class="spieler-platz-name">5 Spieler</span>
      <span class="spieler-platz-symbol">✓</span>
    `;
    knoepfe.spielerOeffnen.disabled = true;
  } else {
    knoepfe.spielerOeffnen.innerHTML = `
      <span class="spieler-platz-name">Spieler ${naechsteSpielerNummer}</span>
      <span class="spieler-platz-symbol">+</span>
    `;
    knoepfe.spielerOeffnen.disabled = false;
  }

  knoepfe.spielStarten.disabled = spieler.length === 0;
  knoepfe.spielStarten.classList.toggle("versteckt", !spielerEinrichtungGestartet);
  aktualisiereZurueckPfeil();
}

function spielerHinzufuegen() {
  if (spieler.length >= MAXIMALE_SPIELER) return;

  spieler.push({
    name: "Spieler " + (spieler.length + 1),
    schaetzung: null
  });

  aktualisiereSpielerKnopf();
}

function spielStarten() {
  if (spieler.length === 0) return;

  aktuellerSpielerIndex = 0;
  spieler = spieler.map((einzelnerSpieler) => ({ ...einzelnerSpieler, schaetzung: null }));
  zeigeSchaetzungFuerAktuellenSpieler();
  zeigeNur(ansichten.schaetzung);
}

function zeigeSchaetzungFuerAktuellenSpieler() {
  const einzelnerSpieler = spieler[aktuellerSpielerIndex];

  schaetzElemente.aktuellerSpieler.textContent = einzelnerSpieler.name + " ist dran";
  schaetzElemente.fortschritt.textContent =
    "Spieler " + (aktuellerSpielerIndex + 1) + " von " + spieler.length;
  schaetzElemente.eingabe.value = 250;
  schaetzElemente.wert.textContent = schaetzElemente.eingabe.value;
  schaetzElemente.eingabe.focus();
}

function schaetzungSpeichern() {
  const schaetzung = Number(schaetzElemente.eingabe.value);

  if (!Number.isFinite(schaetzung) || schaetzung < 0) {
    schaetzElemente.eingabe.focus();
    return;
  }

  spieler[aktuellerSpielerIndex].schaetzung = Math.round(schaetzung);
  aktuellerSpielerIndex++;

  if (aktuellerSpielerIndex < spieler.length) {
    zeigeSchaetzungFuerAktuellenSpieler();
    return;
  }

  ergebnisAufdecken();
}

function baueApiAdresse() {
  const adresse = new URL(API_ADRESSE);

  adresse.searchParams.set("order_by", "measured_at_new DESC");
  adresse.searchParams.set("limit", String(API_DATENSATZ_GRENZE));

  return adresse.toString();
}

function holeNeuestenGueltigenEchtenWert(datensaetze) {
  const gueltigerDatensatz = datensaetze.find((datensatz) =>
    Number.isFinite(Number(datensatz?.summe))
  );

  return gueltigerDatensatz ? Math.round(Number(gueltigerDatensatz.summe)) : null;
}

async function ergebnisAufdecken() {
  const anfrageNummer = ++ergebnisAnfrageNummer;

  zeigeNur(ansichten.laden);

  try {
    const antwort = await fetch(baueApiAdresse());
    if (!antwort.ok) throw new Error("API-Anfrage fehlgeschlagen");

    const daten = await antwort.json();
    const echterWert = holeNeuestenGueltigenEchtenWert(daten.results ?? []);

    if (anfrageNummer !== ergebnisAnfrageNummer || aktiveAnsicht !== ansichten.laden) return;

    starteErgebnisEnthuellung(echterWert ?? ERSATZ_ECHTER_WERT);
  } catch (fehler) {
    console.warn(fehler);
    if (anfrageNummer !== ergebnisAnfrageNummer || aktiveAnsicht !== ansichten.laden) return;

    starteErgebnisEnthuellung(ERSATZ_ECHTER_WERT);
  }
}

function easeOutCubic(fortschritt) {
  return 1 - Math.pow(1 - fortschritt, 3);
}

function bewegungReduziertGewuenscht() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function berechneRangfolge(wert) {
  return spieler
    .map((einzelnerSpieler) => ({
      ...einzelnerSpieler,
      abweichung: Math.abs(einzelnerSpieler.schaetzung - wert)
    }))
    .sort((a, b) => a.abweichung - b.abweichung);
}

function bereiteErgebnisAnsichtVor() {
  ergebnisElemente.echterWert.textContent = "???";
  ergebnisElemente.schaetzungsListe.innerHTML = "";
  ergebnisElemente.rangliste.innerHTML = "";

  knoepfe.zuruecksetzen.disabled = true;
  knoepfe.zuruecksetzen.classList.remove("sichtbar");

  spieler.forEach((einzelnerSpieler) => {
    const karte = document.createElement("div");
    const name = document.createElement("strong");
    const schaetzung = document.createElement("span");
    const abweichung = document.createElement("span");

    karte.className = "schaetzungs-karte";
    karte.dataset.spielerName = einzelnerSpieler.name;

    name.textContent = einzelnerSpieler.name;
    schaetzung.textContent = einzelnerSpieler.schaetzung;
    abweichung.textContent = "Abweichung: ?";

    karte.append(name, schaetzung, abweichung);
    ergebnisElemente.schaetzungsListe.appendChild(karte);
  });

  zeigeNur(ansichten.ergebnis);
}

function aktualisiereLiveFuehrung(aktuellerWert) {
  const rangfolge = berechneRangfolge(aktuellerWert);
  const fuehrenderSpieler = rangfolge[0];

  ergebnisElemente.schaetzungsListe.querySelectorAll(".schaetzungs-karte").forEach((karte) => {
    const kartenName = karte.dataset.spielerName;
    const spielerDaten = rangfolge.find((einzelnerSpieler) => einzelnerSpieler.name === kartenName);
    const abweichungText = karte.querySelector("span:last-child");

    karte.classList.toggle("liegt-vorne", spielerDaten?.name === fuehrenderSpieler?.name);

    if (abweichungText && spielerDaten) {
      abweichungText.textContent = "Abweichung: " + spielerDaten.abweichung;
    }
  });
}

function starteErgebnisEnthuellung(echterWert) {
  const dauer = bewegungReduziertGewuenscht()
    ? REDUZIERTE_ENTHUELLUNG_DAUER
    : ENTHUELLUNG_DAUER;
  const startZeit = performance.now();

  bereiteErgebnisAnsichtVor();

  function animiere(zeitpunkt) {
    const roherFortschritt = Math.min((zeitpunkt - startZeit) / dauer, 1);
    const fortschritt = easeOutCubic(roherFortschritt);
    const aktuellerWert = Math.round(echterWert * fortschritt);

    ergebnisElemente.echterWert.textContent = aktuellerWert;
    aktualisiereLiveFuehrung(aktuellerWert);

    if (roherFortschritt < 1) {
      requestAnimationFrame(animiere);
      return;
    }

    ergebnisFinalAnzeigen(echterWert);
  }

  requestAnimationFrame(animiere);
}

function ergebnisFinalAnzeigen(echterWert) {
  const rangfolge = berechneRangfolge(echterWert);

  ergebnisElemente.echterWert.textContent = echterWert;
  aktualisiereLiveFuehrung(echterWert);
  ranglisteAnzeigen(rangfolge);
  knoepfe.zuruecksetzen.disabled = false;
  knoepfe.zuruecksetzen.classList.add("sichtbar");
}

function ranglisteAnzeigen(rangfolge) {
  ergebnisElemente.rangliste.innerHTML = "";

  rangfolge.forEach((einzelnerSpieler, index) => {
    const eintrag = document.createElement("div");
    const nummer = document.createElement("span");
    const hauptteil = document.createElement("span");
    const name = document.createElement("strong");
    const schaetzung = document.createElement("span");
    const abweichung = document.createElement("span");
    const abweichungBeschriftung = document.createElement("span");
    const abweichungWert = document.createElement("strong");

    eintrag.className = "ranglisten-eintrag";
    nummer.className = "rang-nummer";
    hauptteil.className = "rang-hauptteil";
    abweichung.className = "rang-abweichung";

    nummer.textContent = index + 1;
    name.textContent = einzelnerSpieler.name;
    schaetzung.textContent = "Schätzung: " + einzelnerSpieler.schaetzung;
    abweichungBeschriftung.textContent = "Abweichung";
    abweichungWert.textContent = einzelnerSpieler.abweichung;

    hauptteil.append(name, schaetzung);
    abweichung.append(abweichungBeschriftung, abweichungWert);
    eintrag.append(nummer, hauptteil, abweichung);
    ergebnisElemente.rangliste.appendChild(eintrag);
  });
}

function spielZuruecksetzen() {
  spieler = [];
  aktuellerSpielerIndex = 0;
  spielerEinrichtungGestartet = false;
  ansichtsVerlauf = [];
  ergebnisAnfrageNummer++;
  schaetzElemente.eingabe.value = 250;
  schaetzElemente.wert.textContent = 250;
  aktualisiereSpielerKnopf();
  zeigeNur(ansichten.start, false);
}

knoepfe.spielerOeffnen.addEventListener("click", () => {
  if (!spielerEinrichtungGestartet) {
    spielerEinrichtungGestartet = true;
    aktualisiereSpielerKnopf();
    return;
  }

  spielerHinzufuegen();
});

knoepfe.spielStarten.addEventListener("click", spielStarten);
knoepfe.schaetzungSpeichern.addEventListener("click", schaetzungSpeichern);
knoepfe.zuruecksetzen.addEventListener("click", spielZuruecksetzen);
knoepfe.zurueckPfeil.addEventListener("click", springeEineAnsichtZurueck);

schaetzElemente.eingabe.addEventListener("input", () => {
  schaetzElemente.wert.textContent = schaetzElemente.eingabe.value;
});

schaetzElemente.eingabe.addEventListener("keydown", (ereignis) => {
  if (ereignis.key === "Enter") schaetzungSpeichern();
});

aktualisierePokalSymbol();
aktualisiereSpielerKnopf();
aktualisiereZurueckPfeil();
aktualisiereStundenTimer();
setInterval(aktualisiereStundenTimer, 1000);
