# Prechod existujúcej produkčnej Komunity

Tento postup je určený pre produkčnú databázu so staršou schémou Komunity. Testovacia databáza už používa nové migrácie.

```sh
node supabase/production/build-upgrade.cjs > production-community-upgrade.sql
```

Generátor spojí archiváciu starej schémy, existujúce migrácie a úpravu nastavení súkromných úložísk do jednej transakcie. Pred vykonaním skontroluj SQL, správny projekt a stav databázy. Pri existujúcom príspevku, médiu, súbore, verejnom úložisku alebo neočakávanej schéme treba vyriešiť príčinu a migráciu prehodnotiť. Staré tabuľky zostávajú v schéme `community_legacy`.

Pre verejné vydanie musí Vercel v prostredí Production používať URL, publishable key a serverový tajný kľúč rovnakého produkčného projektu cez `KAMV_SUPABASE_URL`, `KAMV_SUPABASE_PUBLISHABLE_KEY` a `KAMV_SUPABASE_SERVICE_ROLE_KEY`. Pred vydaním over aj produkčné návratové URL pre e-mailové prihlásenie a zhodu účtu majiteľa v Auth, konfigurácii Vercelu a migrácii.

Po vykonaní SQL over stav oboch migrácií v evidencii cieľového projektu. Ak bol skript vykonaný mimo príkazu `supabase db push`, zosúlaď stav verzií `20261211194842` a `20261220194807` až po overení úspešnej transakcie. Pri verejnom nasadení over odoslanie fotky, schválenie a zobrazenie bez prihlásenia.
