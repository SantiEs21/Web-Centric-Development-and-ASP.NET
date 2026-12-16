# Web-Centric-Development-and-ASP.NET

A **Library Management System** built for an academic project:

- **Backend** (`backend/`): REST API with C#, ASP.NET Core 10 and Entity Framework Core on **SQLite**.
- **Frontend** (`frontend/`): React 19 + Vite single-page app (public catalog, member account and admin panel).

The SQLite database (`backend/Library.db`) is created and filled with demo data automatically the first time the API starts, so **you don't need to install any database server**.

## Requirements

- [.NET SDK 10.0](https://dotnet.microsoft.com/download/dotnet/10.0) (the backend targets `net10.0`)
- [Node.js](https://nodejs.org/) 20 or newer, with npm
- Git
- An editor (optional): VS Code with the C# Dev Kit extension, or Visual Studio 2022+

Check your installation:

```bash
dotnet --version   # should show 10.x
node --version
git --version
```

## Project structure

```
backend/
  Controllers/   API endpoints (books, authors, categories, copies, users, cards, loans, fines)
  DTOs/          Request bodies with validation rules
  Data/          LibraryContext (EF Core) and DBInitializer (demo data)
  Models/        Database entities
  Program.cs     Services, CORS, Swagger and database creation
frontend/
  src/api.js     All calls to the API
  src/pages/     Catalog (HomePage), My Account, Administration and its tabs
  src/layout/    Header, navigation and login dialog
```

## Installation

```bash
# 1. Clone the repository
git clone <REPOSITORY-URL>
cd Web-Centric-Development-and-ASP.NET

# 2. Backend: restore NuGet packages and trust the HTTPS development certificate
cd backend
dotnet restore
dotnet dev-certs https --trust

# 3. Frontend: install npm packages
cd ../frontend
npm install
```

> On Linux, `dotnet dev-certs https --trust` does not trust the certificate automatically. Run the backend with the `http` profile and change `VITE_API_URL` (see below).

## Run the project

Open two terminals.

**1. Backend** (from `backend/`):

```bash
dotnet run --launch-profile https
```

| Profile | URL                                            |
| ------- | ---------------------------------------------- |
| https   | https://localhost:7216 (and http://localhost:5088) |
| http    | http://localhost:5088                          |

**2. Frontend** (from `frontend/`):

```bash
npm run dev
```

Open http://localhost:5173. The port is fixed because it is the only origin allowed by the backend CORS policy (`backend/Program.cs`).

The frontend reads the API address from `frontend/.env.development`:

```bash
VITE_API_URL=https://localhost:7216/api
```

If you run the backend with the `http` profile, change it to `http://localhost:5088/api` and restart `npm run dev`.

Press `Ctrl + C` in each terminal to stop the applications.

## Demo accounts

The demo data includes two users (demonstration only, passwords are stored in plain text):

| Role   | Email                                 | Password   |
| ------ | ------------------------------------- | ---------- |
| Admin  | enzo.westphal@groupe-esigelec.org     | `enzo123`  |
| Member | roberto.estrada@groupe-esigelec.org   | `santi123` |

It also creates 2 authors, 2 categories, 2 books, 3 copies, an active loan, an overdue loan and an unpaid fine.

> Users created from the admin panel have no password, so they cannot log in. They can still receive loans from an admin.

## Features

- **Catalog** (everyone): search books by title, author or category and see available copies.
- **Members**: borrow an available copy from the catalog; see their profile, card, loans and fines in *My Account*.
- **Admins** (*Administration* tabs):
  - Books: create, edit and delete (only books without copies can be deleted).
  - Authors and categories: create (category names are unique, case-insensitive).
  - Copies: register physical copies with a unique barcode.
  - Users: create users, issue library cards and activate/deactivate them.
  - Loans: lend a copy to a user and register returns.
  - Fines: see fines and mark them as paid.

### Business rules

- A loan needs a user with an **active card** and an **available copy**.
- Loans last **14 days**.
- Returning a book late creates a fine of **€0.50 per day** of delay.
- Copies change between `available` and `borrowed` automatically when they are lent and returned.

## API

- Swagger UI (Development only): https://localhost:7216/swagger
- OpenAPI document: https://localhost:7216/swagger/v1/swagger.json

| Method | Route                       | Description                         |
| ------ | --------------------------- | ----------------------------------- |
| GET    | `/api/books`                | List books with available copies    |
| GET    | `/api/books/{id}`           | Get one book                        |
| POST   | `/api/books`                | Create a book                       |
| PUT    | `/api/books/{id}`           | Update a book                       |
| DELETE | `/api/books/{id}`           | Delete a book without copies        |
| GET    | `/api/authors`              | List authors                        |
| GET    | `/api/authors/{id}`         | Get one author                      |
| POST   | `/api/authors`              | Create an author                    |
| GET    | `/api/categories`           | List categories                     |
| GET    | `/api/categories/{id}`      | Get one category                    |
| POST   | `/api/categories`           | Create a category                   |
| GET    | `/api/bookcopies`           | List copies                         |
| GET    | `/api/bookcopies/{id}`      | Get one copy                        |
| POST   | `/api/bookcopies`           | Register a copy                     |
| GET    | `/api/users`                | List users                          |
| GET    | `/api/users/{id}`           | Get one user                        |
| POST   | `/api/users`                | Create a user                       |
| GET    | `/api/users/{id}/loans`     | Loans of a user                     |
| GET    | `/api/users/{id}/fines`     | Fines of a user                     |
| POST   | `/api/users/login`          | Log in (email + password)           |
| GET    | `/api/usercards/{id}`       | Get one library card                |
| POST   | `/api/usercards`            | Issue a card to a user              |
| PATCH  | `/api/usercards/{id}/status`| Set card status (`active`/`inactive`) |
| GET    | `/api/loans`                | List loans                          |
| GET    | `/api/loans/{id}`           | Get one loan                        |
| POST   | `/api/loans`                | Create a loan                       |
| PATCH  | `/api/loans/{id}/return`    | Return a loan (may create a fine)   |
| GET    | `/api/fines`                | List fines                          |
| PATCH  | `/api/fines/{id}/pay`       | Mark a fine as paid                 |

Example:

```bash
curl -k -X POST https://localhost:7216/api/loans \
  -H "Content-Type: application/json" \
  -d '{"user_id":2,"copy_id":2}'
```

## Reset the database

The demo data is only inserted when the database is created. To start again from scratch, stop the backend and delete the database files:

```bash
cd backend
rm -f Library.db Library.db-shm Library.db-wal
dotnet run --launch-profile https
```

## Useful commands

```bash
# Backend (from backend/)
dotnet build           # build
dotnet watch run       # run with hot reload

# Frontend (from frontend/)
npm run dev            # development server
npm run build          # production build in dist/
npm run lint           # ESLint
```

> Note: login is for demonstration only. The API has no real authentication or authorization; roles are only checked in the frontend.
