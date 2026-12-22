const jasnaEvents = [
  ['Happy Beats', '2026-12-29', '2026-12-29', 'Koncert', 'happy-beats-29122026'],
  ['Silvester s Kali & Peter Pann', '2026-12-31', '2026-12-31', 'Koncert', 'silvester-s-kali-peter-pann'],
  ['Gopass Festival Jasná 2027', '2027-01-08', '2027-01-09', 'Hudobný festival', 'gopass-festival-jasna-2027'],
  ['FIS Ski World Cup Jasná 2027', '2027-01-23', '2027-01-24', 'Šport', 'fis-ski-world-cup-jasna-2027']
].map(([nazov, datum, koniec, kategoria, slug]) => ({
  nazov, datum, koniec, kategoria, mesto: 'Jasná, Demänovská Dolina',
  lat: 48.97, lon: 19.58, zdroj: 'Jasná', url: 'https://www.jasna.sk/aktivity/podujatia/' + slug
}));
