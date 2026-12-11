# Backend

Backend jest częścią aplikacji do zarządzania katalogiem produktów. Udostępnia funkcje serwerowe i przechowuje dane w bazie H2 działającej w pamięci.

## Wymagania

- Java 25

## Uruchomienie

```bash
./gradlew bootRun
```

Aplikacja uruchomi się domyślnie pod adresem `http://localhost:8080`.

Endpointy dostępne są pod ścieżką `http://localhost:8080/api/`

## OpenAPI

Dokument OpenAPI jest generowany na podstawie kontrolerów i modeli backendu. Podczas działania aplikacji jest dostępny w formacie YAML pod adresem:

```text
http://localhost:8080/v3/api-docs.yaml
```

Aby wygenerować plik dla innych narzędzi, uruchom z katalogu `backend/`:

```bash
./gradlew generateOpenApiDocs
```

## Źródło danych

Przy każdym uruchomieniu aplikacja tworzy nową bazę H2 w pamięci i ładuje przykładowe dane.

## Testy

Z katalogu `backend/` uruchom:

```bash
./gradlew test
```
