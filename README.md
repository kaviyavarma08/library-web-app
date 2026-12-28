# City Library Frontend

React application built with Vite. It uses the library backend at
`http://localhost:8080/api`.

## Requirements

- Node.js 20 or newer

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production build

```sh
npm run build
```

Production builds use the deployed Railway API at
`https://library-service-production-623b2996.up.railway.app/api` by default.
Set `VITE_API_BASE_URL` in the frontend hosting provider's build environment to
override this URL. Local development continues to use `http://localhost:8080/api`.
