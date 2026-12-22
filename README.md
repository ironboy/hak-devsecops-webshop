# Lilla webshoppen

Exempelprojekt för user stories, Given–When–Then, missbruksfall och körbara krav. En kund kan logga in, spara varor i sin varukorg, ändra antal och ta bort varor. Utcheckningen är påbörjad: kunden kan se en sammanställning av varukorgen, men kan inte välja leverans eller beställa än.

## Installation

Du behöver Node.js 22.13 eller senare. Vi rekommenderar Node 24.15 eller en senare 24-version, eftersom den inbyggda SQLite-modulen (`node:sqlite`) där är en release candidate. I Node 22 fungerar den, men är fortfarande under aktiv utveckling.

```
npm install
npx playwright install chromium
```

Det andra kommandot laddar ner webbläsaren som testerna använder.

## Miljövariabler

Servern läser sina inställningar från miljövariabler och startar inte om någon saknas. Lokalt skriver du dem i filen `.env`. Börja med att kopiera exempelfilen:

```
cp .env.example .env
```

I Kommandotolken på Windows skriver du `copy .env.example .env`.

| Variabel | Värde i exemplet | Vad styr den? |
| --- | --- | --- |
| `PORT` | `3000` | Porten som servern lyssnar på |
| `APP_HOST` | `127.0.0.1` | IP-adressen som servern lyssnar på. `127.0.0.1` nås bara från din egen dator, vilket är viktigt eftersom demolösenorden är publika |
| `DB_NAME` | `shop.db` | Databasfilen. Låt namnet sluta på `.db`, så att Git ignorerar den |

`npm start` och `npm run dev` läser `.env` automatiskt. En variabel som redan är satt i terminalen går före värdet i filen, så på macOS och Linux kan du tillfälligt byta port med `PORT=4000 npm start`.

`.env` ska aldrig checkas in (den finns i `.gitignore`). I GitHub Actions hämtas värdena i stället från repots inställningar: `PORT` från variabeln `SERVER_PORT`, `APP_HOST` från variabeln `SERVER_IP` och `DB_NAME` från hemligheten `DATABASE_NAME`.

## Kom igång

När du har skapat `.env`:

```
npm start
```

Öppna <http://localhost:3000> och logga in som `Anna` (lösenord `anna-demo`) eller `Bo` (lösenord `bo-demo`). Användarna är påhittade. Har du ändrat `PORT` använder du den porten i adressen.

Databasen sparas i filen som `DB_NAME` anger, i exemplet `shop.db`. Stoppa servern och ta bort filen om du vill börja om.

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

## Supportärenden – undervisningsexempel

Support-API:et används lokalt med fiktiva demodata. Det finns ingen frontend för support ännu. **Denna version innehåller en avsiktlig behörighetsbrist och får inte driftsättas eller användas med verkliga kunduppgifter.** Befintliga lokala demodatabaser får supporttabellen och fyra exempelärenden automatiskt vid start.

| Metod och adress | Avsedd behörighet |
| --- | --- |
| `GET /api/support-tickets` | Inloggad, endast egna ärenden |
| `GET /api/support-tickets/:id` | Inloggad, endast ägaren (kontrollen saknas i undervisningsversionen) |
| `POST /api/support-tickets` | Inloggad, skapar eget ärende med `subject` och `message` |
