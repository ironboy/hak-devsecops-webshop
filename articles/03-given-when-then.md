# 3. Given–When–Then: krav med tydliga exempel

Vår user story säger att kunden ska kunna spara varor i sin varukorg. Men när är den klar? Det beskriver vi med **acceptanskriterier**, alltså det som måste stämma för att kravet ska vara uppfyllt. Här skriver vi dem som exempel.

## Tre delar

| Ord | Frågan det svarar på |
| --- | --- |
| **Given** | Hur ser det ut från början? |
| **When** | Vad händer? |
| **Then** | Vad ska resultatet bli? |

Ett exempel med de här delarna kallas ett **scenario**:

```gherkin
  Scenario: En kund lägger till en vara
    Given att "Anna" är inloggad
    When kunden lägger till 1 st "Mugg"
    Then ska summan vara 79 kr
```

Formatet heter **Gherkin**. Alla i gruppen kan läsa det, även de som inte programmerar. I artikel 7 ser vi hur samma text körs som ett test.

## Flera steg med And

Vad betyder det att varukorgen finns kvar? Här behövs fler steg, och då använder vi `And`:

```gherkin
  Scenario: Varukorgen finns kvar efter en ny inloggning
    Given att "Anna" är inloggad
    And kunden lägger till 2 st "Mugg"
    When kunden loggar ut
    And "Anna" loggar in igen
    Then ska varukorgen innehålla 2 st "Mugg"
    And ska summan vara 158 kr
```

`And` fortsätter delen före. Det första `And` hör till `Given`, det andra till `When` och det tredje till `Then`.

Att Anna lägger till muggar är en **förberedelse** här, och därför hör det till `Given`. I det första scenariot var det själva **händelsen**, och därför stod det efter `When`.

## Samma scenario med olika värden

Vi vill prova fler produkter och antal. Vi skulle kunna kopiera scenariot, men då måste varje ändring göras på flera ställen. Använd hellre en `Scenario Outline`:

```gherkin
  Scenario Outline: Summan räknas ut från pris och antal
    Given att "Anna" är inloggad
    And att varukorgen är tom
    When kunden lägger till <antal> st "<produkt>"
    Then ska summan vara <summa> kr

    Examples:
      | produkt  | antal | summa |
      | Mugg     | 1     | 79    |
      | Mugg     | 3     | 237   |
      | T-shirt  | 2     | 398   |
      | Ryggsäck | 1     | 449   |
```

Scenariot körs **en gång för varje rad** under `Examples`. På den andra raden blir `<antal>` 3, `<produkt>` blir Mugg och `<summa>` blir 237.

Använd `Scenario Outline` när **stegen är desamma och bara värdena ändras**. Om olika saker händer är det tydligare med olika scenarier.

## Beskriv vad som händer, inte hur man klickar

Jämför:

| Svårt att läsa och ändra | Tydligt |
| --- | --- |
| When kunden skriver 3 i rutan "Antal" och klickar på den blå knappen | When kunden lägger till 3 st "Mugg" |
| Then ska det fungera | Then ska summan vara 237 kr |

Byter knappen färg ska kravet inte behöva ändras. Och "ska fungera" går inte att kontrollera, men det gör "237 kr".

## Vad är BDD?

Att utgå från exempel på hur systemet ska bete sig kallas **BDD**, *Behaviour-Driven Development*. Utvecklare, testare och till exempel produktägare eller projektledare tar fram exemplen tillsammans, helst innan man bygger.

Det börjar med ett samtal: "Vad händer om varan redan finns i varukorgen?" "Hur många får man köpa?" Ofta hittar man frågor som ingen har tänkt på.

Exemplen skrivs ner som scenarier, och **samma text kan användas på två sätt**:

- **Människor kan läsa den.** Även den som inte programmerar kan se vad som ska vara uppfyllt och säga till om något är fel.
- **Ett program kan läsa den.** Gherkin har fasta nyckelord och regler för hur texten byggs upp. Därför kan **Cucumber** läsa scenarierna och köra dem som tester. En utvecklare eller testare behöver först skriva kod som talar om vad varje steg ska göra. Det visar vi i artikel 7.

När testerna körs ofta märker vi om webshoppen inte längre gör det som står i scenarierna. Då behöver vi rätta koden, eller ändra scenariot om kravet har ändrats.

## BDD och TDD

**TDD**, *Test-Driven Development*, är ett sätt att skriva kod med hjälp av små tester. Man upprepar tre steg:

1. **Rött:** skriv ett litet test som misslyckas, eftersom koden inte finns än.
2. **Grönt:** skriv så lite kod som behövs för att testet ska lyckas.
3. **Förbättra:** gör koden tydligare och se till att testerna fortfarande är gröna.

| | BDD | TDD |
| --- | --- | --- |
| Vanlig fråga | Hur ska systemet bete sig för användaren? | Gör den här delen av koden rätt? |
| Vilka arbetar med det? | Hela gruppen, även de som inte programmerar | Främst utvecklare |
| Testerna beskrivs ofta med | Scenarier, till exempel i Gherkin | Kod, till exempel med xUnit |
| Exempel | Anna lägger till 3 muggar och summan blir 237 kr | En funktion får priset 79 och antalet 3 och ska returnera 237 |

Skillnaden är inte alltid så tydlig, och **man behöver inte välja**. BDD bygger vidare på idéer från TDD. Ett scenario kan visa *vad* som ska byggas, och TDD kan hjälpa utvecklaren att bygga delarna som behövs. Vi arbetar med TDD vid tillfälle 5.

BDD tar också tid: scenarierna och koden bakom stegen måste hållas uppdaterade. Om ingen utom utvecklarna läser scenarierna försvinner en stor del av nyttan. Det räcker alltså inte att använda Cucumber för att arbeta med BDD. **Samtalet om exemplen är det viktigaste.**

Hittills har allt gått som kunden vill. I nästa artikel provar vi vad som händer när någon försöker göra något otillåtet.

## Gör samma sak i ert projekt

1. Skriv ett scenario där allt går bra för er user story.
2. Använd `And` om en del behöver fler steg.
3. Finns det något ni vill prova med flera värden? Gör en `Scenario Outline` med minst tre rader. Annars räcker vanliga scenarier.
4. Låt en annan grupp läsa. Förstår de vad som ska hända utan att ni förklarar?

**Föregående:** [2. Från idé till user story](02-user-story.md) | **Nästa:** [4. Missbruksfall](04-missbruksfall.md)
