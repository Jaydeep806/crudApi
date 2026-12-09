# CRUD API Documentation

**Base URL:** `https://crudapi-6xj3.onrender.com`

---

## Data Fields (`User` Schema)

| Field | Type | Rules |
| :--- | :--- | :--- |
| `email` | `string` | Required, unique, trimmed, lowercased, valid email format |
| `password` | `string` | Required, minimum 6 characters (hashed with `bcryptjs`, omitted from responses) |
| `number` | `number` | Required, finite number (JSON number or numeric string accepted) |

Returned user objects include `_id`, `email`, `number`, `createdAt`, and `updatedAt` (`password` and `__v` are stripped).

---

## Endpoints

### 1. Health Check
- **Method & URL:** `GET /health`
- **Response (`200 OK`):**
  ```json
  {
    "status": "ok"
  }
  ```

---

### 2. Create User (`POST`)
- **Method & URL:** `POST /api/users`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "secret123",
    "number": 9876543210
  }
  ```
- **cURL Example:**
  ```bash
  curl -X POST https://crudapi-6xj3.onrender.com/api/users \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","password":"secret123","number":9876543210}'
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "message": "User created successfully",
    "data": {
      "_id": "6b182b2411ad373433abc775",
      "email": "user@example.com",
      "number": 9876543210,
      "createdAt": "2026-12-08T16:07:00.732Z",
      "updatedAt": "2026-12-08T16:07:00.732Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: Required fields missing, validation error (invalid email, password < 6 chars, invalid number), or `id` passed in URL
  - `409 Conflict`: `{"message": "Email already exists"}`

---

### 3. Get User(s) (`GET`)
- **All Users:** `GET /api/users`
- **Single User (any one of these):**
  - `GET /api/users/<id>`
  - `GET /api/users?id=<id>`
  - `GET /api/users?email=user@example.com`
- **cURL Examples:**
  ```bash
  # Get all users
  curl https://crudapi-6xj3.onrender.com/api/users

  # Get single user by email
  curl "https://crudapi-6xj3.onrender.com/api/users?email=user@example.com"
  ```
- **Success Response (`200 OK`) — All Users:**
  ```json
  {
    "count": 1,
    "data": [
      {
        "_id": "6b182b2411ad373433abc775",
        "email": "user@example.com",
        "number": 9876543210,
        "createdAt": "2026-12-08T16:07:00.732Z",
        "updatedAt": "2026-12-08T16:07:00.732Z"
      }
    ]
  }
  ```
- **Success Response (`200 OK`) — Single User:**
  ```json
  {
    "data": {
      "_id": "6b182b2411ad373433abc775",
      "email": "user@example.com",
      "number": 9876543210,
      "createdAt": "2026-12-08T16:07:00.732Z",
      "updatedAt": "2026-12-08T16:07:00.732Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `{"message": "Invalid user id format"}`
  - `404 Not Found`: `{"message": "User not found"}`

---

### 4. Update User (`PUT`)
- **Method & URL:** `PUT /api/users` or `PUT /api/users/<id>`
- **Headers:** `Content-Type: application/json`
- **User Lookup:** Provide `id` (URL param, `?id=`, or JSON body `id`) or `email` (`?email=` or JSON body `email`).
  - *Note:* To change `email`, identify the user via `id` or `?email=old@example.com` and pass the new `email` in the JSON body. When identifying only via `body.email`, provide `password` and/or `number` to update.
- **Request Body (at least one updatable field):**
  ```json
  {
    "number": 1234567890,
    "password": "newsecret123"
  }
  ```
- **cURL Examples:**
  ```bash
  # Update by id in URL
  curl -X PUT https://crudapi-6xj3.onrender.com/api/users/<id> \
    -H "Content-Type: application/json" \
    -d '{"number":1234567890,"password":"newsecret123"}'

  # Update by email in body
  curl -X PUT https://crudapi-6xj3.onrender.com/api/users \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","number":5556667777}'
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "User updated successfully",
    "data": {
      "_id": "6b182b2411ad373433abc775",
      "email": "user@example.com",
      "number": 1234567890,
      "createdAt": "2026-12-08T16:07:00.732Z",
      "updatedAt": "2026-12-08T16:07:00.854Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: Missing identifier/updatable fields, invalid id format, or validation failure
  - `404 Not Found`: `{"message": "User not found"}`
  - `409 Conflict`: `{"message": "Email already exists"}`

---

### 5. Delete User (`DELETE`)
- **Method & URL (any one of these):**
  - `DELETE /api/users/<id>`
  - `DELETE /api/users?id=<id>`
  - `DELETE /api/users?email=user@example.com`
  - `DELETE /api/users` with JSON body `{"id": "<id>"}` or `{"email": "user@example.com"}`
- **cURL Example:**
  ```bash
  curl -X DELETE https://crudapi-6xj3.onrender.com/api/users/<id>
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "User deleted successfully",
    "data": {
      "_id": "6b182b2411ad373433abc775",
      "email": "user@example.com",
      "number": 1234567890,
      "createdAt": "2026-12-08T16:07:00.732Z",
      "updatedAt": "2026-12-08T16:07:00.854Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: Missing identifier or invalid id format
  - `404 Not Found`: `{"message": "User not found"}`
