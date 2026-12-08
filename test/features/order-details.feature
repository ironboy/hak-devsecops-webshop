Feature: Sammanställning av beställningen
  Som kund
  vill jag se en sammanställning av min varukorg
  så att jag kan kontrollera den innan jag väljer leverans

  Scenario: En kund ser en sammanställning av varukorgen
    Given att "Anna" är inloggad
    And kunden lägger till 2 st "Mugg"
    And kunden lägger till 1 st "T-shirt"
    When kunden går till kassan
    Then ska sammanställningen innehålla 2 st "Mugg"
    And ska sammanställningen innehålla 1 st "T-shirt"
    And ska sammanställningens summa vara 357 kr

  Scenario: Varukorgen finns kvar när kunden fortsätter handla
    Given att "Anna" är inloggad
    And kunden lägger till 2 st "Mugg"
    And kunden går till kassan
    When kunden väljer att fortsätta handla
    Then ska varukorgen innehålla 2 st "Mugg"
    And ska summan vara 158 kr
