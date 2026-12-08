# Product Catalogue frontend

React, TypeScript, and Vite frontend for the local product catalogue service.
Use Node.js 26.

## Run locally

Start the Spring Boot backend from the repository root:

```sh
cd backend
./gradlew bootRun
```

In another terminal, start the frontend:

```sh
cd frontend
npm install
npm run dev
```

The Vite development server proxies requests under `/api` to
`http://localhost:8080`. Use relative URLs such as `/api/products` in frontend
requests.

## Available scripts

- `npm run dev` starts the development server.
- `npm run build` type-checks and creates a production build in `dist/`.
- `npm run lint` runs Oxlint.
- `npm run preview` serves the production build locally.
