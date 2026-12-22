const evaTranslations = {
  "Opýtaj sa Evy": ["Zeptej se Evy", "Ask Eva", "Zapytaj Evę", "Kérdezd Évát"],
  "Zatiaľ ti pomôžem s orientáciou a vyhľadávaním v aplikácii.": ["Pomůžu ti s orientací a vyhledáváním v aplikaci.", "I can help you find your way around the app and search.", "Pomogę Ci poruszać się po aplikacji i korzystać z wyszukiwarki.", "Segítek eligazodni és keresni az alkalmazásban."],
  "Otázka pre Evu": ["Otázka pro Evu", "Question for Eva", "Pytanie do Evy", "Kérdés Évához"],
  "Kam na výlet alebo podujatie?": ["Kam na výlet nebo na akci?", "Where can I go for a trip or an event?", "Dokąd na wycieczkę lub wydarzenie?", "Hová menjek kirándulni vagy programra?"],
  "Odoslať": ["Odeslat", "Send", "Wyślij", "Küldés"],
  "Ty": ["Ty", "You", "Ty", "Te"],
  "Môžem vyhľadať dostupné podujatia do {radius} km. Na vyhľadanie potrebujem tvoju polohu.": ["Mohu vyhledat akce do {radius} km. Potřebuji k tomu tvoji polohu.", "I can find events within {radius} km. I’ll need your location to search.", "Mogę wyszukać wydarzenia w promieniu {radius} km. Potrzebuję Twojej lokalizacji.", "{radius} km-es körzetben kereshetek programokat. Ehhez szükségem van a tartózkodási helyedre."],
  "Vyhľadať podujatia v okolí": ["Vyhledat akce v okolí", "Find nearby events", "Znajdź wydarzenia w okolicy", "Közeli programok keresése"],
  "Obľúbené kategórie nájdeš v časti Uložené.": ["Oblíbené kategorie najdeš v části Uložené.", "You’ll find your favorite categories in Saved.", "Ulubione kategorie znajdziesz w sekcji Zapisane.", "A kedvenc kategóriáidat a Mentett elemek között találod."],
  "Otvoriť uložené": ["Otevřít uložené", "Open saved items", "Otwórz zapisane", "Mentett elemek megnyitása"],
  "Skúsime vyhľadávanie na našom webe podľa tvojej otázky.": ["Zkusíme vyhledat odpověď na našem webu.", "Let’s search our website for your question.", "Spróbujmy wyszukać odpowiedź na naszej stronie.", "Keressünk választ a kérdésedre a weboldalunkon."],
  "Vyhľadať na webe": ["Vyhledat na webu", "Search the website", "Szukaj na stronie", "Keresés a weboldalon"],
  "Zatiaľ viem pomôcť s podujatiami v okolí, vyhľadávaním výletov a uloženými kategóriami. Čo z toho potrebuješ?": ["Pomůžu ti najít akce v okolí, výlety nebo uložené kategorie. Co hledáš?", "I can help with nearby events, trips, and saved categories. What are you looking for?", "Mogę pomóc znaleźć wydarzenia w okolicy, wycieczki lub zapisane kategorie. Czego szukasz?", "Segíthetek közeli programokat, kirándulásokat vagy mentett kategóriákat keresni. Mit keresel?"],
  "Kam dnes spolu vyrazíme?": ["Kam dnes spolu vyrazíme?", "Where shall we go today?", "Dokąd dziś wyruszymy?", "Hová induljunk ma?"],
  "🔊 Vypočuj si Evu": ["🔊 Poslechni si Evu", "🔊 Listen to Eva", "🔊 Posłuchaj Evy", "🔊 Hallgasd meg Évát"],
  "Prehrávanie zastavené.": ["Přehrávání zastaveno.", "Playback stopped.", "Odtwarzanie zatrzymane.", "A lejátszás leállt."],
  "Eva ťa víta…": ["Eva tě vítá…", "Eva welcomes you…", "Eva Cię wita…", "Éva üdvözöl…"],
  "⏹ Zastaviť hlas Evy": ["⏹ Zastavit hlas Evy", "⏹ Stop Eva’s voice", "⏹ Zatrzymaj głos Evy", "⏹ Éva hangjának leállítása"],
  "Nahrávka Evy zatiaľ nie je dostupná.": ["Nahrávka Evy zatím není dostupná.", "Eva’s recording is currently unavailable.", "Nagranie Evy jest obecnie niedostępne.", "Éva felvétele jelenleg nem érhető el."],
  "Našla som miesto {place}.": ["Našla jsem místo {place}.", "I found {place}.", "Znalazłam miejsce {place}.", "Megtaláltam ezt a helyet: {place}."],
  "Otvoriť výlet": ["Otevřít výlet", "View destination", "Zobacz miejsce", "Úti cél megnyitása"],
};

function evaText(message) {
  const locale = document.documentElement.lang;
  const index = ["cs", "en", "pl", "hu"].indexOf(locale);
  return evaTranslations[message]?.[index] ?? message;
}

const evaNormalize = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const evaWebSearch = document.getElementById("hlavny-vyhladavac");
(() => {
  const b = document.getElementById("eva-talk"),
    photo = document.getElementById("eva-photo-talk"),
    status = document.getElementById("eva-voice-status"),
    audio = document.getElementById("eva-audio");
  photo.insertAdjacentElement("afterend", audio);
  function reset() {
    b.textContent = evaText("🔊 Vypočuj si Evu");
    audio.hidden = true;
    audio.style.display = "none";
    photo.style.display = "";
  }
  function speak() {
    status.hidden = false;
    if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      reset();
      status.textContent = evaText("Prehrávanie zastavené.");
      return;
    }
    audio.hidden = false;
    audio.style.display = "block";
    photo.style.display = "none";
    status.textContent = evaText("Eva ťa víta…");
    b.textContent = evaText("⏹ Zastaviť hlas Evy");
    audio.play().catch(() => {
      reset();
      status.textContent = evaText("Nahrávka Evy zatiaľ nie je dostupná.");
    });
  }
  audio.addEventListener("ended", () => {
    reset();
    status.hidden = true;
  });
  audio.addEventListener("error", () => {
    reset();
    status.hidden = false;
    status.textContent = evaText("Nahrávka Evy zatiaľ nie je dostupná.");
  });
  b.addEventListener("click", speak);
  photo.addEventListener("click", speak);
})();
(() => {
  const video = document.getElementById("eva-audio"),
    talk = document.getElementById("eva-talk");
  const panel = document.createElement("section");
  panel.style.cssText =
    "margin:12px 0;padding:12px;border:1px solid #bba66a;border-radius:16px";
  panel.innerHTML =
    '<strong>Opýtaj sa Evy</strong><p style="font-size:12px">Zatiaľ ti pomôžem s orientáciou a vyhľadávaním v aplikácii.</p><div id="eva-log" role="log" aria-live="polite" style="max-height:240px;overflow:auto"></div><form id="eva-form"><input id="eva-question" aria-label="Otázka pre Evu" placeholder="Kam na výlet alebo podujatie?" required style="width:100%;box-sizing:border-box"><button type="submit">Odoslať</button></form>';
  talk.insertAdjacentElement("afterend", panel);
  const log = panel.querySelector("#eva-log"),
    q = panel.querySelector("#eva-question");
  document.addEventListener("DOMContentLoaded", () => {
    panel.querySelector("strong").textContent = evaText("Opýtaj sa Evy");
    panel.querySelector("p").textContent = evaText("Zatiaľ ti pomôžem s orientáciou a vyhľadávaním v aplikácii.");
    q.setAttribute("aria-label", evaText("Otázka pre Evu"));
    q.placeholder = evaText("Kam na výlet alebo podujatie?");
    panel.querySelector('button[type="submit"]').textContent = evaText("Odoslať");
  });
  let intent = "",
    radius = 50,
    category = null;
  function line(who, msg) {
    const p = document.createElement("p");
    p.style.cssText =
      "padding:9px;border-radius:10px;background:rgba(128,128,128,.12);overflow-wrap:anywhere";
    p.textContent = who + ": " + msg;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  function action(label, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = fn;
    log.append(b);
    log.scrollTop = log.scrollHeight;
  }
  function offerSearch(raw, destination = false) {
    action(evaText(destination ? "Otvoriť výlet" : "Vyhľadať na webe"), () => {
      if (evaWebSearch) {
        if (destination) document.getElementById("search-country").value = "all";
        document.getElementById("search-what").value = raw;
        evaWebSearch.querySelector(".search-buttons button").click();
        return;
      }
      location.href =
        "../hladat.html?" +
        new URLSearchParams({ country: destination ? "all" : country, what: raw, fromapp: "search", lang: document.documentElement.lang }) +
        "#hlavny-vyhladavac";
    });
  }
  function answer(raw) {
    line(evaText("Ty"), raw);
    const destinations = findTripDestinations(raw);
    if (destinations.length === 1) {
      const [, name] = destinations[0];
      intent = "search";
      line("Eva", evaText("Našla som miesto {place}.").replace("{place}", () => name));
      offerSearch(name, true);
      return;
    }
    const s = evaNormalize(raw);
    const km = s.match(/\b(10|25|50|100)\s*km/);
    if (km) radius = Number(km[1]);
    const cats = [
      [/koncert|concert|hudb|music|muzyk|festival|festiwal|fesztival/, "music", "hudb"],
      [/sport|futbal|football|pilka|foci/, "sport", "sport"],
      [/moto/, "moto", "moto"],
      [/det|rodin|family|rodzin|csalad/, "family", "rodin"],
      [/trh|jarm|fair|vasar/, "fair", "trh"],
      [/kultur|cultur|divadl|theat|teatr|szinhaz/, "culture", "kultur"],
      [/gastro|jedl|food|kulin|gasztro/, "food", "gastro"],
    ];
    const cat = cats.find((x) => x[0].test(s));
    if (cat) category = cat;
    if (
      /podujat|akci|akce|event|wydarzen|program|rendezveny|koncert|concert|festival|festiwal|fesztival|okol|bliz|nearby|kozel|\bkm\b/.test(s) ||
      (intent === "near" && cat)
    ) {
      intent = "near";
      line(
        "Eva",
        evaText("Môžem vyhľadať dostupné podujatia do {radius} km. Na vyhľadanie potrebujem tvoju polohu.").replace("{radius}", radius),
      );
      action(evaText("Vyhľadať podujatia v okolí"), () => {
        if (evaWebSearch) {
          document.getElementById("search-radius").value = String(radius);
          document.getElementById("search-what").value = "";
          document.querySelector('[data-event-type="' + (category?.[1] ?? "all") + '"]')?.click();
          document.getElementById("nearby-events").click();
          return;
        }
        nearRadius.value = String(radius);
        const opt = category && [...kind.options].find((o) =>
          o.value.split("|").includes(category[2]),
        );
        kind.value = opt ? opt.value : "all";
        nearbyButton.click();
        document
          .getElementById("near-panel")
          .scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (/uloz|oblub|saved|favorite|ulubion|zapisan|mentett|kedvenc/.test(s)) {
      line("Eva", evaText("Obľúbené kategórie nájdeš v časti Uložené."));
      action(evaText("Otvoriť uložené"), () =>
        evaWebSearch
          ? (location.hash = "moje-vylety")
          : document
              .getElementById("saved")
              .scrollIntoView({ behavior: "smooth" }),
      );
      return;
    }
    if (
      /vylet|trip|hiking|wyciecz|kirandul|tura|hrad|castle|zamek|varak|turist|cykl|zoo|prirod|det|rodin|ubyt|hlad|kde|map|terkep/.test(s)
    ) {
      intent = "search";
      line("Eva", evaText("Skúsime vyhľadávanie na našom webe podľa tvojej otázky."));
      offerSearch(raw);
      return;
    }
    line(
      "Eva",
      evaText("Zatiaľ viem pomôcť s podujatiami v okolí, vyhľadávaním výletov a uloženými kategóriami. Čo z toho potrebuješ?"),
    );
    offerSearch(raw);
  }
  panel.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const raw = q.value.trim();
    if (raw) {
      q.value = "";
      answer(raw);
    }
  };
  video.addEventListener("ended", () => {
    if (!log.children.length) line("Eva", evaText("Kam dnes spolu vyrazíme?"));
    panel.scrollIntoView({ behavior: "smooth" });
  });
})();
