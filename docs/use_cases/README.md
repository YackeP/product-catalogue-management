# Przypadki użycia

Ten katalog opisuje cele użytkowników i typowe scenariusze pracy z Product Catalogue Management. Każdy przypadek użycia zapisuj w osobnym pliku `UC-NNN-short-english-title.md`, gdzie `NNN` to unikalny numer, a nazwa pliku jest po angielsku.

## Format

Używaj krótkich opisów. Dodawaj przepływy alternatywne tylko wtedy, gdy różnią się zachowaniem systemu.

```markdown
# UC-NNN: Nazwa przypadku użycia

| Pole | Opis |
|---|---|
| Aktor główny | Kto inicjuje scenariusz |
| Cel | Oczekiwany rezultat |
| Status | `draft` lub `confirmed` |

### Warunki wstępne
- Warunki wymagane przed rozpoczęciem.

### Przepływ główny
| Krok | Aktor | Działanie |
|---|---|---|
| 1 | Użytkownik | Inicjuje działanie. |
| 2 | System | Weryfikuje dane i wykonuje działanie. |

### Przepływy alternatywne
| Krok | Warunek | Zachowanie |
|---|---|---|
| 2a | Dane są niepoprawne. | System informuje o błędzie i nie zapisuje zmian. |

### Warunki końcowe
- Oczekiwany stan systemu po powodzeniu.
```
