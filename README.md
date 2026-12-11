# Product Catalogue Management

Aplikacja składa się z backendu Spring Boot i frontendu React. Najprościej
uruchomić oba komponenty razem z katalogu głównego projektu:

```sh
docker compose up
```

Po uruchomieniu:

- frontend: <http://localhost:3000>
- API backendu: <http://localhost:8080/api/>
- dokumentacja API: <http://localhost:8080/v3/api-docs.yaml>

Do uruchomienia wymagane są Docker i Docker Compose. Zatrzymaj
kontenery skrótem `Ctrl+C`; aby je usunąć, uruchom `docker compose down`.

# Informacje dotyczące wykonywania zadania

- Największym problemem było zdecydowanie o sprzecznych wymaganiach dotyczących Atrybutów i znalezienie sposobu, aby to wszystko połączyć. W rzeczywistości najlepszym rozwiązaniem byłoby spotkanie z interesariuszami i zespołem, dla którego tworzone było narzędzie, aby ustalić najlepszy kierunek działania.
- Stworzyłem małe ADR pod `docs/adr` i podstawowe przypadki użycia pod `docs/use_cases` dla tych problematycznych aspektów
- Stworzyłem plan działania pod `docs/development_plan`, pozwalało to pociąć słonia na kawałki, pomagało też AI w zrozumieniu ograniczeń zakresu swoich zmian
- Frontend początkowo był szybki do stworzenia i na pierwszy rzut oka wyglądał dobrze, ale stał się bardzo łatany, wolny oraz niewygodny i czasochłonny i koteknochłonn w debugowaniu

## Pozostałe elementy niezaimplementowane lub wymagające ulepszenia
- Interfejs użytkownika nie jest najładniejszy, potrzeba było więcej czasu na wyeliminowanie błędów i niedoskonałości.
- Interfejs użytkownika powinien zapewniać większą informację zwrotną dla działań użytkownika i odpowiedzi systemu. Przydałby się także bardziej spójny język wizualny.
- Filtrowanie produktów nie jest do końca zaimplementowane, operuje też na froncie
- Funkcjonalność linka w widoku Kategorii posiadającej planowo wymagane wartości do listy Produktów
- Rozszerzenie testów komponentów frontendu w celu sprawdzania walidacji formularzy
- Optymalizacja bazy danych — do zarządzania bazą danych użyto czystego, naiwnego JPA, dlatego prawdopodobnie jest ona mocno nieoptymalna. Szczególnej uwagi wymagają następujące działania związane z bazą danych:
    - Pobieranie drzewa Kategorii dla wskazanego Produktu
    - Pobieranie wszystkich Definicji Atrybutów dla wskazanej Kategorii i Produktu
    - Pobieranie wszystkich Produktów dla wskazanej Kategorii
    - Sprawdzanie, czy wszystkie Produkty dla wskazanej Kategorii posiadają wartości wymaganych Atrybutów

## Rzeczy, które warto byłoby zrobić wcześniej z perspektywy czasu:
- Zdefiniowanie kontraktu błędów pomiędzy backendem a frontendem — które pole powodowało problemy i jaka była przyczyna niepowodzenia
- Przygotowanie i udokumentowanie makiet interfejsu użytkownika
    - zdefiniowanie najważniejszych przepływów interakcji użytkownika
    - znalezienie najlepszych miejsc dla przycisków i interakcji
    - przygotowanie dokumentacji, której AI mogłaby używać jako podstawy dla interfejsu użytkownika
- Korzystanie z dokumentowej bazy danych NoSQL byłoby znacznie bardziej intuicyjne dla wartości atrybutów. Byłem jednak bardziej komfortowo ustawiony z bazą SQL.
- Mogłem używać zakresowych komunikatów commitów, na przykład `feat(frontend): `
- Lepiej byłoby zdecydować się na Tailwind i bibliotekę komponentów z nią związaną, dzięki czemu byłoby więcej prostych tagów i lepsza czytelność. styled-components są moim zdaniem lepsze dla większych baz kodu, AI też więcej mielił przez problemy z TSem

## Narzędzia AI
- Korzystałem z Copilota po raz pierwszy, nie znałem jego osobliwości i sposobów działania i narzędzia poznawałem na żywo. Planowanie nie wydawało się tak szczegółowe jak w przypadku Claude Code.
- Przydałyby się skille, aby się nie powtarzać. Często aktualizowałem `copilot-instructions.md`, ale prawdopodobnie istnieją gotowe rozwiązania wyjaśniające, jak podejść do problemów. W środowisku pracy tworzyłbym umiejętności dostosowane do sposobu korzystania z AI
- Pojawiły się problemy związane z językiem. Napisało dużo dokumentacji, ale duża jej część była jedynie taka OK. Dokumentacja przeznaczona dla ludzi powinna być wysokiej jakości.
- Java była prosta i łatwa w zarządzaniu, ponieważ projekty Java są zwykle dość schematyczne i przewidywalne. Przy projektach frontendowych było znacznie więcej swobody i wolności i mniej konkwencji, przez co AI łatwiej zrobić słabą strukturę kodu
- AI było w stanie wygenerować sporo kodu do interfejsu użytkownika. Trudno było zmusić go do utrzymania jednego stylu lub spójnych decyzji w całej aplikacji
- Niektóre używane przeze mnie biblioteki miały umiejętności MCP lub agentów, z których mógłbym skorzystać, ale nie miałem czasu nauczyś się jak ich używać z Copilotem