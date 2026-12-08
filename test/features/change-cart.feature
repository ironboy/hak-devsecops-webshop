Feature: Ändra varukorgen
  Som kund
  vill jag ändra antal och ta bort varor
  så att varukorgen bara innehåller det jag vill köpa

  Scenario: En kund ändrar antalet av en vara
    Given att "Anna" är inloggad
    And kunden lägger till 1 st "Mugg"
    When kunden ändrar antalet av "Mugg" till 5
    Then ska varukorgen innehålla 5 st "Mugg"
    And ska summan vara 395 kr

  Scenario: En kund tar bort en vara men behåller en annan
    Given att "Anna" är inloggad
    And kunden lägger till 1 st "Mugg"
    And kunden lägger till 2 st "T-shirt"
    When kunden tar bort "Mugg" från varukorgen
    Then ska varukorgen inte innehålla "Mugg"
    And ska varukorgen innehålla 2 st "T-shirt"
    And ska summan vara 398 kr
