# TaskMan — Team Task Manager

A full-stack team task management application with JWT authentication, role-based access control, project management, and a Kanban-style task board.

## Features

- **Authentication**: JWT-based signup and login
- **Role-Based Access Control**:
  - **Admin**: Create projects, add team members, create/assign/edit/delete tasks
  - **Member**: View assigned projects, update status of own tasks (To Do → In Progress → Done)
- **Task Management**: Full CRUD with title, description, due date, status, and assignee
- **Dashboard**: Summary view with total tasks, tasks by status, overdue items, and recent activity
- **Kanban Board**: Three-column task board (To Do, In Progress, Done) per project

## Tech Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- **Frontend**: React (Vite), Tailwind CSS v4, React Router v6
- **Deployment**: Railway-ready with Procfile

## Local Development

### Prerequisites

- Node.js 18+
- MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd TaskMan
   ```

2. Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/taskman
   JWT_SECRET=your-super-secret-jwt-key-change-this
   PORT=5000
   NODE_ENV=development
   ```

3. Install all dependencies:
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   cd ..
   ```

4. Run in development mode:
   ```bash
   npm run dev
   ```
   - Backend runs on `http://localhost:5000`
   - Frontend runs on `http://localhost:5173` (with API proxy to backend)

### Production Build

```bash
npm run build    # Builds the React client
npm start        # Starts Express serving the built client
```

## Railway Deployment

1. Push your code to a GitHub repository.

2. Create a new project on [Railway](https://railway.app/).

3. Add a **MongoDB** service (or use MongoDB Atlas).

4. Set the following **environment variables** in your Railway service:

   | Variable       | Value                                          |
   |----------------|-------------------------------------------------|
   | `DATABASE_URL` | Your MongoDB connection string                  |
   | `JWT_SECRET`   | A strong random string (e.g., 32+ characters)   |
   | `NODE_ENV`     | `production`                                    |
   | `PORT`         | `5000` (or Railway's default)                   |

5. Set the **build command**: `npm install && cd server && npm install && cd ../client && npm install && npm run build`

6. Set the **start command**: `npm start`

7. Deploy! Railway will detect the `Procfile` automatically.

## API Endpoints

### Auth
| Method | Endpoint          | Description         |
|--------|-------------------|---------------------|
| POST   | `/api/auth/signup` | Register new user   |
| POST   | `/api/auth/login`  | Login, returns JWT  |
| GET    | `/api/auth/me`     | Get current user    |

### Projects (requires auth)
| Method | Endpoint                         | Access | Description          |
|--------|----------------------------------|--------|----------------------|
| GET    | `/api/projects`                  | Any    | List user's projects |
| POST   | `/api/projects`                  | Admin  | Create project       |
| GET    | `/api/projects/:id`              | Any    | Get project + tasks  |
| PUT    | `/api/projects/:id`              | Admin  | Update project       |
| DELETE | `/api/projects/:id`              | Admin  | Delete project       |
| POST   | `/api/projects/:id/members`      | Admin  | Add member by email  |
| DELETE | `/api/projects/:id/members/:uid` | Admin  | Remove member        |

### Tasks (requires auth)
| Method | Endpoint         | Access             | Description   |
|--------|------------------|--------------------|---------------|
| GET    | `/api/tasks`     | Any                | List tasks    |
| POST   | `/api/tasks`     | Admin              | Create task   |
| GET    | `/api/tasks/:id` | Owner/Assignee     | Get task      |
| PUT    | `/api/tasks/:id` | Admin (all fields) / Member (status only) | Update task |
| DELETE | `/api/tasks/:id` | Admin              | Delete task   |

### Dashboard (requires auth)
| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | `/api/dashboard` | Task stats + recent  |

## License

MIT
