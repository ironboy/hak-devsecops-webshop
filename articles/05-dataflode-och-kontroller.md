# 5. Dataflöde och kontroller

Servern måste kontrollera det som kommer utifrån. Men var går gränsen, och hur vet vi att alla viktiga krav har ett skydd? Här använder vi två enkla verktyg: en ritning och en tabell.

## Rita hur informationen rör sig

Ett **dataflödesdiagram** visar vilka delar som finns och vilken information som skickas mellan dem. Så här ser det ut när Anna använder sin varukorg:

```text
 ┌────────┐
 │  Kund  │
 └───┬────┘
     │  användarnamn, lösenord, val av vara och antal
┌ ─ ─│─ ─ ─ ─ ─ ─ ─ ─ SYSTEMGRÄNS ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
     ▼
│ ┌─────────────────────────┐                         │
  │ Webbsida i webbläsaren  │
│ └──────────┬──────────────┘                         │
             │  anrop och cookie med sessions-id
│ ═══════════│═══════ TILLITSGRÄNS ═════════════════  │
             ▼
│ ┌─────────────────────────┐                         │
  │  REST-API på servern    │
│ └──────────┬──────────────┘                         │
             │  användare, produkter och varukorgar
│            ▼                                        │
  ┌─────────────────────────┐
│ │     SQLite-databas      │                         │
  └─────────────────────────┘
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

För att diagrammet ska vara lätt att läsa visar pilarna bara vägen in. Svaren går tillbaka samma väg.

## Två olika gränser

- **Systemgränsen** visar vad vi bygger och ansvarar för. Webbsidan, API:et och databasen finns innanför. Kunden finns utanför.
- **Tillitsgränsen** visar var vi inte längre kan lita på informationen utan att kontrollera den.

Webbsidan finns alltså **innanför** systemgränsen men på **andra sidan** tillitsgränsen. Vi har skrivit den, men den körs på kundens dator, och där går allt att ändra. Anrop kan dessutom skickas utan att webbsidan används. Därför kontrollerar API:et allt som passerar tillitsgränsen.

## Får webbsidan räkna?

I `public/main.js` räknar webbsidan ut priset för varje rad i varukorgen:

```js
  description.textContent = `${item.quantity} st ${item.name}, ${item.price * item.quantity} kr`;
```

Är det ett säkerhetsproblem? **Inte här**, för resultatet visas bara på sidan och skickas aldrig tillbaka till servern. Den som ändrar beräkningen ändrar bara det som visas i den egna webbläsaren. Servern räknar själv ut totalsumman från priserna i databasen.

Det hade varit ett problem om servern hade **litat på** webbsidans uträkning, till exempel vid en betalning. Det finns ändå en nackdel: prisberäkningen finns på två ställen. Om vi inför rabatter kan raderna och totalsumman visa olika resultat. Då är det bättre att servern räknar ut båda.

## Koppla krav till kontroller

En **krav–kontroll-matris** är en tabell som visar hur varje krav skyddas och hur vi vet att skyddet fungerar. Kraven kan komma från **verksamheten** eller **utifrån**, till exempel från en lag.

| Krav | Källa | Kontroll | Hur vet vi det? |
| --- | --- | --- | --- |
| Bara ägaren kommer åt sin varukorg | Verksamheten och GDPR | API:et kontrollerar inloggning och ägare | Scenarierna om nekad åtkomst: läsa, lägga till, ändra och ta bort |
| Kunden kan inte bestämma priset | Verksamheten | API:et hämtar priset från databasen | Scenariot om eget pris |
| Antalet av varje vara är 1–99 | Verksamheten | API:et kontrollerar antalet | Scenarierna om ogiltigt antal (-1, 0 och 100) när en vara läggs till eller antalet ändras. **Saknas:** test av maxantalet när man lägger till fler av samma vara |
| Lösenord sparas inte i klartext | Verksamheten och GDPR | Lösenord hashas med scrypt och ett salt | Granskning av `server/passwords.js`. **Saknas:** automatiskt test |
| Information skyddas när den skickas | Verksamheten och GDPR | **Saknas:** HTTPS krävs innan webshoppen används på riktigt | **Saknas** |

**GDPR** gäller när man hanterar personuppgifter. En varukorg som är kopplad till en kunds konto är en personuppgift. Artikel 32 kräver att personuppgifter skyddas på ett sätt som passar risken. Den säger inte exakt hur koden ska skrivas, så vi måste själva välja kontroller och motivera dem. GDPR innehåller fler krav, till exempel om hur länge uppgifter får sparas. Vår matris är bara en början.

Det är bra att matrisen visar **vad som saknas**. Skriv inte att en kontroll finns om den bara är planerad. Lägg i stället till arbetet i backloggen.

## Följ ett krav hela vägen

Nu kan vi följa vårt viktigaste krav genom hela arbetet:

```text
User story:   Bara jag ska komma åt min varukorg
Missbruk:     Bo försöker läsa Annas varukorg
Gräns:        Anropet passerar tillitsgränsen
Kontroll:     API:et kontrollerar vem som äger varukorgen
Bevis:        Scenariot visar status 403 och inga varor
```

Det kallas **spårbarhet**. Om något ändras kan vi se vilka krav och tester som påverkas.

## Gör samma sak i ert projekt

1. Rita ert flöde med användare, webbsida, API och databas. Skriv vilken information som skickas vid varje pil.
2. Markera systemgränsen och tillitsgränsen. Vad behöver kontrolleras där?
3. Gör en matris med minst tre krav. Minst ett ska komma utifrån. Ange varifrån det kommer, till exempel vilken lag och artikel.
4. Markera tydligt vad som saknas och lägg det i backloggen.

**Föregående:** [4. Missbruksfall](04-missbruksfall.md) | **Nästa:** [6. Teknikval med en ADR](06-teknikval-med-adr.md)
