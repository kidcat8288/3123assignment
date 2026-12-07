# COMP 3123 Assignment 2 – Employee Manager (MERN)

A full-stack employee management app. Users sign up, log in and manage **their own** employees (create, view, update, delete, search, profile picture). A user can never see or change another user's employees.

**Student:** Camille Yu (101568394)

## Technologies

| Part | Technology |
| --- | --- |
| Frontend | React 19 (Create React App), react-router-dom 7, Axios, plain CSS |
| Backend | Node.js, Express 5, Mongoose, express-validator, multer |
| Security | bcryptjs, jsonwebtoken, helmet, cors, express-rate-limit |
| Logging | winston |
| Database | MongoDB 7 (`comp3123_assignment2`) |
| DevOps | Docker, Docker Compose, mongo-express |
| Testing | Node test runner + supertest (backend), Jest + React Testing Library (frontend), Postman |

## Architecture

```
 Browser (React app, :3000)
      |  HTTP + JSON / multipart, Authorization: Bearer <jwt>
      v
 Express API (:5000)  ---- /uploads/<file> (profile pictures, express.static)
      |  Mongoose
      v
 MongoDB (service "mongo", only inside the Docker network)
      ^
 mongo-express (:8081, DB viewer)
```

The React app never talks to MongoDB. It only calls the REST API with Axios. The API checks the JWT, reads the user id from the token and filters every query by that owner.

## Project structure

```
.
├── docker-compose.yml        # mongo, mongo-express, backend, frontend
├── docker-compose.dev.yml    # publishes mongo on 27017 for local dev / tests
├── .env.example              # variables used by docker compose
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── postman/              # Postman collection + test files
│   ├── uploads/              # stored pictures (git ignored)
│   ├── logs/                 # app.log, error.log (git ignored)
│   ├── tests/                # API tests
│   └── src/
│       ├── server.js, app.js
│       ├── config/           # env, db, logger
│       ├── routes/  controllers/  services/  validators/
│       ├── middlewares/      # auth, upload, validate, rate limit, logging, errors
│       ├── models/           # User, Employee
│       └── utils/
└── frontend/
    ├── Dockerfile
    ├── .env.example
    ├── public/               # index.html, placeholder.svg
    └── src/
        ├── api/api.js        # Axios instance, interceptors, API functions
        ├── context/AuthContext.js
        ├── components/       # Navbar, ProtectedRoute, EmployeeForm, Avatar
        ├── pages/            # Login, Signup, EmployeeList, AddEmployee, EditEmployee, EmployeeDetails, NotFound
        ├── utils.js          # validation + formatting
        └── __tests__/
```

## Installation and running

### 1. Clone

```bash
git clone <repo-url>
cd <repo-folder>
```

### 2. Configure environment variables

```bash
cp .env.example .env                    # for docker compose
cp backend/.env.example backend/.env    # only for running without Docker
cp frontend/.env.example frontend/.env  # only for running without Docker
```

Put a long random value in `JWT_SECRET` and change `ME_PASS`.

### 3a. Run everything with Docker

```bash
docker compose up --build
```

| URL | What |
| --- | --- |
| http://localhost:3000 | React app |
| http://localhost:5000/health | Backend health check |
| http://localhost:8081 | mongo-express (login with `ME_USER` / `ME_PASS`) |

MongoDB is **not** published to the host. The backend reaches it by the service name: `mongodb://mongo:27017/comp3123_assignment2`. Data is kept in the `mongo-data` volume, and uploaded pictures in the `uploads` volume, so both survive `docker compose down` (use `down -v` to wipe them).

### 3b. Run without Docker (MongoDB still in Docker)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d mongo mongo-express
cd backend && npm install && npm run dev       # http://localhost:5000
cd frontend && npm install && npm start        # http://localhost:3000
```

### 4. Run the tests

The backend tests need MongoDB on `127.0.0.1:27017` (see 3b). Each test file uses its own temporary database, which is dropped at the end.

```bash
cd backend && npm test            # or: npm run test:coverage
cd frontend && npm test           # or: npm run test:coverage
```

Coverage: backend ~95% lines (33 tests), frontend ~70% lines (31 tests).

## Configuration

| Variable | Where | Description |
| --- | --- | --- |
| `PORT` | backend | API port (default `5000`) |
| `MONGODB_URI` | backend | Mongo connection string. The DB name is always `comp3123_assignment2` |
| `JWT_SECRET` | backend, root | Secret used to sign tokens. Never commit it |
| `JWT_EXPIRES_IN` | backend, root | Token lifetime, e.g. `1h` |
| `CORS_ORIGIN` | backend, root | The only origin allowed to call the API, e.g. `http://localhost:3000` |
| `ME_USER` / `ME_PASS` | root | Basic auth for mongo-express |
| `REACT_APP_API_BASE_URL` | frontend | API base URL used by Axios, e.g. `http://localhost:5000/api/v1` |

`.env` files are git ignored. Only `.env.example` files are committed. Frontend variables are visible in the browser, so the frontend contains no secrets.

## API

Base paths: `/api/v1/user` and `/api/v1/emp`. All `/emp` routes need `Authorization: Bearer <jwt>`.

| # | Method | Endpoint | Success | Description |
| - | --- | --- | --- | --- |
| 1 | POST | `/api/v1/user/signup` | 201 | Register (`username`, `email`, `password`) |
| 2 | POST | `/api/v1/user/login` | 200 | Login with `username` **or** `email` + `password`, returns `token` |
| 3 | GET | `/api/v1/emp/employees` | 200 | The user's employees |
| 4 | POST | `/api/v1/emp/employees` | 201 | Create (JSON or `multipart/form-data` with `profile_picture`) |
| 5 | GET | `/api/v1/emp/employees/{eid}` | 200 | One employee |
| 6 | PUT | `/api/v1/emp/employees/{eid}` | 200 | Update any fields, optionally a new `profile_picture` |
| 7 | DELETE | `/api/v1/emp/employees?eid=xxx` | 204 | Delete (also deletes the picture file) |
| 8 | GET | `/api/v1/emp/employees/search?department=&position=` | 200 | Search the user's employees |
| - | GET | `/health` | 200 | Health check |
| - | GET | `/uploads/<file>` | 200 | Stored profile picture |

Errors always look like `{ "status": false, "message": "...", "errors": [{ "field", "message" }] }` (`errors` only for validation). Codes used: 400, 401, 403, 404, 409, 429, 500.

### Search

`GET /api/v1/emp/employees/search?department=Engineering&position=Developer`

- `department`, `position` or both (at least one, max 100 chars each, otherwise 400).
- Case-insensitive, partial match. User text is regex-escaped first, so `.*` is searched literally.
- Always filtered by the logged-in user. No match gives `200` with `employees: []`.
- The route is declared before `/employees/:eid`.

```json
{ "status": true, "count": 1, "employees": [ { "_id": "...", "first_name": "John", "department": "Engineering", "profile_picture": "/uploads/1733...-uuid.png", "...": "..." } ] }
```

### Profile picture upload

- Field name `profile_picture` in `multipart/form-data`, together with the normal employee fields.
- Only `image/jpeg`, `image/png` and `image/webp`, max **2 MB**. Anything else gives `400` ("Only JPEG, PNG or WebP images are allowed." / "Image must be 2 MB or smaller.").
- The file name is generated (`<timestamp>-<uuid>.<ext>`). The original name is never used, so no path traversal or executable names.
- Stored on disk in `backend/uploads` (a Docker volume) and served by `express.static`. MongoDB only stores the path, e.g. `/uploads/1733...png`.
- Replacing a picture deletes the old file. Deleting an employee deletes its file. If a request fails after the upload, the new file is removed.
- Ownership is checked before anything is saved, so a user cannot replace another user's picture (403).

## Authentication and authorization

1. **Signup:** the password is validated (8+ chars, a letter and a number) and hashed with bcrypt before saving.
2. **Login:** the user sends username or email + password. On success the API returns a JWT (HS256, `expiresIn` from env) with the user id and username.
3. **Frontend:** the token is saved in `localStorage` and in the `AuthContext`, so the session survives a refresh. An Axios request interceptor adds `Authorization: Bearer <token>` to every request.
4. **401 handling:** an Axios response interceptor clears the token and redirects to `/login` with a "session expired" message when the API returns 401 (missing, invalid or expired token). The login request itself is excluded, so a wrong password just shows an error.
5. **Ownership:** the backend never trusts a user id from the client. `req.user.id` comes from the verified token, and every employee query includes `{ user: req.user.id }`. Another user's employee gives 403, an unknown id gives 404.

**localStorage trade-off:** it is simple and survives refreshes, but any XSS on the page could read the token. React escapes output and the app has no third-party scripts, which limits the risk. A safer option would be an `httpOnly`, `SameSite` cookie (not implemented, see limitations).

## Security

- Password hashing with bcrypt. Passwords are never returned or logged.
- JWT checked on every `/emp` route, with the algorithm pinned to HS256.
- **Helmet** for security headers. `crossOriginResourcePolicy` is set to `cross-origin` so the React app on port 3000 can show images from `/uploads` on port 5000.
- **CORS** allows only `CORS_ORIGIN` (no wildcard), the methods GET/POST/PUT/DELETE and the `Content-Type` and `Authorization` headers.
- **Rate limiting:** 10 failed logins per 15 minutes, 10 signups per 15 minutes, 300 API calls per 15 minutes. Gives 429 with a message the UI shows.
- **Validation** with express-validator on every body, param and query. Mongoose validation is a second layer. JSON bodies are capped at 10 kb.
- **File uploads** are limited by type and size, get generated names and are stored outside the source code.
- Secrets live only in `.env` files.

## Frontend

| Route | Page | Access |
| --- | --- | --- |
| `/login` | Login | Public (logged-in users go to `/employees`) |
| `/signup` | Signup | Public |
| `/employees` | List + search | Protected |
| `/employees/add` | Add employee | Protected |
| `/employees/:id` | Details | Protected |
| `/employees/:id/edit` | Edit employee | Protected |
| `*` | Not found | Public |

- `ProtectedRoute` / `PublicRoute` redirect based on `AuthContext.isAuthenticated`.
- `api/api.js` holds one Axios instance (`baseURL` from `REACT_APP_API_BASE_URL`), the two interceptors, `getErrorMessage()` (friendly text for network errors, 400, 401, 403/404, 409, 429, 500) and all API functions.
- **Forms:** Login, Signup and EmployeeForm are controlled components with client-side validation that matches the backend. Submit buttons are disabled while a request runs.
- **EmployeeForm** is shared by Add and Edit. It checks the file type and size before upload, shows a preview with `URL.createObjectURL` and sends `FormData`.
- **List:** a table with thumbnail, name, position, department, salary (CAD) and date. It has loading, empty and error states. Delete asks for confirmation. Search calls the backend search API, and Clear goes back to the full list.
- A placeholder image is shown when there is no picture.
- **Logout** clears the token and does a full page replace to `/login`. A `pageshow` handler reloads pages restored from the back/forward cache, so Back after logout cannot show protected data.

## Logging and health check

- winston writes to the console, `backend/logs/app.log` (all levels) and `backend/logs/error.log` (errors). In Docker the logs are kept in the `backend-logs` volume.
- **Logged:** each request (method, path, status, duration, IP), signups/logins, failed logins, validation failures, 403 attempts, rate-limit hits, created/updated/deleted employees and server errors.
- **Not logged:** request bodies, passwords, JWT secrets, tokens and Authorization headers.
- `GET http://localhost:5000/health` returns:

```json
{ "status": "ok", "uptime": 52.03, "timestamp": "2026-12-05T21:38:51.911Z", "database": "connected" }
```

Docker uses it as the backend health check. The frontend container waits until the backend is healthy.

## Testing

### Automated

- **Backend** (`backend/tests`): signup/login (201, 400, 401, 409, 429), CRUD status codes, invalid and unknown ids, two-user ownership (403 on get/put/delete), search (owner scope, case-insensitive, regex escaping, empty result, 400) and upload (success, served file, replace, wrong type, too large, cleanup on delete and on validation errors).
- **Frontend** (`frontend/src/__tests__`): validation helpers, error messages, login/signup forms, employee list (table, empty, error, search, clear, delete confirm), employee form (file type, preview, FormData) and routing (protected redirect, logged-in nav, 404).

### Postman

Import `backend/postman/COMP3123_Assignment2.postman_collection.json` and run it in order with the Collection Runner. Set the Postman working directory to the `backend` folder so the files in `postman/files` are found. The "too large" request needs you to pick any image over 2 MB. The last folder triggers the login rate limit, so restart the backend before running again.

### Manual two-user scenario (through the UI)

1. Sign up **User A** and **User B**, and add a few employees for each (some with pictures).
2. Log in as A. The list shows only A's employees, and searching e.g. "Engineering" returns only A's.
3. Paste one of B's employee URLs (`/employees/<B id>` or `/edit`). The page shows "You do not have access to this employee." and nothing can be changed.
4. Repeat as B.
5. Log out and open `/employees`: it redirects to `/login`. Back after logout stays on login.
6. Put a bad token in localStorage and reload: you are sent to login with "Your session has expired".
7. Enter a wrong password 11 times: the "Too many failed login attempts" message appears.
8. Upload a `.txt` file or an image over 2 MB: an error is shown before upload, and the backend also rejects it with 400.

_Screenshots: add them to a `screenshots/` folder._

## Known limitations

- The JWT is stored in `localStorage` (not an httpOnly cookie).
- Search has a Search button instead of a debounced live search.
- Messages are inline alerts, with no toast library.
- The frontend container runs the CRA dev server (`npm start`), not an optimized production build.
- Pictures are stored on a local Docker volume, not in cloud storage.
- Rate limits use in-memory counters, so they reset when the backend restarts.
