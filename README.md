# Smart Campus (CampusHub)

A full-stack “Smart Campus” web app with a premium light/dark UI and core campus operations modules: **Resources**, **Bookings**, and **Maintenance Tickets** (with optional photo upload + admin workflow).

## Highlights

- **Frontend:** Vite + TypeScript SPA (no React) with Tailwind CSS v4 and a light/dark theme system.
- **Backend:** Spring Boot + Spring Data JPA + MySQL.
- **Auth:** Simple username/email + password login (stored in `localStorage` as `campus_auth`).
- **Admin:** Seeded admin user on startup; admin-only actions for bookings and maintenance tickets.

## Features

### Authentication
- Register + Login
- Auth-aware navbar

### Resources (Facilities & Assets)
- Catalogue listing + search/filter
- Create/update resources
- Status updates (e.g., ACTIVE / OUT_OF_SERVICE)

### Booking Management
- Users create booking requests
- Conflict checks for approved bookings
- Admin actions: approve/reject
- User/admin cancel approved bookings
- Workflow: `PENDING → APPROVED/REJECTED → (APPROVED can be CANCELLED)`

### Maintenance Tickets (NEW)
- Users raise a ticket with:
	- Category: `ELECTRICAL | PLUMBING | IT_EQUIPMENT`
	- Priority: `LOW | MEDIUM | HIGH | URGENT`
	- Location + contact number + description
	- Optional photo upload
- Admin actions:
	- Update status + add admin reply
	- Workflow: `OPEN → IN_PROGRESS → RESOLVED → CLOSED` (or `REJECTED`)

### Profile (Live Updates)
- Navbar “Profile” link
- Profile page shows **your raised tickets** and auto-refreshes every 5 seconds for live status/reply updates

## Tech Stack

**Frontend**
- Vite + TypeScript
- Tailwind CSS v4
- Hash-based routing (`#home`, `#resources`, `#bookings`, `#tickets`, `#profile`, ...)
- Font Awesome (CDN)

**Backend**
- Spring Boot (Gradle)
- Spring Web MVC
- Spring Data JPA
- MySQL

## Project Structure

```text
backend/   # Spring Boot API
frontend/  # Vite + TypeScript SPA
```

## Prerequisites

- Node.js 18+ (recommended)
- Java 21 (project uses toolchain 21)
- MySQL Server

## Quick Start (Windows)

### 1) Database

Create the database used by the backend (default name is `spring`):

```sql
CREATE DATABASE spring;
```

If your MySQL username/password differ, update `backend/src/main/resources/application.properties`.

### 2) Run Backend (Spring Boot)

From the `backend` folder:

```powershell
./gradlew bootRun
```

Backend default: `http://localhost:8080`

### 3) Run Frontend (Vite)

From the `frontend` folder:

```powershell
npm install
npm run dev
```

Frontend default: `http://localhost:5173`

## Environment Configuration

### Frontend API base URL

Frontend reads the backend base URL from `VITE_API_BASE`.

Option A (recommended): create `frontend/.env`:

```env
VITE_API_BASE=http://localhost:8080
```

Option B: leave it unset (defaults to `http://localhost:8080`).

## Default Admin Account

The backend can seed a default admin account on startup (if not already present). Configure here:

`backend/src/main/resources/application.properties`

Defaults:
- Username: `admin`
- Email: `admin@campus.com`
- Password: `Admin@1234`

Admin gating is intentionally simple for this project (username/email check).

## Maintenance Ticket Photos

- Ticket creation supports an optional image upload (`multipart/form-data`).
- Files are saved under `uploads/maintenance-tickets` (relative to where the backend runs).
- Download/view endpoint: `GET /maintenance-tickets/{id}/photo`

Upload limits are configured in `application.properties` (default 5MB).

## Useful Commands

### Backend

```powershell
./gradlew test
./gradlew bootRun
```

### Frontend

```powershell
npm run build
npm run dev
```

## Troubleshooting

### “Failed to fetch” in the browser

Common causes:
- Backend is not running on `http://localhost:8080`
- Frontend is pointing to the wrong API base (set `VITE_API_BASE`)
- CORS blocked requests (this project allows `http://localhost:*` and `http://127.0.0.1:*`)

### Ticket status buttons not working (Admin)

Status transitions are enforced:
- `OPEN` → `IN_PROGRESS` or `REJECTED`
- `IN_PROGRESS` → `RESOLVED` or `REJECTED`
- `RESOLVED` → `CLOSED`

The UI only shows valid next actions for the current ticket status.

---

If you want, I can also add screenshots / GIF placeholders and a short “API endpoints” section, but I kept this README focused on setup + what the app does.