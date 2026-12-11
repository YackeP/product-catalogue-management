# Praca z dokumentacją

## Źródła wiedzy

Przyjmij następującą kolejność źródeł:

1. [Wymagania projektu](../PROJECT_DESCRIPTION.md).
2. Dokument bieżącego etapu w `docs/development_plan/`.
3. Zakończone decyzje w `docs/adr/`.
4. README i dokumentacja komponentów w `backend/` oraz `frontend/`.

## Zakres prac

- Wykonuj tylko zakres wskazany przez bieżący etap i aktywne instrukcje projektu.
- Nie dodawaj funkcji z późniejszych etapów tylko dlatego, że są łatwiejsze do zaimplementowania wcześniej.
- Rozpatruj elementy oznaczone jako otwarte jako wymagające decyzji, a nie jako gotowe wymagania.
- Nie zmieniaj decyzji z opublikowanego ADR bez zastąpienia jej nową, wyraźnie opisującą zmianę decyzją.

## Zasady dokumentowania

- Pisz po polsku, zwięźle i rzeczowo.
- Nazwy encji domenowych, takie jak `Product`, `Category` i `Attribute` (również `Products`, `Categories` i `Attributes`), zapisuj wielką literą, gdy odnoszą się do modeli systemu.
- Opisuj wymagania, decyzje i kryteria weryfikacji; unikaj opisów implementacji, które szybko się dezaktualizują.
- Używaj krótkich nagłówków i list.
- Przypadki użycia zapisuj w `docs/use_cases/`, korzystając z katalogu i szablonu w jego `README.md`.
- Nie powielaj tej samej informacji w wielu dokumentach. Jeśli treść dotyczy całego projektu, umieść ją w katalogu głównym lub w `docs/`; jeśli dotyczy jednego komponentu, umieść ją w jego README.
- Zapisuj większe decyzje podjęte w trakcie wykowania projektu w plikach ADR. Każda notatka powinna wskazywać kontekst, decyzję, rozważane alternatywy i konsekwencje.

## Aktualizowanie dokumentacji

Po zakończeniu pracy:

1. Zaktualizuj dokumentację bezpośrednio dotyczącą zmiany.
2. Usuń przestarzałe instrukcje i sprzeczne stwierdzenia.
3. Dodaj nowe znaczące decyzje do `docs/adr/`.
4. Zachowaj spójność nazw, ścieżek i statusów etapów.

## Prowadzenie ADR

Utwórz ADR, gdy decyzja wpływa na więcej niż jeden komponent, zmienia model danych lub reguły biznesowe, jest trudno odwracalna albo miała co najmniej dwie realne alternatywy.

Nadaj plikowi kolejny numer, np. `0001-choice-of-database.md`, i zawieraj w nim:

1. Tytuł oraz status: `proposal`, `accepted` lub `superseded`.
2. Kontekst i opis problemu.
3. Rozważane możliwości oraz ich zalety, wady i konsekwencje.
4. Decyzję.
5. Pozytywne i negatywne konsekwencje wybranego rozwiązania.

Nie zastępuj ani nie przepisuj zatwierdzonego ADR bez osobnej decyzji. Jeśli nowa zmiana zastępuje poprzednią decyzję zapisaną w ADRze, zapisz ją jako kolejny ADR i oznacz poprzednią jako `superseded` ze wskazaniem ADRa który go zastępuje.

Gdy wybór należy do użytkownika lub zespołu, agent nie może podejmować go samodzielnie ani przedstawiać własnej preferencji jako decyzji. Najpierw opisz kontekst i realne możliwości wraz z ich konsekwencjami, tak aby użytkownik mógł świadomie wybrać. W sekcji decyzji zapisz wtedy, że wybór pozostaje otwarty, a ADR oznacz jako `proposal`. Dopiero po wskazaniu wyboru przez użytkownika zapisz go jako decyzję i odpowiednio zmień status ADR.