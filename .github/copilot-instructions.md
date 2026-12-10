# Instrukcje dla repozytorium

## Język

- Całą dokumentację w formacie Markdown pisz po polsku, w tym pliki README, dokumenty planistyczne i dokumentację API.
- Rozmawiaj z użytkownikiem po angielsku.
- Kod, komentarze, identyfikatory, komunikaty dziennika, komunikaty commitów i inne teksty przeznaczone dla deweloperów pisz po angielsku.
- Dokumentację polskojęzyczną formułuj naturalnie, jasno i konsekwentnie.

## Zakres dokumentacji i instrukcji

- Korzystaj z głównego katalogu repozytorium dla informacji i dokumentacji dotyczących całego projektu, takie jak wymagania, uruchamianie całości, wspólne decyzje architektoniczne i dokumentacja końcowa.
- Podkatalogi `backend/` i `frontend/` mogą mieć własną dokumentację, README oraz foldery z instrukcjami dla agentów, gdy treść dotyczy wyłącznie danego komponentu.
- Nie duplikuj informacji wspólnych dla całego projektu w dokumentacji poszczególnych komponentów; odwołuj się do dokumentacji głównego katalogu.
- Pisz README z myślą o użytkownikach projektu: opisuj w nim korzystanie z aplikacji, instalację i uruchamianie. Nie umieszczaj w README wewnętrznych notatek o stanie implementacji ani instrukcji dla agentów; zapisuj je w odpowiednim katalogu `agents/` danego komponentu.

## Kontekst projektu

- Traktuj `PROJECT_DESCRIPTION.md` jako główne źródło wymagań biznesowych i zakresu technicznego.
- W sytuacji ograniczonego czasu preferuj zwięzłe, praktyczne rozwiązania zamiast implementowania każdej możliwej funkcji.
- Ważne decyzje architektoniczne, rozważane alternatywy, pominięte elementy i proponowane dalsze kroki opisuj po polsku w dokumentacji projektu, z zachowaniem odbiorcy dokumentu; notatki dotyczące pracy agenta zapisuj w katalogu `agents/`, a nie w README użytkownika.