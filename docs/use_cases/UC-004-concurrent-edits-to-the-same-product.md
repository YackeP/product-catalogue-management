# UC-004: Równoczesna edycja tego samego Produktu

| Pole | Opis |
|---|---|
| Aktor główny | Dwie osoby edytujące ten sam Produkt |
| Cel | Zapisać równoczesne zmiany Produktu bez scalania żądań i bez naruszenia wymagań Atrybutów |
| Status | `draft` |

Źródło decyzji: [ADR-0002](../adr/0002-concurrent-product-and-category-edits.md) (`proposal`).

### Warunki wstępne
- Produkt istnieje i obie osoby mogą go edytować.
- Produkt ma wymagania Atrybutów wynikające ze swojej Kategorii i kategorii nadrzędnych.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Osoba A i osoba B | Otwierają formularz tego samego Produktu. |
| 2 | Osoba A | Wprowadza i zapisuje zmianę. |
| 3 | System | Waliduje zmianę względem aktualnych wymagań Atrybutów i zapisuje ją, jeśli Produkt pozostaje poprawny. |
| 4 | Osoba B | Zapisuje zmianę wprowadzoną na podstawie wcześniej otwartego formularza. |
| 5 | System | Waliduje żądanie osoby B względem aktualnych wymagań Atrybutów. Jeśli jest poprawne, zapisuje pełny stan Produktu wynikający z tego żądania, zastępując wcześniejszy zapis osoby A. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 4 | Żądanie osoby B narusza aktualne wymagania Atrybutów lub inne reguły walidacji. | Backend odrzuca żądanie i zwraca błąd walidacji. Wcześniejszy poprawny zapis pozostaje w bazie; frontend wyświetla błąd użytkownikowi. |
| 4 | W międzyczasie zmieniły się definicje Atrybutów Kategorii. | Backend sprawdza aktualne wymagania; użyj przepływu opisanego w [UC-005](UC-005-editing-category-while-related-products-are-edited.md). |

### Warunki końcowe
- Pełny stan Produktu z ostatniego poprawnego żądania jest zapisany; wcześniejsze zmiany drugiej osoby nie są scalane.
- Każdy zapisany Produkt `ACTIVE` ma wartości wszystkich wymaganych Atrybutów.

### Kwestie do uzgodnienia
- Sposób poinformowania użytkownika, że jego zmiany zostały odrzucone albo zastąpione przez późniejsze żądanie, pozostaje do ustalenia.
