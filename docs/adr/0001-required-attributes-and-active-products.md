# ADR-0001: Zmiana wymaganych Atrybutów aktywnych Produktów

## Status
proposal

## Kontekst

Produkt może być `ACTIVE` tylko wtedy, gdy ma wartości wszystkich wymaganych Atrybutów wynikających z własnej Kategorii i jej Kategorii nadrzędnych. Zmiana Kategorii Produktu albo dodanie wymaganego Atrybutu do Kategorii może więc unieważnić kompletność aktywnych Produktów należących do tej Kategorii lub jej podkategorii. Jedna zmiana Kategorii może dotyczyć setek Produktów w całym poddrzewie.

Automatyczne przenoszenie takich Produktów do `DRAFT` mogłoby nieoczekiwanie usunąć je z oferty sklepu, inne serwisy mogą również polegać na tych Produktach. Z kolei wymaganie uzupełnienia wszystkich Produktów przed zapisaniem zmiany w Kategorii utrudnia pracę osoby edytującej Kategorię. Podczas dłuższej aktualizacji zależnych Produktów mogą pojawić się nowe Produkty, które również trzeba będzie zaktualizować. Kilku użytkowników może też równocześnie edytować Produkty gdy dokonoywana jest zmiana definicji Atrybutów Kategorii do których te Produkty należą.

Decyzja dotyczy zarówno zmiany Kategorii aktywnego Produktu na Kategorię z dodatkowymi wymaganymi Atrybutami, jak i dodania wymaganego Atrybutu do Kategorii obejmującej aktywne Produkty.

Brakującym punktem wiedzy są wymagania zespołu zarządzającego katalogiem. Optymalne byłoby uzgodnienie z nimi, w jaki sposób pracują, jakie mają procesy, jaki sposób działania systemu by im najbardziej odpowiadał.

## Decyzja

System nie będzie w stanie samoczynnie zmienić statusu Produktu na `DRAFT`, wymagane będzie bezpośrednia akcja użytkownika. Również utrzymana będzie zasada, że Produkt `ACTIVE` musi mieć wypełnione wszystkie wymagane Atrybuty.

W sytuacji, gdzie użytkownik chce dodać Kategorię wymaganą, ORAZ Kategoria lub jej dzieci zawierają Produkty, Kategoria dostanie status `REQUIRED_DRAFT`. Atrybuty zdefiniowane jako `REQUIRED_DRAFT` są wymagane w nowych Produktach. Nie są wymagane podczas edycji ani zmiany Kategorii istniejącego Produktu. Status Atrybutu można zmienić z `REQUIRED_DRAFT` na `REQUIRED` tylko w momencie, gdy wszystkie używające tego Atrybutu Produkty ze statusem `ACTIVE` mają jakąś wartość dla tego Atrybutu. Użytkownicy będą w stanie dostać się do ekranu pokazującego wszystkie Produkty, które wymagają wartości Atrybutu.

Zmiana Kategorii pojedynczego Produktu `ACTIVE` na Kategorię wymagającą brakujących Atrybutów zostanie odrzucona bez częściowego zapisu. Użytkownik może najpierw uzupełnić brakujące wartości które są wymagane przez drugą Kategorię, albo jawnie zmienić Produkt na `DRAFT` i wykonać przeniesienie. 

Dla Atrybutów opcjonalnych powyższe nie ma żadnego znaczenia - Atrybuty opcjonalne nie wpływają na status Produktów.

## Rozważane alternatywy

- **Natychmiastowe zastosowanie zmiany i automatyczne przeniesienie niekompletnych Produktów do `DRAFT`.** Proste do wyjaśnienia, ale może masowo i niespodziewanie wycofać Produkty z usług korzystających z katalogu.
- **Wymaganie uzupełnienia wszystkich istniejących Produktów przed edycją Kategorii.** Zachowuje niezmiennik, lecz blokuje edycję Kategorii do czasu zakończenia aktualizacji i nie rozwiązuje samodzielnie kwestii Produktów dodanych lub przeniesionych w międzyczasie.
- **Dwa statusy Atrybutu, stosowanie nowego wymagania tylko do nowych lub później edytowanych Produktów.** Ułatwia stopniową migrację, ale oznacza, że aktywne Produkty mogą nie spełniać obowiązujących wymagań; wymagałoby to zmiany obecnego niezmiennika i zaakceptowania niekompletnych danych przez usługi zewnętrzne.
- **Osobny status `DRAFT` dla definicji Atrybutu.** Pozwala przygotować Atrybut i ukryć go przed usługami zewnętrznymi do czasu aktywacji, ale dodaje drugi cykl życia oraz nadal wymaga sprawdzenia i uzupełnienia wszystkich aktywnych Produktów przed aktywacją.
- **Aplikowanie wymagania `REQUIRED_DRAFT` do edycji istniejących Produktów** Blokuje możliwość edycji Produtków użytkownikom, którzy nie mieli nic wspólnego z dodaniem Atrybutu i nie wiedzą, jakiej wartości podać. W sytuacji, gdzie użytkownik musi zaaplikować jedną małą zmianę niezwiązaną z nowo dodanym Atrybutem, zostałby potencjalnie zablokowany.

## Konsekwencje

- Pozytywne: zmiana reguł nie wycofuje Produktów z oferty bez jawnej decyzji użytkownika.
- Pozytywne: można uzupełniać dane stopniowo, bez blokowania bieżącego modelu Kategorii.
- Pozytywne: ponowne sprawdzenie Produktów przy zatwierdzaniu ogranicza ryzyko pominięcia Produktów dodanych podczas migracji.
- Negatywne: potrzebny jest proces przygotowania, podgląd postępu i zatwierdzenie zmiany reguł.
- Negatywne: zmiana Kategorii aktywnego Produktu może wymagać wcześniejszego uzupełnienia danych albo jawnego przeniesienia Produktu do `DRAFT`.
- Do ustalenia: zachowanie interfejsu i edycji Produktów podczas oczekującej zmiany oraz sposób rozstrzygania równoczesnych zapisów Produktów i Kategorii przez wielu użytkowników.
