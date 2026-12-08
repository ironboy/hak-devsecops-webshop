# 2. Från idé till user story

"Vi ska bygga en webshop" är en idé, men för stor för att börja bygga på. Här gör vi den till något som är litet nog att bygga, skydda och testa.

## Börja med en användare och ett behov

En **user story** beskriver kort vem som behöver något, vad personen vill göra och varför:

> Som **[vem]**
> vill jag **[vad]**
> så att **[varför]**

I vår webshop blir det:

> Som **kund**
> vill jag **spara varor i min varukorg**
> så att **jag kan fortsätta handla senare**

Det står inget om knappar, databaser eller programmeringsspråk. En user story beskriver **behovet**, inte den tekniska lösningen. Den är också en start för ett samtal i gruppen, inte en färdig specifikation.

Delen efter "så att" är viktig. Kunden vill fortsätta **senare**, så varukorgen måste finnas kvar. Det påverkar vilken teknik vi väljer i artikel 6.

## Gör den lagom stor

Jämför de här två:

| User story | Fungerar den? |
| --- | --- |
| Som kund vill jag ha en bra webshop så att jag kan handla. | **Nej.** Vad är "bra"? När är vi klara? |
| Som kund vill jag spara varor i min varukorg så att jag kan fortsätta handla senare. | **Ja.** Vi kan bygga den, visa den och testa den. |

En bra första user story går igenom **hela systemet**: webbsida, API och databas. Då märker vi tidigt om delarna fungerar ihop. Att först bygga hela databasen, sedan hela API:et och sist hela webbsidan ger inget att visa förrän i slutet.

## Bestäm vad som inte ingår

Det är minst lika viktigt att bestämma vad ni **inte** ska bygga ännu:

| Ingår | Ingår inte nu |
| --- | --- |
| Se produkter | Söka och filtrera produkter |
| Logga in med färdiga testanvändare | Skapa konto eller byta lösenord |
| Lägga till varor i varukorgen | Fylla varukorgen utan att vara inloggad |
| Spara varukorgen | Betala och checka ut |

Att fylla en varukorg utan att logga in är vanligt i riktiga webshoppar. Men det väcker nya frågor: Var ska gästens varukorg sparas? Vad händer om gästen loggar in och redan har en sparad varukorg? Hur skyddar vi en varukorg som inte hör till ett konto? Därför har vi **valt bort det för tillfället**, och webbsidan visar texten "Logga in för att lägga varor i varukorgen".

Det som inte ingår kan läggas i **backloggen**, alltså listan över sådant ni kan bygga senare. Men **säkerheten för det ni bygger nu ska inte vänta**. Om varukorgen sparas nu måste den också skyddas nu.

Skyddet kan också ha en egen user story:

> Som **kund**
> vill jag **att bara jag kommer åt min varukorg**
> så att **ingen annan kan se eller ändra vad jag tänker köpa**

## Bygg vidare med en user story i taget

När kunden kan spara varor vill kunden snart också kunna ändra sig. Vi gör inte den första user storyn större, utan skriver en ny:

> Som **kund**
> vill jag **ändra antal och ta bort varor**
> så att **varukorgen bara innehåller det jag vill köpa**

Då kan vi bygga, testa och visa en sak i taget. Det är **feature-by-feature**, som vi pratade om vid tillfälle 1.

## Finns de i koden?

Ja. Våra fyra user stories står överst i varsin fil, efter ordet `Feature`:

- `test/features/cart.feature`
- `test/features/change-cart.feature`
- `test/features/cart-security.feature`
- `test/features/order-details.feature`

Men hur vet vi att de är uppfyllda? Då behöver vi tydliga exempel.

## Gör samma sak i ert projekt

1. Skriv en user story för ert viktigaste flöde. Ta med vem, vad och varför.
2. Kontrollera att den går igenom hela systemet och är liten nog att bli färdig.
3. Gör en lista med minst tre saker som inte ingår ännu.
4. Vilken information i flödet behöver skyddas? Skriv en user story för skyddet också.

**Föregående:** [1. Lär känna webshoppen](01-projektet.md) | **Nästa:** [3. Given–When–Then](03-given-when-then.md)
