# 7. Fördjupning: körbara krav med Cucumber och Playwright

Vi har skrivit krav som alla kan läsa. Nu låter vi datorn kontrollera om webshoppen uppfyller dem. Du behöver inte kunna mycket JavaScript för att hänga med. **Det är frivilligt att göra samma sak i ert projekt.**

## Kör testerna

Installera testwebbläsaren en gång. Den är över 100 MB att ladda ner:

```
npx playwright install chromium
```

Kör sedan testerna:

| Kommando | Vad händer? |
| --- | --- |
| `npm test` | Kör alla scenarier så snabbt som möjligt, utan att visa webbläsaren |
| `npm run test:headed` | Visar webbläsaren och kör långsammare, ungefär en minut |

Du behöver inte köra `npm start` först, eftersom testerna startar en egen server. I den färdiga koden ska alla 23 scenarier bli gröna. Varje rad under `Examples` räknas som ett scenario. Efter körningen finns en rapport i `reports/cucumber.html`.

Cucumbers inställningar finns i `test/cucumber.js`. Där står bland annat var kraven och koden för stegen ligger. Kommandona ovan pekar ut filen med `--config`, så använd dem i stället för att köra `cucumber-js` direkt.

## Vem gör vad?

```text
Gherkin      beskriver vad som ska hända
   ↓
Cucumber     hittar koden för varje steg och kör den
   ↓
Playwright   använder webbsidan eller anropar API:et
   ↓
expect       kontrollerar resultatet: grönt eller rött
```

**Cucumber** är vår **testrunner**, alltså programmet som kör testerna. **Playwright** är verktyget vi använder i stegen, och `expect` kommer också därifrån. Playwright har en egen testrunner, men den använder vi inte här.

## Från text till kod

I `cart.feature` står det:

```gherkin
    When kunden lägger till 1 st "Mugg"
```

Koden för steget finns i `test/features/steps/cart-steps.js` och kallas en **step definition**. Den börjar så här:

```js
When('kunden lägger till {int} st {string}', async function (quantity, productName) {
```

Cucumber jämför texten i steget med texten i koden och skickar med värdena i samma ordning:

| I steget | I mönstret | I koden |
| --- | --- | --- |
| `1` | `{int}`, ett heltal | `quantity` blir talet `1` |
| `"Mugg"` | `{string}`, en text | `productName` blir `'Mugg'` |

Sedan använder Playwright webbsidan på samma sätt som en kund:

```js
  await product.getByLabel('Antal').fill(String(quantity));
```

Raden fyller i fältet "Antal". `fill` behöver en text, så `String(quantity)` gör om talet till text. `await` betyder att koden väntar tills det är klart.

**Samma kod kan användas för många scenarier.** I en `Scenario Outline` byter Cucumber först ut `<antal>` och `<produkt>` mot värdena på varje rad. Sedan hittar Cucumber samma step definition som vanligt. Därför kan vi lägga till exempel utan att skriva mer JavaScript.

När Cucumber letar efter koden spelar det ingen roll om steget börjar med `Given`, `When`, `Then` eller `And`. **Det är texten efter ordet som räknas.**

## Två sätt att testa

- **Via webbsidan** (`cart-steps.js`): Kan kunden använda webshoppen som det är tänkt?
- **Direkt mot API:et** (`security-steps.js`): Säger servern nej även när någon inte använder webbsidans knappar och formulär?

När Bo försöker läsa Annas varukorg går anropet direkt till API:et:

```js
  this.response = await this.page.request.get(`/api/carts/${cartId}`);
```

`this.page.request` använder samma cookies som webbläsaren. Servern ser därför att det är Bo som gör anropet. Svaret sparas i `this.response`, så att `Then`-steget kan kontrollera det:

```js
Then('ska servern svara med status {int}', function (status) {
  expect(this.response.status()).toBe(status);
});
```

## Vad är this?

I varje scenario har stegen ett gemensamt objekt som kallas **World**. I koden heter det `this`. Filen `test/features/support/world.js` förbereder det och ser till att varje scenario får:

- en egen server och en ny databas med exempeldata
- ett eget webbläsarfönster, så att ingen är inloggad från början.

Därför påverkar scenarierna inte varandra.

**Vanligt fel:** använd `function () { ... }` i stegen och inte `() => { ... }`. Pilfunktioner kommer inte åt Cucumbers `this`.

## Kör testerna i GitHub Actions

Vid tillfälle 1 såg vi ett enkelt exempel med GitHub Actions. Nu använder vi det för att köra våra krav automatiskt **vid varje pull request** och när något pushas till `main`. Filen heter `.github/workflows/test.yml` och gör följande:

1. Hämtar koden och installerar Node.js.
2. Installerar paketen med `npm ci`, som använder exakt de versioner som står i `package-lock.json`.
3. Installerar testwebbläsaren.
4. Kör `npm test`, **samma kommando som på din egen dator**.
5. Sparar testrapporten, även om något test blir rött. Den finns som `cucumber-report` under **Artifacts** på körningens sida.

Två delar av filen handlar särskilt om säkerhet:

- `permissions: contents: read` gör att workflowen får läsa koden men inte ändra den. Det kallas **least privilege**: ge bara de rättigheter som behövs.
- `persist-credentials: false` gör att `checkout` inte sparar sin inloggning till GitHub, så att senare steg inte kan använda den.

Vi använder actions med versionsnummer, till exempel `@v7`, för att filen ska vara lätt att läsa. En sådan version kan ändras i efterhand. För bättre skydd kan man ange en exakt commit (SHA).

**Ett rött test stoppar inte alltid en merge.** För det behöver `main` ha en regel som kräver att jobbet `test` är grönt. Vi arbetar mer med GitHub Actions och skydd av huvudgrenen vid nästa tillfälle.

## Prova själv

### 1. Lägg till ett exempel utan att ändra JavaScript

Lägg till den här raden sist under `Examples` i `cart.feature`:

```text
      | T-shirt  | 3     | 597   |
```

Kör `npm test`. Nu ska det vara 24 gröna scenarier.

### 2. Se ett säkerhetstest bli rött

Öppna `server/access.js` och ändra

```js
    if (!cart || cart.userId !== req.session.userId) {
```

till `if (!cart) {`. Kör testerna. Fem scenarier blir röda, eftersom Bo nu kan läsa Annas varukorg och sammanställningen av den, och dessutom **lägga till, ändra och ta bort** varor i den. En enda borttagen kontroll påverkar alltså fem funktioner. **Ändra tillbaka** och kontrollera att alla scenarier blir gröna igen.

### 3. Låt Cucumber hjälpa till

Skriv ett nytt steg som inte finns, till exempel `And kunden är nöjd`, sist i ett scenario och kör testerna. Cucumber hittar ingen kod för steget och föreslår hur den kan börja. Ta bort steget när du är klar.

### 4. Låt GitHub Actions hitta säkerhetsfelet

Gör det här i ett eget repo med webshoppens kod:

1. Skapa en ny branch och gör samma ändring i `server/access.js` som i övning 2.
2. Pusha branchen och skapa en pull request. **Slå inte ihop den.**
3. Vänta tills testerna blir röda. Öppna körningen och ladda ner testrapporten. Vilka scenarier misslyckades?
4. Ändra tillbaka och pusha igen. Nu ska testerna bli gröna.

## Vad bevisar ett grönt test?

Ett grönt test visar att **just det exemplet** fungerade i testmiljön. Det visar inte att hela systemet är säkert. Dåliga eller saknade krav blir inte bättre av att de körs automatiskt.

Alla tester behöver inte heller skrivas i Gherkin eller använda en webbläsare. Små beräkningar är ofta enklare och snabbare att testa direkt i koden. Gherkin passar bäst för viktiga beteenden som hela gruppen behöver förstå.

## Om ni vill göra det i ert projekt

Börja med **ett** scenario som fungerar och **ett** där servern säger nej. Använder ni C# kan ni i stället använda **Reqnroll**, som också kör Gherkin-scenarier. Playwright finns även för .NET.

**Föregående:** [6. Teknikval med en ADR](06-teknikval-med-adr.md) | **Till början:** [1. Lär känna webshoppen](01-projektet.md)
