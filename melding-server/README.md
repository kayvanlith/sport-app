# Meldingsserver voor Sport

Stuurt je telefoon een seintje als je rust voorbij is, ook als de app dicht is. Een webapp mag dat op iPhone niet zelf plannen.

[![Installeren op Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/kayvanlith/sport-app/tree/main/melding-server)

- Gratis: past ruim binnen het gratis abonnement van Cloudflare Workers.
- De server krijgt alleen een tijd en het meldingsadres van je toestel. Geen naam, oefeningen of gewichten.
- Het adres wordt gewist zodra het seintje is verstuurd.
- Alleen de app op het adres bij `APP` in `wrangler.jsonc` mag de server gebruiken.
