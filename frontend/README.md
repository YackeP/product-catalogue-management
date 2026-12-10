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

