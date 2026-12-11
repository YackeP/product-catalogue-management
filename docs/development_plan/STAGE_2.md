# Etap 2: reguły katalogu

## Cel

Zaimplementować podstawowy model kategorii i atrybutów oraz zabezpieczyć przejścia między statusami DRAFT i ACTIVE.

## Zakres

- Przeglądanie i reorganizacja kategorii.
- Dodawanie definicji atrybutów do kategorii.
- Formularz edycji produktu oparty na atrybutach własnych kategorii i jej kategorii nadrzędnych.
- Edycja produktów i zmiana statusu na DRAFT lub ACTIVE.
- Podstawowa walidacja formularzy edycji produktów i kategorii po stronie frontendu i backendu.
- Testy backendowe dla obsługi i weryfikacji atrybutów i przejść statusowych.
- Analiza i zapis decyzji dotyczących:
  - zmiany kategorii aktywnego produktu na kategorię wymagającą nowych atrybutów,
  - dodania wymaganego atrybutu do kategorii z aktywnymi produktami, co może łamać zasadę, że aktywne produkty muszą mieć wartości dla wszystkich wymaganych atrybutów
  - równoczesnej edycji produktu oraz kategorii przez kilku użytkowników, gdzie zmiana kategorii wymusza zmianę wymaganych wartości produktu,
  - konfliktu równoczesnej edycji tego samego produktu przez dwóch użytkowników.

## Poza zakresem
- Obsługa równoległych zmian wielu użytkowników.
- Masowa edycja produktów