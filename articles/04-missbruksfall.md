# 4. Missbruksfall: när servern ska säga nej

Vi vet nu vad kunden ska kunna göra. Men vad ska **ingen** kunna göra? Ett **missbruksfall** beskriver hur någon kan försöka använda systemet på ett otillåtet sätt. Då kan vi skriva krav på skydd redan innan vi bygger.

## Tänk som en angripare

Titta på varje steg i flödet och fråga: *Vad kan någon försöka ändra, läsa eller hoppa över?*

| Vad gör personen? | Vad ska hända? |
| --- | --- |
| Bo försöker läsa Annas varukorg | Servern nekar |
| Bo försöker lägga till, ändra eller ta bort varor i Annas varukorg | Servern nekar, och varukorgen är oförändrad |
| Någon som inte är inloggad försöker läsa en varukorg | Servern nekar |
| Bo skickar med priset 1 kr för en mugg | Servern använder det riktiga priset |
| Bo skickar antalet -1, 0 eller 100, när en vara läggs till eller antalet ändras | Servern nekar |

## Det räcker inte att dölja

I artikel 1 såg vi att Bo inte ser Annas varor på webbsidan. Men Bo behöver inte använda vår webbsida. Det går att skicka anrop direkt till API:et och byta varukorgens id i adressen:

```text
GET /api/carts/1    ← Annas varukorg
GET /api/carts/2    ← Bos varukorg
```

Att ändra ett id för att komma åt någon annans information är en vanlig attack. Om servern inte kontrollerar vem som äger informationen har den en sårbarhet som kallas **IDOR**. Vi tittar närmare på den vid tillfälle 4.

**Servern måste alltså alltid kontrollera själv.** Att webbsidan döljer en knapp gör den enklare att använda, men skyddar ingenting.

## Skriv ett nekat scenario

```gherkin
  Scenario: En kund får inte läsa någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker läsa varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And svaret ska inte innehålla "Mugg"
```

Bo **är** inloggad men får ändå inte läsa Annas varukorg. Det är två olika frågor:

- **Autentisering:** Vem är du?
- **Auktorisering:** Vad får du göra?

När Bo försöker ändra varukorgen räcker det inte att kontrollera svaret. Vi kontrollerar också att **inget har ändrats**:

```gherkin
    Then ska servern svara med status 403
    And varukorgen som tillhör "Anna" ska fortfarande innehålla 1 st "Mugg"
```

## Vad betyder statuskoderna?

| Kod | Betyder i vårt API |
| --- | --- |
| **200** | Det gick bra, till exempel att läsa varukorgen, ändra antalet eller ta bort en vara |
| **201** | Varan lades till |
| **400** | Något i anropet är fel, till exempel antalet |
| **401** | Du är inte inloggad, eller angav fel inloggningsuppgifter |
| **403** | Du är inloggad men har inte tillåtelse |
| **404** | Det du söker finns inte, till exempel en vara som inte ligger i varukorgen |

När Bo skickar ett eget pris blir svaret **201**, inte ett fel. Varan läggs till, men servern struntar i priset som Bo skickade och hämtar det riktiga från databasen. Därför kontrollerar scenariot också att summan är 79 kr.

## Ska testet misslyckas?

Nej. **Bos försök ska misslyckas, men testet ska bli grönt.** Servern gjorde ju det vi krävde. Om Bo kan läsa varukorgen blir testet rött, och då har vi hittat ett säkerhetsproblem.

Regeln finns i `server/access.js`:

```js
    if (!cart || cart.userId !== req.session.userId) {
      return res.status(403).json({ error: 'Du har inte åtkomst till varukorgen.' });
    }
```

Servern nekar om varukorgen inte finns **eller** om någon annan äger den. Svaret är detsamma i båda fallen, så det avslöjar inte vilka id:n som finns.

## Skydda allt på samma ställe

Man kan läsa varukorgen, lägga till varor, ändra antal och ta bort varor. Om vi skriver en egen kontroll för varje sak är det lätt att glömma en. Därför finns skyddet på **ett ställe** i `server/app.js`:

```js
  app.use('/api/carts/:cartId', requireLogin, requireCartOwner(db));
```

Raden gäller alla adresser under den i filen som börjar med `/api/carts/` och ett id. När vi senare byggde funktionerna för att ändra och ta bort varor var de **skyddade från början**. Vi skrev ändå scenarier för dem, för att visa att skyddet fungerar och för att upptäcka om någon råkar ta bort det.

Alla missbruksfall finns i `test/features/cart-security.feature`.

## Gör samma sak i ert projekt

1. Gå igenom ert flöde och skriv minst tre saker som någon kan försöka göra men inte får.
2. Välj det allvarligaste och skriv ett **nekat åtkomstscenario** med Given–When–Then.
3. Kontrollera även att ingen information läcker ut, eller att inget har ändrats.
4. Var i ert system ska kontrollen göras?

**Föregående:** [3. Given–When–Then](03-given-when-then.md) | **Nästa:** [5. Dataflöde och kontroller](05-dataflode-och-kontroller.md)
