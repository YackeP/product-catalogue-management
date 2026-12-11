# Widoki aplikacji

Ten dokument opisuje docelowe widoki frontendu, ich odpowiedzialności i najważniejsze reguły interakcji. Reguły biznesowe są źródłem wymagań dla formularzy; nie należy zastępować ich zachowaniem specyficznym dla widoku.

## Powiązane dokumenty

- [Wymagania projektu](../../docs/PROJECT_DESCRIPTION.md)
- [ADR-0001: Wymagane Atrybuty aktywnych Produktów](../../docs/adr/0001-required-attributes-and-active-products.md)
- [ADR-0002: Równoczesna edycja Produktów i Kategorii](../../docs/adr/0002-concurrent-product-and-category-edits.md)
- [Katalog przypadków użycia](../../docs/use_cases/README.md)

## Reguły wspólne

### Atrybuty i status Produktu

- Wymagane Atrybuty Produktu wynikają z jego Kategorii oraz wszystkich Kategorii nadrzędnych.
- Produkt `ACTIVE` musi mieć wartości wszystkich obowiązujących go wymaganych Atrybutów przez cały czas, nie tylko przy aktywacji. Waliduj tę regułę po stronie frontendu i backendu; backend jest rozstrzygający.
- Produkt `DRAFT` może być niekompletny, ale można go aktywować dopiero po uzupełnieniu wszystkich wymaganych Atrybutów.
- Nowy wymagany Atrybut dodany do Kategorii z Produktami otrzymuje status `REQUIRED_DRAFT`. Jest wymagany dla nowych Produktów, ale nie podczas edycji ani zmiany Kategorii istniejącego Produktu.
- Zmiana statusu Atrybutu z `REQUIRED_DRAFT` na `REQUIRED` jest dozwolona dopiero wtedy, gdy wszystkie aktywne Produkty używające tego Atrybutu mają jego wartość.
- Nie zmieniaj automatycznie statusu Produktu z `ACTIVE` na `DRAFT`.

### Zmiany równoczesne

- Podczas edycji Produktu frontend odpytuje o definicje Atrybutów i aktualizuje reguły walidacji na podstawie najnowszych definicji.
- Backend zawsze sprawdza aktualne reguły Kategorii przed zapisem. Jeśli dane nie spełniają wymagań, odrzuca zapis i zwraca błąd walidacji do wyświetlenia w formularzu.
- Przy edycji tego samego Produktu lub tej samej Kategorii pełna treść ostatniego poprawnego żądania zastępuje wcześniejszy stan. Nie scalaj zmian. Niepoprawne żądanie nie zmienia zapisanego stanu.
- Zapis Produktu i zapis Kategorii dotyczą osobnych encji. Przy zapisie Produktu sprawdzaj aktualne reguły jego Kategorii.
- Częstotliwość odpytywania oraz sposób informowania o zmianach lub nadpisanych zapisach nie są jeszcze ustalone.

## Lista Produktów

Główne miejsce wyszukiwania, filtrowania i wykonywania operacji na Produktach.

| Obszar | Zachowanie |
|---|---|
| Tabela | Pokazuje nazwę, EAN, pełną ścieżkę Kategorii, status, kompletność wymaganych Atrybutów (np. `7/9`) i datę ostatniej modyfikacji. |
| Wyszukiwanie | Szuka po fragmencie nazwy lub EAN. |
| Filtry | Obejmują Kategorię wraz z podkategoriami, status Produktu i wartość wybranego Atrybutu słownikowego. |
| Sortowanie i strony | Umożliwiają sortowanie po nazwie lub dacie modyfikacji oraz przechodzenie między stronami wyników. Nie renderuj całego katalogu naraz; wymagany wolumen to około 200 000 Produktów. |
| Adres URL | Filtry, sortowanie i numer strony są zapisane w parametrach zapytania, aby widok przetrwał odświeżenie i można go było udostępnić. |

### Zmiana masowa

- Pozwól zaznaczyć pojedyncze Produkty albo wszystkie Produkty spełniające bieżące filtry, także te poza aktualnie widoczną stroną.
- Udostępnij zmianę wartości wybranego Atrybutu.
- Po zakończeniu pokaż wynik operacji zgodny z odpowiedzią backendu.
- Nie pozwól, aby operacja pozostawiła Produkt `ACTIVE` bez wymaganych wartości Atrybutów.

## Drzewo, szczegóły, edycja i tworzenie Kategorii

Drzewo pozwala przeglądać i reorganizować Kategorie. Widok szczegółów Kategorii pokazuje jej położenie, Atrybuty oraz powiązane Produkty.

- Udostępnij przejście do Kategorii nadrzędnych i równorzędnych.
- Pokazuj definicje Atrybutów Kategorii; uwzględniaj, że obowiązują one również w podkategoriach.
- Umieść odnośnik do Listy Produktów przefiltrowanej do danej Kategorii i jej podkategorii.
- W edycji pozwól definiować Atrybuty, ich typ, wymaganie i wielowartościowość.
- Przy `REQUIRED_DRAFT` pokaż stan migracji i odnośnik do widoku Produktów wymagających uzupełnienia. Umożliwiaj zmianę statusu na `REQUIRED` dopiero po spełnieniu warunku kompletności aktywnych Produktów.
- Przy równoczesnej edycji tej samej Kategorii zapisuj pełny stan z ostatniego poprawnego żądania; nie scalaj zmian.
- Przypadki użycia: [UC-001](../../docs/use_cases/UC-001-adding-required-attributes-to-category.md), [UC-003](../../docs/use_cases/UC-003-concurrent-edits-to-the-same-category.md), [UC-005](../../docs/use_cases/UC-005-editing-category-while-related-products-are-edited.md).

## Szczegóły Produktu

Widok tylko do odczytu pokazuje dane Produktu, EAN, status, ścieżkę Kategorii, wartości Atrybutów i kompletność wymaganych wartości. Udostępnia przejście do szczegółów jego Kategorii oraz do edycji Produktu.

## Tworzenie i edycja Produktu

Używaj wspólnego formularza dla tworzenia i edycji, z różnicami wynikającymi ze stanu Produktu.

- Udostępnij wyszukiwalny wybór Kategorii w postaci drzewa.
- Buduj pola z Atrybutów wybranej Kategorii i jej Kategorii nadrzędnych. Dopasuj pole do typu Atrybutu: tekst, liczba, tak/nie lub wartość słownikowa; obsłuż Atrybuty wielowartościowe.
- Wartości słownikowe wybieraj przez wyszukiwanie w dużym słowniku. Pozwól dodać brakującą wartość bez opuszczania formularza i nie dopuszczaj do duplikatów.
- Słownik może zawierać około 50 000 wartości; umożliwiaj wyszukiwanie bez ładowania i renderowania całego słownika w formularzu.
- Oznaczaj wymagane pola, pokazuj błędy walidacji lokalnej i błędy zwrócone przez backend.
- Podczas edycji odświeżaj definicje Atrybutów w tle. Po zmianie reguł zaktualizuj walidację, nie uznawaj nieaktualnych danych formularza za autorytatywne.
- Przy zmianie Kategorii aktywnego Produktu wymagaj wartości wszystkich brakujących Atrybutów o statusie `REQUIRED`. Jeśli ich brakuje, backend odrzuca całą zmianę bez częściowego zapisu. Użytkownik może uzupełnić wartości lub jawnie zmienić Produkt na `DRAFT` przed przeniesieniem.
- Nie wymagaj Atrybutu `REQUIRED_DRAFT` przy edycji ani zmianie Kategorii istniejącego Produktu. Wymagaj go przy tworzeniu nowego Produktu.
- Jeśli nowa Kategoria nie przewiduje części zapisanych Atrybutów, sposób zachowania tych wartości pozostaje do decyzji; nie zakładaj ich usuwania ani zachowywania bez uzgodnienia.
- W przypadku równoczesnej edycji tego samego Produktu pełna treść ostatniego poprawnego żądania zastępuje wcześniejszy stan. Nie scalaj zmian.
- Przypadki użycia: [UC-002](../../docs/use_cases/UC-002-changing-product-category.md), [UC-004](../../docs/use_cases/UC-004-concurrent-edits-to-the-same-product.md), [UC-005](../../docs/use_cases/UC-005-editing-category-while-related-products-are-edited.md).

## Widok uzupełniania Atrybutów 

Udostępnij listę Produktów wymagających wartości dla Atrybutu `REQUIRED_DRAFT`, aby użytkownicy mogli stopniowo uzupełniać dane. Z listy można przejść do edycji Produktu. Zmiana statusu Atrybutu na `REQUIRED` musi być zablokowana, dopóki choć jeden używający go Produkt `ACTIVE` nie ma wartości.

## Ponowne użycie elementów

- Współdziel formularz tworzenia i edycji Produktu.
- Współdziel wybór Kategorii, wyświetlanie ścieżki oraz pola Atrybutów oparte na typie i definicji.
- Używaj tych samych reguł walidacji po stronie frontendu we wszystkich widokach edycji, ale zawsze obsługuj walidację backendową.
