# DevPulse API - Internal Tech Issue & Feature Tracker

A professional, collaborative platform for software teams to report bugs, suggest features, and coordinate resolutions.

## 🚀 Live URL
**[Insert Your Live Vercel/Render Deployment URL Here]**

## ✨ Features
- **Secure Authentication:** JWT-based login and registration with bcrypt password hashing.
- **Role-Based Access Control:** Differentiated permissions for `contributor` and `maintainer` roles.
- **Issue Tracking:** Create, view, update, and delete bugs and feature requests.
- **Dynamic Filtering:** Sort and filter issues seamlessly without relying on SQL JOINs.
- **Strict Data Integrity:** Centralized error handling and strict TypeScript typing across all responses.

## 🛠️ Tech Stack
- **Runtime:** Node.js (LTS)
- **Language:** TypeScript
- **Framework:** Express.js (Modular Router Architecture)
- **Database:** PostgreSQL (Native `pg` driver with connection pooling, NO ORMs)
- **Security:** bcrypt, jsonwebtoken

## ⚙️ Setup Steps

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd devpulse
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure Environment:**
   Create a `.env` file in the root directory based on `.env.example`:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://user:password@localhost:5432/devpulse
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
4. **Database Setup:**
   Execute the `database.sql` script in your PostgreSQL database to construct the required tables and constraints.
5. **Start the Server:**
   - **Development:** `npm run dev`
   - **Production Build:** `npm run build` followed by `npm start`

## 🔗 API Endpoint List

### Authentication Module
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new user | Public |
| POST | `/api/auth/login` | Authenticate and receive a JWT | Public |

### Issues Module
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/issues` | Create a bug or feature request | Authenticated |
| GET | `/api/issues` | Get all issues (Filters: sort, type, status) | Public |
| GET | `/api/issues/:id` | Get full details of a specific issue | Public |
| PATCH | `/api/issues/:id` | Update issue title, description, or type | Conditional* |
| DELETE | `/api/issues/:id` | Permanently remove an issue | Maintainer Only |

*\*Contributors can only update their own open issues. Maintainers can update any issue and change workflow status independently.*

## 🗄️ Database Schema Summary

### Table: `users`
| Field | Type | Description |
|---|---|---|
| `id` | SERIAL PRIMARY KEY | Auto-incrementing identifier |
| `name` | VARCHAR(255) | Full display name |
| `email` | VARCHAR(255) | Unique login address |
| `password` | TEXT | Encrypted string |
| `role` | VARCHAR(50) | `contributor` or `maintainer` |
| `created_at` | TIMESTAMP | Auto-generated timestamp |
| `updated_at` | TIMESTAMP | Auto-refreshed timestamp |

### Table: `issues`
| Field | Type | Description |
|---|---|---|
| `id` | SERIAL PRIMARY KEY | Auto-incrementing identifier |
| `title` | VARCHAR(150) | Short descriptive headline |
| `description`| TEXT | Detailed explanation (min 20 chars) |
| `type` | VARCHAR(50) | `bug` or `feature_request` |
| `status` | VARCHAR(50) | `open`, `in_progress`, or `resolved` |
| `reporter_id`| INT | References `users.id` |
| `created_at` | TIMESTAMP | Auto-generated timestamp |
| `updated_at` | TIMESTAMP | Auto-refreshed timestamp |
