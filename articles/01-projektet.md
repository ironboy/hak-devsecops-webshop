# 1. Lär känna webshoppen

I de här artiklarna följer vi en liten webshop från idé till körbara krav. Här tittar vi på vad den gör, hur du startar den och var allting finns.

## Vad kan man göra?

Alla kan se produkterna. Den som loggar in kan också lägga varor i sin varukorg, ändra antal och ta bort varor. Varukorgen sparas, så att kunden kan fortsätta handla senare.

Utcheckningen är bara påbörjad: kunden kan se en sammanställning av varukorgen, men inte beställa. Webshoppen är liten med flit, men den har något som behöver skyddas: **bara Anna ska komma åt Annas varukorg.** Det kravet följer vi genom alla artiklar.

## Starta projektet

Du behöver ha [Node.js](https://nodejs.org/en/download) version 22.13 eller senare installerat. Kör i projektets mapp:

```
npm install
cp .env.example .env
npm start
```

Filen `.env` innehåller serverns inställningar. Läs mer under Miljövariabler i [README](../README.md#miljövariabler).

Öppna <http://localhost:3000> och logga in:

| Användare | Lösenord |
| --- | --- |
| `Anna` | `anna-demo` |
| `Bo` | `bo-demo` |

Användarna är påhittade, och därför kan lösenorden stå här. Riktiga lösenord ska aldrig sparas i ett repo.

## Tre delar som samarbetar

```text
Webbsida  →  REST-API  →  Databas
(public)     (server)     (shop.db)
```

- **Webbsidan** visar produkter och varukorg. Den är skriven i HTML, CSS och JavaScript utan ramverk.
- **REST-API:et** tar emot anrop från webbsidan. Här finns reglerna, till exempel vem som får läsa en varukorg. Det är byggt med Node.js och Express.
- **Databasen** sparar användare, produkter och varukorgar. Vi använder SQLite, som är inbyggt i Node.js. Allt sparas i en enda fil.

När någon loggar in skapar servern en **session**. Webbläsaren får en cookie med ett sessions-id, och med hjälp av den vet servern vem som gör varje anrop. Sessionerna finns bara i serverns minne. Startar du om servern måste du logga in igen, men varukorgen finns kvar i databasen.

## Var finns vad?

| Mapp eller fil | Innehåll |
| --- | --- |
| `public/` | Webbsidan |
| `server/app.js` | REST-API:et |
| `server/access.js` | Regler för inloggning och åtkomst |
| `server/database.js` | Tabeller och exempeldata |
| `test/features/*.feature` | Kraven, skrivna så att de kan köras som tester |
| `test/features/steps/` | Koden som kör stegen i kraven |
| `test/features/support/` | Förberedelser för testerna |

Koden är skriven på engelska. Kraven och webbsidan är på svenska.

## Vilka paket används?

| Paket | Används till |
| --- | --- |
| `express` | API:et och webbsidans filer |
| `express-session` | Inloggning med sessioner |
| `@cucumber/cucumber` | Läser kraven och kör dem som tester |
| `@playwright/test` | Styr webbläsaren, anropar API:et och kontrollerar resultat |

De två sista behövs bara för testerna. Vi återkommer till dem i artikel 7.

## Prova

1. Logga in som Anna och lägg två muggar i varukorgen.
2. Stoppa servern med `Ctrl + C` och starta den igen. Ladda om sidan. Vad har försvunnit och vad finns kvar? Varför?
3. Logga in som Bo. Kan du se Annas varor på webbsidan?

Bo ser inte Annas varor, men räcker det för att de ska vara skyddade? Det svarar vi på i artikel 4.

## Gör samma sak i ert projekt

Beskriv ert projekt med en mening. Skriv också vilka delar det ska ha och vilken information som behöver skyddas.

**Nästa artikel:** [2. Från idé till user story](02-user-story.md)
