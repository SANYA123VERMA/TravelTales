# Travel Tales 🌍✨

A modern, cloud-native full-stack travel storytelling platform where users can share their journeys, upload photos, map destinations interactively, and generate blog-ready captions and summaries using AI.

---

## 🚀 Key Features

*   **Authentication**: Fully secure registration and login using **JWT Authentication** and **bcrypt** password hashing.
*   **Travel Tales Journal**: Create, edit, and delete stories with category tags, custom dates, and multiple images.
*   **Interactive Maps**: View locations pinned on maps or click on maps to reverse-geocode cities/countries (powered by **Leaflet.js** and OpenStreetMap).
*   **AI Travel Assistant**: Generates Instagram captions and blog article summaries using **Google Gemini AI** controllers.
*   **Weather Forecasts**: Show climate metadata widgets for story locations (powered by **OpenWeatherMap**).
*   **Social Interactions**: Like/unlike travel tales, comment feeds, and bookmark tales to a customized favorites catalog.
*   **Premium Dark/Light UI**: Scroll-adaptive blurring headers, responsive layouts, glassmorphism card widgets, and smooth micro-animations.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite), Tailwind CSS, Axios, React Router v6, Leaflet.js
*   **Backend**: Node.js, Express, Multer (media handling)
*   **Database & ORM**: PostgreSQL / SQLite, Prisma ORM

---

## ⚙️ Local Development Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) (v18+) and `npm` installed.

### 1. Backend Server Setup
1.  Navigate to the server directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment variables. Create a `.env` file under the `server` root:
    ```env
    PORT=5000
    DATABASE_URL="file:./dev.db" # Default SQLite DB path
    JWT_SECRET="your_jwt_secret_key"
    GEMINI_API_KEY="optional_gemini_key"
    OPENWEATHER_API_KEY="optional_openweather_key"
    ```
4.  Run Prisma migrations to initialize the database:
    ```bash
    npx prisma migrate dev --name init --schema=src/prisma/schema.prisma
    ```
5.  Launch the backend server:
    ```bash
    npm run dev
    ```
    The server will start on `http://localhost:5000`.

### 2. Frontend Client Setup
1.  Open a new terminal and navigate to the client directory:
    ```bash
    cd client
    ```
2.  Install dependencies with legacy peer dependency resolution (required for React 19 compatibility):
    ```bash
    npm install --legacy-peer-deps
    ```
3.  Launch the frontend application:
    ```bash
    npm run dev
    ```
    The Vite dev server will start (usually on `http://localhost:5173`).

---

## 📁 Project Structure

```text
travel-tales/
 ├── client/                  # React Frontend (Vite)
 │    ├── src/
 │    │    ├── components/    # Navbar, Footer, LeafletMap, ProtectedRoute...
 │    │    ├── context/       # AuthContext for session management
 │    │    ├── pages/         # Home, Login, Register, Explore, Details, Profile...
 │    │    ├── App.jsx        # App routes mapping
 │    │    └── index.css      # Core styles & Tailwind CSS base
 │    └── package.json
 │
 ├── server/                  # Node.js Express Backend
 │    ├── src/
 │    │    ├── config/
 │    │    ├── controllers/   # Auth, tales, comments, users, AI, weather controllers
 │    │    ├── middleware/    # Auth protects, multer configuration, error handlers
 │    │    ├── prisma/        # Prisma Client & DB Schema
 │    │    ├── routes/        # Router links
 │    │    └── index.js       # Main server file
 │    ├── uploads/            # Local directory for uploaded images
 │    └── package.json
 │
 ├── README.md                # Quickstart and run instructions
 └── AWS_SETUP_GUIDE.md       # Cloud-Native AWS deployment details
```

---

## 🔒 Production DB Configuration (PostgreSQL)

To switch the application database to PostgreSQL (e.g. AWS RDS) for production:
1.  Open `server/src/prisma/schema.prisma` and change the database provider:
    ```prisma
    datasource db {
      provider = "postgresql"
      url      = env("DATABASE_URL")
    }
    ```
2.  Update your `DATABASE_URL` in `server/.env` to point to your PostgreSQL instance:
    ```env
    DATABASE_URL="postgresql://username:password@hostname:5432/dbname?schema=public"
    ```
3.  Run migrations to apply the database changes:
    ```bash
    npx prisma migrate deploy --schema=src/prisma/schema.prisma
    ```
