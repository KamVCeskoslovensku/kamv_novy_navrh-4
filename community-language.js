const languages = { sk: 'Slovenčina', cs: 'Čeština', en: 'English', pl: 'Polski', hu: 'Magyar' };
const requested = new URLSearchParams(location.search).get('lang');
const preferenceKey = 'kamv_community_language';
let saved;
try {
  saved = localStorage.getItem(preferenceKey);
  if (Object.hasOwn(languages, requested)) localStorage.setItem(preferenceKey, requested);
} catch {
  // The URL still selects the language when browser storage is unavailable.
}
const preferred = requested ?? saved;
export const language = Object.hasOwn(languages, preferred) ? preferred : 'sk';

// Slovak source text followed by Czech, English, Polish and Hungarian.
const strings = [
  ['Jazyk', 'Jazyk', 'Language', 'Język', 'Nyelv'],
  ['← Domov', '← Domů', '← Home', '← Strona główna', '← Kezdőlap'],
  ['Výlety a podujatia', 'Výlety a akce', 'Trips and events', 'Wycieczki i wydarzenia', 'Kirándulások és programok'],
  ['Česko a Slovensko vašimi očami', 'Česko a Slovensko vašima očima', 'Czechia and Slovakia through your eyes', 'Czechy i Słowacja waszymi oczami', 'Csehország és Szlovákia a ti szemetekkel'],
  ['Pridať fotografie', 'Přidat fotografie', 'Add photos', 'Dodaj zdjęcia', 'Fotók hozzáadása'],
  ['Pridať video', 'Přidat video', 'Add a video', 'Dodaj film', 'Videó hozzáadása'],
  ['Hlasovať za fotografiu', 'Hlasovat pro fotografii', 'Vote for a photo', 'Zagłosuj na zdjęcie', 'Szavazz egy fotóra'],
  ['📸 Vaše fotografie a videá', '📸 Vaše fotografie a videa', '📸 Your photos and videos', '📸 Wasze zdjęcia i filmy', '📸 Fotóitok és videóitok'],
  ['Načítavam schválené fotografie a videá…', 'Načítám schválené fotografie a videa…', 'Loading approved photos and videos…', 'Wczytywanie zatwierdzonych zdjęć i filmów…', 'A jóváhagyott fotók és videók betöltése…'],
  ['⭐ Fotografia týždňa', '⭐ Fotografie týdne', '⭐ Photo of the week', '⭐ Zdjęcie tygodnia', '⭐ A hét fotója'],
  ['Pozrieť fotografie a hlasovať', 'Prohlédnout fotografie a hlasovat', 'View photos and vote', 'Zobacz zdjęcia i zagłosuj', 'Fotók megtekintése és szavazás'],
  ['❤️ Naši prispievatelia', '❤️ Naši přispěvatelé', '❤️ Our contributors', '❤️ Nasi twórcy', '❤️ Közreműködőink'],
  ['Pridaj svoj turistický zážitok', 'Přidej svůj turistický zážitek', 'Share your outdoor experience', 'Podziel się wrażeniami z wycieczki', 'Oszd meg a kirándulásod élményét'],
  ['Príspevky zverejníme po schválení administrátorom.', 'Příspěvky zveřejníme po schválení správcem.', 'Posts appear after moderator approval.', 'Wpisy publikujemy po zatwierdzeniu przez moderatora.', 'A bejegyzéseket a moderátor jóváhagyása után tesszük közzé.'],
  ['Prihlásiť sa', 'Přihlásit se', 'Sign in', 'Zaloguj się', 'Bejelentkezés'],
  ['Vytvoriť účet', 'Vytvořit účet', 'Create an account', 'Utwórz konto', 'Fiók létrehozása'],
  ['Odhlásiť sa', 'Odhlásit se', 'Sign out', 'Wyloguj się', 'Kijelentkezés'],
  ['Názov miesta', 'Název místa', 'Place name', 'Nazwa miejsca', 'A hely neve'],
  ['Krajina', 'Země', 'Country', 'Kraj', 'Ország'],
  ['Vyber krajinu', 'Vyber zemi', 'Select a country', 'Wybierz kraj', 'Válassz országot'],
  ['Česko', 'Česko', 'Czechia', 'Czechy', 'Csehország'],
  ['Slovensko', 'Slovensko', 'Slovakia', 'Słowacja', 'Szlovákia'],
  ['Meno alebo prezývka', 'Jméno nebo přezdívka', 'Name or nickname', 'Imię lub pseudonim', 'Név vagy becenév'],
  ['Opis zážitku', 'Popis zážitku', 'Describe your experience', 'Opis wycieczki', 'Az élmény leírása'],
  ['Najviac 5 fotografií po 10 MB. Formáty JPG, PNG a WebP.', 'Nejvýše 5 fotografií po 10 MB. Formáty JPG, PNG a WebP.', 'Up to 5 photos, 10 MB each. JPG, PNG and WebP.', 'Do 5 zdjęć po 10 MB. Formaty JPG, PNG i WebP.', 'Legfeljebb 5 fotó, egyenként 10 MB. JPG, PNG és WebP.'],
  ['Jedno video do 50 MB a 60 sekúnd. Formáty MP4, MOV a WebM.', 'Jedno video do 50 MB a 60 sekund. Formáty MP4, MOV a WebM.', 'One video up to 50 MB and 60 seconds. MP4, MOV and WebM.', 'Jeden film do 50 MB i 60 sekund. Formaty MP4, MOV i WebM.', 'Egy videó legfeljebb 50 MB és 60 másodperc. MP4, MOV és WebM.'],
  ['Som autorom materiálov a súhlasím s ich zverejnením v komunitnej galérii.', 'Jsem autorem materiálů a souhlasím s jejich zveřejněním v komunitní galerii.', 'I created these materials and consent to their publication in the community gallery.', 'Jestem autorem materiałów i zgadzam się na ich publikację w galerii społeczności.', 'Én készítettem az anyagokat, és hozzájárulok a közösségi galériában való közzétételükhöz.'],
  ['Súhlasím s použitím materiálov na propagáciu na Facebooku, Instagrame, TikToku a YouTube (voliteľné).', 'Souhlasím s použitím materiálů k propagaci na Facebooku, Instagramu, TikToku a YouTube (volitelné).', 'I consent to use of the materials for promotion on Facebook, Instagram, TikTok and YouTube (optional).', 'Zgadzam się na wykorzystanie materiałów do promocji na Facebooku, Instagramie, TikToku i YouTube (opcjonalnie).', 'Hozzájárulok az anyagok promóciós felhasználásához a Facebookon, az Instagramon, a TikTokon és a YouTube-on (opcionális).'],
  ['Odoslať na schválenie', 'Odeslat ke schválení', 'Submit for approval', 'Wyślij do zatwierdzenia', 'Küldés jóváhagyásra'],
  ['Odoslať koncept na schválenie', 'Odeslat koncept ke schválení', 'Submit draft for approval', 'Wyślij szkic do zatwierdzenia', 'Piszkozat küldése jóváhagyásra'],
  ['Zážitok bol odoslaný a čaká na schválenie.', 'Zážitek byl odeslán a čeká na schválení.', 'Your post is awaiting approval.', 'Twój wpis czeka na zatwierdzenie.', 'A bejegyzés jóváhagyásra vár.'],
  ['Moje príspevky', 'Moje příspěvky', 'My posts', 'Moje wpisy', 'Bejegyzéseim'],
  ['Zatiaľ nemáš žiadne príspevky.', 'Zatím nemáš žádné příspěvky.', 'You have no posts yet.', 'Nie masz jeszcze żadnych wpisów.', 'Még nincs bejegyzésed.'],
  ['Rozpracovaný', 'Rozpracovaný', 'Draft', 'Szkic', 'Piszkozat'],
  ['Čaká na schválenie', 'Čeká na schválení', 'Awaiting approval', 'Oczekuje na zatwierdzenie', 'Jóváhagyásra vár'],
  ['Zverejnený', 'Zveřejněný', 'Published', 'Opublikowany', 'Közzétéve'],
  ['Zamietnutý', 'Zamítnutý', 'Rejected', 'Odrzucony', 'Elutasítva'],
  ['Vrátený na prepracovanie', 'Vrácený k přepracování', 'Returned for changes', 'Zwrócony do poprawy', 'Javításra visszaküldve'],
  ['Prihlásiť sa a hlasovať', 'Přihlásit se a hlasovat', 'Sign in to vote', 'Zaloguj się i zagłosuj', 'Jelentkezz be a szavazáshoz'],
  ['Skúsiť znova', 'Zkusit znovu', 'Try again', 'Spróbuj ponownie', 'Próbáld újra'],
  ['Galériu sa nepodarilo načítať.', 'Galerii se nepodařilo načíst.', 'The gallery could not be loaded.', 'Nie udało się wczytać galerii.', 'A galéria betöltése sikertelen.'],
  ['Overujem súbory a odosielam príspevok…', 'Ověřuji soubory a odesílám příspěvek…', 'Checking files and submitting your post…', 'Sprawdzanie plików i wysyłanie wpisu…', 'Fájlok ellenőrzése és a bejegyzés küldése…'],
  ['Pridaj fotografiu alebo video.', 'Přidej fotografii nebo video.', 'Add a photo or video.', 'Dodaj zdjęcie lub film.', 'Adj hozzá fotót vagy videót.'],
  ['Vyber najviac päť fotografií JPG, PNG alebo WebP do 10 MB.', 'Vyber nejvýše pět fotografií JPG, PNG nebo WebP do 10 MB.', 'Select up to five JPG, PNG or WebP photos of 10 MB each.', 'Wybierz do pięciu zdjęć JPG, PNG lub WebP po maksymalnie 10 MB.', 'Válassz legfeljebb öt, egyenként 10 MB-os JPG, PNG vagy WebP fotót.'],
  ['Prepracovať zážitok', 'Přepracovat zážitek', 'Revise post', 'Popraw wpis', 'Bejegyzés javítása'],
  ['Použiť údaje konceptu', 'Použít údaje konceptu', 'Reuse draft details', 'Użyj danych ze szkicu', 'Piszkozat adatainak használata'],
  ['Kam vyraziť?', 'Kam vyrazit?', 'Where to go?', 'Dokąd się wybrać?', 'Merre induljunk?'],
  ['Súkromie a kontakt', 'Soukromí a kontakt', 'Privacy and contact', 'Prywatność i kontakt', 'Adatvédelem és kapcsolat'],
  ['🇨🇿 & 🇸🇰 • Naša turistická komunita', '🇨🇿 & 🇸🇰 • Naše turistická komunita', '🇨🇿 & 🇸🇰 • Our outdoor community', '🇨🇿 & 🇸🇰 • Nasza społeczność turystyczna', '🇨🇿 & 🇸🇰 • Túraközösségünk'],
  ['Skutočné miesta, autentické zážitky a fotografie od ľudí, ktorí milujú prírodu. Podeľte sa o svoje objavy.', 'Skutečná místa, opravdové zážitky a fotografie od lidí, kteří milují přírodu. Podělte se o své objevy.', 'Real places, experiences and photos from people who love nature. Share your discoveries.', 'Prawdziwe miejsca, przeżycia i zdjęcia od miłośników przyrody. Podziel się swoimi odkryciami.', 'Valódi helyek, élmények és fotók a természet kedvelőitől. Oszd meg a felfedezéseidet.'],
  ['Po prihlásení môžeš dať jeden hlas týždenne schválenej fotografii.', 'Po přihlášení můžeš dát jeden hlas týdně schválené fotografii.', 'Sign in to cast one vote per week for an approved photo.', 'Zaloguj się, by oddać jeden głos tygodniowo na zatwierdzone zdjęcie.', 'Bejelentkezés után hetente egyszer szavazhatsz egy jóváhagyott fotóra.'],
  ['Ďakujeme všetkým, ktorí sa s nami delia o svoje výlety. Pri každom zábere uvedieme dohodnuté meno alebo prezývku autora.', 'Děkujeme všem, kdo s námi sdílejí své výlety. U každého snímku uvedeme dohodnuté jméno nebo přezdívku autora.', 'Thanks to everyone who shares their trips. Each image credits the author by their agreed name or nickname.', 'Dziękujemy wszystkim, którzy dzielą się wycieczkami. Przy każdym zdjęciu podajemy uzgodnione imię lub pseudonim autora.', 'Köszönjük mindenkinek, aki megosztja kirándulásait. A képeknél feltüntetjük a szerző egyeztetett nevét vagy becenevét.'],
  ['Poslať súkromnou správou cez Instagram alebo Messenger', 'Poslat soukromou zprávou přes Instagram nebo Messenger', 'Send a private message on Instagram or Messenger', 'Wyślij wiadomość prywatną przez Instagram lub Messenger', 'Küldés privát üzenetben az Instagramon vagy a Messengeren'],
  ['Poslať cez Instagram', 'Poslat přes Instagram', 'Send on Instagram', 'Wyślij przez Instagram', 'Küldés Instagramon'],
  ['Poslať cez Messenger', 'Poslat přes Messenger', 'Send on Messenger', 'Wyślij przez Messenger', 'Küldés Messengeren'],
  ['Načítavam komunitu…', 'Načítám komunitu…', 'Loading the community…', 'Wczytywanie społeczności…', 'A közösség betöltése…'],
  ['Hlasovanie sa začne, keď bude v galérii schválená fotografia.', 'Hlasování začne, až bude v galerii schválená fotografie.', 'Voting opens once an approved photo appears in the gallery.', 'Głosowanie rozpocznie się, gdy w galerii pojawi się zatwierdzone zdjęcie.', 'A szavazás akkor indul, amikor jóváhagyott fotó kerül a galériába.'],
  ['Hlasovať za fotografiu {number}', 'Hlasovat pro fotografii {number}', 'Vote for photo {number}', 'Zagłosuj na zdjęcie {number}', 'Szavazás a(z) {number}. fotóra'],
  ['Hlas uložený', 'Hlas uložen', 'Vote saved', 'Głos zapisany', 'Szavazat mentve'],
  ['Ďakujeme. Tvoj hlas na tento týždeň je uložený.', 'Děkujeme. Tvůj hlas na tento týden je uložen.', 'Thanks. Your vote for this week has been saved.', 'Dziękujemy. Twój głos na ten tydzień został zapisany.', 'Köszönjük. A heti szavazatodat mentettük.'],
  ['Tento týždeň si už hlasoval/a.', 'Tento týden už máš odhlasováno.', 'You have already voted this week.', 'W tym tygodniu głos został już oddany.', 'Ezen a héten már szavaztál.'],
  ['Ďalšie zážitky', 'Další zážitky', 'More posts', 'Więcej wpisów', 'További bejegyzések'],
  ['Zatiaľ nemáme potvrdeného víťaza.', 'Zatím nemáme potvrzeného vítěze.', 'There is no confirmed winner yet.', 'Zwycięzca nie został jeszcze potwierdzony.', 'A győztest még nem erősítették meg.'],
  ['Skontroluj e-mail. Ak je požiadavka platná, príde odkaz na prihlásenie.', 'Zkontroluj e-mail. Pokud je žádost platná, přijde odkaz k přihlášení.', 'Check your email for a sign-in link if the request was accepted.', 'Sprawdź pocztę. Jeśli zgłoszenie jest prawidłowe, otrzymasz link do logowania.', 'Ellenőrizd az e-mailjeidet. Érvényes kérés esetén bejelentkezési linket kapsz.'],
  ['Nahrávam súbor {current} z {total}…', 'Nahrávám soubor {current} z {total}…', 'Uploading file {current} of {total}…', 'Wysyłanie pliku {current} z {total}…', 'Fájl feltöltése ({current}/{total})…'],
  ['Načítanie zlyhalo. Skús znova.', 'Načtení se nezdařilo. Zkus to znovu.', 'Loading failed. Try again.', 'Wczytywanie nie powiodło się. Spróbuj ponownie.', 'A betöltés sikertelen. Próbáld újra.'],
  ['Výsledok sa nepodarilo načítať.', 'Výsledek se nepodařilo načíst.', 'The result could not be loaded.', 'Nie udało się wczytać wyniku.', 'Az eredmény betöltése sikertelen.'],
  ['Príspevky sa nepodarilo načítať.', 'Příspěvky se nepodařilo načíst.', 'Your posts could not be loaded.', 'Nie udało się wczytać wpisów.', 'A bejegyzések betöltése sikertelen.'],
  ['Odkaz už vypršal alebo je neplatný. Vyžiadaj si nový.', 'Platnost odkazu vypršela nebo je odkaz neplatný. Vyžádej si nový.', 'The link has expired or is invalid. Request a new one.', 'Link wygasł lub jest nieprawidłowy. Poproś o nowy.', 'A link lejárt vagy érvénytelen. Kérj újat.'],
  ['Odosielanie zatiaľ nie je nastavené.', 'Odesílání zatím není nastaveno.', 'Submitting posts is not set up yet.', 'Wysyłanie wpisów nie zostało jeszcze skonfigurowane.', 'A beküldés még nincs beállítva.'],
  ['Overenie súborov zlyhalo. Skús to znova.', 'Ověření souborů se nezdařilo. Zkus to znovu.', 'File verification failed. Try again.', 'Nie udało się sprawdzić plików. Spróbuj ponownie.', 'A fájlok ellenőrzése sikertelen. Próbáld újra.'],
  ['Súbor chýba, má nepodporovaný formát alebo prekračuje limit.', 'Soubor chybí, má nepodporovaný formát nebo překračuje limit.', 'A file is missing, has an unsupported format or exceeds the size limit.', 'Brakuje pliku, jego format jest nieobsługiwany lub plik przekracza limit rozmiaru.', 'A fájl hiányzik, nem támogatott formátumú vagy túl nagy.'],
  ['Administrácia komunity', 'Správa komunity', 'Community administration', 'Administracja społeczności', 'Közösségi adminisztráció'],
  ['Týždeň {date}', 'Týden {date}', 'Week of {date}', 'Tydzień {date}', 'Hét: {date}'],
  ['Počet hlasov: {count}', 'Počet hlasů: {count}', 'Votes: {count}', 'Liczba głosów: {count}', 'Szavazatok száma: {count}'],
  ["Ukáž nám krásy Slovenska a Česka svojimi očami. Bez ďalšej registrácie na našom webe nám pošli fotografiu alebo video súkromnou správou.", "Ukaž nám krásy Slovenska a Česka svýma očima. Pošli nám fotografii nebo video soukromou zprávou bez další registrace na našem webu.", "Show us Slovakia and Czechia through your eyes. Send us a photo or video in a private message without registering on our website.", "Pokaż nam piękno Słowacji i Czech swoimi oczami. Wyślij nam zdjęcie lub film w wiadomości prywatnej bez rejestracji na naszej stronie.", "Mutasd meg nekünk Szlovákia és Csehország szépségeit. Küldj fotót vagy videót privát üzenetben a weboldalunkon való regisztráció nélkül."],
  ["Ak sa správa neotvorí, navštív", "Pokud se zpráva neotevře, navštiv", "If messaging does not open, visit", "Jeśli wiadomość się nie otwiera, odwiedź", "Ha nem nyílik meg az üzenetküldés, keresd fel"],
  ["náš Instagram", "náš Instagram", "our Instagram", "nasz Instagram", "Instagram-oldalunkat"],
  ["alebo", "nebo", "or", "lub", "vagy"],
  ["a vyber možnosť Správa.", "a vyber možnost Zpráva.", "and select Message.", "i wybierz opcję Wiadomość.", "és válaszd az Üzenet lehetőséget."],
  ["Čo nám pošli?", "Co nám poslat?", "What should you send us?", "Co nam wysłać?", "Mit küldj nekünk?"],
  ["Vlastné fotografie alebo videá.", "Vlastní fotografie nebo videa.", "Your own photos or videos.", "Własne zdjęcia lub filmy.", "Saját fotókat vagy videókat."],
  ["Názov miesta a krátky opis zážitku.", "Název místa a krátký popis zážitku.", "The place name and a short description of your experience.", "Nazwę miejsca i krótki opis przeżyć.", "A hely nevét és az élmény rövid leírását."],
  ["Meno alebo prezývku, ktorú máme uviesť pri zverejnení.", "Jméno nebo přezdívku, kterou máme uvést při zveřejnění.", "The name or nickname we should credit when publishing.", "Imię lub pseudonim, który mamy podać przy publikacji.", "A nevet vagy becenevet, amelyet a közzétételnél feltüntessünk."],
  ["Výslovný súhlas s použitím podľa vzoru nižšie.", "Výslovný souhlas s použitím podle vzoru níže.", "Explicit consent to use the materials as set out in the template below.", "Wyraźną zgodę na wykorzystanie materiałów według poniższego wzoru.", "Kifejezett hozzájárulást az alábbi minta szerinti felhasználáshoz."],
  ["Vzor súhlasu autora", "Vzor souhlasu autora", "Author consent template", "Wzór zgody autora", "Szerzői hozzájárulás mintája"],
  ["Kopírovať vzor súhlasu", "Zkopírovat vzor souhlasu", "Copy the consent template", "Skopiuj wzór zgody", "Hozzájárulási minta másolása"],
  ["Vzor skopírovaný. Doplň údaje a vlož ho do správy.", "Vzor je zkopírován. Doplň údaje a vlož ho do zprávy.", "Template copied. Fill in your details and paste it into your message.", "Wzór skopiowany. Uzupełnij dane i wklej go do wiadomości.", "A mintát kimásoltuk. Töltsd ki az adatokat, és illeszd be az üzenetedbe."],
  ["Označený text skopíruj ručne.", "Označený text zkopíruj ručně.", "Copy the selected text manually.", "Skopiuj zaznaczony tekst ręcznie.", "Másold ki kézzel a kijelölt szöveget."],
  ["Autorské práva ti zostávajú. Zverejňujeme iba vybrané príspevky po kontrole a s dohodnutým označením autora. Súhlas môžeš odvolať správou na našom profile pre ďalšie použitie; už zdieľané kópie tretích strán nemusíme vedieť odstrániť. Neposielaj cudzie zábery ani materiály s hudbou či osobami bez potrebných práv a súhlasov.", "Autorská práva ti zůstávají. Zveřejňujeme pouze vybrané příspěvky po kontrole a s dohodnutým označením autora. Souhlas s dalším použitím můžeš odvolat zprávou na našem profilu; kopie již sdílené třetími stranami nemusíme být schopni odstranit. Neposílej cizí záběry ani materiály s hudbou či osobami bez potřebných práv a souhlasů.", "You retain your copyright. We publish selected posts after review and use the agreed author credit. You can withdraw consent for future use by messaging our profile; we may be unable to remove copies already shared by third parties. Do not send others’ footage or materials featuring music or people without the necessary rights and consents.", "Zachowujesz prawa autorskie. Publikujemy wybrane wpisy po weryfikacji i podajemy uzgodnione oznaczenie autora. Możesz wycofać zgodę na dalsze wykorzystanie, pisząc do nas na naszym profilu; możemy nie mieć możliwości usunięcia kopii już udostępnionych przez osoby trzecie. Nie przesyłaj cudzych nagrań ani materiałów z muzyką lub wizerunkiem osób bez wymaganych praw i zgód.", "A szerzői jogok nálad maradnak. Csak az ellenőrzött, kiválasztott bejegyzéseket tesszük közzé, a szerző egyeztetett megjelölésével. A további felhasználásra adott hozzájárulást a profilunknak küldött üzenetben visszavonhatod; a harmadik felek által már megosztott másolatokat nem feltétlenül tudjuk eltávolítani. Ne küldj másoktól származó felvételeket vagy zenét, illetve személyeket szerepeltető anyagokat a szükséges jogok és hozzájárulások nélkül."],
  ["Som autorom zaslaných fotografií/videí alebo mám potrebné práva a súhlasy na ich použitie. Súhlasím s ich bezodplatným zverejnením a primeranou úpravou (napríklad zostrih, prezentácia alebo doplnenie titulkov) projektom KamVČeskoslovensku na webe, v mobilnej aplikácii a na Facebooku, Instagrame, TikToku a YouTube vrátane propagácie projektu. Pri zverejnení uveďte moje meno alebo prezývku: [doplň]. Miesto: [doplň].", "Jsem autorem zaslaných fotografií/videí nebo mám potřebná práva a souhlasy k jejich použití. Souhlasím s jejich bezplatným zveřejněním a přiměřenou úpravou (například sestřih, prezentace nebo doplnění titulků) projektem KamVČeskoslovensku na webu, v mobilní aplikaci a na Facebooku, Instagramu, TikToku a YouTube včetně propagace projektu. Při zveřejnění uveďte mé jméno nebo přezdívku: [doplňte]. Místo: [doplňte].", "I created the submitted photos/videos or have the necessary rights and consents to use them. I give KamVČeskoslovensku permission to publish them without payment and make reasonable edits (such as trimming, a presentation or adding captions) on its website, in its mobile app and on Facebook, Instagram, TikTok and YouTube, including to promote the project. Please credit my name or nickname: [fill in]. Location: [fill in].", "Jestem autorem przesłanych zdjęć/filmów lub mam niezbędne prawa i zgody na ich wykorzystanie. Zgadzam się na ich nieodpłatną publikację i odpowiednią edycję (np. montaż, prezentację lub dodanie napisów) przez projekt KamVČeskoslovensku w serwisie, w aplikacji mobilnej oraz na Facebooku, Instagramie, TikToku i YouTube, także w celu promocji projektu. Przy publikacji proszę podać moje imię lub pseudonim: [uzupełnij]. Miejsce: [uzupełnij].", "A beküldött fotók/videók szerzője vagyok, vagy rendelkezem a felhasználásukhoz szükséges jogokkal és hozzájárulásokkal. Hozzájárulok ahhoz, hogy a KamVČeskoslovensku projekt díjazás nélkül közzétegye és megfelelően szerkessze ezeket (például megvágja, bemutatóba illessze vagy feliratozza) a weboldalán, mobilalkalmazásában, valamint a Facebookon, Instagramon, TikTokon és YouTube-on, a projekt népszerűsítését is beleértve. A közzétételnél feltüntetendő nevem vagy becenevem: [töltsd ki]. Helyszín: [töltsd ki]."],
];

const column = Object.keys(languages).indexOf(language);
const translations = new Map(strings.map(row => [row[0], row[column]]));
export function translate(text, values = {}) {
  const translated = translations.get(text) ?? text;
  return translated?.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

export function localizeCommunity() {
  document.documentElement.lang = language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: node => node.parentElement.closest('script, style')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.textContent.trim();
    const label = translate(value);
    if (label !== value) node.textContent = node.textContent.replace(value, () => label);
  }
  const consent = document.getElementById('suhlas');
  consent.value = translate(consent.defaultValue.trim());
  consent.setAttribute('aria-label', translate('Vzor súhlasu autora'));
  document.getElementById('copy-consent').addEventListener('click', async () => {
    const status = document.getElementById('copy-status');
    try {
      await navigator.clipboard.writeText(consent.value);
      status.textContent = translate('Vzor skopírovaný. Doplň údaje a vlož ho do správy.');
    } catch {
      consent.focus();
      consent.select();
      status.textContent = translate('Označený text skopíruj ručne.');
    }
  });
  const picker = document.getElementById('community-language');
  picker.setAttribute('aria-label', translate('Jazyk'));
  for (const [value, name] of Object.entries(languages)) picker.add(new Option(name, value));
  picker.value = language;
  picker.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', picker.value);
    location.assign(url);
  };
  for (const link of document.querySelectorAll('a[href^="/hladat.html"]')) {
    const url = new URL(link.href);
    url.searchParams.set('lang', language);
    link.href = url.pathname + url.search + url.hash;
  }
}
