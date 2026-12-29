# Meldingsserver voor Sport

Stuurt je telefoon een seintje als je rust voorbij is, ook als de app dicht is. Een webapp mag dat op iPhone niet zelf plannen.

- **Installeren:** maak op Cloudflare een Worker met de naam `sport-app` en koppel deze repository. De instellingen staan in `wrangler.jsonc` in de hoofdmap. Elke wijziging op `main` wordt daarna vanzelf geïnstalleerd.
- **Kosten:** past ruim binnen het gratis abonnement van Cloudflare Workers.
- **Gegevens:** de server krijgt alleen een tijd en het meldingsadres van je toestel. Geen naam, oefeningen of gewichten. Het adres wordt gewist zodra het seintje is verstuurd.
- **Toegang:** alleen de app op het adres bij `APP` in `wrangler.jsonc` mag de server gebruiken.
