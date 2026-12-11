# Instrukcje dla agentów AI

## Język

- Rozmawiaj z użytkownikiem po angielsku.
- Pisz dokumentację Markdown po polsku, w tym README, dokumentację API i dokumenty projektowe.
- Pisz kod, komentarze, identyfikatory, logi, komunikaty commitów i pozostałe teksty dla deweloperów po angielsku.
- Pisz po polsku naturalnie, jasno i konsekwentnie.

## Granice zmian

- Nie uruchamiaj aplikacji samodzielnie na potrzeby analizy bez bezpośredniej prośby użytkownika. Gdy uruchomienie jest potrzebne, poproś użytkownika o wykonanie tej czynności.
- Przy zadaniu dotyczącym backendu zmieniaj wyłącznie pliki w `backend/`; nie modyfikuj `frontend/`.
- Przy zadaniu dotyczącym frontendu zmieniaj wyłącznie pliki w `frontend/`; nie modyfikuj `backend/`.
- Umieszczaj wymagania i dokumentację wspólną dla całego projektu w katalogu głównym. Dokumentację dotyczącą wyłącznie jednego komponentu umieszczaj w jego katalogu.
- Nie powielaj dokumentacji wspólnej dla projektu w `backend/` ani `frontend/`; odsyłaj do dokumentacji z katalogu głównego.
- Pisz README z myślą o użytkownikach: podawaj kontekst projektu oraz informacje i instrukcje potrzebne do korzystania z aplikacji, jej instalacji i uruchamiania. Nie dokumentuj w README kodu, endpointów ani wewnętrznych struktur obiektów — kod powinien być samoopisujący, a takie szczegóły szybko się zmieniają i łatwo się dezaktualizują. Nie umieszczaj w README notatek o stanie implementacji ani instrukcji dla agentów; zapisuj je w odpowiednim katalogu `agents/`.
- Wprowadzaj małe, przyrostowe zmiany w istniejących plikach. Zachowuj ich treść i strukturę tam, gdzie to możliwe; nie przepisuj całych README ani instrukcji Copilota, jeśli wystarczy zmienić tylko fragment bezpośrednio związany z zadaniem.

## Kontekst projektu

- Traktuj `PROJECT_DESCRIPTION.md` jako źródło wymagań biznesowych i zakresu technicznego.
- Preferuj proste, praktyczne rozwiązania; nie implementuj funkcji poza zakresem zadania.
- Dokumentuj po polsku ważne decyzje architektoniczne, rozważane alternatywy, pominięte elementy i dalsze kroki. Umieszczaj je w dokumencie właściwym dla odbiorcy; notatki o pracy agenta zapisuj w `agents/`, nie w README użytkownika.

## Pamięć robocza — bieżący etap

- **Etap:** 1 — Szkielet aplikacji
- **Specyfikacja:** [STAGE_1.md](../docs/development_plan/STAGE_1.md)
- **Status:** aktywny
- **Aktualny cel:** uruchomić prosty backend i frontend oraz wybrać podstawowe technologie i sposób uruchamiania.
- **Aktywne elementy:** REST API z listą produktów, model kategorii, jeden widok listy produktów, README komponentów i skrypty uruchomieniowe.
- **Poza zakresem:** atrybuty, słowniki, edycja produktów i kategorii, przypisywanie produktów oraz drzewo kategorii.

Przed rozpoczęciem pracy przeczytaj specyfikację bieżącego etapu i pracuj tylko w jej zakresie. Po przejściu do następnego etapu zaktualizuj ten blok: zmień numer, status, specyfikację, cel, aktywne elementy i zakres poza etapem. Nie przenoś pracy do etapu późniejszego bez jawnej prośby użytkownika.
