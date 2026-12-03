# Musync

**Listen together, wherever you are.**

Musync is a full-stack collaborative music listening application that lets users join shared rooms, synchronize playback and communicate in real time. It combines a React interface with a Spring Boot backend and PostgreSQL.

## Features

- User registration and login with JWT authentication and BCrypt password hashing.
- Create and join shared listening rooms.
- Synchronize play, pause and seek actions across room members.
- Room administrator controls and member management.
- Shared music queue and song search.
- Real-time room chat using WebSocket and STOMP.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, JavaScript, CSS |
| Backend | Java 21, Spring Boot, Spring Security |
| Real-time messaging | WebSocket, STOMP |
| Database | PostgreSQL, Spring Data JPA, Hibernate |
| Authentication | JWT, BCrypt |
| Build tools | Maven Wrapper, npm |

## Architecture

```mermaid
flowchart TD
    A[React frontend] <-->|REST API and JWT| B[Spring Boot backend]
    A <-->|WebSocket and STOMP| C[Room messaging and playback synchronization]
    C --- B
    B <-->|JPA and Hibernate| D[(PostgreSQL)]
```

REST endpoints handle application operations such as authentication and room management. WebSocket messages distribute playback and chat events to connected clients. PostgreSQL stores persistent application data; some live room state is currently maintained in memory.

## Project structure

```text
Musync/
├── backend/backend/
│   ├── src/main/java/musictogether/
│   ├── src/main/resources/
│   ├── pom.xml
│   └── mvnw.cmd
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## Getting started (Windows PowerShell)

### Prerequisites

- Java 21 (JDK)
- Node.js compatible with Vite 8 and npm
- PostgreSQL running locally on port 5432
- Git

Create a PostgreSQL database named `music_together` using pgAdmin or a SQL client. The default database user in the application configuration is `postgres`.

### 1. Clone the repository

```powershell
git clone https://github.com/HarshaMarrapu/Musync.git
cd Musync
```

### 2. Start the backend

Set your database password and a random Base64-encoded JWT signing key in the same terminal before starting the server. Never commit these values.

```powershell
cd backend/backend
$env:DB_PASSWORD = Read-Host "Enter PostgreSQL password"
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
.\mvnw.cmd spring-boot:run
```

The backend runs at `http://localhost:8080`. These environment variables last for the current terminal session. Changing the JWT key invalidates existing login tokens.

### 3. Start the frontend

Open another terminal from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Try shared listening

Register or log in, create a room, and join the room using another browser session and user account. Try playback controls, the queue and chat.

## Roadmap

- Improve playback drift handling and reconnection behavior.
- Refactor the frontend into reusable components.
- Extend authorization checks and automated tests.
- Improve persistence of live room state.
- Configure production deployment and environment-based service URLs.
- Add application screenshots and a live demo.

## Security and media

This project is under development. Keep credentials outside version control, rotate any previously exposed secrets, and use only audio and artwork you have permission to distribute. A production security review is still needed.

## Author

Harsha Marrapu — [GitHub](https://github.com/HarshaMarrapu)
