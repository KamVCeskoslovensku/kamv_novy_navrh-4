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
const buducePodujatia = podujatia.filter(p => p.datum && String(p.koniec||p.datum).slice(0,10) >= dnes);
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
  const patterns = {music:/koncert|hudb|music|festival|opera/,culture:/kultur|divadl|theat|vystav|exhib|kino|film|muze/,sport:/sport|futbal|fotbal|hokej|beh|be h|cyklo|maraton/,moto:/motoriz|motocyk|motokros|motocross|motork|moto|rally|enduro|automobil/,family:/rodin|deti|detsk|family|children|pohad|rozprav/,fair:/\b(?:jarmok\w*|jarmark\w*|trh\w*|slavnost\w*|hody|hodov\w*|fair|market\w*|pout\w*|mikulas\w*)\b/,food:/gastro|jedlo|food|vino|pivo|degust|kulin/};
  const touristPoints=[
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
  ,["Hrady","Levický hrad",48.222,18.606,"Historický hrad v Leviciach."],
["Turistika","Vápnik – Šiklóš",48.195,18.637,"Vyhliadkový cieľ pri Leviciach."],
["Kúpanie","Margita-Ilona",48.18,18.66,"Sezónne kúpalisko; overte otváracie hodiny."],
["Kúpanie","Santovka",48.15,18.77,"Termálne kúpalisko; overte prevádzku."],
["Hrady","Hrad Gýmeš",48.411,18.222],
["Príroda","Počúvadlianske jazero",48.403,18.856],
["Kultúra","Skalné obydlia Brhlovce",48.218,18.745],
["Hrady","Hrad Hrušov",48.467,18.407],
["Príroda","Arborétum Mlyňany",48.32,18.37],
["Hrady","Nitriansky hrad",48.318,18.087]];
  const localSlovakNames=new Set(["Levický hrad","Vápnik – Šiklóš","Margita-Ilona","Santovka","Hrad Gýmeš","Počúvadlianske jazero","Skalné obydlia Brhlovce","Hrad Hrušov","Arborétum Mlyňany","Nitriansky hrad","Sitno","Zobor","Štrbské Pleso","Hrebienok","Oravský hrad","Spišský hrad","Bojnický zámok","Trenčiansky hrad","Hrad Devín","Slovenský raj – Podlesok","Donovaly","Jánošíkove diery","Šútovský vodopád","Súľovské skaly","Demänovská jaskyňa slobody","Veľký Rozsutec","Veľký Kriváň","Kráľova hoľa","Chopok","Ďumbier","Liptovská Mara","Vodné dielo Žilina","Dunajská hrádza – Gabčíkovo"]);
  const czechNames=new Set(['Pustevny','Macocha','Karlštejn','Zoo Praha','Lednice','Hluboká nad Vltavou','Lednický zámok','Hrad Bouzov','Adršpašské skaly','Prachovské skály','Sněžka','Praděd','Lysá hora','Radhošť','Ještěd','Klínovec','Velký Javorník','Říp','Milešovka','Třeboň','Lipno nad Vltavou']);
  let eventRequest=0, gpsCenter=null, gpsMode=false, gpsPending=false, activeType="all";
  const cityCache=new Map();
  async function showEventType(type, useKeyword=false) {
    const request=++eventRequest; activeType=type;
    const list=document.getElementById('event-list'), status=document.getElementById('event-type-status'), moto=document.getElementById('motoristicke');
    if(!list||!status)return;
    const country=document.getElementById('search-country')?.value||'all';
    const where=document.getElementById('search-where')?.value.trim()||'';
    const what=useKeyword?normalizeEvent(document.getElementById('search-what')?.value):'';
    const when=document.getElementById('search-when')?.value||'';
    const radius=Number(document.getElementById('search-radius')?.value||50);
    typeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.eventType===type)));
    if(moto)moto.hidden=type!=='moto'||country!=='all'||!!where||gpsMode;
    document.getElementById('nearby-results')?.replaceChildren();
    document.getElementById('search-result')?.remove();
    list.replaceChildren();status.textContent=eventText('Vyhľadávam podujatia…');
    let center=gpsMode?gpsCenter:null;
    if(gpsMode&&!center){status.textContent=gpsPending?eventText('Zisťujem aktuálnu polohu…'):eventText('Poloha nie je dostupná. Povoľ GPS a skús znova.');return;}
    if(where&&!gpsMode){
      const key=country+'|'+normalizeEvent(where);
      try{
        if(cityCache.has(key))center=cityCache.get(key);
        else {
          const u=new URL('https://geocoding-api.open-meteo.com/v1/search');
          u.search=new URLSearchParams({name:where,count:'10',language:'sk',...(country==='all'?{}:{countryCode:country.toUpperCase()})});
          const response=await fetch(u,{signal:AbortSignal.timeout(10000)});
          if(!response.ok)throw Error('geocoding');
          const data=await response.json();
          const candidates=(data.results||[]).filter(x=>['SK','CZ'].includes(x.country_code)&&(country==='all'||x.country_code===country.toUpperCase()));
          center=candidates.find(x=>normalizeEvent(x.name)===normalizeEvent(where))||null;
          if(center)cityCache.set(key,center);
        }
      }catch{}
      if(request!==eventRequest)return;
    }
    // Exact encyclopedia articles only; no unrelated stock photos.
    const photoPages={'Levický hrad':'Levický hrad','Vápnik – Šiklóš':'Vápnik (vrch)','Skalné obydlia Brhlovce':'Skalné obydlia v Brhlovciach','Arborétum Mlyňany':'Arborétum Mlyňany','Počúvadlianske jazero':'Počúvadlianske jazero','Sitno':'Sitno (vrch)','Hrad Gýmeš':'Gýmeš','Hrad Hrušov':'Hrušov (hrad)','Nitriansky hrad':'Nitriansky hrad','Rakytov':'Rakytov (Veľká Fatra)'};
    async function addTouristPhoto(card,name){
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
    const placeQuery = what.trim().replace(/[.!?]+$/, '').trim();
    const placeName = placeQuery.replace(
      /^(?:ako sa dostanem (?:na|do|k)|jak se dostanu (?:na|do|k)|chcem ist (?:na|do|k)|chci jit (?:na|do|k)|how (?:do i|to) get to|jak dotrzec do|jak dojsc do|hogyan jutok el ide:|na|do|k|to)\s+/,
      '',
    );
    const namedPlaces = placeQuery && !kind
      ? touristPoints.filter(([, name]) => {
        const normalizedName = normalizeEvent(name);
        return normalizedName === placeQuery || normalizedName === placeName;
      })
      : [];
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
          const rad = Math.PI / 180;
          const [, , latitude, longitude] = p;
          const arc = Math.sin((latitude - center.latitude) * rad / 2) ** 2
            + Math.cos(center.latitude * rad) * Math.cos(latitude * rad)
            * Math.sin((longitude - center.longitude) * rad / 2) ** 2;
          return {p, km: 12742 * Math.asin(Math.sqrt(Math.min(1, arc)))};
        })
        .filter(({p}) => !where || center || normalizeEvent(p[1]).includes(normalizeEvent(where)))
        .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
      status.textContent = [
        eventText('Výletné ciele: {count}', {count: places.length}),
        center && eventText('vzdialenosť vzdušnou čiarou od {place}', {place: center.name}),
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
          list.append(card);
          void addTouristPhoto(card, name);
        }
      }
      return namedPlaces.length && places.length === 1 ? firstTitle : status;
    }
    let matches=podujatia.filter(p=>p.datum&&Number.isFinite(Date.parse(p.datum))&&(country==='all'||(country==='sk'?['Pútač.sk','Regionálny kalendár','Jasná'].includes(p.zdroj):['GoToBrno','GoToBrno.cz','Visit Ostrava'].includes(p.zdroj)))&&(type==='all'||(patterns[type]?.test(normalizeEvent(p.kategoria+' '+p.nazov)) && (type!=='fair'||!(/\b(?:kino|film\w*|divadl\w*|prednask\w*|sport\w*)\b/.test(normalizeEvent(p.kategoria)) && !patterns.fair.test(normalizeEvent(p.nazov))))))&&(!what||normalizeEvent([p.nazov,p.kategoria,p.popis].join(' ')).includes(what))&&(!when||(String(p.datum).slice(0,10)<=when&&String(p.koniec||p.datum).slice(0,10)>=when))).map(p=>{
      let km=null;
      if(center&&p.lat!=null&&p.lon!=null&&String(p.lat).trim()&&String(p.lon).trim()){
        const lat=Number(p.lat),lon=Number(p.lon),rad=Math.PI/180;
        if(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180){
          const a=Math.sin((lat-center.latitude)*rad/2)**2+Math.cos(center.latitude*rad)*Math.cos(lat*rad)*Math.sin((lon-center.longitude)*rad/2)**2;
          km=6371*2*Math.asin(Math.sqrt(Math.min(1,a)));
        }
      }
      return {...p,km};
    }).filter(p=>!where||center||normalizeEvent(p.mesto).includes(normalizeEvent(where))).sort((a,b)=>(a.km??Infinity)-(b.km??Infinity)||Date.parse(a.datum)-Date.parse(b.datum));
    if(gpsMode)matches=matches.filter(p=>Number.isFinite(p.km)&&p.km<=radius);
    status.textContent = [
      gpsMode && eventText('Do {radius} km od tvojej polohy', {radius}),
      where && !center && eventText('Mesto sa nepodarilo lokalizovať. Zobrazujem iba zhodu názvu mesta.'),
      eventText('Nájdené podujatia: {count}', {count: matches.length}),
      center && !gpsMode && eventText('vzdialenosť vzdušnou čiarou od {place}', {place: center.name}),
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
          info.textContent=[dates,p.mesto,p.km===null?'':new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(p.km)+' km',eventText(p.kategoria)].filter(Boolean).join(' • ');card.append(info);
          try{const u=new URL(p.url);if(['https:','http:'].includes(u.protocol)){const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=eventText('Podrobnosti →');card.append(a);}}catch{}
          group.append(card);
        }
        shown+=30;if(shown<items.length)group.append(more);
      }
      const group=document.createElement('div');group.style.cssText='grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px';list.append(group);more.onclick=batch;batch();
    }
    if(gpsMode){appendGroup(eventText('Do {radius} km', {radius}),matches);}
    else if(center){appendGroup(eventText('Do {radius} km', {radius}),matches.filter(p=>p.km!==null&&p.km<=radius));appendGroup(eventText('{radius}+ km – vzdialenejšie podujatia', {radius}),matches.filter(p=>p.km!==null&&p.km>radius));const unknown=matches.filter(p=>p.km===null&&normalizeEvent(p.mesto).includes(normalizeEvent(where)));if(unknown.length)appendGroup(eventText('V meste – vzdialenosť neznáma'),unknown);}
    else appendGroup('',matches);
    return status;
  }

  async function searchAndFocus() {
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
  function revealMoto(){if(location.hash==='#motoristicke')showEventType('moto');}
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
