# 6. Teknikval med en ADR

Varukorgen ska finnas kvar och bara ägaren ska komma åt den. Var ska vi spara den? Här jämför vi två alternativ och skriver ner vad vi väljer och varför.

## Vad är en ADR?

**ADR** betyder *Architecture Decision Record*. Det är ett kort dokument om **ett** viktigt teknikval. Det hjälper den som om några månader undrar: "Varför gjorde vi så här?"

Skriv en ADR när valet:

- påverkar stora delar av systemet
- påverkar säkerheten
- är svårt att ändra senare.

Färgen på en knapp behöver ingen ADR. Det gör däremot valet av var vi sparar kundernas varukorgar.

## Jämför utifrån kraven

Vi kan spara varukorgen i webbläsarens `localStorage` eller i en databas på servern. Vi utgår från **våra krav** och inte från vilken teknik som verkar roligast:

| Vad behöver vi? | `localStorage` | Databas på servern |
| --- | --- | --- |
| Varukorgen finns kvar | Ja, men bara i samma webbläsare | Ja, även när kunden loggar in på en annan enhet |
| Bara ägaren kommer åt den | Nej, den följer webbläsaren och inte kontot. Alla som använder samma webbläsarprofil kan komma åt den, och skadliga skript på sidan (XSS) kan läsa den. | Ja, om API:et kontrollerar vem som äger den |
| Enkelt att bygga | Enklare | Kräver API, databas och inloggning |

Databasen skyddar inte varukorgen **av sig själv**, men den gör det möjligt för servern att kontrollera åtkomsten. Priser och antal måste kontrolleras på servern vilket alternativ vi än väljer.

## Vår ADR

> ### ADR 1: Spara varukorgen i en databas på servern
>
> **Status:** Accepterad
>
> **Bakgrund:** En kund ska kunna fortsätta handla senare. Bara kunden själv ska komma åt sin varukorg.
>
> **Alternativ:** `localStorage` i webbläsaren eller en databas på servern.
>
> **Beslut:** Vi sparar varukorgen i en SQLite-databas på servern. Den kopplas till kundens konto, och API:et kontrollerar ägaren vid varje anrop till varukorgen.
>
> **Positiva konsekvenser:** Varukorgen finns kvar efter utloggning och omstart av servern. Den kan användas från flera enheter när webshoppen finns på en gemensam server. Åtkomsten styrs på ett ställe.
>
> **Negativa konsekvenser:** Vi måste bygga och testa inloggning och åtkomstkontroll. Vi måste skydda personuppgifterna i databasen och bestämma hur länge de ska sparas.

Ta alltid med de **negativa konsekvenserna**. Alla val har nackdelar. Om de inte finns med är det svårt att veta om valet är rimligt.

## Om beslutet ändras

Ändra inte en gammal ADR så att det ser ut som om ni valde något annat från början. Skriv en ny ADR och ge den gamla statusen "Ersatt av ADR 2". Då går det att se hur ni har tänkt.

Ett beslut i webshoppen som kan behöva ändras är att **sessionerna sparas i serverns minne**. Det är enkelt och räcker för en demo, men alla loggas ut när servern startas om. Sessionslagringen som följer med `express-session` är inte heller gjord för riktig drift. Innan webshoppen används på riktigt behöver vi välja en annan.

Även **nya krav** kan leda till en ny ADR. Vår ADR bygger på att kunden är inloggad. Vill vi att gäster ska kunna fylla en varukorg måste vi bestämma var den sparas, hur den skyddas och vad som händer när gästen loggar in. Vilket alternativ skulle ni välja?

## Gör samma sak i ert projekt

1. Välj ett teknikval som är viktigt för ert projekt.
2. Jämför minst två alternativ utifrån era krav. Ta med minst ett säkerhetskrav.
3. Skriv en ADR med status, bakgrund, alternativ, beslut och konsekvenser. Den ska få plats på en sida.
4. Spara den i repot, till exempel som `docs/adr/001-valj-databas.md`.
5. Skriv också vilken testmiljö ni ska använda, vem som ansvarar för den och vilka regler ni har för data och AI. Använd till exempel bara påhittade testdata, och lägg aldrig in lösenord eller personuppgifter i AI-verktyg.

Nu har ni kraven och teknikvalet. Den sista artikeln är en fördjupning om hur kraven kan köras som tester.

**Föregående:** [5. Dataflöde och kontroller](05-dataflode-och-kontroller.md) | **Nästa:** [7. Fördjupning: körbara krav](07-korbara-krav.md)
