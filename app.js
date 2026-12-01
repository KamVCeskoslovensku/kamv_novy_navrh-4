const SUPABASE_URL = 'https://ijctkszgvhinoubtbyfb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_behBeiZHFJxXRVL2L6VueQ_EFMm-5DY';
const SUPABASE_TABLE = 'events';
const SUPABASE_API = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`;
const SUPABASE_HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`
};
async function nacitajUdalosti() {
  const response = await fetch(
    'https://putac.sk/api/v1/events/?per_page=500'
  );

  if (!response.ok) {
    throw new Error('Nepodarilo sa načítať podujatia');
  }

  const data = await response.json();

  return (data.results || []).map(p => ({
    nazov: p.title,
    datum: p.start,
    mesto: p.city?.name || '',
    kategoria: p.category?.name || '',
    popis: p.description || '',
    obrazok: p.image || '',
    lat: p.location?.lat ?? null,
    lon: p.location?.lng ?? null,
    url: p.url,
    zdroj: 'Pútač.sk'
  }));
}
// Podujatia z Brna – ArcGIS
async function nacitajBrno() {
    const response = await fetch('https://services6.arcgis.com/fUWVlHWZNxUvTUh8/arcgis/rest/services/Events/FeatureServer/0/query?where=1%3D1&outFields=*&returnGeometry=false&f=json');
    const data = await response.json();
    return (data.features || []).map(p => ({
      nazov: p.attributes.name.replace(/&nbsp;/g, ' ').replace(/&#8211;/g, '–').replace(/&amp;/g, '&'),
      kategoria: p.attributes.categories || '',
      popis: (p.attributes.text || '').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      obrazok: p.attributes.first_image || '',
      datum: p.attributes.date_from ? new Date(p.attributes.date_from).toISOString() : null,
      mesto: 'Brno',
      lat: p.attributes.latitude,
      lon: p.attributes.longitude,
      url: p.attributes.url,
      zdroj: 'GoToBrno.cz'
}));
}
// Motoristické podujatia – Autoklub ČR
const MOTORSPORT_ZDROJ = 'https://www.autoklub.cz/205368-kalendar-automobiloveho-sportu-acr-2026/';
const motoristickePodujatia = [];
motoristickePodujatia.push({
  nazov: '🏁 Kalendár motoristických podujatí ČR – ročník 2026',
  kategoria: 'Motorizmus',
  url: MOTORSPORT_ZDROJ,
  zdroj: 'Autoklub ČR'
});
motoristickePodujatia.push({
  nazov: '🇸🇰 Kalendár motocyklových podujatí SMF – ročník 2026',
  kategoria: 'Motorizmus',
  url: 'https://www.smf.sk/kalendare-podujati-smf/',
  zdroj: 'Slovenská motocyklová federácia'
});

const smfPodujatia = [
  { datum: '2026-03-21', nazov: 'Enduro Cup Stred', mesto: 'Brezno – BMT' },
  { datum: '2026-03-28', nazov: 'MM SR – skrátené enduro', mesto: 'Družstevná pri Hornáde' },
  { datum: '2026-04-03', nazov: 'M SR šprint – POWER FEST', mesto: 'Slovakia Ring' },
  { datum: '2026-04-18', nazov: 'MM SR – country cross', mesto: 'Skýcov' },
  { datum: '2026-04-24', nazov: 'Jarná cena Brna – cestné preteky', mesto: 'Brno, ČR' },
  { datum: '2026-05-09', nazov: 'MM SR a Pohár SMF', mesto: 'Vieska Bezdedov' },
  { datum: '2026-05-23', nazov: 'MM SR – skrátené enduro', mesto: 'Morovno' },
  { datum: '2026-06-06', nazov: 'MM SR – enduro', mesto: 'Lehota pod Vtáčnikom' },
  { datum: '2026-07-11', nazov: 'MM SR – country cross', mesto: 'Žaškov' },
  { datum: '2026-08-22', nazov: 'MM SR – enduro', mesto: 'Polomka' },
  { datum: '2026-09-12', nazov: 'MM SR – skrátené enduro', mesto: 'Duchonka' },
  { datum: '2026-10-24', nazov: 'MM SR – enduro', mesto: 'Szandaváralja, Maďarsko' }
];
const noveMotoPodujatia = [];
// Podujatia SMF – konkrétne termíny
// Kalendár 2026 je už ukončený.
// Nové podujatia pridáme po zverejnení kalendára 2027.
// Archív motocyklových podujatí SMF 2026
const aktualneSmfPodujatia = smfPodujatia.filter(p => p.datum && new Date(p.datum) >= new Date());
document.addEventListener('DOMContentLoaded', async () => {
  const categories = document.querySelectorAll('.category-card');
  const searchBox = document.querySelector('.search-box');
 const searchButton = searchBox?.querySelector('button') || document.querySelector('.search-box + button');
let podujatia = [];
try {
  const sources = await Promise.allSettled([nacitajUdalosti(),nacitajBrno()]);
  podujatia = sources.flatMap(s=>s.status==='fulfilled'?s.value:[]);
} catch (error) {
  console.error('Chyba načítania podujatí:', error);
}
  const dnes = new Date().toLocaleDateString('sv-SE');
const buducePodujatia = podujatia.filter(p => p.datum && new Date(p.datum).getTime() >= new Date().setHours(0, 0, 0, 0));
  podujatia = [...buducePodujatia].sort((a, b) => new Date(a.datum) - new Date(b.datum)).concat(motoristickePodujatia);
  
const motoAkcie = podujatia.filter(p =>
  (!p.datum || new Date(p.datum) >= new Date()) &&
  /motokros|motocross|motocyk|motork|moto zraz|superbike|road racing|cestné preteky|okruh|enduro|motard|speedway|plochá dráha/i.test(
    `${p.nazov || ''} ${p.kategoria || ''}`
  )
);



  
const motoList = document.getElementById('moto-list');
if (motoList) {
  const vsetkyMoto = [
    ...motoristickePodujatia,
    ...aktualneSmfPodujatia,
    ...motoAkcie
  ];

  const bezDuplicit = [...new Map(
    vsetkyMoto.map(p => [`${p.nazov}|${p.datum || ''}`, p])
  ).values()];

  motoList.innerHTML = bezDuplicit.map(p => `
    <div class="event-card" style="padding:16px;margin:12px 0;">
      <h3>${p.nazov}</h3>
      <p>📅 ${p.datum ? new Date(p.datum).toLocaleDateString('sk-SK') : 'Kalendár podujatí'}${p.mesto ? ' 📍 ' + p.mesto : ''}</p>
      <p>🏍️ ${p.zdroj || 'SMF – Slovenská motocyklová federácia'}</p>
      ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer">Zobraziť podrobnosti →</a>` : ''}
    </div>
  `).join('');
}

  const typeButtons = [...document.querySelectorAll('[data-event-type]')];
  const patterns = {music:/koncert|hudb|music|festival|opera/,culture:/kultur|divadl|theat|vystav|exhib|kino|film|muze/,sport:/sport|futbal|fotbal|hokej|beh|be h|cyklo|maraton/,moto:/motoriz|motocyk|motokros|motocross|motork|moto|rally|enduro|automobil/,family:/rodin|deti|detsk|family|children|pohad|rozprav/,fair:/jarmok|jarmark|trh|slavnost|hody|fair/,food:/gastro|jedlo|food|vino|pivo|degust|kulin/};
  const normalizeEvent = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function showEventType(type) {
    const list=document.getElementById('event-list'), status=document.getElementById('event-type-status'), moto=document.getElementById('motoristicke');
    if(!list||!status)return;
    typeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.eventType===type)));
    if(moto)moto.hidden=type!=='moto';
    list.replaceChildren();
    const matches=type==='moto'?[]:podujatia.filter(p=>p.datum && (type==='all'||patterns[type]?.test(normalizeEvent(p.kategoria+' '+p.nazov))));
    status.textContent=type==='moto'?'Motoristické kalendáre a podujatia nájdeš nižšie.':matches.length?'Nájdené podujatia: '+matches.length:'V tejto kategórii momentálne nemáme načítané podujatia. Skús inú kategóriu alebo neskôr.';
    for(const p of matches.slice(0,100)){
      const card=document.createElement('article');card.className='event-card';
      const h=document.createElement('h3');h.textContent=p.nazov;card.append(h);
      const info=document.createElement('p');info.textContent=[new Date(p.datum).toLocaleDateString('sk-SK'),p.mesto,p.kategoria].filter(Boolean).join(' • ');card.append(info);
      try{const url=new URL(p.url);if(['https:','http:'].includes(url.protocol)){const a=document.createElement('a');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Podrobnosti →';card.append(a);}}catch{}
      list.append(card);
    }
    if(matches.length>100)status.textContent+=' (zobrazených prvých 100)';
  }
  typeButtons.forEach(b=>b.addEventListener('click',()=>showEventType(b.dataset.eventType)));
  document.querySelector('#podujatia .section-title a')?.addEventListener('click',()=>showEventType('all'));
  function revealMoto(){if(location.hash==='#motoristicke')showEventType('moto');}
  window.addEventListener('hashchange',revealMoto);revealMoto();
  // Kliknutie na kategóriu presunie návštevníka
  // na príslušnú časť stránky.
  categories.forEach(card => {
    card.addEventListener('click', event => {
      event.preventDefault();

      categories.forEach(item => item.classList.remove('active'));
      card.classList.add('active');

      const name = card.querySelector('b')?.textContent || '';
      const section = document.querySelector('.content-section');

      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }

      console.log('Vybraná kategória:', name);
    });
  });

  // Základná reakcia na vyhľadávanie.
  searchButton?.addEventListener('click', () => {
 document.getElementById('nearby-results')?.remove();
 typeButtons.forEach(b=>b.setAttribute('aria-pressed','false'));
 if(document.getElementById('motoristicke'))document.getElementById('motoristicke').hidden=true;
 if(document.getElementById('event-type-status'))document.getElementById('event-type-status').textContent='Výsledky vyhľadávania';
    const what = document.getElementById('search-what')?.value.trim() || '';
const where = document.getElementById('search-where')?.value.trim() || '';
const when = document.getElementById('search-when')?.value || '';
    const country = document.getElementById('search-country')?.value || 'all';
const query = [what, where].filter(Boolean).join(' ');
    const selectedDate = when;
const cards = [...document.querySelectorAll('.event-card')];
const text = query.toLocaleLowerCase('sk');
let count = 0;
const najdene = podujatia.filter(p =>
  (!what || (p.nazov + ' ' + p.kategoria + ' ' + p.popis).toLocaleLowerCase('sk').includes(what.toLocaleLowerCase('sk'))) &&
  (!where || (p.mesto + ' ' + p.krajina).toLocaleLowerCase('sk').includes(where.toLocaleLowerCase('sk'))) &&
(country === 'all' || (country === 'sk' ? p.zdroj === 'Pútač.sk' : p.zdroj === 'GoToBrno')) &&
  (!when || p.datum?.slice(0, 10) === when)
).sort((a, b) => new Date(a.datum) - new Date(b.datum));
console.log('Nájdené podujatia:', najdene);
    const zoznam = document.querySelector('#event-list');
if (zoznam) {
  zoznam.innerHTML = '';
  najdene.forEach(p => {
    const karta = document.createElement('article');
    karta.className = 'event-card';
    karta.innerHTML = `
      <h3></h3>
      <p></p>
      <span class="event-tag"></span>
    `;
    karta.querySelector('h3').textContent = p.nazov;
    if (p.obrazok) {
  const obrazok = document.createElement('img');
  obrazok.src = p.obrazok;
  obrazok.alt = p.nazov;
  obrazok.style.cssText = 'width:100%;border-radius:12px;margin:10px 0;';
  karta.appendChild(obrazok);
}
    karta.querySelector('p').textContent = `${p.mesto} • ${new Date(p.datum).toLocaleDateString('sk-SK')}`;
    karta.querySelector('.event-tag').textContent = p.kategoria;
    if (p.popis) {
  const detail = document.createElement('p');
  detail.textContent = p.popis;
  detail.style.display = 'none';

  const tlacidlo = document.createElement('button');
  tlacidlo.textContent = '📖 Viac o podujatí';
  tlacidlo.onclick = () => {
    detail.style.display = detail.style.display === 'none' ? 'block' : 'none';
  };

  karta.appendChild(tlacidlo);
  karta.appendChild(detail);
}
    zoznam.appendChild(karta);
  });
  count = najdene.length;
}

let result = document.getElementById('search-result');
if (!result) {
  result = document.createElement('p');
  result.id = 'search-result';
  searchButton.insertAdjacentElement('afterend', result);
}
result.textContent = count
  ? `Našli sme ${count} podujatí na našej stránke.`
  : 'Zatiaľ nemáme podujatie podľa vášho výberu.';
 document.getElementById('event-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Tlačidlo mapy.
  const mapButton = document.querySelector('.map-copy button');

  mapButton?.addEventListener('click', () => {
    document.querySelector('.map-art')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });

  // Obľúbené položky.
  document.querySelectorAll('.event-card button').forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.classList.toggle('selected');
      button.textContent = selected ? '♥' : '♡';
    });
  });
  
});
// Zapamätanie obľúbených podujatí
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.event-card button').forEach((button, index) => {
    const key = 'kamv-favorite-' + index;

    if (localStorage.getItem(key) === 'true') {
      button.classList.add('active');
      button.textContent = '♥';
    }

    button.addEventListener('click', () => {
      localStorage.setItem(
        key,
        String(button.textContent.trim() === '♥')
      );
    });
  });
});

// Akcie v mojom okolí – do 50 km
document.getElementById('nearby-events')?.addEventListener('click', () => {
  const button = document.getElementById('nearby-events');

  if (!navigator.geolocation) {
    alert('Váš prehliadač nepodporuje zisťovanie polohy.');
    return;
  }

  button.disabled = true;
  button.textContent = localStorage.getItem('lang') === 'en' ? '📍 Finding your location...' : '📍 Zisťujem vašu polohu...';

  navigator.geolocation.getCurrentPosition(
    async position => {
      try {
        const lokalnePodujatia = podujatia;
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const vzdialenost = (lat2, lon2) => {
          const rad = Math.PI / 180;
          const dLat = (lat2 - lat) * rad;
          const dLon = (lon2 - lon) * rad;
          const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat * rad) * Math.cos(lat2 * rad) *
            Math.sin(dLon / 2) ** 2;
          return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };

        const dnes = new Date().toLocaleDateString('sv-SE');

const blizke = lokalnePodujatia
  .filter(p => (p.lat ?? p.latitude) != null && (p.lon ?? p.lng ?? p.longitude) != null && String(p.lat ?? p.latitude).trim() !== "" && String(p.lon ?? p.lng ?? p.longitude).trim() !== "")
  .map(p => ({
    ...p,
    lat: Number(p.lat ?? p.latitude),
    lon: Number(p.lon ?? p.lng ?? p.longitude)
  }))
  .filter(p =>
    p.datum &&
    p.datum.slice(0, 10) >= dnes &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lon)
  )
  .map(p => ({
    ...p,
    km: vzdialenost(p.lat, p.lon)
  }))
  .filter(p => p.km <= 50)
  .sort((a, b) => new Date(a.datum) - new Date(b.datum) || a.km - b.km);

        let zoznam = document.getElementById('nearby-results');

        if (!zoznam) {
          zoznam = document.createElement('div');
          zoznam.id = 'nearby-results';
          button.insertAdjacentElement('afterend', zoznam);
        }

        zoznam.replaceChildren();

        const nadpis = document.createElement('h3');
        nadpis.textContent = '📍 ' + (localStorage.getItem('lang') === 'en' ? 'Events within 50 km of you' : 'Akcie do 50 km od vás');
        zoznam.appendChild(nadpis);

        if (!blizke.length) {
          const sprava = document.createElement('p');
          sprava.textContent = 'V načítaných zdrojoch nemáme v okolí do 50 km žiadne nadchádzajúce podujatia s GPS súradnicami. Skúste aj regionálny kalendár AjDnes.sk.';
          zoznam.appendChild(sprava);
          const dalsie = document.createElement("a");
          dalsie.href = "https://www.ajdnes.sk/";
          dalsie.target = "_blank"; dalsie.rel = "noopener noreferrer";
          dalsie.textContent = "Vyhľadať ďalšie podujatia na AjDnes.sk →";
          zoznam.appendChild(dalsie);
        }

        blizke.forEach(p => {
  const karta = document.createElement('div');
  karta.style.cssText = 'background:rgba(0,0,0,.65);padding:16px;margin:12px 0;border-radius:14px;color:white;';

  const nazov = document.createElement('h3');
  nazov.textContent = p.nazov;
  karta.appendChild(nazov);
if (p.obrazok) {
  const obrazok = document.createElement('img');
  obrazok.src = p.obrazok;
  obrazok.alt = p.nazov;
  obrazok.style.cssText = 'width:100%;border-radius:12px;margin:10px 0;';
  karta.appendChild(obrazok);
}
  const info = document.createElement('p');
  const datum = new Date(p.datum);
  info.textContent = `📅 ${datum.toLocaleDateString('sk-SK', {dateStyle:'medium'})}, ${datum.getHours() === 0 && datum.getMinutes() === 0 ? 'Čas neuvedený' : datum.toLocaleTimeString('sk-SK', {hour:'2-digit',minute:'2-digit'})} | 📍 ${p.mesto} | ${p.km.toFixed(1)} km`;
  karta.appendChild(info);
const detail = document.createElement('p');
detail.textContent = (p.popis || (localStorage.getItem('lang') === 'en' ? 'Details about this event are not available yet.' : 'Podrobnosti o podujatí zatiaľ nie sú dostupné.')).replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
detail.style.display = 'none';

const viac = document.createElement('button');
viac.textContent = localStorage.getItem('lang') === 'en' ? '📖 More about the event' : '📖 Viac o podujatí';
viac.addEventListener('click', () => {
  detail.style.display =
    detail.style.display === 'none' ? 'block' : 'none';
});

karta.appendChild(viac);
karta.appendChild(detail);
  if (p.url) {
    const odkaz = document.createElement('a');
    odkaz.href = p.url;
    odkaz.textContent = '🔗 Zdroj: Pútač.sk';
    odkaz.target = '_blank';
    odkaz.rel = 'noopener noreferrer';
    odkaz.style.color = '#ffd166';
    karta.appendChild(odkaz);
  }

  zoznam.appendChild(karta);
});

        zoznam.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (error) {
        alert('Nepodarilo sa načítať podujatia. Skúste to znova.');
      } finally {
        button.disabled = false;
        button.textContent = '📍 Akcie v mojom okolí (do 50 km)';
      }
    },
    () => {
      button.disabled = false;
      button.textContent = '📍 Akcie v mojom okolí (do 50 km)';
      alert('Povoľte prístup k polohe, aby sme mohli nájsť blízke akcie.');
    },
    { enableHighAccuracy: false, timeout: 15000 }
  );
});
document.addEventListener('DOMContentLoaded', async () => {
const podujatia = await nacitajUdalosti();
  try {
  podujatia.push(...(await nacitajBrno()));
} catch (error) {
  console.error('Chyba načítania Brna:', error);
}

  const mapaElement = document.getElementById('mapa-podujati');

if (mapaElement && typeof L !== 'undefined') {
  
  const mapa = L.map('mapa-podujati').setView([49.2, 17.0], 7);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(mapa);

  const groups = {};
  const colors = {'Podujatia':'#2563eb','Hudba':'#9333ea','Šport':'#16a34a','Kultúra':'#ea580c','Moto':'#dc2626','Turistika':'#15803d','Cyklistika':'#0891b2','Rodina':'#db2777','Príroda':'#65a30d','Hrady':'#92400e','Kemping':'#0f766e'};
  for (const name of Object.keys(colors)) groups[name]=L.layerGroup().addTo(mapa);
  const points=[
    ['Turistika','Štrbské Pleso',49.119,20.063],['Turistika','Pustevny',49.49,18.264],
    ['Príroda','Slovenský raj – Podlesok',48.967,20.386],['Príroda','Macocha',49.373,16.729],
    ['Hrady','Spišský hrad',49.0008,20.7684],['Hrady','Karlštejn',49.939,14.188],
    ['Rodina','Zoo Bojnice',48.781,18.574],['Rodina','Zoo Praha',50.117,14.412],
    ['Moto','Čertovica',48.904,19.738],['Moto','Červenohorské sedlo',50.125,17.153],
    ['Cyklistika','Dunajská hrádza – Gabčíkovo',47.891,17.578],['Cyklistika','Lednice',48.799,16.805],
    ['Kemping','Autocamping Tatranská Štrba',49.086,20.069],['Kemping','Autokemp Merkur Pasohlávky',48.903,16.563],
    ["Hrady","Oravský hrad",49.261,19.359,"Historický hrad nad riekou Orava."],
    ["Hrady","Bojnický zámok",48.78,18.577,"Romantický zámok s historickými interiérmi."],
    ["Hrady","Trenčiansky hrad",48.894,18.044,"Dominanta mesta Trenčín."],
    ["Hrady","Hrad Devín",48.174,16.978,"Zrúcanina nad sútokom Dunaja a Moravy."],
    ["Hrady","Hluboká nad Vltavou",49.052,14.441,"Novogotický zámok."],
    ["Hrady","Lednický zámok",48.801,16.805,"Zámok a rozsiahly park."],
    ["Hrady","Hrad Bouzov",49.705,16.889,"Historický hrad na Morave."],
    ["Príroda","Šútovský vodopád",49.18,19.076,"Vodopád v Malej Fatre; cieľ pešej túry."],
    ["Príroda","Súľovské skaly",49.17,18.59,"Skalné útvary a turistické chodníky."],
    ["Príroda","Demänovská jaskyňa slobody",48.998,19.585,"Krasová jaskyňa v Nízkych Tatrách."],
    ["Príroda","Adršpašské skaly",50.616,16.12,"Rozsiahle pieskovcové skalné mesto."],
    ["Príroda","Prachovské skály",50.468,15.288,"Skalné mesto v Českom raji."],
    ["Turistika","Hrebienok",49.159,20.224,"Východisko tatranských turistických trás."],
    ["Turistika","Donovaly",48.878,19.226,"Horské stredisko a východisko výletov."],
    ["Turistika","Jánošíkove diery",49.257,19.065,"Rokliny s lávkami a rebríkmi; overte priechodnosť."],
    ["Turistika","Sněžka",50.736,15.739,"Najvyšší vrch Česka; horská turistika."],
    ["Turistika","Praděd",50.083,17.231,"Najvyšší vrch Hrubého Jeseníka."],
    ["Rodina","Vlkolínec",49.039,19.278,"Historická dedina zapísaná v UNESCO."],
    ["Rodina","Zoo Košice",48.786,21.204,"Zoologická záhrada v Kavečanoch."],
    ["Rodina","Zoo Zlín",49.272,17.714,"Zoologická záhrada v Lešnej."],
    ["Rodina","Zoo Ostrava",49.844,18.318,"Zoologická záhrada a botanický areál."],
    ["Rodina","Valašské múzeum v prírode",49.459,18.151,"Tradičná architektúra v Rožnove pod Radhoštěm."],
    ["Príroda","Panská skála",50.77,14.485,"Čadičové skalné útvary."],
    ["Hrady","Hrad Loket",50.186,12.754,"Hrad nad riekou Ohře."],
    ["Hrady","Hrad Strečno",49.175,18.862],
    ["Hrady","Hrad Beckov",48.79,17.899],
    ["Hrady","Hrad Čachtice",48.724,17.761],
    ["Hrady","Hrad Lietava",49.16,18.685],
    ["Hrady","Hrad Krásna Hôrka",48.658,20.601],
    ["Hrady","Hrad Ľubovňa",49.315,20.7],
    ["Hrady","Hrad Zvolen",48.574,19.127],
    ["Hrady","Hrad Kremnica",48.706,18.918],
    ["Hrady","Hrad Pernštejn",49.451,16.319],
    ["Hrady","Hrad Křivoklát",50.037,13.872],
    ["Hrady","Hrad Trosky",50.516,15.23],
    ["Hrady","Hrad Kost",50.49,15.135],
    ["Hrady","Zámok Český Krumlov",48.812,14.315],
    ["Hrady","Zámok Valtice",48.74,16.756],
    ["Hrady","Zámok Telč",49.185,15.452],
    ["Hrady","Zámok Konopiště",49.779,14.657],
    ["Príroda","Dobšinská ľadová jaskyňa",48.867,20.303],
    ["Príroda","Ochtinská aragonitová jaskyňa",48.664,20.309],
    ["Príroda","Jaskyňa Domica",48.478,20.469],
    ["Príroda","Zádielska tiesňava",48.62,20.83],
    ["Príroda","Harmanecká jaskyňa",48.82,19.04],
    ["Príroda","Vrbické pleso",48.971,19.578],
    ["Príroda","Popradské pleso",49.154,20.079],
    ["Príroda","Morské oko",48.916,22.2],
    ["Príroda","Herliansky gejzír",48.801,21.477],
    ["Príroda","Bozkovské dolomitové jeskyně",50.65,15.337],
    ["Príroda","Punkevní jeskyně",49.371,16.726],
    ["Príroda","Javoříčské jeskyně",49.67,16.91],
    ["Príroda","Rešovské vodopády",49.88,17.21],
    ["Príroda","Boubínský prales",48.97,13.81],
    ["Príroda","Pravčická brána",50.884,14.282],
    ["Príroda","Černé jezero",49.18,13.184],
    ["Turistika","Veľký Rozsutec",49.232,19.099],
    ["Turistika","Veľký Kriváň",49.188,19.031],
    ["Turistika","Kráľova hoľa",48.883,20.14],
    ["Turistika","Chopok",48.943,19.59],
    ["Turistika","Ďumbier",48.936,19.64],
    ["Turistika","Sitno",48.403,18.876],
    ["Turistika","Zobor",48.354,18.111],
    ["Turistika","Lysá hora",49.546,18.447],
    ["Turistika","Radhošť",49.491,18.223],
    ["Turistika","Ještěd",50.732,14.985],
    ["Turistika","Klínovec",50.396,12.968],
    ["Turistika","Velký Javorník",49.528,18.16],
    ["Turistika","Říp",50.386,14.29],
    ["Turistika","Milešovka",50.555,13.932],
    ["Rodina","Čičmany",48.955,18.517],
    ["Rodina","Múzeum slovenskej dediny Martin",49.04,18.93],
    ["Rodina","Skanzen Pribylina",49.113,19.81],
    ["Rodina","Skanzen Zuberec",49.26,19.67],
    ["Rodina","Zoo Bratislava",48.158,17.073],
    ["Rodina","Zoo Spišská Nová Ves",48.94,20.58],
    ["Rodina","Zoo Plzeň",49.76,13.36],
    ["Rodina","Zoo Jihlava",49.395,15.599],
    ["Rodina","Safari Park Dvůr Králové",50.434,15.798],
    ["Rodina","Zoo Olomouc",49.633,17.342],
    ["Rodina","Technické múzeum Brno",49.226,16.58],
    ["Rodina","Múzeum Tatra Kopřivnice",49.599,18.145],
    ["Moto","Horský priechod Šturec",48.85,19.04],
    ["Moto","Horský priechod Soroška",48.6,20.68],
    ["Moto","Bumbálka",49.4,18.41],
    ["Moto","Ramzová",50.19,17.06],
    ["Cyklistika","Vodné dielo Žilina",49.21,18.79],
    ["Cyklistika","Liptovská Mara",49.1,19.49],
    ["Cyklistika","Třeboň",49.004,14.77],
    ["Cyklistika","Lipno nad Vltavou",48.64,14.23]
  ];
  function addPoint(group,name,lat,lon,detail,url){
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return;
    const popup=document.createElement('div');
    const title=document.createElement('strong');title.textContent=name;popup.append(title);
    if(detail){const p=document.createElement('p');p.textContent=detail;popup.append(p);}
    const link=document.createElement('a');link.textContent='🗺️ Otvoriť v Google Maps';link.target='_blank';link.rel='noopener noreferrer';link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+' '+lat+','+lon);popup.append(link);
    try{const u=new URL(url);if(['https:','http:'].includes(u.protocol)){const more=document.createElement('a');more.href=u.href;more.target='_blank';more.rel='noopener noreferrer';more.textContent='Viac informácií';popup.append(document.createElement('br'),more);}}catch{}
    L.circleMarker([lat,lon],{radius:8,color:colors[group],fillColor:colors[group],fillOpacity:0.85,weight:2}).bindPopup(popup).addTo(groups[group]);
  }
  for(const [group,name,lat,lon,description] of points)addPoint(group,name,lat,lon,(description?description+' ':'')+'Orientačný bod – pred cestou overte dostupnosť.');
  for(const p of podujatia){
    const k=String(p.kategoria||'').toLowerCase();
    const group=/motor|auto|moto|rally|zraz/.test(k)?'Moto':/hudba|koncert|festival/.test(k)?'Hudba':/šport|sport|beh/.test(k)?'Šport':/divadlo|kultúra|kultura|výstava|vystava/.test(k)?'Kultúra':'Podujatia';
    addPoint(group,p.nazov,p.lat,p.lon??p.lng,[p.mesto,p.datum?new Date(p.datum).toLocaleString('sk-SK'):'',p.popis].filter(Boolean).join(' · '),p.url);
  }
  const overlays={};for(const name of Object.keys(groups))overlays['<span style="color:'+colors[name]+'">●</span> '+name]=groups[name];
  L.control.layers(null,overlays,{collapsed:true}).addTo(mapa);
  setTimeout(()=>mapa.invalidateSize(),300);

}
 }); 
// Prihlasovanie cez Supabase
const SUPABASE_AUTH_URL = `${SUPABASE_URL}/auth/v1`;

async function prihlasitSa(email) {
  const redirectUrl = 'https://kamvceskoslovensku.sk/hladat.html';

  const response = await fetch(
    `${SUPABASE_AUTH_URL}/otp?redirect_to=${encodeURIComponent(redirectUrl)}`,
    {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        create_user: true,
        email_redirect_to: redirectUrl
      })
    }
  );

  if (!response.ok) {
    throw new Error('Nepodarilo sa odoslať prihlasovací e-mail.');
  }
}

// Dokončenie prihlásenia cez e-mailový odkaz Supabase
async function skontrolujPrihlasenie() {
  const params = new URLSearchParams(window.location.search || window.location.hash.substring(1));
  


const hashParams = new URLSearchParams(
  window.location.hash.substring(1)
);

const accessToken =
  hashParams.get('access_token') ||
  params.get('access_token');

const refreshToken =
  hashParams.get('refresh_token') ||
  params.get('refresh_token');


  if (accessToken && refreshToken) {
    localStorage.setItem('kamv_access_token', accessToken);
    localStorage.setItem('kamv_refresh_token', refreshToken);
    const cleanUrl = new URL(window.location.href);
    for (const key of ['access_token','refresh_token','expires_in','expires_at','token_type','type','provider_token','provider_refresh_token']) cleanUrl.searchParams.delete(key);
    cleanUrl.hash = '';
    history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search);
  }

  const token = localStorage.getItem('kamv_access_token');
  if (!token) return;

  try {
    const response = await fetch(`${SUPABASE_AUTH_URL}/user`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      localStorage.removeItem('kamv_access_token');
      localStorage.removeItem('kamv_refresh_token');
      return;
    }

    const user = await response.json();
    const tlacidlo = [...document.querySelectorAll('button')]
      .find(b => b.textContent.trim() === 'Prihlásiť');

    if (tlacidlo) {
      tlacidlo.textContent = '👤 Môj účet';
      tlacidlo.onclick = () => {
        const dialog = document.getElementById('kamv-login-dialog');
        if (!dialog) return;
        const form = dialog.querySelector('form');
        form.replaceChildren();
        const h = document.createElement('h2'); h.textContent = 'Môj účet';
        const p = document.createElement('p'); p.textContent = user.email || '';
        const a = document.createElement('a'); a.href = '#kamv-sukromie'; a.textContent = 'Súkromie a vymazanie účtu'; a.onclick = () => dialog.close();
        const logout = document.createElement('button'); logout.type = 'button'; logout.textContent = 'Odhlásiť sa';
        logout.onclick = async () => {
          logout.disabled = true;
          try {
            const res = await fetch(SUPABASE_AUTH_URL + '/logout?scope=local', {method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+token}});
            if (!res.ok) throw new Error('logout');
          } catch { alert('Serverové odhlásenie sa nepodarilo potvrdiť. Prihlásenie v tomto prehliadači odstránime.'); }
          finally { localStorage.removeItem('kamv_access_token'); localStorage.removeItem('kamv_refresh_token'); location.reload(); }
        };
        const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Zavrieť'; close.onclick = () => dialog.close();
        form.append(h,p,a,document.createElement('hr'),logout,close); dialog.showModal();
      };
    }
  } catch (error) {
    console.error('Chyba overenia prihlásenia:', error);
  }
}

document.getElementById('pridat-mototrasu')?.addEventListener('click', async () => {
  const token = localStorage.getItem('kamv_access_token');

  if (!token) {
    alert('🔐 Na pridanie mototrasy sa musíš najprv prihlásiť.');
    return;
  }

  const response = await fetch(`${SUPABASE_AUTH_URL}/user`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    alert('🔐 Prihlásenie vypršalo. Prihlás sa znova.');
    return;
  }

  const formular = document.getElementById('formular-mototrasy');
if (formular) {
  formular.style.display = 'block';
  formular.scrollIntoView({ behavior: 'smooth' });
}
});
document.addEventListener('DOMContentLoaded', skontrolujPrihlasenie);


document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formular-mototrasy');
  if (!form) return;
  function validMap(value) {
    try {
      const u = new URL(value);
      return u.protocol === 'https:' && !u.username && !u.password &&
        (u.hostname === 'maps.app.goo.gl' || u.hostname === 'maps.google.com' ||
        (['www.google.com','www.google.sk','www.google.cz','google.com'].includes(u.hostname) && /^\/maps(?:\/|$)/.test(u.pathname)));
    } catch { return false; }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    const token = localStorage.getItem('kamv_access_token');
    if (!token) return alert('Najprv sa prihlás.');
    const data = {category:'moto', title:document.getElementById('moto-nazov').value.trim(), country:document.getElementById('moto-krajina').value, description:document.getElementById('moto-popis').value.trim(), map_url:document.getElementById('moto-mapa').value.trim()};
    if (!data.title || !data.description || !validMap(data.map_url)) return alert('Vyplň názov, popis a platný odkaz na Google Maps.');
    button.disabled = true;
    try {
      const response = await fetch(SUPABASE_URL+'/rest/v1/trips', {method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(data)});
      if (response.status === 401) return alert('Prihlásenie vypršalo. Prihlás sa znova.');
      if (!response.ok) throw new Error('HTTP '+response.status);
      form.reset(); form.style.display='none';
      alert('Mototrasa bola odoslaná a čaká na schválenie.');
    } catch(error) { console.error(error); alert('Mototrasu sa nepodarilo uložiť. Skús to znova.'); }
    finally { button.disabled=false; }
  });
  (async () => {
    try {
      const response=await fetch(SUPABASE_URL+'/rest/v1/trips?select=title,country,description,map_url&category=eq.moto&status=eq.approved&order=created_at.desc',{headers:{apikey:SUPABASE_KEY}});
      if (!response.ok) throw new Error('HTTP '+response.status);
      for (const route of await response.json()) {
        if (!validMap(route.map_url)) continue;
        const card=document.createElement('article'); card.className='event-card';
        const title=document.createElement('h3'); title.textContent='🏍️ '+route.title;
        const country=document.createElement('p'); country.textContent='📍 '+route.country;
        const description=document.createElement('p'); description.textContent=route.description;
        const link=document.createElement('a'); link.href=route.map_url; link.target='_blank'; link.rel='noopener noreferrer'; link.textContent='🗺️ Zobraziť mototrasu →';
        card.append(title,country,description,link); document.getElementById('moto').appendChild(card);
      }
    } catch(error) { console.error('Načítanie mototrás:',error); }
  })();
});
