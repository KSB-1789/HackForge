# HackForge

HackForge is a project-management and collaboration web application. Teams can
organize projects and tasks, collaborate through chat, and share files. It is a
coursework project built with React and an Express/MongoDB API.

**Live app:** <https://hackforge-4em7.onrender.com>

## Features

- User registration and login (JWT authentication)
- User and team management
- Project and task management, including a Kanban board
- Project collaboration with chat and file sharing
- MongoDB-backed persistence, including GridFS for uploaded files

## Tech stack

| Layer | Technology |
| --- | --- |
| Client | React 19, Vite 8, React Router DOM 7, Axios, Tailwind CSS 3 |
| API | Node.js, Express 5 |
| Database | MongoDB with Mongoose 9 (GridFS for files) |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Tooling | ESLint, Node's built-in test runner, `mongodb-memory-server` |

### About Babel

`@vitejs/plugin-react` (see `client/package.json`) runs Babel under the hood
during development and production builds. Babel transpiles JSX such as
`<App />` into `React.createElement(App)` calls so the browser receives plain
JavaScript.

## Project architecture

```text
HackForge/
  client/
    index.html            Vite entry point
    vite.config.js        Dev proxy: /api -> http://localhost:5000
    src/
      main.jsx            Mounts <App /> inside <BrowserRouter>
      App.jsx             Route definitions and layout composition
      api/                One Axios instance (JWT interceptors) + resource helpers
      components/         Shared UI: auth, layout, projects, collaboration
      context/            AuthContext (createContext/useContext)
      pages/              Route-level screens
      css/                Feature styles
  server/
    server.js             Loads env, connects to MongoDB, starts listening
    app.js                Express app and route mounting
    routes/               API route definitions
    controllers/          Request handlers
    models/               Mongoose models
    middleware/           Auth, validation, and error handling
    db/                   Connection, counters, GridFS helpers
    utils/                Shared server helpers
    tests/                API and database tests
```

The React application in `client/` is the active client. Earlier vanilla
HTML/CSS/JavaScript prototypes have been removed; Git history preserves them.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or a MongoDB Atlas connection string

## Environment variables

Copy each `.env.example` to `.env` and fill in the blanks. `.env` files are
gitignored, so every teammate needs their own.

### `server/.env`

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port the API listens on |
| `NODE_ENV` | `development` | Runtime mode |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/hackforge` | Local or Atlas connection string |
| `JWT_SECRET` | *(private)* | Signs tokens; generate with `openssl rand -base64 48` |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

### `client/.env`

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | API base URL; the Vite proxy forwards it to the server |

## Run locally

### 1. Configure and start the API

In PowerShell:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` and set `MONGODB_URI` and `JWT_SECRET`. Keep these values
private; `.env` files are ignored by Git. Start the API:

```powershell
npm run dev
```

The API connects to MongoDB before it starts listening, by default at
`http://localhost:5000`. It does not fall back to in-memory storage if the
database is unavailable.

### 2. Start the client

In a second PowerShell terminal:

```powershell
cd client
npm install
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. In development,
Vite proxies `/api` requests to `http://localhost:5000`.

## Useful commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `client/` | `npm run dev` | Start the Vite development server |
| `client/` | `npm run build` | Create a production build |
| `client/` | `npm run lint` | Run ESLint |
| `client/` | `npm run preview` | Preview the production build |
| `server/` | `npm run dev` | Start the API in watch mode |
| `server/` | `npm start` | Start the API normally |
| `server/` | `npm test` | Run the API test suite |

## API overview

The API is mounted under `/api`. Protected routes expect
`Authorization: Bearer <token>`.

| Resource | Method | Path | Description |
| --- | --- | --- | --- |
| Health | `GET` | `/api/health` | API status and MongoDB readiness |
| Auth | `POST` | `/api/auth/register` | Create an account |
| Auth | `POST` | `/api/auth/login` | Log in and receive a token |
| Auth | `POST` | `/api/auth/logout` | Log out |
| Users | `GET` | `/api/users` | List users |
| Users | `GET` | `/api/users/:id` | Get one user |
| Teams | `GET` | `/api/teams` | List teams |
| Teams | `POST` | `/api/teams` | Create a team |
| Teams | `GET` | `/api/teams/:id` | Get a team |
| Teams | `PUT` | `/api/teams/:id` | Update a team |
| Teams | `DELETE` | `/api/teams/:id` | Delete a team |
| Projects | `GET` | `/api/projects` | List projects |
| Projects | `POST` | `/api/projects` | Create a project |
| Projects | `GET` | `/api/projects/:id` | Get a project |
| Projects | `PUT` | `/api/projects/:id` | Update a project |
| Projects | `DELETE` | `/api/projects/:id` | Delete a project (and its tasks) |
| Tasks | `GET` | `/api/tasks` | List tasks (filter by `projectId`) |
| Tasks | `POST` | `/api/tasks` | Create a task |
| Tasks | `GET` | `/api/tasks/:id` | Get a task |
| Tasks | `PUT` | `/api/tasks/:id` | Update a task |
| Tasks | `DELETE` | `/api/tasks/:id` | Delete a task |
| Messages | `GET` | `/api/messages` | List project messages |
| Messages | `POST` | `/api/messages` | Send a message |
| Messages | `DELETE` | `/api/messages/:id` | Delete a message |
| Files | `GET` | `/api/files` | List project files |
| Files | `GET` | `/api/files/:id` | Download a file |
| Files | `POST` | `/api/files/upload` | Upload a file (multipart `file`) |
| Files | `DELETE` | `/api/files/:id` | Delete a file |

Task data has one source of truth: the Tasks API and its MongoDB collection.
Features such as project collaboration use that API rather than keeping a
separate copy of tasks in the client.

## Team contribution matrix

| Member | Area | Contributions |
| --- | --- | --- |
| Kritika | P1 | Authentication, Users, Teams |
| Karanveer | P2 | Dashboard, Projects, Tasks |
| Kapil | P3 | Kanban board, Collaboration (chat + files), GridFS storage |
