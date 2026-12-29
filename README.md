# Sport

Trainingsapp voor de sportschool. Plan je week, kies per spiergroep een oefening, log je sets met een rusttimer en krijg na elke set te horen hoe je het doet.

Openen: https://kayvanlith.github.io/sport-app/

- **Installeren op iPhone:** open de link in Safari, tik op Deel en kies *Zet op beginscherm*.
- **Gegevens:** trainingen staan alleen op de telefoon van de gebruiker. In deze repository staan geen persoonlijke gegevens.
- **Melding buiten de app:** een iPhone laat een webapp zelf geen melding inplannen. Daarvoor is het servertje in `melding-server`. Het krijgt alleen een tijd en het meldingsadres van het toestel. Zet het adres van het servertje in `index.html` bij `MS`; zolang dat leeg is, staat dit onderdeel uit.
- **Aanpassen:** de hele app staat in `index.html`. Een wijziging op `main` staat na een paar minuten online. Verander je een icoon of het lettertype, hoog dan het nummer bovenin `sw.js` op.

Lettertype: Archivo, SIL Open Font License, zie `fonts/LICENSE-archivo.txt`.
Lichaamstekening: gebaseerd op react-native-body-highlighter van ELABBASSI Hicham, MIT-licentie, zie `LICENSE-lichaam.txt`.
