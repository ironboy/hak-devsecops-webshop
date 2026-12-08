# Lilla webshoppen

Exempelprojekt för user stories, Given–When–Then, missbruksfall och körbara krav. En kund kan logga in, spara varor i sin varukorg, ändra antal och ta bort varor. Utcheckningen är påbörjad: kunden kan se en sammanställning av varukorgen, men kan inte välja leverans eller beställa än.

## Installation

Du behöver Node.js 22.13 eller senare. Vi rekommenderar Node 24.15 eller en senare 24-version, eftersom den inbyggda SQLite-modulen (`node:sqlite`) där är en release candidate. I Node 22 fungerar den, men är fortfarande under aktiv utveckling.

```
npm install
npx playwright install chromium
```

Det andra kommandot laddar ner webbläsaren som testerna använder.

## Kom igång

```
npm start
```

Öppna <http://localhost:3000> och logga in som `Anna` (lösenord `anna-demo`) eller `Bo` (lösenord `bo-demo`). Användarna är påhittade.

Databasen sparas i `shop.db`. Stoppa servern och ta bort filen om du vill börja om.

## Scripts

| Kommando | Vad händer? |
| --- | --- |
| `npm start` | Startar webshoppen |
| `npm run dev` | Startar webshoppen och startar om servern när serverkoden ändras |
| `npm test` | Kör alla scenarier så snabbt som möjligt, utan att visa webbläsaren |
| `npm run test:headed` | Visar webbläsaren och kör scenarierna långsammare (ungefär en minut) |

Testerna startar en egen server med en tillfällig databas, så du behöver inte köra `npm start` först. En rapport sparas i `reports/cucumber.html`.

GitHub Actions kör också `npm test` vid varje pull request och när något pushas till `main`. Rapporten sparas som `cucumber-report` i körningen.

När något pushas eller mergas till `main`, och testerna har gått igenom, körs också säkerhetskontroller: `npm audit` (tredjepartspaket), CodeQL (SAST, fynden visas under fliken Security) och OWASP ZAP (DAST, rapporten sparas som `zap-report`). ZAP:s fynd stoppar inte körningen.

## Artiklarna

Läs dem i ordning:

1. [Lär känna webshoppen](articles/01-projektet.md)
2. [Från idé till user story](articles/02-user-story.md)
3. [Given–When–Then: krav med tydliga exempel](articles/03-given-when-then.md)
4. [Missbruksfall: när servern ska säga nej](articles/04-missbruksfall.md)
5. [Dataflöde och kontroller](articles/05-dataflode-och-kontroller.md)
6. [Teknikval med en ADR](articles/06-teknikval-med-adr.md)
7. [Fördjupning: körbara krav med Cucumber och Playwright](articles/07-korbara-krav.md)

## Var finns vad?

| Fil | Innehåll |
| --- | --- |
| `test/features/*.feature` | User stories och scenarier |
| `test/features/steps/` | Koden som kör varje steg |
| `test/features/support/` | Startar server och webbläsare, behöver inte läsas |
| `test/cucumber.js` | Inställningar för Cucumber: var testerna finns och var rapporten sparas |
| `server/app.js` | REST-API:et |
| `server/access.js` | Kontrollerar inloggning och vem som äger varukorgen |
| `server/database.js` | Tabeller och exempeldata |
| `public/` | Webbsidan |
| `.github/workflows/test.yml` | Kör testerna i GitHub Actions |
| `.github/workflows/security.yml` | Säkerhetskontroller, anropas av `test.yml` när `main` ändras |

## REST-API

| Metod och adress | Vem får? |
| --- | --- |
| `POST /api/login` | Alla |
| `POST /api/logout` | Alla |
| `GET /api/me` | Inloggade |
| `GET /api/products` | Alla |
| `GET /api/carts/:cartId` | Varukorgens ägare |
| `GET /api/carts/:cartId/summary` | Varukorgens ägare |
| `POST /api/carts/:cartId/items` | Varukorgens ägare |
| `PUT /api/carts/:cartId/items/:productId` | Varukorgens ägare |
| `DELETE /api/carts/:cartId/items/:productId` | Varukorgens ägare |

## Prova själv

1. **Utan att ändra någon JavaScript:** lägg till en rad i `Examples` i `test/features/cart.feature` och kör testerna.
2. **Se ett säkerhetstest bli rött:** ändra `if (!cart || cart.userId !== req.session.userId)` till `if (!cart)` i `server/access.js` och kör testerna. Vad kan Bo göra nu? Ändra tillbaka.
3. **Låt Cucumber hjälpa dig:** skriv ett steg som inte finns i ett scenario och kör testerna. Cucumber föreslår kod för steget.

## Begränsningar

Man måste logga in för att använda varukorgen. Varför står i [artikel 2](articles/02-user-story.md).
Det här är ett exempel, inte en färdig webshop. Sessionerna ligger i serverns minne, så alla loggas ut när servern startas om. Det finns ingen HTTPS och ingen spärr mot många inloggningsförsök.
