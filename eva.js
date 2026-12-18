const evaNormalize = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const evaWebSearch = document.getElementById("hlavny-vyhladavac");
if (evaWebSearch) window.addEventListener("DOMContentLoaded", () => {
  const p = new URLSearchParams(location.search);
  const country = p.get("evaCountry");
  if (!["sk", "cz"].includes(country)) return;
  const select = document.getElementById("qp-country"), type = document.getElementById("qp-type");
  if (!select || !type) return;
  select.value = country;
  type.value = [...type.options].some(o => o.value === p.get("evaType")) ? p.get("evaType") : "";
  document.getElementById("qp-find")?.click();
});
(() => {
  const b = document.getElementById("eva-talk"),
    photo = document.getElementById("eva-photo-talk"),
    status = document.getElementById("eva-voice-status"),
    audio = document.getElementById("eva-audio");
  photo.insertAdjacentElement("afterend", audio);
  function reset() {
    b.textContent = "🔊 Vypočuj si Evu";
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
      status.textContent = "Prehrávanie zastavené.";
      return;
    }
    audio.hidden = false;
    audio.style.display = "block";
    photo.style.display = "none";
    status.textContent = "Eva ťa víta…";
    b.textContent = "⏹ Zastaviť hlas Evy";
    audio.play().catch(() => {
      reset();
      status.textContent = "Nahrávka Evy zatiaľ nie je dostupná.";
    });
  }
  audio.addEventListener("ended", () => {
    reset();
    status.hidden = true;
  });
  audio.addEventListener("error", () => {
    reset();
    status.hidden = false;
    status.textContent = "Nahrávka Evy zatiaľ nie je dostupná.";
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
  let intent = "",
    radius = 50,
    category = "all";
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
  function answer(raw) {
    line("Ty", raw);
    const s = evaNormalize(raw);
    const km = s.match(/\b(10|25|50|100)\s*km/);
    if (km) radius = Number(km[1]);
    const cats = [
      ["koncert|hudb|festival", "koncert"],
      ["sport|futbal", "sport"],
      ["moto", "moto"],
      ["det|rodin", "rodin"],
      ["trh|jarmok", "trh"],
      ["kultur|divadl", "kultur"],
      ["gastro|jedl", "gastro"],
    ];
    const cat = cats.find((x) => new RegExp(x[0]).test(s));
    if (cat) category = cat[1];
    if (
      /podujat|akci|koncert|festival|jarmok|trh|divadl/.test(s) ||
      (!/vylet|turist|cykl|hrad|prirod|liptov|adrspach/.test(s) && (/okol|bliz|\bkm\b/.test(s) || (intent === "near" && cat)))
    ) {
      intent = "near";
      line(
        "Eva",
        "Môžem vyhľadať dostupné podujatia do " +
          radius +
          " km. Na vyhľadanie potrebujem tvoju polohu.",
      );
      action("Vyhľadať podujatia v okolí", () => {
        if (evaWebSearch) {
          document.getElementById("search-radius").value = String(radius);
          document.getElementById("search-what").value = "";
          const categoryButton = [
            ...document.querySelectorAll("[data-event-type]"),
          ].find((button) =>
            evaNormalize(button.textContent).includes(category),
          );
          categoryButton?.click();
          document.getElementById("nearby-events").click();
          return;
        }
        nearRadius.value = String(radius);
        const opt = [...kind.options].find((o) =>
          evaNormalize(o.textContent).includes(category),
        );
        kind.value = opt ? opt.value : "all";
        nearbyButton.click();
        document
          .getElementById("near-panel")
          .scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (/uloz|oblub/.test(s)) {
      line("Eva", "Obľúbené kategórie nájdeš v časti Uložené.");
      action("Otvoriť uložené", () =>
        evaWebSearch
          ? (location.hash = "moje-vylety")
          : document
              .getElementById("saved")
              .scrollIntoView({ behavior: "smooth" }),
      );
      return;
    }
    if (/\b(prah[a-z]*|prazsk[a-z]*|petrin[a-z]*|karlov[a-z]* most|vysehrad[a-z]*)\b/.test(s)) {
      intent = "search";
      line("Eva", "Praha je nádherné mesto plné histórie! ❤️ Odporúčam ti Karlov most, Petřín s rozhľadňou, Pražský hrad, Staromestské námestie s orlojom a Vyšehrad. Chceš spoznávať historické pamiatky alebo si radšej užiť prechádzku v prírode?");
      return;
    }
    const regions = [
      [/liptov|ruzomber|revuc|plosk|choc/, "na Liptove", "trasy-4", "Lúčanský vodopád, Vlkolínec alebo Ploskú"],
      [/adrspach/, "v Adršpachu", "inspiracia-1", "Adršpašské skály"],
      [/vysok.*tatr|strbsk|vodopad skok/, "vo Vysokých Tatrách", "trasy-1", "Štrbské Pleso alebo Vodopád Skok"],
      [/slovensk.*raj/, "v Slovenskom raji", "trasy-2", "Suchú Belú alebo Prielom Hornádu"],
      [/cesk.*raj/, "v Českom raji", "trasy-3", "Prachovské skály alebo Hrubú Skálu"],
      [/moravsk.*kras|macocha/, "v Moravskom krase", "trasy-5", "priepasť Macocha alebo Punkevné jaskyne"],
      [/sumav|kubov.*hut/, "na Šumave", "trasy-6", "Kubovu Huť alebo Boubín"]
    ];
    const region = regions.find(r => r[0].test(s));
    const cz = /\b(cesk[a-z]*|cech[a-z]*|morav[a-z]*|czechia)\b/.test(s);
    const sk = /\b(slovensk[a-z]*|slovak[a-z]*)\b/.test(s);
    const countryCode = cz === sk ? "" : cz ? "cz" : "sk";
    if (region || countryCode || /vylet|hrad|turist|cykl|zoo|prirod|det|rodin|ubyt|hlad|kde|map|psom|kemp/.test(s)) {
      intent = "search";
      const type = /cykl/.test(s) ? "bike" : /psom|pes/.test(s) ? "dog" :
        /hrad|zamk/.test(s) ? "castle" : /vlak|zelezn/.test(s) ? "train" :
        /kupani|termal/.test(s) ? "bath" : /turist/.test(s) ? "walk" : "";
      const target = region ? region[2] : countryCode ? "rychly-planovac" :
        /cykl/.test(s) ? "cyklistika" : /psom|pes/.test(s) ? "turistika-so-psom" :
        /rodin|det|zoo/.test(s) ? "rodina" : /kemp/.test(s) ? "kemping" :
        /turist/.test(s) ? "turistika" : "inspiracia-vylety";
      const where = countryCode === "cz" ? "v Česku" : "na Slovensku";
      const tips = countryCode === "cz" ? "Adršpašské skály, Moravský kras alebo Šumavu" : "Liptov, Vysoké Tatry alebo Slovenský raj";
      line("Eva", region ? "Odporúčam ti " + region[3] + ". Pred cestou si over aktuálne podmienky." :
        countryCode === "cz" ? "V Česku je plno krásnych miest! Zaujímavá je Morava, Krkonoše, Český raj, Adršpašské skály, Šumava a veľa ďalších miest. Kam konkrétne by si chcel ísť?" :
        countryCode ? "Na výlet " + where + " ti odporúčam " + tips + ". Ďalšie tipy nájdeš v našom katalógu." :
        "Pozri si naše tipy na výlety a turistické miesta. Vyber si trasu podľa svojich možností.");
      action(region ? "Objaviť výlety " + region[1] : countryCode ? "Objaviť výlety " + where : "Zobraziť tipy na výlety", () => {
        if (evaWebSearch) {
          const el = document.getElementById(target);
          if (!el) return;
          if (el.tagName === "DETAILS") el.open = true;
          const details = el.querySelector(".region-panel");
          if (details) details.open = true;
          if (target === "rychly-planovac") {
            document.getElementById("qp-country").value = countryCode;
            document.getElementById("qp-type").value = type;
            document.getElementById("qp-find").click();
          }
          location.hash = target;
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          const params = target === "rychly-planovac" ? "?" + new URLSearchParams({evaCountry: countryCode, evaType: type}) : "";
          location.href = "../hladat.html" + params + "#" + target;
        }
      });
      return;
    }
    line(
      "Eva",
      "Zatiaľ viem pomôcť s podujatiami v okolí, vyhľadávaním výletov a uloženými kategóriami. Čo z toho potrebuješ?",
    );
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
    if (!log.children.length) line("Eva", "Kam dnes spolu vyrazíme?");
    panel.scrollIntoView({ behavior: "smooth" });
  });
})();
