Feature: Sparad varukorg
  Som kund
  vill jag spara varor i min varukorg
  så att jag kan fortsätta handla senare

  Scenario: En kund lägger till en vara
    Given att "Anna" är inloggad
    When kunden lägger till 1 st "Mugg"
    Then ska summan vara 79 kr

  Scenario: Varukorgen finns kvar efter en ny inloggning
    Given att "Anna" är inloggad
    And kunden lägger till 2 st "Mugg"
    When kunden loggar ut
    And "Anna" loggar in igen
    Then ska varukorgen innehålla 2 st "Mugg"
    And ska summan vara 158 kr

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
