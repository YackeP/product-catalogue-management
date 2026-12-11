# UC-003: Równoczesna edycja tej samej Kategorii

| Pole | Opis |
|---|---|
| Aktor główny | Dwie osoby edytujące tę samą Kategorię |
| Cel | Zapisać równoczesne zmiany Kategorii bez scalania żądań i bez naruszenia wymagań Produktów |
| Status | `draft` |

Źródło decyzji: [ADR-0001](../adr/0001-required-attributes-and-active-products.md) i [ADR-0002](../adr/0002-concurrent-product-and-category-edits.md) (`proposal`).

### Warunki wstępne
- Kategoria istnieje i zawiera definicje Atrybutów.
- Obie osoby otworzyły Kategorię do edycji.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Osoba A i osoba B | Otwierają tę samą Kategorię. |
| 2 | Osoba A | Wprowadza i zapisuje zmianę definicji Kategorii lub jej Atrybutów. |
| 3 | System | Sprawdza wpływ zmiany na wymagane Atrybuty Produktów w tej Kategorii i jej podkategoriach. |
| 4 | Osoba B | Zapisuje zmianę wprowadzoną na podstawie wcześniej otwartej Kategorii. |
| 5 | System | Waliduje żądanie osoby B i, jeśli jest poprawne, zapisuje pełny stan Kategorii wynikający z tego żądania. Zapis osoby B zastępuje wcześniejszy zapis osoby A; zmiany nie są scalane. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 2 | Dodawany jest wymagany Atrybut, a Kategoria lub jej podkategorie zawierają Produkty. | Zgodnie z ADR-0001 Atrybut otrzymuje status `REQUIRED_DRAFT`; statusy istniejących Produktów nie są zmieniane. |
| 4 | Żądanie osoby B narusza wymagania Atrybutów albo inne reguły walidacji. | System odrzuca żądanie i nie zmienia wcześniej zapisanego stanu Kategorii. |
| 3 | Użytkownik próbuje zmienić status Atrybutu na `REQUIRED`, ale aktywne Produkty nie mają jego wartości. | System odrzuca zmianę statusu i wskazuje Produkty wymagające uzupełnienia. |

### Warunki końcowe
- Zapisane definicje Kategorii nie pozwalają aktywnym Produktom naruszyć wymagań Atrybutów.
- Pełny stan Kategorii z ostatniego poprawnego żądania jest zapisany; wcześniejsze zmiany drugiej osoby nie są scalane.

### Kwestie do uzgodnienia
- Nie ustalono, jak interfejs poinformuje osobę, której wcześniejsze zmiany zostały zastąpione przez późniejsze żądanie.
