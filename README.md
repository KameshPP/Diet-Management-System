# NutriTrack — Diet Management System

A full-stack diet and nutrition tracking application built with React + Vite (frontend) and Spring Boot (backend), using MySQL as the database.

---

## Tech Stack

| Layer    | Technology                             |
|----------|----------------------------------------|
| Frontend | React 18, Vite, Recharts, React Router |
| Backend  | Spring Boot 3.2, Spring Security, JPA  |
| Database | MySQL 8                                |
| Auth     | JWT (JSON Web Tokens)                  |

---

## Project Structure

```
diet-management/
├── backend/          (Spring Boot)
│   └── src/main/java/com/dietmanagement/
│       ├── controller/
│       ├── model/
│       ├── repository/
│       ├── service/
│       ├── config/
│       └── dto/
├── frontend/         (React + Vite)
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── services/
│       ├── hooks/
│       └── styles/
└── schema.sql        (MySQL setup)
```

---

## Setup Instructions

### 1. Database

Open MySQL and run:
```sql
source schema.sql
```

Or just start the Spring Boot server — JPA with `ddl-auto=update` will auto-create tables.

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

Server starts on **http://localhost:8080**

Database credentials are pre-configured:
- Username: `root`
- Password: `Kamesh$123`
- Database: `diet_management`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App starts on **http://localhost:5173**

---

## Features

- **Authentication** — JWT-secured register & login with personalized onboarding
- **Dashboard** — Calorie summary, macro rings, weekly trend chart
- **Meal Logging** — Search from 20+ food items, log by meal type, track macros
- **Water Tracker** — Animated hydration gauge, quick-add buttons, daily log
- **Weight Tracker** — Progress line chart, BMI calculator, history log
- **Profile** — Edit personal metrics, activity level, goals, calorie targets
- **Custom Foods** — Add personal food entries to the database

---

## API Endpoints

| Method | Endpoint              | Description               |
|--------|-----------------------|---------------------------|
| POST   | /api/auth/register    | Register new user         |
| POST   | /api/auth/login       | Login, get JWT token      |
| GET    | /api/users/me         | Get current user profile  |
| PUT    | /api/users/{id}       | Update profile            |
| GET    | /api/foods?q=query    | Search food items         |
| POST   | /api/foods/custom     | Add custom food item      |
| POST   | /api/meals            | Log a meal                |
| GET    | /api/meals/today      | Get today's meal stats    |
| GET    | /api/meals/date/{d}   | Get stats for a date      |
| GET    | /api/meals/weekly     | Get 7-day calorie data    |
| DELETE | /api/meals/{id}       | Delete a meal entry       |
| POST   | /api/health/water     | Log water intake          |
| GET    | /api/health/water/today | Today's water stats    |
| POST   | /api/health/weight    | Log body weight           |
| GET    | /api/health/weight/history | Weight history      |
