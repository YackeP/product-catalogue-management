# Frontend katalogu produktów

Frontend katalogu produktów zbudowany w React, TypeScript i Vite.

## Instalacja

Wymagana wersja Node.js: 26.

```sh
npm install
```

## Uruchamianie lokalne

Jeśli backend nie jest uruchomiony, uruchom go, według instrukcji w README.md w jego katalogu.



W drugim terminalu uruchom frontend:

```sh
npm run dev
```

Żądania z prefiksem `/api` są przekazywane do backendu działającego pod
`http://localhost:8080`.

## Dostępne polecenia

- `npm run dev` uruchamia serwer deweloperski.
- `npm run build` sprawdza typy i tworzy wersję produkcyjną w katalogu `dist/`.
- `npm run lint` uruchamia Oxlint.
- `npm run preview` lokalnie udostępnia wersję produkcyjną.

## Widoki

Nawigacja pozwala przechodzić między listą Produktów i drzewem Kategorii. Z
listy Produktów można otworzyć szczegóły, utworzyć Produkt albo edytować
istniejący. Formularz pobiera Atrybuty wybranej Kategorii i jej przodków; przy
otwartej edycji odświeża szczegóły Produktu co 30 sekund, a backend pozostaje
źródłem rozstrzygającym walidację.

Widok Kategorii udostępnia drzewo, szczegóły, edycję i tworzenie wraz z
definicjami Atrybutów. Wartości `REQUIRED_DRAFT` są oznaczane jako migracja, a
przejście do `REQUIRED` podlega walidacji backendu. Definicje pominięte w
żądaniu aktualizacji są zachowywane przez API, dlatego interfejs nie usuwa
istniejących definicji.

Przy zmianie Kategorii formularz zachowuje wartości już wpisane w bieżącej
sesji edycji, także te, których nowa Kategoria nie używa. Nie usuwa ich
automatycznie; jest to bezpieczniejsze dla danych, które mogą być ponownie
użyte po późniejszej zmianie Kategorii. Szczegóły Produktu zwracają jednak
tylko wartości Atrybutów aktualnie obowiązujących dla Produktu, więc frontend
nie może odtworzyć wartości nieprzewidzianych przez jego poprzednią Kategorię.

Filtry listy Produktów, sortowanie i numer strony są zapisywane w parametrach
adresu. Widok uzupełniania pokazuje Produkty z niekompletnymi wymaganymi
Atrybutami.

## Ograniczenia

- Zmiana masowa nie została zaimplementowana.
- Obecne API zwraca całą listę Produktów i nie udostępnia parametrów
  wyszukiwania, filtrowania ani stronicowania. Interfejs stronicuje więc
  lokalnie po pobraniu wyników; nie jest to wystarczające dla katalogu rzędu
  200 000 Produktów. Następnym krokiem powinny być serwerowe filtry i
  stronicowanie.
- API nie udostępnia wyszukiwania wartości słowników ani dodawania do nich
  nowych pozycji. Formularz nie może zatem zapewnić wyszukiwalnego wyboru ani
  dodawania wartości słownikowej; nie jest też dostępny filtr listy według
  wybranej wartości słownikowej. Walidację wartości nadal wykonuje backend.
- Podgląd migracji `REQUIRED_DRAFT` prowadzi do listy niekompletnych Produktów,
  ale API nie udostępnia wartości konkretnego Atrybutu w podsumowaniu listy.
  Dokładny warunek promocji sprawdza backend i zwraca błędy do formularza
  Kategorii.

