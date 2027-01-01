const SUPABASE_URL = 'https://ijctkszgvhinoubtbyfb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_behBeiZHFJxXRVL2L6VueQ_EFMm-5DY';
const SUPABASE_TABLE = 'events';
const SUPABASE_API = `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`;
const SUPABASE_HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`
};
const normalizeEvent = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
async function nacitajUdalosti() {
  const response = await fetch(
    'https://putac.sk/api/v1/events/?per_page=500',
    { signal: AbortSignal.timeout(8000) }
  );

  if (!response.ok) {
    throw new Error('Nepodarilo sa načítať podujatia');
  }

  const data = await response.json();

  return (data.results || []).map(p => ({
    nazov: p.title,
    datum: p.start,
    koniec: p.end,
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
    const response = await fetch('https://services6.arcgis.com/fUWVlHWZNxUvTUh8/arcgis/rest/services/Events/FeatureServer/0/query?where=1%3D1&outFields=*&returnGeometry=false&f=json', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Nepodarilo sa načítať podujatia z Brna');
    const data = await response.json();
    return (data.features || []).map(p => ({
      nazov: p.attributes.name.replace(/&nbsp;/g, ' ').replace(/&#8211;/g, '–').replace(/&amp;/g, '&'),
      kategoria: p.attributes.categories || '',
      popis: (p.attributes.text || '').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      obrazok: p.attributes.first_image || '',
      datum: p.attributes.date_from ? new Date(p.attributes.date_from).toISOString() : null,
      koniec: p.attributes.date_to ? new Date(p.attributes.date_to).toISOString() : null,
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
const revvniMoto2027 = "https://revvni.com/blog/motozrazy-2027";
const smfCpm2027 = 'https://www.smf.sk/predbezny-terminovy-kalendar-cpm-v-na-slovensku-a-v-ceskej-republike/';
const motoPodujatia2027 = [
  ["2027-02-06", "2027-02-07", "11. Stretko ľadových medveďov", "Brezno, trať BMT Lúčky", "https://www.motoride.sk/akcia/11578/11-stretko-ladovych-medvedov-2027.html"],
  ["2027-03-11", "2027-03-14", "Motocykel Auto Motor Caravan Show 2027", "Incheba Expo Bratislava", "https://revvni.com/blog/motozrazy-2027"],
  ["2027-03-28", "2027-03-28", "Motokros – Slovenský pohár – Levoča", "Levoča", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-04-03", "2027-04-04", "Country cross, MM SR", "Lisková", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-04-04", "2027-04-04", "Motokros – MM SR – Veľké Uherce", "Veľké Uherce", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-04-18", "2027-04-18", "Motokros – Slovenský pohár – Šenkvice", "Šenkvice", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-04-24", "2027-04-25", "Country cross, MM SR", "Skýcov", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-04-25", "2027-04-25", "Motokros – MM SR – Gbely", "Gbely", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-04-25", "2027-04-25", "Plochá dráha – Medzinárodné majstrovstvá Slovenska a Memoriál Ladislava Eliáša", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-05-01", "2027-05-01", "Motokros – MM SR – Myjava", "Myjava", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-05-16", "2027-05-16", "Motokros – Slovenský pohár – Ježkova Ves", "Ježkova Ves", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-05-22", "2027-05-22", "Plochá dráha – kvalifikácia do Grand Prix", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-05-23", "2027-05-23", "Motokros – MM SR – Holice", "Holice", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-05-29", "2027-05-30", "Enduro skrátené, MM SR", "Morovno", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-05-30", "2027-05-30", "Motokros – Slovenský pohár – Spišské Vlachy", "Spišské Vlachy", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-06-13", "2027-06-13", "Motokros – MM SR – Sverepec", "Sverepec", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-06-13", "2027-06-13", "Plochá dráha – Pohár primátorky mesta Žarnovica, 500R", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-06-20", "2027-06-20", "Motokros – MM SR", "miesto zatiaľ neurčené", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-06-26", "2027-06-27", "Country cross, MM SR", "Žaškov", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-07-04", "2027-07-04", "Motokros – Slovenský pohár – Lovčica", "Lovčica", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-07-17", "2027-07-18", "Enduro šprint, MM SR", "Brezno", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-07-24", "2027-07-24", "Plochá dráha – majstrovstvá Európy 250 ccm, Challenge", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-07-25", "2027-07-25", "Plochá dráha – majstrovstvá Európy 250 ccm, finále", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-08-06", "2027-08-08", "International Adventure Meeting Slovakia", "MotoCamp Slovakia", "https://www.motoride.sk/akcia/11570/motoakcie-stretnutia-international-adventure-meeting-slovakia-2027.html"],
  ["2027-08-07", "2027-08-08", "Country cross In memoriam J. a J. Haviara", "Domaniža", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-08-19", "2027-08-21", "Zraz motorkárov Zemplínska Šírava 2027", "Vinné, Slnečný Lúč", "https://revvni.com/blog/motozrazy-2027"],
  ["2027-08-25", "2027-08-29", "FIM Enduro Vintage Trophy", "Považská Bystrica, Sverepec", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-08-29", "2027-08-29", "Plochá dráha – 63. Zlatá prilba SNP", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
  ["2027-09-05", "2027-09-05", "Motokros – Slovenský pohár – Žaškov", "Žaškov", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-09-11", "2027-09-12", "Motokros európskych národov (MXoEN)", "Veľké Uherce, MX Vinohrad", "https://revvni.com/blog/motozrazy-2027"],
  ["2027-09-18", "2027-09-19", "Enduro skrátené, MM SR", "Duchonka", "https://www.smf.sk/predbezny-kalendar-endura-a-country-crossu-smf-2027/"],
  ["2027-09-19", "2027-09-19", "Motokros – MM SR – Šenkvice", "Šenkvice", "https://www.smf.sk/predbezny-kalendar-mx-podujati-smf-2027/"],
  ["2027-10-10", "2027-10-10", "Plochá dráha – 1. liga", "Žarnovica", "https://www.smf.sk/kompletny-kalendar-zarnovickych-pretekov-2027/"],
].map(([datum, koniec, nazov, mesto, url]) => ({
  datum, koniec, nazov, mesto, url,
  kategoria: 'Motorizmus',
  zdroj: url.includes('www.smf.sk/') ? 'SMF' : url.includes('motoride.sk/') ? 'Motoride.sk' : 'Revvni',
  krajina: 'SK',
}));
// Archív motocyklových podujatí SMF 2026
const aktualneSmfPodujatia = smfPodujatia.filter(p => p.datum && new Date(p.datum) >= new Date());
function addOravaCastleContact(container) {
  const hours = document.createElement('a');
  hours.href = 'https://www.oravskemuzeum.sk/expozicie/oravsky-hrad/otvaracie-hodiny/';
  hours.target = '_blank';
  hours.rel = 'noopener noreferrer';
  hours.textContent = eventText('Overiť otváracie hodiny');
  const phone = document.createElement('a');
  phone.href = 'tel:+421435816151';
  phone.textContent = eventText('Zavolať na hrad') + ' · 043 581 61 51';
  const actions = document.createElement('p');
  actions.className = 'castle-contact';
  actions.append(hours, phone);
  container.append(actions);
}

async function addOravaCastlePhoto(container) {
  try {
    const { connect } = await import('./community-api.js');
    const api = await connect();
    const src = await api.signed({
      bucket: 'community-photos',
      path: '35a8b8dd-f432-440e-8c3d-19964d68321a/1',
    });
    if (!container.isConnected) return;
    const figure = document.createElement('figure');
    figure.style.margin = '0 0 12px';
    const photo = document.createElement('img');
    photo.alt = eventText('Osvetlený Oravský hrad v noci');
    photo.loading = 'lazy';
    photo.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;object-fit:contain;border-radius:12px';
    photo.addEventListener('error', () => figure.remove(), { once: true });
    const caption = document.createElement('figcaption');
    const link = document.createElement('a');
    link.href = '/komunita.html?lang=' + encodeURIComponent(document.documentElement.lang) + '#galeria-sekcia';
    link.textContent = eventText('Foto z komunity KamV') + ' · Admin';
    caption.append(link);
    figure.append(photo, caption);
    container.prepend(figure);
    photo.src = src;
  } catch {
    // The destination still works when the community photo is unavailable.
  }
}


// Weather and location selection for the main search. All coordinates represent
// the selected place, not the individual mountain summits in the results.
const kamvPlaceLabel = p => [p.name, p.admin2 || p.admin1, p.country_code].filter(Boolean).join(' – ');
const kamvPlaceDistance = (a,b) => {
  const rad=Math.PI/180;
  const h=Math.sin((a.latitude-b.latitude)*rad/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((a.longitude-b.longitude)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
};
function kamvPlaceCandidates(results, where, country) {
  const [name, ...qualifiers] = where.split(',').map(s=>normalizeEvent(s.trim()));
  const qualifier = qualifiers.filter(Boolean).join(' ');
  // Verified municipality centre (Ždiar municipal office, Poprad district).
  const zdiar={id:'kamv-zdiar-poprad',name:'Ždiar',admin2:'okres Poprad',country_code:'SK',latitude:49.2710141,longitude:20.2627166,feature_code:'PPL',population:1355};
  const known = name==='zdiar' ? [zdiar] : [];
  const candidates=[...known,...results].filter(p=>
    ['SK','CZ'].includes(p.country_code) &&
    (country==='all'||p.country_code===country.toUpperCase()) &&
    normalizeEvent(p.name)===name && Number.isFinite(p.latitude) && Number.isFinite(p.longitude) &&
    (!qualifier || normalizeEvent([p.admin1,p.admin2,p.admin3,p.admin4,p.country,p.country_code].filter(Boolean).join(' ')).includes(qualifier))
  );
  const rank = p => (p.id===zdiar.id?1000000000:0) + (/^PPL/.test(p.feature_code||'')?100000000:0) + (p.population||0);
  candidates.sort((a,b)=>rank(b)-rank(a));
  return candidates.filter((p,i)=>!candidates.slice(0,i).some(q=>q.country_code===p.country_code&&kamvPlaceDistance(p,q)<3));
}
const kamvWeatherText = {
  title:['Predpoveď počasia','Předpověď počasí','Weather forecast','Prognoza pogody','Időjárás-előrejelzés'],
  place:['Vybrané miesto','Vybrané místo','Selected location','Wybrane miejsce','Kiválasztott hely'],
  loading:['Načítavam predpoveď…','Načítám předpověď…','Loading forecast…','Ładowanie prognozy…','Előrejelzés betöltése…'],
  noPlace:['Pre predpoveď vyberte alebo spresnite miesto.','Pro předpověď vyberte nebo upřesněte místo.','Choose or specify a location for the forecast.','Wybierz lub doprecyzuj miejsce prognozy.','Válasszon vagy pontosítson egy helyet az előrejelzéshez.'],
  outside:['Predpoveď je dostupná na dnes a najbližších 15 dní.','Předpověď je dostupná na dnes a dalších 15 dní.','Forecasts are available for today and the next 15 days.','Prognoza jest dostępna na dziś i kolejne 15 dni.','Előrejelzés mára és a következő 15 napra érhető el.'],
  unavailable:['Predpoveď pre tento deň nie je dostupná. Skúste neskôr.','Předpověď pro tento den není dostupná. Zkuste později.','Forecast for this day is unavailable. Try again later.','Prognoza na ten dzień jest niedostępna. Spróbuj później.','Erre a napra nincs előrejelzés. Próbálkozzon később.'],
  temp:['Teplota min. / max.','Teplota min. / max.','Min. / max. temperature','Temperatura min. / maks.','Min. / max. hőmérséklet'],
  rain:['Dážď a prehánky','Déšť a přeháňky','Rain and showers','Deszcz i przelotne opady','Eső és záporok'],
  snow:['Nový sneh','Nový sníh','New snowfall','Nowy śnieg','Friss hó'],
  wind:['Max. vietor','Max. vítr','Max. wind','Maks. wiatr','Max. szél'],
  gust:['Max. nárazy vetra','Max. nárazy větru','Max. wind gusts','Maks. porywy wiatru','Max. széllökések'],
  source:['Zdroj: Open-Meteo','Zdroj: Open-Meteo','Source: Open-Meteo','Źródło: Open-Meteo','Forrás: Open-Meteo'],
  official:['ALADIN – SHMÚ (oficiálna predpoveď)','ALADIN – SHMÚ (oficiální předpověď)','ALADIN – SHMÚ (official forecast)','ALADIN – SHMÚ (oficjalna prognoza)','ALADIN – SHMÚ (hivatalos előrejelzés)'],
  note:['Orientačná predpoveď pre vybrané miesto, nie pre horské vrcholy. Pred túrou overte horskú predpoveď a výstrahy.','Orientační předpověď pro vybrané místo, nikoli horské vrcholy. Před túrou ověřte horskou předpověď a výstrahy.','Indicative forecast for the selected location, not mountain peaks. Check mountain forecasts and warnings before hiking.','Orientacyjna prognoza dla wybranego miejsca, nie dla szczytów górskich. Przed wędrówką sprawdź prognozę górską i ostrzeżenia.','Tájékoztató előrejelzés a kiválasztott helyre, nem a hegycsúcsokra. Túra előtt ellenőrizze a hegyi előrejelzést és a riasztásokat.']
};
const kamvWx = key => kamvWeatherText[key][Math.max(0,['sk','cs','en','pl','hu'].indexOf(document.documentElement.lang))];
function kamvForecastDays(date, now=new Date()) {
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bratislava',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  return (Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000;
}
async function kamvForecast(card, center, date) {
  const heading=document.createElement('h3');
  const dateLabel=new Date(date+'T12:00:00Z').toLocaleDateString(document.documentElement.lang||'sk',{timeZone:'UTC'});
  heading.textContent=kamvWx('title')+' · '+dateLabel;
  const content=document.createElement('div');
  content.setAttribute('aria-live','polite');
  const warning=document.createElement('p');
  warning.style.cssText='font-size:.875rem;margin:10px 0 0';
  warning.textContent=kamvWx('note');
  const links=document.createElement('p');
  links.style.cssText='font-size:.875rem;display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 0';
  function addLink(href,label){const a=document.createElement('a');a.href=href;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}
  card.append(heading,content,links,warning);
  if(!center){content.textContent=kamvWx('noPlace');warning.hidden=true;return;}
  if(center.country_code==='SK'||!center.country_code) addLink('https://www.shmu.sk/sk/?page=1&id=meteo_num_mgram',kamvWx('official'));
  const offset=kamvForecastDays(date);
  if(!Number.isInteger(offset)||offset<0||offset>15){content.textContent=kamvWx('outside');return;}
  content.textContent=kamvWx('loading');
  try {
    const fields=['temperature_2m_min','temperature_2m_max','rain_sum','showers_sum','snowfall_sum','wind_speed_10m_max','wind_gusts_10m_max'];
    const url=new URL('https://api.open-meteo.com/v1/forecast');
    url.search=new URLSearchParams({latitude:String(center.latitude),longitude:String(center.longitude),daily:fields.join(','),timezone:'Europe/Bratislava',start_date:date,end_date:date,temperature_unit:'celsius',wind_speed_unit:'kmh',precipitation_unit:'mm'});
    const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('forecast');
    const daily=(await response.json()).daily;
    const i=daily?.time?.indexOf(date)??-1;
    if(i<0||!fields.some(f=>Number.isFinite(daily[f]?.[i])))throw Error('missing forecast');
    if(!card.isConnected)return;
    const value=f=>daily[f]?.[i];
    const format=(n,unit)=>Number.isFinite(n)?new Intl.NumberFormat(document.documentElement.lang||'sk',{maximumFractionDigits:1}).format(n)+' '+unit:'—';
    const rain=Number.isFinite(value('rain_sum'))&&Number.isFinite(value('showers_sum'))?value('rain_sum')+value('showers_sum'):null;
    const metrics=[
      ['🌡️', 'temp',format(value('temperature_2m_min'),'°C')+' / '+format(value('temperature_2m_max'),'°C')],
      ['🌧️','rain',format(rain,'mm')],
      ['🌨️','snow',format(value('snowfall_sum'),'cm')],
      ['💨','wind',format(value('wind_speed_10m_max'),'km/h')],
      ['💨','gust',format(value('wind_gusts_10m_max'),'km/h')]
    ];
    content.replaceChildren();
    content.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px';
    for(const [icon,key,val] of metrics){
      const metric=document.createElement('div');metric.style.cssText='background:#edf4ef;border-radius:10px;padding:10px;display:grid;gap:4px';
      const label=document.createElement('small');label.textContent=icon+' '+kamvWx(key);
      const number=document.createElement('strong');number.textContent=val;
      metric.append(label,number);content.append(metric);
    }
    addLink('https://open-meteo.com/',kamvWx('source'));
  }catch{if(card.isConnected)content.textContent=kamvWx('unavailable');}
}

document.addEventListener('DOMContentLoaded', async () => {
  const castleTip = document.querySelector('[data-orava-castle-photo]');
  if (castleTip) {
    addOravaCastleContact(castleTip);
    const castleList = castleTip.closest('details');
    const loadPhoto = () => {
      if (!castleList.open) return;
      castleList.removeEventListener('toggle', loadPhoto);
      void addOravaCastlePhoto(castleTip);
    };
    castleList.addEventListener('toggle', loadPhoto);
    loadPhoto();
  }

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
  const dnes = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Bratislava' });
// Ručne overené termíny z oficiálnych kalendárov, bez preberania fotografií.
const regionalne = [["Ružomberské Vianoce – trhy na Mostovej","2026-12-11","Ružomberok","Trhy",49.08,19.3,"https://www.ruzomberok.sk/aktuality/2026/informacie-pre-zaujemcov-o-umiestnenie-a-prenajom-stankov-pocas-ruzomberskych-vianoc-2026/","2026-12-23"],["Čarovná dedinka – vianočné trhy","2026-12-11","Ružomberok","Trhy",49.08,19.3,"https://www.ruzomberok.sk/aktuality/2026/informacie-pre-zaujemcov-o-umiestnenie-a-prenajom-stankov-pocas-ruzomberskych-vianoc-2026/","2026-12-23"],["Čarovná dedinka – povianočné trhy","2026-12-26","Ružomberok","Trhy",49.08,19.3,"https://www.ruzomberok.sk/aktuality/2026/informacie-pre-zaujemcov-o-umiestnenie-a-prenajom-stankov-pocas-ruzomberskych-vianoc-2026/","2026-12-31"],["Mikuláš v Čutkovskej doline","2026-12-05","Ružomberok","Rodinné slávnosti",49.07,19.26,"https://visit.ruzomberok.sk/category/podujatia/"],["Stretnutie s Mikulášom v Ružomberku","2026-12-05","Ružomberok","Rodinné slávnosti",49.08,19.3,"https://visit.ruzomberok.sk/category/podujatia/"],["Mikuláš","2026-12-04","Levice","Slávnosti",48.22,18.61,"https://lialevice.sk/kalendar"],["Vianočné mestečko 2026","2026-12-12","Levice","Trhy",48.22,18.61,"https://lialevice.sk/kalendar","2026-12-22"],["2. Adventný koncert – Andrea Zimányiová & Juraj Burian","2026-12-06","Levice","Koncert",48.22,18.61,"https://lialevice.sk/kalendar"],["Nitrianske vianočné mestečko","2026-11-27","Nitra","Trhy",48.31,18.09,"https://nitra.sk/kulturna-ponuka/","2026-12-31"]].map(([nazov,datum,mesto,kategoria,lat,lon,url,koniec])=>({nazov,datum,mesto,kategoria,lat,lon,url,koniec,zdroj:'Regionálny kalendár',obrazok:'',popis:'Termín overte v oficiálnom kalendári.'}));
for(const p of regionalne){if(!podujatia.some(x=>String(x.nazov).toLowerCase()===p.nazov.toLowerCase()&&String(x.datum).slice(0,10)===p.datum&&x.mesto===p.mesto))podujatia.push(p);}
const ostravaEvents = [["SORFEST 2027 Open Air","2027-06-05","2027-06-05",49.83,18.3],["Rock in Ostrava 2027","2027-06-12","2027-06-12",49.82,18.28],["Beats for Love 2027","2027-07-02","2027-07-05",49.82,18.28],["Colours of Ostrava 2027","2027-07-21","2027-07-24",49.82,18.28]].map(([nazov,datum,koniec,lat,lon])=>({nazov,datum,koniec,lat,lon,mesto:'Ostrava',kategoria:'Hudobný festival',zdroj:'Visit Ostrava',url:"https://www.visitostrava.eu/cz/akce/festivaly/?datum_do=2050-12-31&datum_od=2026-12-02",obrazok:'',popis:'Termín a miesto podľa kalendára Visit Ostrava.'}));
for(const p of ostravaEvents){if(!podujatia.some(x=>x.nazov===p.nazov&&String(x.datum).slice(0,10)===p.datum))podujatia.push(p);}
for (const event of jasnaEvents) {
  const title = normalizeEvent(event.nazov);
  if (!podujatia.some(item => normalizeEvent(item.nazov) === title && String(item.datum).slice(0, 10) === event.datum)) {
    podujatia.push(event);
  }
}
const cpmPodujatia2027 = [
  ["2027-04-16", "2027-04-18", "Jarná cena Brna", "Brno", "CZ"],
  ["2027-05-01", "2027-05-02", "Cestné preteky motocyklov – Staré Město", "Staré Město", "CZ", true],
  ["2027-05-08", "2027-05-09", "Jazda pravidelnosti – Hričov", "Hričov", "SK"],
  ["2027-05-22", "2027-05-23", "300 zatáček Gustava Havla", "Hořice", "CZ"],
  ["2027-05-22", "2027-05-23", "Alpe Adria – Brno", "Brno", "CZ"],
  ["2027-05-28", "2027-05-30", "Cestné preteky motocyklov – Trenčín", "Letisko Trenčín", "SK", true],
  ["2027-05-28", "2027-05-30", "IDM – Brno", "Brno", "CZ"],
  ["2027-06-04", "2027-06-06", "WorldSBK – Most", "Most", "CZ"],
  ["2027-06-12", "2027-06-13", "Cestné preteky motocyklov – Jičín", "Jičín", "CZ"],
  ["2027-06-18", "2027-06-20", "Majstrovstvá sveta MotoJunior – Brno", "Brno", "CZ"],
  ["2027-06-25", "2027-06-27", "IDM – Most", "Most", "CZ"],
  ["2027-07-02", "2027-07-04", "Cena Slovenska – Slovakia Ring", "Slovakia Ring", "SK"],
  ["2027-07-09", "2027-07-11", "Česká Tourist Trophy a IRRC", "Hořice", "CZ"],
  ["2027-07-09", "2027-07-11", "Alpe Adria – Most", "Most", "CZ"],
  ["2027-07-16", "2027-07-18", "MotoGP – Brno", "Brno", "CZ"],
  ["2027-07-24", "2027-07-25", "Cestné preteky motocyklov – Kopčany", "Kopčany", "SK"],
  ["2027-07-31", "2027-08-01", "Cestné preteky motocyklov – Nepomuk", "Nepomuk", "CZ"],
  ["2027-08-27", "2027-08-29", "European Series Road Racing, finále", "Trenčín, letisko", "SK"],
  ["2027-09-03", "2027-09-05", "Alpe Adria – Slovakia Ring", "Slovakia Ring", "SK"],
  ["2027-09-04", "2027-09-05", "Cestné preteky motocyklov – Dymokury", "Dymokury", "CZ"],
  ["2027-09-11", "2027-09-12", "Cestné preteky motocyklov – Branná", "Branná", "CZ"],
].map(([datum, koniec, nazov, mesto, krajina, uncertain]) => ({
  datum, koniec, nazov, mesto, krajina,
  kategoria: 'Motorizmus',
  zdroj: 'SMF',
  url: smfCpm2027,
  terminStatus: uncertain ? 'Nepotvrdený termín' : 'Predbežný termín',
}));

const rundaanVeterany2027 = 'https://rundaan.com/calendar-2027/slovakia/sk/';
const veteranskePodujatia2027 = [
  ["2027-01-28", "2027-01-31", "500 km Winter Edition", "Poprad", "500-km-winter-edition", "Potvrdený termín"],
  ["2027-07-01", "2027-07-04", "Tatranský Oldtimer", "Poprad", "tatransky-oldtimer", "Očakávaný termín"],
  ["2027-07-17", "2027-07-18", "Pezinská Baba Hill Climb", "Pezinok", "pezinska-baba-hill-climb", "Očakávaný termín"],
  ["2027-07-29", "2027-08-01", "Retro Show Vígľaš", "Vígľaš", "retro-show-viglas", "Očakávaný termín"],
  ["2027-08-06", "2027-08-08", "Histo Cup Slovakia Ring", "Orechová Potôň", "histo-cup-slovakiaring", "Potvrdený termín"],
  [null, null, "500 km slovenských", "", "500-km-slovenskych", "Termín bude oznámený"],
  [null, null, "Piešťanské Zlaté Stuhy Concours d’Élégance", "Piešťany", "piestanske-zlate-stuhy-concours-delegance", "Termín bude oznámený"],
].map(([datum, koniec, nazov, mesto, slug, terminStatus]) => ({
  datum, koniec, nazov, mesto, terminStatus,
  krajina: 'SK',
  kategoria: 'Motorizmus – veterány',
  zdroj: 'RUNDAAN',
  url: rundaanVeterany2027 + '#e-' + slug,
}));

const existingEventKeys = new Set(podujatia.map(event => normalizeEvent(event.nazov) + '|' + String(event.datum).slice(0, 10)));
for (const event of [...motoPodujatia2027, ...cpmPodujatia2027, ...veteranskePodujatia2027.filter(event => event.datum)]) {
  if (!existingEventKeys.has(normalizeEvent(event.nazov) + '|' + event.datum)) podujatia.push(event);
}
const buducePodujatia = podujatia.filter(p => p.datum && String(p.koniec||p.datum).slice(0,10) >= dnes);
  podujatia = [...buducePodujatia].sort((a, b) => new Date(a.datum) - new Date(b.datum)).concat(motoristickePodujatia);
  
const motoAkcie = podujatia.filter(p =>
  (!p.datum || String(p.koniec || p.datum).slice(0,10) >= dnes) &&
  /motoriz|motokros|motocross|motocyk|motork|moto zraz|superbike|road racing|cestné preteky|okruh|enduro|motard|speedway|plochá dráha/i.test(
    `${p.nazov || ''} ${p.kategoria || ''}`
  )
);



  
const motoList = document.getElementById('moto-list');
if (motoList) {
  const vsetkyMoto = [
    ...motoAkcie.filter(p => p.datum),
    ...aktualneSmfPodujatia,
    ...veteranskePodujatia2027.filter(event => !event.datum),
    ...motoristickePodujatia
  ];

  const bezDuplicit = [...new Map(
    vsetkyMoto.map(p => [`${p.nazov}|${p.datum || ''}`, p])
  ).values()];

  const formatDate = date => new Date(date).toLocaleDateString(document.documentElement.lang || 'sk', {timeZone: 'UTC'});
  const dates = event => {
    if (!event.datum) return eventText(event.terminStatus || 'Kalendár podujatí');
    const start = formatDate(event.datum);
    return event.koniec && event.koniec !== event.datum ? start + ' – ' + formatDate(event.koniec) : start;
  };
  motoList.replaceChildren(...bezDuplicit.map(event => {
    const card = document.createElement('article');
    card.className = 'event-card';
    card.style.cssText = 'padding:16px;margin:12px 0';
    const title = document.createElement('h3');
    title.textContent = event.nazov;
    const schedule = document.createElement('p');
    schedule.textContent = '📅 ' + dates(event) + (event.mesto ? ' 📍 ' + event.mesto : '');
    const source = document.createElement('p');
    const isVeteranEvent = event.kategoria === 'Motorizmus – veterány';
    source.textContent = [
      (isVeteranEvent ? '🚗 ' + eventText(event.kategoria) + ' · ' : '🏍️ ') + (event.zdroj || 'SMF – Slovenská motocyklová federácia'),
      event.datum && event.terminStatus && eventText(event.terminStatus),
    ].filter(Boolean).join(' · ');
    card.append(title, schedule, source);
    if (/^https?:[/][/]/i.test(event.url || '')) {
      const link = document.createElement('a');
      link.href = event.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = eventText('Podrobnosti →');
      card.append(link);
    }
    return card;
  }));
  document.getElementById('moto-calendar-source').href = revvniMoto2027;
}

  const typeButtons = [...document.querySelectorAll('[data-event-type]')];
  const patterns = {music:/koncert|hudb|music|festival|opera/,culture:/kultur|divadl|theat|vystav|exhib|kino|film|muze/,sport:/sport|futbal|fotbal|hokej|beh|be h|cyklo|maraton/,moto:/motoriz|motocyk|motokros|motocross|motork|moto|rally|enduro|automobil/,family:/rodin|deti|detsk|family|children|pohad|rozprav/,fair:/\b(?:jarmok\w*|jarmark\w*|trh\w*|slavnost\w*|hody|hodov\w*|fair|market\w*|pout\w*|mikulas\w*)\b/,food:/gastro|jedlo|food|vino|pivo|degust|kulin/};
  const localSlovakNames=new Set(["Levický hrad","Vápnik – Šiklóš","Margita-Ilona","Santovka","Hrad Gýmeš","Počúvadlianske jazero","Skalné obydlia Brhlovce","Hrad Hrušov","Arborétum Mlyňany","Nitriansky hrad","Sitno","Zobor","Štrbské Pleso","Hrebienok","Oravský hrad","Spišský hrad","Bojnický zámok","Trenčiansky hrad","Hrad Devín","Slovenský raj – Podlesok","Donovaly","Jánošíkove diery","Šútovský vodopád","Súľovské skaly","Demänovská jaskyňa slobody","Veľký Rozsutec","Veľký Kriváň","Kráľova hoľa","Chopok","Ďumbier","Liptovská Mara","Vodné dielo Žilina","Dunajská hrádza – Gabčíkovo"]);
  const czechNames=new Set(['Pustevny','Macocha','Karlštejn','Zoo Praha','Lednice','Hluboká nad Vltavou','Lednický zámok','Hrad Bouzov','Adršpašské skaly','Prachovské skály','Špindlerův Mlýn','Labská přehrada','Medvědín','Sněžka','Praděd','Lysá hora','Radhošť','Ještěd','Klínovec','Velký Javorník','Říp','Milešovka','Třeboň','Lipno nad Vltavou']);
  let eventRequest=0, gpsCenter=null, gpsMode=false, gpsPending=false, activeType="all";
  const cityCache=new Map(), citySelections=new Map();
  const dateFrom = document.getElementById('search-from');
  const dateTo = document.getElementById('search-to');
  function updateDateRange() {
    dateTo.min = dateFrom.value;
    dateTo.setCustomValidity(dateTo.validity.rangeUnderflow
      ? translatePageText('Dátum do musí byť rovnaký alebo neskorší ako dátum od.')
      : '');
  }
  dateFrom.addEventListener('input', updateDateRange);
  dateTo.addEventListener('input', updateDateRange);
  function nearbyTripDistance(center, latitude, longitude) {
    const rad = Math.PI / 180;
    const arc = Math.sin((latitude - center.latitude) * rad / 2) ** 2
      + Math.cos(center.latitude * rad) * Math.cos(latitude * rad)
      * Math.sin((longitude - center.longitude) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, arc)));
  }
  async function showEventType(type, useKeyword=false) {
    const request=++eventRequest; activeType=type;
    const list=document.getElementById('event-list'), status=document.getElementById('event-type-status'), moto=document.getElementById('motoristicke');
    if(!list||!status)return;
    const countryField = document.getElementById('search-country');
    const selectedCountry = countryField?.value || 'all';
    const where = document.getElementById('search-where')?.value.trim() || '';
    const keyword = useKeyword ? normalizeEvent(document.getElementById('search-what')?.value).trim() : '';
    const place = normalizeEvent(where || keyword).trim().replace(/\s+/g, ' ');
    const krkonose = !gpsMode && /^(?:(?:v|vo|do) )?(?:(?:ceske )?krkonos(?:e|iach|ich)?|giant mountains|karkonosz(?:e|ach))(?:\s*[,–-]\s*(?:cesko|ceska republika|cz|czechia|czech republic))?[.!?]?$/.test(place);
    const country = krkonose && selectedCountry === 'sk' ? 'cz' : selectedCountry;
    if (countryField && country !== selectedCountry) countryField.value = country;
    const what = !where && krkonose ? '' : keyword;
    const when = dateFrom.value || dateTo.value;
    const until = dateTo.value || when;
    const radius=Number(document.getElementById('search-radius')?.value||50);
    typeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.eventType===type)));
    if(moto)moto.hidden=type!=='moto'||country!=='all'||!!where||gpsMode;
    document.getElementById('nearby-results')?.replaceChildren();
    document.getElementById('search-result')?.remove();
    list.replaceChildren();status.textContent=eventText('Vyhľadávam podujatia…');
    let center=gpsMode?gpsCenter:null;
    if(gpsMode&&!center){status.textContent=gpsPending?eventText('Zisťujem aktuálnu polohu…'):eventText('Poloha nie je dostupná. Povoľ GPS a skús znova.');return;}
    let placeOptions=[], placeKey='';
    if (krkonose) {
      center = { name: 'Špindlerův Mlýn', country_code: 'CZ', latitude: 50.725, longitude: 15.609 };
    } else if(where&&!gpsMode){
      placeKey=country+'|'+normalizeEvent(where);
      try{
        if(cityCache.has(placeKey))placeOptions=cityCache.get(placeKey);
        else {
          const u=new URL('https://geocoding-api.open-meteo.com/v1/search');
          u.search=new URLSearchParams({name:where.split(',')[0].trim(),count:'50',language:'sk',...(country==='all'?{}:{countryCode:country.toUpperCase()})});
          let results=[];
          try{
            const response=await fetch(u,{signal:AbortSignal.timeout(10000)});
            if(response.ok)results=(await response.json()).results||[];
          }catch{}
          placeOptions=kamvPlaceCandidates(results,where,country);
          if(placeOptions.length)cityCache.set(placeKey,placeOptions);
        }
        center=placeOptions.find(p=>String(p.id)===citySelections.get(placeKey))||placeOptions[0]||null;
      }catch{}
      if(request!==eventRequest)return;
    }
    if(center||when){
      const panel=document.createElement('article');
      panel.className='event-card';
      panel.style.cssText='grid-column:1/-1;border:1px solid #b5cfc0;background:#f8fbf8';
      list.append(panel);
      if(center){
        const label=document.createElement('p');
        label.style.cssText='font-weight:600;margin:0 0 10px';
        label.textContent='📍 '+kamvWx('place')+': '+kamvPlaceLabel(center);
        panel.append(label);
        if(placeOptions.length>1){
          const select=document.createElement('select');
          select.setAttribute('aria-label',kamvWx('place'));
          select.style.cssText='width:100%;margin-bottom:12px;max-width:100%;padding:10px;border:1px solid #aebfb5;border-radius:8px;color:#174e3b;background:white';
          for(const p of placeOptions){
            const option=document.createElement('option');
            option.value=String(p.id);option.textContent=kamvPlaceLabel(p);option.selected=p===center;select.append(option);
          }
          select.addEventListener('change',()=>{citySelections.set(placeKey,select.value);void showEventType(type,useKeyword);});
          panel.append(select);
        }
      }
      if(when)void kamvForecast(panel,center,when);
    }
    // Exact encyclopedia articles only; no unrelated stock photos.
    const photoPages={'Levický hrad':'Levický hrad','Vápnik – Šiklóš':'Vápnik (vrch)','Skalné obydlia Brhlovce':'Skalné obydlia v Brhlovciach','Arborétum Mlyňany':'Arborétum Mlyňany','Počúvadlianske jazero':'Počúvadlianske jazero','Sitno':'Sitno (vrch)','Hrad Gýmeš':'Gýmeš','Hrad Hrušov':'Hrušov (hrad)','Nitriansky hrad':'Nitriansky hrad','Rakytov':'Rakytov (Veľká Fatra)'};
    async function addTouristPhoto(card,name){
      if (name === "Oravský hrad") return addOravaCastlePhoto(card);
      if(!Object.prototype.hasOwnProperty.call(photoPages,name))return;
      try{
        const q=new URLSearchParams({action:'query',format:'json',origin:'*',redirects:'1',prop:'pageimages',piprop:'name',pilicense:'free',titles:photoPages[name]});
        const response=await fetch('https://sk.wikipedia.org/w/api.php?'+q);if(!response.ok)return;
        const data=await response.json();const page=Object.values(data.query?.pages||{})[0];if(!page?.pageimage)return;
        const f=new URLSearchParams({action:'query',format:'json',origin:'*',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640',titles:'File:'+page.pageimage});
        const cr=await fetch('https://commons.wikimedia.org/w/api.php?'+f);if(!cr.ok)return;
        const cd=await cr.json();const image=Object.values(cd.query?.pages||{})[0]?.imageinfo?.[0];if(!image?.thumburl||!image.descriptionurl||!card.isConnected)return;
        const meta=image.extmetadata||{};const license=meta.LicenseShortName?.value||'';if(!/^(CC BY(?:-SA)? [0-9.]+|CC0|Public domain)$/i.test(license))return;
        const src=new URL(image.thumburl), creditUrl=new URL(image.descriptionurl);if(src.hostname!=='upload.wikimedia.org'||creditUrl.hostname!=='commons.wikimedia.org'||src.protocol!=='https:'||creditUrl.protocol!=='https:')return;
        const plain=s=>new DOMParser().parseFromString(s||'','text/html').body.textContent.trim();
        const author=plain(meta.Artist?.value);if(!author&&!/public domain|CC0/i.test(license))return;
        const figure=document.createElement('figure');figure.style.margin='0 0 12px';
        const img=document.createElement('img');img.src=src.href;img.alt=name;img.loading='lazy';img.style.cssText='width:100%;max-height:230px;object-fit:contain;border-radius:12px;display:block';
        const caption=document.createElement('figcaption');caption.style.cssText='font-size:11px;overflow-wrap:anywhere';
        const credit=document.createElement('a');credit.href=creditUrl.href;credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent=[author,license,'Wikimedia Commons'].filter(Boolean).join(' · ');caption.append(credit);
        const lic=meta.LicenseUrl?.value;if(lic){try{const u=new URL(lic);if(u.protocol==='https:'&&u.hostname==='creativecommons.org'){const a=document.createElement('a');a.href=u.href;a.textContent=' · '+eventText('Licencia');caption.append(a);}}catch{}}
        figure.append(img,caption);img.addEventListener('error',()=>figure.remove(),{once:true});card.prepend(figure);
      }catch{}
    }
    const tripKeywords = [
      [/^(turistik\w*|vylet\w*|hiking|hikes?|trips?|walking|wycieczk\w*|turystyka piesza|kirandul\w*|turaz\w*|tura)$/, 'all'],
      [/^(hrad\w*|zam\w*|castles?|chateaux|palaces?|palac\w*|varak|kastely\w*)$/, 'Hrady'],
      [/^(kupalis\w*|kupan\w*|swimming|kapiel\w*|basen\w*|furdo\w*|usz\w*)$/, 'Kúpanie'],
      [/^(cykl\w*|cycling|biking|rower\w*|kerekpar\w*)$/, 'Cyklistika'],
      [/^(prirod\w*|nature|przyrod\w*|termeszet\w*)$/, 'Príroda'],
      [/^(vyhliad\w*|rozhled\w*|rozhlad\w*|viewpoints?|punkty widokowe|punkt widokowy|kilato\w*)$/, 'Turistika'],
    ];
    const kind = tripKeywords.find(([pattern]) => pattern.test(what.trim()))?.[1];
    const namedPlaces = kind ? [] : findTripDestinations(what);
    if ((kind || namedPlaces.length) && type === 'all' && !gpsMode) {
      const candidates = kind
        ? touristPoints.filter(([category]) => kind === 'all'
          ? ['Turistika', 'Príroda', 'Hrady', 'Kúpanie', 'Kultúra', 'Rodina'].includes(category)
          : category === kind)
        : namedPlaces;
      const countryNames = country === 'sk' ? localSlovakNames : czechNames;
      const places = candidates
        .filter(([, name]) => country === 'all' || countryNames.has(name))
        .map(p => {
          if (!center) return {p, km: null};
          return {p, km: nearbyTripDistance(center, p[2], p[3])};
        })
        .filter(({p}) => !where || center || normalizeEvent(p[1]).includes(normalizeEvent(where)))
        .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
      status.textContent = [
        eventText('Výletné ciele: {count}', {count: places.length}),
        center && eventText('vzdialenosť vzdušnou čiarou od {place}', {place: kamvPlaceLabel(center)}),
        where && !center && eventText('Mesto sa nepodarilo lokalizovať. Zobrazujem iba zhodu názvu mesta.'),
      ].filter(Boolean).join(' • ');
      const groups = center ? [
        [eventText('Do {radius} km', {radius}), places.filter(({km}) => km <= radius)],
        [eventText('{radius}+ km – vzdialenejšie výlety', {radius}), places.filter(({km}) => km > radius)],
      ] : [[eventText('Výletné ciele'), places]];
      const distance = new Intl.NumberFormat(document.documentElement.lang, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
      let firstTitle;
      for (const [label, items] of groups) {
        const heading = document.createElement('h3');
        heading.textContent = label + ' (' + items.length + ')';
        heading.style.gridColumn = '1/-1';
        list.append(heading);
        for (const {p: [category, name, , , description], km} of items) {
          const card = document.createElement('article');
          card.className = 'event-card';
          const title = document.createElement('h3');
          title.textContent = name;
          firstTitle ??= title;
          const info = document.createElement('p');
          info.textContent = [
            eventText(category),
            km !== null && eventText('približne {distance} km', {distance: distance.format(km)}),
          ].filter(Boolean).join(' • ');
          const desc = document.createElement('p');
          desc.textContent = eventText(description || 'Pred návštevou overte dostupnosť.');
          const link = document.createElement('a');
          link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name);
          link.textContent = eventText('Mapa a navigácia →');
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          card.append(title, info, desc, link);
          if (name === "Oravský hrad") addOravaCastleContact(card);
          list.append(card);
          void addTouristPhoto(card, name);
        }
      }
      return namedPlaces.length && places.length === 1 && !center && !when ? firstTitle : status;
    }
    let matches=podujatia.filter(p=>p.datum&&Number.isFinite(Date.parse(p.datum))&&(country==='all'||(country==='sk'?(p.krajina === 'SK' || ['Pútač.sk','Regionálny kalendár','Jasná'].includes(p.zdroj)):(p.krajina === 'CZ' || ['GoToBrno','GoToBrno.cz','Visit Ostrava'].includes(p.zdroj))))&&(type==='all'||(patterns[type]?.test(normalizeEvent(p.kategoria+' '+p.nazov)) && (type!=='fair'||!(/\b(?:kino|film\w*|divadl\w*|prednask\w*|sport\w*)\b/.test(normalizeEvent(p.kategoria)) && !patterns.fair.test(normalizeEvent(p.nazov))))))&&(!what||normalizeEvent([p.nazov,p.kategoria,p.popis].join(' ')).includes(what))&&(!when||(String(p.datum).slice(0,10)<=until&&String(p.koniec||p.datum).slice(0,10)>=when))).map(p=>{
      let km=null;
      if(center&&p.lat!=null&&p.lon!=null&&String(p.lat).trim()&&String(p.lon).trim()){
        const lat=Number(p.lat),lon=Number(p.lon),rad=Math.PI/180;
        if(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180){
          km = nearbyTripDistance(center, lat, lon);
        }
      }
      return {...p,km};
    }).filter(p=>!where||center||normalizeEvent(p.mesto).includes(normalizeEvent(where))).sort((a,b)=>(a.km??Infinity)-(b.km??Infinity)||Date.parse(a.datum)-Date.parse(b.datum));
    if(gpsMode)matches=matches.filter(p=>Number.isFinite(p.km)&&p.km<=radius);
    status.textContent = [
      gpsMode && eventText('Do {radius} km od tvojej polohy', {radius}),
      where && !center && eventText('Mesto sa nepodarilo lokalizovať. Zobrazujem iba zhodu názvu mesta.'),
      eventText('Nájdené podujatia: {count}', {count: matches.length}),
      center && !gpsMode && eventText('vzdialenosť vzdušnou čiarou od {place}', {place: kamvPlaceLabel(center)}),
    ].filter(Boolean).join(' • ');
    function appendGroup(label,items){
      if(label){const heading=document.createElement('h3');heading.textContent=label+' ('+items.length+')';heading.style.gridColumn='1/-1';list.append(heading);}
      if(!items.length){const empty=document.createElement('p');empty.textContent=eventText('V dostupných zdrojoch nie sú podujatia.');list.append(empty);return;}
      let shown=0;
      const more=document.createElement('button');more.type='button';more.textContent=eventText('Zobraziť ďalšie podujatia');more.style.gridColumn='1/-1';
      function batch(){
        more.remove();
        for(const p of items.slice(shown,shown+30)){
          const card=document.createElement('article');card.className='event-card';
          const visual=document.createElement('div');
          visual.style.cssText='position:relative;overflow:hidden;border-radius:12px;min-height:145px;background:linear-gradient(135deg,#164c43,#387c69);color:white;display:grid;place-items:center;text-align:center;padding:12px';
          const category=normalizeEvent(p.kategoria+' '+p.nazov);
          const symbol=/vianoc|vanoc|advent|mikulas/.test(category)?'🎄':patterns.fair.test(category)?'🎡':patterns.music.test(category)?'🎵':patterns.sport.test(category)?'⚽':patterns.moto.test(category)?'🏍️':patterns.family.test(category)?'🎈':patterns.food.test(category)?'🍽️':'🎭';
          const illustration=document.createElement('div');
          const emoji=document.createElement('div');emoji.textContent=symbol;emoji.style.fontSize='54px';emoji.setAttribute('aria-hidden','true');
          const label=document.createElement('small');label.textContent=eventText('Ilustračná grafika');
          illustration.append(emoji,label);visual.append(illustration);card.append(visual);
          const raw=typeof p.obrazok==='string'?p.obrazok:p.obrazok?.url||p.obrazok?.src;
          if(raw)try{const u=new URL(raw,p.zdroj==='Pútač.sk'?'https://putac.sk/':p.url);if(u.protocol==='https:'){const img=document.createElement('img');img.alt=eventText(p.nazov)||eventText('Podujatie');img.loading='lazy';img.style.cssText='width:100%;max-height:240px;object-fit:contain;border-radius:10px;display:none';img.referrerPolicy='no-referrer';img.onload=()=>{illustration.hidden=true;img.style.display='block';visual.style.padding='0';visual.style.background='transparent';};img.onerror=()=>img.remove();visual.append(img);img.src=u.href;}}catch{}
          const h=document.createElement('h3');h.textContent=eventText(p.nazov);card.append(h);
          const info=document.createElement('p');
          const start = String(p.datum).slice(0, 10);
          const end = String(p.koniec || p.datum).slice(0, 10);
          const dateOptions = { timeZone: 'UTC' };
          const date = new Date(start).toLocaleDateString(document.documentElement.lang || 'sk', dateOptions);
          const dates = end > start && Number.isFinite(Date.parse(end))
            ? date + ' – ' + new Date(end).toLocaleDateString(document.documentElement.lang || 'sk', dateOptions)
            : date;
          info.textContent=[dates,p.mesto,p.km===null?'':new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(p.km)+' km',eventText(p.kategoria),p.terminStatus && eventText(p.terminStatus)].filter(Boolean).join(' • ');card.append(info);
          try{const u=new URL(p.url);if(['https:','http:'].includes(u.protocol)){const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=eventText('Podrobnosti →');card.append(a);}}catch{}
          group.append(card);
        }
        shown+=30;if(shown<items.length)group.append(more);
      }
      const group=document.createElement('div');group.style.cssText='grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px';list.append(group);more.onclick=batch;batch();
    }
    if (center && !matches.some(p => Number.isFinite(p.km) && p.km <= radius)) {
      const nearbyTrips = touristPoints
        .filter(([, name]) => country === 'all' || (country === 'sk' ? localSlovakNames : czechNames).has(name))
        .map(([, name, lat, lon]) => ({ name, km: nearbyTripDistance(center, lat, lon) }))
        .filter(trip => trip.km <= radius && (!krkonose || trip.name !== center.name))
        .sort((a, b) => a.km - b.km)
        .slice(0, 3);
      if (nearbyTrips.length) {
        const panel = document.createElement('article');
        panel.className = 'event-card';
        panel.style.gridColumn = '1 / -1';
        const title = document.createElement('h3');
        title.textContent = eventText('Tipy na výlety do {radius} km', {radius});
        const description = document.createElement('p');
        description.textContent = eventText('V tomto okruhu sme nenašli podujatia pre zvolený výber. Pozri si výletné ciele v okolí.');
        const items = document.createElement('ul');
        const distance = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 1});
        for (const {name, km} of nearbyTrips) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.textContent = name;
          link.href = '/hladat.html?' + new URLSearchParams({lang: document.documentElement.lang, what: name});
          item.append(link, ' · ' + eventText('približne {distance} km', {distance: distance.format(km)}));
          items.append(item);
        }
        panel.append(title, description, items);
        list.append(panel);
      }
    }
    if(gpsMode){appendGroup(eventText('Do {radius} km', {radius}),matches);}
    else if(center){appendGroup(eventText('Do {radius} km', {radius}),matches.filter(p=>p.km!==null&&p.km<=radius));appendGroup(eventText('{radius}+ km – vzdialenejšie podujatia', {radius}),matches.filter(p=>p.km!==null&&p.km>radius));const unknown=matches.filter(p=>p.km===null&&normalizeEvent(p.mesto).includes(normalizeEvent(where)));if(unknown.length)appendGroup(eventText('V meste – vzdialenosť neznáma'),unknown);}
    else appendGroup('',matches);
    return status;
  }

  async function searchAndFocus() {
    updateDateRange();
    if (!dateTo.reportValidity()) return;
    gpsMode = false;
    gpsCenter = null;
    const pending = showEventType('all', true);
    const request = eventRequest;
    const result = await pending;
    if (!result || request !== eventRequest) return;
    result.tabIndex = -1;
    result.focus({preventScroll: true});
    result.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'center',
    });
  }
  const gpsButton=document.getElementById('nearby-events'), gpsRadius=document.getElementById('search-radius');
  function updateGpsLabel() {
    if (!gpsButton) return;
    const label = gpsButton.dataset.distanceLabel || '📍 Akcie v mojom okolí (do {radius} km)';
    gpsButton.textContent = label.replace('{radius}', gpsRadius.value);
  }
  updateGpsLabel();
  gpsRadius?.addEventListener('change',()=>{updateGpsLabel();if(gpsMode)showEventType(activeType);});
  document.getElementById('search-country')?.addEventListener('change',()=>{if(gpsMode)showEventType(activeType);});
  gpsButton?.addEventListener('click',()=>{
    gpsMode=true;gpsCenter=null;gpsPending=true;gpsButton.disabled=true;
    document.getElementById('search-where').value='';
    showEventType(activeType);
    document.getElementById('podujatia')?.scrollIntoView({behavior:'smooth'});
    const fail=()=>{gpsPending=false;gpsButton.disabled=false;showEventType(activeType);};
    if(!navigator.geolocation){fail();return;}
    navigator.geolocation.getCurrentPosition(p=>{gpsPending=false;gpsButton.disabled=false;if(!gpsMode)return;gpsCenter={latitude:p.coords.latitude,longitude:p.coords.longitude,name:'tvojej polohy'};showEventType(activeType);},fail,{timeout:15000,maximumAge:60000});
  });
  document.getElementById('search-where')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchButton?.click();}});
  typeButtons.forEach(b=>b.addEventListener('click',()=>showEventType(b.dataset.eventType)));
  document.querySelector('#podujatia .section-title a')?.addEventListener('click',()=>showEventType('all'));
  function revealMoto() {
    if (location.hash !== '#motoristicke') return;
    void showEventType('moto');
    const calendar = document.getElementById('motoristicke');
    if (calendar) {
      calendar.hidden = false;
      calendar.scrollIntoView();
    }
  }
  window.addEventListener('hashchange',revealMoto);
  const searchParams = new URLSearchParams(location.search);
  const initialQuery = searchParams.get('what')?.trim();
  if (initialQuery) document.getElementById('search-what').value = initialQuery;
  if (location.hash === '#motoristicke') revealMoto();
  else if (initialQuery) void searchAndFocus();
  else void showEventType('all');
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

  searchButton?.addEventListener('click', searchAndFocus);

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
  
  renderEventMap(touristPoints, buducePodujatia);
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

function renderEventMap(touristPoints, podujatia) {
  const mapaElement = document.getElementById('mapa-podujati');

if (mapaElement && typeof L !== 'undefined') {
  
  const mapa = L.map('mapa-podujati').setView([49.2, 17.0], 7);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(mapa);

  const groups = {};
  const colors = {'Podujatia':'#2563eb','Hudba':'#9333ea','Šport':'#16a34a','Kultúra':'#ea580c','Moto':'#dc2626','Turistika':'#15803d','Cyklistika':'#0891b2','Rodina':'#db2777','Príroda':'#65a30d','Hrady':'#92400e','Kemping':'#0f766e','Kúpanie':'#0284c7'};
  for (const name of Object.keys(colors)) groups[name]=L.layerGroup().addTo(mapa);
  const points=touristPoints;
  function addPoint(group,name,lat,lon,detail,url){
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return;
    const popup=document.createElement('div');
    const title=document.createElement('strong');title.textContent=name;popup.append(title);
    if(detail){const p=document.createElement('p');p.textContent=detail;popup.append(p);}
    const link=document.createElement('a');link.textContent=eventText('🗺️ Otvoriť v Google Maps');link.target='_blank';link.rel='noopener noreferrer';link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+' '+lat+','+lon);popup.append(link);
    try{const u=new URL(url);if(['https:','http:'].includes(u.protocol)){const more=document.createElement('a');more.href=u.href;more.target='_blank';more.rel='noopener noreferrer';more.textContent=eventText('Viac informácií');popup.append(document.createElement('br'),more);}}catch{}
    L.circleMarker([lat,lon],{radius:8,color:colors[group],fillColor:colors[group],fillOpacity:0.85,weight:2}).bindPopup(popup).addTo(groups[group]);
  }
  for(const [group,name,lat,lon,description] of points)addPoint(group,name,lat,lon,[description && eventText(description),eventText('Orientačný bod – pred cestou overte dostupnosť.')].filter(Boolean).join(' '));
  for(const p of podujatia){
    const k=String(p.kategoria||'').toLowerCase();
    const group=/motor|auto|moto|rally|zraz/.test(k)?'Moto':/hudba|koncert|festival/.test(k)?'Hudba':/šport|sport|beh/.test(k)?'Šport':/divadlo|kultúra|kultura|výstava|vystava/.test(k)?'Kultúra':'Podujatia';
    addPoint(group,p.nazov,p.lat,p.lon??p.lng,[p.mesto,p.datum?new Date(p.datum).toLocaleString(document.documentElement.lang || 'sk'):'',p.popis].filter(Boolean).join(' · '),p.url);
  }
  const overlays={};for(const name of Object.keys(groups))overlays['<span style="color:'+colors[name]+'">●</span> '+eventText(name)]=groups[name];
  L.control.layers(null,overlays,{collapsed:true}).addTo(mapa);
  setTimeout(()=>mapa.invalidateSize(),300);

}
}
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

  if (response.status === 429) return false;
  if (!response.ok) {
    throw new Error('Nepodarilo sa odoslať prihlasovací e-mail.');
  }
  return true;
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

  if (!localStorage.getItem('kamv_access_token') && !localStorage.getItem('kamv_refresh_token')) return;

  try {
    const { readConfig, restoreSession } = await import('./community-api.js');
    const config = await readConfig().catch(() => null);
    const session = await restoreSession(config?.url === SUPABASE_URL
      ? config : { url: SUPABASE_URL, key: SUPABASE_KEY });
    if (!session?.user) return;
    const { access: token, user } = session;
    const tlacidlo = document.querySelector('.login');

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
        form.append(h, p);
        if (config?.url === SUPABASE_URL && user.id === config.owner) {
          const admin = document.createElement('a');
          admin.href = '/admin/';
          admin.textContent = translatePageText('Správa fotiek a podujatí');
          const row = document.createElement('p');
          row.append(admin);
          form.append(row);
        }
        form.append(a, document.createElement('hr'), logout, close);
        dialog.showModal();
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
