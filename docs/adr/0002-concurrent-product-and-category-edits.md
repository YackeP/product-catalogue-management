# ADR-0002: Równoczesna edycja Produktów i Kategorii

## Status
proposal

## Kontekst

Kilku użytkowników może równocześnie edytować ten sam Produkt albo edytować Produkt i jego Kategorię. Formularz Produktu może być otwarty, gdy zmieniają się definicje Atrybutów jego Kategorii lub Kategorii nadrzędnych. Zapis z nieaktualnego formularza może nadpisać zmiany innej osoby albo pominąć nowe wymagania.

Niezmiennikiem jest to, że każdy Produkt `ACTIVE` ma wartości wszystkich wymaganych Atrybutów swojej Kategorii i jej Kategorii nadrzędnych. Reguły Kategorii są nadrzędne wobec edycji Produktu. Zgodnie z [ADR-0001](0001-required-attributes-and-active-products.md), Atrybut `REQUIRED_DRAFT` nie jest wymagany podczas edycji ani zmiany Kategorii istniejącego Produktu.

## Rozważane możliwości

#### Konflikt edycji tego samego Produktu

- **Optymistyczna kontrola współbieżności.** Zapis zawiera wersję Produktu odczytaną przez formularz. Backend odrzuca zapis, jeśli Produkt ma już nowszą wersję; użytkownik odświeża dane i ponawia lub scala zmiany. Nie blokuje edycji, ale wymaga obsługi konfliktu w interfejsie.
- **Blokada edycji.** Pierwszy użytkownik uzyskuje blokadę, a pozostali nie mogą zapisywać do czasu jej zwolnienia lub wygaśnięcia. Ogranicza konflikty zapisu, ale może blokować pracę i wymaga obsługi wygasłych blokad.
- **Zapis ostatniej wersji.** Ostatni zapis zastępuje wcześniejszy. Jest prosty dla użytkownika, lecz może po cichu utracić jego zmiany. Nadal wymaga walidacji backendowej, aby nie naruszyć wymagań Atrybutów.

#### Zmiana definicji Kategorii podczas edycji Produktu

- **Odrzucenie każdego zapisu z nieaktualną wersją definicji.** Wymusza ponowne wczytanie formularza po każdej zmianie definicji, nawet jeśli Produkt nadal spełnia aktualne wymagania.
- **Walidacja względem aktualnej definicji.** Backend zapisuje Produkt, jeśli po zastosowaniu zmian nadal spełnia bieżące wymagania; w przeciwnym razie odrzuca zapis i zwraca brakujące Atrybuty. Mniej zmian powoduje konflikt, ale wymaga spójnej walidacji przy zapisie i jasnego przekazania błędu do interfejsu.

## Decyzja

Następujące reguły będą egzekwowane niezależnie od wybranego mechanizmu obsługi konfliktów:

- Wymagane Atrybuty wynikające z Kategorii będą nadrzędne wobec zmian Produktu. Produkt nie będzie zapisywany ani aktywowany bez wartości wszystkich wymaganych Atrybutów swojej Kategorii i jej Kategorii nadrzędnych.
- Wymagane Atrybuty będą walidowane zarówno w frontendzie, jak i backendzie. Backend będzie źródłem rozstrzygającym, a przed zapisem będą sprawdzane aktualne reguły Kategorii.
- Zmiana Produktu nie będzie mogła naruszyć wymagań jego Kategorii ani pozostawić niekompletnego Produktu w statusie `ACTIVE`.
- Definicje Atrybutów będą odpytywane podczas otwartej edycji Produktu, aby wykrywać zmiany reguł. Częstotliwość odpytywania i sposób obsługi wykrytej zmiany zostaną ustalone.
- Równoczesne zmiany nie będą mogły ominąć walidacji backendowej. Sposób wykrywania i rozstrzygania konfliktów zostanie uzgodniony przed wdrożeniem.
- Będzie stosowana reguła z [ADR-0001](0001-required-attributes-and-active-products.md): Atrybut `REQUIRED_DRAFT` będzie wymagany dla nowych Produktów, ale nie podczas edycji ani zmiany Kategorii istniejącego Produktu.

## Konsekwencje

- Pozytywne: walidacja po stronie backendu chroni niezmiennik niezależnie od tego, czy frontend ma aktualną definicję Atrybutów.
- Pozytywne: odpytywanie definicji pozwala wcześniej zauważyć zmianę podczas otwartej edycji.
- Negatywne: odpytywanie zwiększa liczbę żądań, a samo w sobie nie gwarantuje aktualności danych ani poprawności zapisu.
- Do ustalenia: strategia konfliktów edycji Produktu, zachowanie po zmianie definicji Kategorii, częstotliwość odpytywania i sposób prezentowania konfliktów oraz błędów walidacji.
