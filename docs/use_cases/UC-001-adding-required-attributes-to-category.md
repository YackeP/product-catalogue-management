# UC-001: Dodanie wymaganego Attribute do Category

| Pole | Opis |
|---|---|
| Aktor główny | Osoba zarządzająca kategoriami |
| Cel | Dodać wymagany Attribute bez automatycznej zmiany statusu istniejących Products |
| Status | `draft` |

Źródło decyzji: [ADR-0001](../adr/0001-required-attributes-and-active-products.md) (`proposal`).

### Warunki wstępne
- Category istnieje.
- Attribute jest wymagany.
- Category lub jej podkategorie zawierają Products.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Użytkownik | Dodaje wymagany Attribute do Category. |
| 2 | System | Ustawia status Attribute na `REQUIRED_DRAFT`; nie zmienia statusów istniejących Products. |
| 3 | System | Wymaga wartości tego Attribute w nowych Products należących do tej Category lub jej podkategorii. |
| 4 | Użytkownik | Otwiera widok Products wymagających uzupełnienia wartości i uzupełnia Attribute w kolejnych Products. |
| 5 | Użytkownik | Próbuje zmienić status Attribute z `REQUIRED_DRAFT` na `REQUIRED`. |
| 6 | System | Sprawdza, czy każdy `ACTIVE` Product używający Attribute ma jego wartość. Jeśli tak, zapisuje zmianę statusu. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 5 | Co najmniej jeden `ACTIVE` Product nie ma wartości Attribute. | System odrzuca zmianę statusu i udostępnia listę Products wymagających uzupełnienia. Attribute pozostaje `REQUIRED_DRAFT`. |
| 1 | Dodawany Attribute jest opcjonalny. | Nie wpływa na statusy Products ani na warunki aktywacji; obsługuje go zwykła edycja Category. |

### Warunki końcowe
- Po zmianie statusu na `REQUIRED` wszystkie używające Attribute aktywne Products mają jego wartość.
- Products w statusie `DRAFT` mogą nadal nie mieć wartości; przed aktywacją muszą spełnić wymagania.
