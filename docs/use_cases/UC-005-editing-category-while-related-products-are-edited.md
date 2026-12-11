# UC-005: Edycja Kategorii podczas edycji powiązanych Produktów

| Pole | Opis |
|---|---|
| Aktor główny | Osoba zarządzająca Kategorią i osoba edytująca powiązany Produkt |
| Cel | Zmienić reguły Atrybutów Kategorii i zapisać powiązane Produkty bez pominięcia aktualnych wymagań |
| Status | `draft` |

Źródło decyzji: [ADR-0001](../adr/0001-required-attributes-and-active-products.md) i [ADR-0002](../adr/0002-concurrent-product-and-category-edits.md) (`proposal`).

### Warunki wstępne
- Kategoria zawiera co najmniej jeden Produkt lub podkategorię zawierającą Produkty.
- Co najmniej jeden powiązany Produkt jest otwarty do edycji.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Osoba edytująca Produkt | Otwiera formularz Produktu i wprowadza zmiany. |
| 2 | Osoba zarządzająca Kategorią | Dodaje wymagany Atrybut do Kategorii albo zmienia jego status. |
| 3 | System | Przy dodaniu wymaganego Atrybutu do Kategorii z Produktami nadaje mu status `REQUIRED_DRAFT`; nie zmienia automatycznie statusów Produktów. |
| 4 | Frontend | Odpytuje o definicje Atrybutów, wykrywa zmianę i aktualizuje walidację formularza. Nie wymaga Atrybutu `REQUIRED_DRAFT` przy edycji istniejącego Produktu. |
| 5 | Osoba edytująca Produkt | Zapisuje zmiany Produktu. |
| 6 | Backend | Sprawdza aktualne wymagania Kategorii i zapisuje Produkt tylko wtedy, gdy spełnia wymagania obowiązujące dla jego statusu. W razie naruszenia zwraca błąd walidacji. |
| 7 | Osoba zarządzająca Kategorią | Po uzupełnieniu Atrybutu we wszystkich używających go aktywnych Produktach zmienia jego status z `REQUIRED_DRAFT` na `REQUIRED`. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 5 | Formularz opiera się na nieaktualnych regułach, a Produkt nie spełnia aktualnych wymagań. | Backend odrzuca zapis i zwraca błąd walidacji; frontend wyświetla go użytkownikowi. |
| 7 | Co najmniej jeden aktywny Produkt nie ma wartości Atrybutu. | System odrzuca zmianę statusu i wskazuje Produkty wymagające uzupełnienia. |

### Warunki końcowe
- Zmiana Kategorii lub Atrybutów nie powoduje automatycznego przeniesienia Produktu do statusu `DRAFT`.
- Żaden zapis nie pozostawia aktywnego Produktu bez wymaganych wartości Atrybutów.
- Zapis Kategorii i zapis powiązanego Produktu dotyczą osobnych encji; przy zapisie Produktu stosowane są aktualne reguły Kategorii.

### Kwestie do uzgodnienia
- Częstotliwość odpytywania definicji Atrybutów i sposób odświeżania formularza pozostają do ustalenia.
- Rozstrzygnięcie konfliktów równoczesnych zapisów tej samej Kategorii lub Produktu opisuje ADR-0002.
