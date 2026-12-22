const eventTranslations = {
  "Ilustračná grafika": ["Ilustrační grafika", "Illustration", "Grafika ilustracyjna", "Illusztráció"],
  "Podrobnosti →": ["Podrobnosti →", "Details →", "Szczegóły →", "Részletek →"],
  "Podujatie": ["Akce", "Event", "Wydarzenie", "Program"],
  "Zobraziť ďalšie podujatia": ["Zobrazit další akce", "Show more events", "Pokaż więcej wydarzeń", "További programok"],
  "V dostupných zdrojoch nie sú podujatia.": ["V dostupných zdrojích nejsou žádné akce.", "No events found in the available sources.", "Brak wydarzeń w dostępnych źródłach.", "Az elérhető forrásokban nincs program."],
  "Do {radius} km": ["Do {radius} km", "Within {radius} km", "Do {radius} km", "{radius} km-en belül"],
  "{radius}+ km – vzdialenejšie podujatia": ["{radius}+ km – vzdálenější akce", "{radius}+ km – events farther away", "{radius}+ km – dalsze wydarzenia", "{radius}+ km – távolabbi programok"],
  "V meste – vzdialenosť neznáma": ["Ve městě – vzdálenost neznámá", "In town – distance unknown", "W mieście – nieznana odległość", "A településen – ismeretlen távolság"],
  "Do {radius} km od tvojej polohy": ["Do {radius} km od tvé polohy", "Within {radius} km of your location", "Do {radius} km od Twojej lokalizacji", "A tartózkodási helyedtől {radius} km-en belül"],
  "Mesto sa nepodarilo lokalizovať. Zobrazujem iba zhodu názvu mesta.": ["Město se nepodařilo najít. Zobrazuji pouze shody názvu města.", "The town could not be located. Showing matches by town name only.", "Nie udało się ustalić położenia miejscowości. Wyświetlam wyniki według jej nazwy.", "A település helye nem található. Csak a településnév szerinti találatok jelennek meg."],
  "Nájdené podujatia: {count}": ["Nalezené akce: {count}", "Events found: {count}", "Znalezione wydarzenia: {count}", "Talált programok: {count}"],
  "vzdialenosť vzdušnou čiarou od {place}": ["vzdušná vzdálenost od {place}", "straight-line distance from {place}", "odległość w linii prostej od: {place}", "légvonalbeli távolság innen: {place}"],
  "Šport": ["Sport", "Sport", "Sport", "Sport"],
  "Koncert": ["Koncert", "Concert", "Koncert", "Koncert"],
  "Kultúra": ["Kultura", "Culture", "Kultura", "Kultúra"],
  "Divadlo": ["Divadlo", "Theatre", "Teatr", "Színház"],
  "Výstava": ["Výstava", "Exhibition", "Wystawa", "Kiállítás"],
  "Rodina": ["Rodina", "Family", "Rodzina", "Család"],
  "Jarmok": ["Jarmark", "Fair", "Jarmark", "Vásár"],
  "Festival": ["Festival", "Festival", "Festiwal", "Fesztivál"],
  "VIANOČNÝ STOLNOTENISOVÝ TURNAJ (Ivachnová)": ["Vánoční turnaj ve stolním tenise (Ivachnová)", "Christmas table tennis tournament (Ivachnová)", "Świąteczny turniej tenisa stołowego (Ivachnová)", "Karácsonyi asztalitenisz-torna (Ivachnová)"],
  "SWINGOVÉ VIANOCE: RK JAZZ BAND (Partizánska Ľupča)": ["Swingové Vánoce: RK Jazz Band (Partizánska Ľupča)", "Swing Christmas: RK Jazz Band (Partizánska Ľupča)", "Swingowe święta: RK Jazz Band (Partizánska Ľupča)", "Szvingkarácsony: RK Jazz Band (Partizánska Ľupča)"],
  "Hudobný festival": ["Hudební festival", "Music festival", "Festiwal muzyczny", "Zenei fesztivál"],
  "Motoristické": ["Motoristické", "Motorsport", "Motoryzacja", "Motorsport"],
  "Gastronómia": ["Gastronomie", "Food and drink", "Gastronomia", "Gasztronómia"],
  "Turistika": ["Turistika", "Hiking", "Turystyka piesza", "Túrázás"],
  "Vyhľadávam podujatia…": ["Vyhledávám akce…", "Searching for events…", "Wyszukuję wydarzenia…", "Programok keresése…"],
  "Zisťujem aktuálnu polohu…": ["Zjišťuji aktuální polohu…", "Finding your location…", "Ustalam Twoją lokalizację…", "A tartózkodási hely meghatározása…"],
  "Poloha nie je dostupná. Povoľ GPS a skús znova.": ["Poloha není dostupná. Povol přístup k poloze a zkus to znovu.", "Location is unavailable. Allow location access and try again.", "Lokalizacja jest niedostępna. Zezwól na dostęp do lokalizacji i spróbuj ponownie.", "A tartózkodási hely nem érhető el. Engedélyezd a helyhozzáférést, majd próbáld újra."],
  "Trasa Poprvé v Brně (2 hodiny)": ["Trasa Poprvé v Brně (2 hodiny)", "First time in Brno walking route (2 hours)", "Trasa Pierwszy raz w Brnie (2 godziny)", "Első alkalommal Brnóban – sétaútvonal (2 óra)"],
};
function eventText(message, values = {}) {
  const index = ['cs', 'en', 'pl', 'hu'].indexOf(document.documentElement.lang);
  const translated = eventTranslations[message]?.[index] ?? message;
  return translated.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}
