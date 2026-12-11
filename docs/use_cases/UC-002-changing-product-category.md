# UC-002: Zmiana Category aktywnego Product

| Pole | Opis |
|---|---|
| Aktor główny | Osoba edytująca Product |
| Cel | Przenieść aktywny Product do innej Category bez naruszenia wymaganych Attributes |
| Status | `draft` |

Źródło decyzji: [ADR-0001](../adr/0001-required-attributes-and-active-products.md) (`proposal`).

### Warunki wstępne
- Product istnieje i ma status `ACTIVE`.
- Docelowa Category istnieje.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Użytkownik | Wybiera docelową Category. |
| 2 | System | Ustala wymagane Attributes docelowej Category i jej kategorii nadrzędnych; `REQUIRED_DRAFT` Attributes nie są wymagane przy zmianie Category istniejącego Product. |
| 3 | Użytkownik | Uzupełnia brakujące wymagane wartości lub zachowuje już zapisane wartości, które spełniają wymagania. |
| 4 | Użytkownik | Zapisuje zmianę Category. |
| 5 | System | Weryfikuje kompletność wymaganych Attributes i zapisuje zmianę Category bez zmiany statusu Product. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 4 | Brakuje wartości wymaganego Attribute. | System odrzuca zapis bez częściowych zmian i wskazuje brakujące Attributes. Użytkownik może je uzupełnić albo jawnie zmienić Product na `DRAFT`, a następnie ponowić przeniesienie. |

### Warunki końcowe
- Po udanym przeniesieniu Product pozostaje `ACTIVE` i ma wartości wszystkich wymaganych Attributes nowej Category oraz jej kategorii nadrzędnych.
- Nieudana próba nie zmienia Category ani statusu Product.

