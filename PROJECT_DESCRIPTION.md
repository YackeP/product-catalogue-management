# Meta-kontekst

Jest to zadanie programistyczne z rekrutacji. Nie oczekujemy, że zrobisz wszystko w 100%. Jeśli czegoś nie zdążysz albo świadomie uprościsz, napisz o tym w README. Wolimy mniej, ale dobrze, niż wszystko po łebkach.

# Kontekst
Budujemy prosty katalog produktów dla sklepu internetowego. Korzystają z niego osoby, które na co dzień uzupełniają dane produktów: przypisują produkt do kategorii, wypełniają atrybuty (autor, wydawnictwo, liczba stron, kolor, rozmiar...) i decydują, kiedy produkt jest gotowy do publikacji.


# Model danych

## Kategoria 
- Tworzy drzewo o dowolnej głębokości, np. Książki > Literatura > Kryminał. 
- Każda kategoria może definiować atrybuty, które obowiązują produkty w niej i we wszystkich jej podkategoriach.

## Atrybut
Ma:
- kod
- nazwę
- typ: 
  - tekst, 
  - liczba, 
  - tak/nie
  - wartość ze słownika.

Atrybut może być wymagany i może być wielowartościowy (np. kilku autorów).
Słownik to lista dozwolonych wartości dla atrybutu słownikowego. Słowniki bywają duże, np. lista wydawnictw czy marek ma dziesiątki tysięcy pozycji.

## Produkt 
Ma:
- EAN (unikalny), 
- nazwę, 
- jedną kategorię, 
- wartości atrybutów, 
- status ( DRAFT albo ACTIVE )
- datę ostatniej modyfikacji.

Produkt może przejść do statusu ACTIVE tylko wtedy, gdy ma uzupełnione wszystkie wymagane atrybuty swojej kategorii, łącznie z odziedziczonymi. Ta reguła obowiązuje cały czas, nie tylko w momencie aktywacji: aktywny produkt nigdy nie może mieć brakujących wymaganych atrybutów, niezależnie od tego, czy zmieniono go w formularzu, czy zmianą masową.

# Co ma umieć aplikacja
## 1. Lista produktów
Tabela z kolumnami: 
- nazwa, 
- EAN, 
- pełna ścieżka kategorii, 
- status,
- kompletność (ile wymaganych atrybutów jest uzupełnionych, np. 7/9 )
- data modyfikacji.

Użytkownik może:
- wyszukać produkt po fragmencie nazwy albo po EAN,
- zawęzić listę do kategorii (razem z jej podkategoriami),
- filtrować po statusie,
- filtrować po wartości wybranego atrybutu słownikowego, np. “wszystkie produkty
wydawnictwa X”,
- sortować po nazwie i po dacie modyfikacji,
- przechodzić między stronami wyników.

Ustawione filtry, sortowanie i strona mają przetrwać odświeżenie przeglądarki. Użytkownik
chce też móc wysłać koledze link do konkretnego widoku listy.

## 2. Tworzenie i edycja produktu
- Formularz budowany na podstawie atrybutów kategorii produktu. Pola mają odpowiadać typom atrybutów. Wartości słownikowe wybiera się z listy. 
- Jeśli w słowniku brakuje potrzebnej wartości, użytkownik może ją dodać od razu z poziomu formularza, bez przechodzenia gdzie indziej. Słownik nie może mieć dwóch takich samych wartości.
- Wymagane pola i poprawność wartości mają być sprawdzane.
- Użytkownik może zmienić kategorię produktu. Co zrobić z wartościami atrybutów, których nowa kategoria nie przewiduje, to Twoja decyzja. Opisz ją w README.
- Zdarza się, że ten sam produkt edytują w tym samym czasie dwie osoby.

## 3. Zmiana masowa
Z poziomu listy użytkownik zaznacza produkty i ustawia na nich wartość wybranego atrybutu, np. zmienia wydawnictwo. Może zaznaczyć kilka pozycji ręcznie albo wszystkie produkty spełniające aktualne filtry, a tych bywa kilkadziesiąt tysięcy. Chce wiedzieć, czym operacja się skończyła.

## 4. Dane
Aplikacja ma działać sprawnie na wolumenie zbliżonym do produkcyjnego:
- 200 000 produktów,
- około 500 kategorii, do 6 poziomów zagnieżdżenia,
- około 300 atrybutów,
- słownik z 50 000 wartości,
- średnio 20 wartości atrybutów na produkt.

Przygotuj generator takich danych (może być uruchamiany przy starcie, skryptem albo w migracji, jak wolisz). Dane nie muszą mieć sensu biznesowego, ale ich rozkład powinien przypominać rzeczywistość.

# Co oddajesz:
W repo powinny być:
- instrukcja uruchomienia całości, najlepiej jednym poleceniem (np. docker compose up ), 
- testy tam, gdzie uważasz je za potrzebne,
- README, w którym opiszesz:
  - kluczowe decyzje architektoniczne i rozważane alternatywy,
  - co zostało uproszczone albo pominięte i co byłoby następne, gdyby było więcej
czasu,
  - jak wyglądała praca z AI: do czego, gdzie się sprawdziło, a gdzie trzeba było
poprawiać.