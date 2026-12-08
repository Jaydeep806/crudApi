# CRUD API (Node.js + Express + MongoDB + TypeScript)

A single-endpoint CRUD server exposing `GET`, `POST`, `PUT`, and `DELETE` on `/api/users` (with optional `/:id`) using `email`, `password`, and `number` fields.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` (see `.env.example`):
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/crudApi
   ```
3. Run in development or build for production:
   ```bash
   npm run dev
   # or
   npm run build
   npm start
   ```

## Single Endpoint: `/api/users`

All four HTTP methods share `/api/users` (and optionally `/api/users/:id`):

- **POST `/api/users`** — Create a user:
  ```json
  {
    "email": "user@example.com",
    "password": "secret123",
    "number": 9876543210
  }
  ```
- **GET `/api/users`** — List all users (or filter with `?id=<id>`, `?email=<email>`, or `/api/users/<id>`).
- **PUT `/api/users`** — Update `email`, `password`, or `number` for a user identified by `/api/users/<id>`, `?id=<id>`, `?email=<email>`, or `id`/`email` in the JSON body.
- **DELETE `/api/users`** — Delete a user identified by `/api/users/<id>`, `?id=<id>`, `?email=<email>`, or `id`/`email` in the JSON body.

Passwords are hashed before storage with `bcryptjs` and omitted from JSON responses.
