# Backend

Backend aplikacji to serwis REST napisany w Spring Boot z JPA i bazą danych H2 działającą w pamięci.

## Wymagania

- Java 25

## Uruchomienie

```bash
./gradlew bootRun
```

Aplikacja uruchomi się domyślnie pod adresem `http://localhost:8080`.

## Endpoint produktów

Lista wszystkich produktów:

```text
GET http://localhost:8080/api/products
```

Przykładowe pobranie danych:

```bash
curl http://localhost:8080/api/products
```

## OpenAPI

Dokument OpenAPI jest generowany na podstawie kontrolerów i modeli backendu. Podczas działania aplikacji jest dostępny w formacie YAML pod adresem:

```text
http://localhost:8080/v3/api-docs.yaml
```

Aby wygenerować plik dla innych narzędzi, uruchom z katalogu `backend/`:

```bash
./gradlew generateOpenApiDocs
```

Zadanie tymczasowo uruchamia aplikację, pobiera z niej dokument OpenAPI i kończy jej działanie. Plik wynikowy zapisuje w `backend/openapi/openapi.yaml`.

## Źródło danych

Przy każdym uruchomieniu aplikacja tworzy nową bazę w pamięci i ładuje 20 przykładowych produktów, jeśli baza jest pusta.

### Konsola H2

Po uruchomieniu aplikacji konsola H2 jest dostępna pod adresem:

```text
http://localhost:8080/h2-console
```

Dane połączenia:

- JDBC URL: `jdbc:h2:mem:productcatalogue`
- User Name: `sa`
- Password: pozostaw puste

## Testy

Z katalogu `backend/` uruchom:

```bash
./gradlew test
```
