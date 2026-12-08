Feature: Skyddad varukorg
  Som kund
  vill jag att bara jag kommer åt min varukorg
  så att ingen annan kan se eller ändra vad jag tänker köpa

  Scenario: En kund får inte läsa någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker läsa varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And svaret ska inte innehålla "Mugg"

  Scenario: En kund får inte se sammanställningen av någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker läsa sammanställningen av varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And svaret ska inte innehålla "Mugg"

  Scenario: En kund får inte lägga till varor i någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker lägga till 5 st "Mugg" i varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And varukorgen som tillhör "Anna" ska fortfarande innehålla 1 st "Mugg"

  Scenario: En kund får inte ändra antalet i någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker ändra antalet av "Mugg" till 50 i varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And varukorgen som tillhör "Anna" ska fortfarande innehålla 1 st "Mugg"

  Scenario: En kund får inte ta bort varor från någon annans varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att "Bo" är inloggad
    When kunden försöker ta bort "Mugg" från varukorgen som tillhör "Anna"
    Then ska servern svara med status 403
    And varukorgen som tillhör "Anna" ska fortfarande innehålla 1 st "Mugg"

  Scenario: En besökare som inte är inloggad får inte läsa en varukorg
    Given att "Anna" har en varukorg med 1 st "Mugg"
    And att besökaren inte är inloggad
    When besökaren försöker läsa varukorgen som tillhör "Anna"
    Then ska servern svara med status 401

  Scenario: Missbruksfall - kunden försöker bestämma priset själv
    Given att "Bo" är inloggad
    When kunden skickar 1 st "Mugg" med det egna priset 1 kr till servern
    Then ska servern svara med status 201
    And ska summan vara 79 kr

  Scenario Outline: Missbruksfall - ogiltigt antal nekas när kunden lägger till en vara
    Given att "Bo" är inloggad
    When kunden skickar <antal> st "Mugg" till servern
    Then ska servern svara med status 400
    And ska summan vara 0 kr

    Examples:
      | antal |
      | -1    |
      | 0     |
      | 100   |

  Scenario Outline: Missbruksfall - ogiltigt antal nekas när kunden ändrar antalet
    Given att "Bo" är inloggad
    And kunden lägger till 2 st "Mugg"
    When kunden skickar det nya antalet <antal> för "Mugg" till servern
    Then ska servern svara med status 400
    And ska summan vara 158 kr

    Examples:
      | antal |
      | -1    |
      | 0     |
      | 100   |
