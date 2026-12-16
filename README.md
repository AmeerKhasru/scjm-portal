# 🕌 Sadek Nagar Central Jame Mosque Portal (SCJM Portal)

A modern, bilingual (**Bengali & English**) community management and financial transparency web portal built for **Sadek Nagar Central Jame Mosque (SCJM)**. Worshippers and community members can view daily prayer and Jummah schedules, browse the Jummah khutbah archive, participate in prayer campaigns with live leaderboards, submit anonymous religious questions (Q&A), and inspect transparent mosque fund ledgers. Authorized mosque admins and moderators can manage all portal content through a secure, role-based dashboard.

---

## ✨ Key Features

### 🌐 Public Community Portal
* **Bilingual Support (Bengali & English):** Instant language toggle across the entire user interface and dynamic content.
* **Home Dashboard:** Today's five daily prayer times (Adhan & Jamaat), Jummah schedule, Hijri date, urgent announcements, upcoming/latest khutbah highlights, and community events.
* **Jummah Khutbah Archive:** Searchable and filterable archive of past and upcoming Jummah sermons by khatib, topic, date, and status (`UPCOMING` / `COMPLETED`).
* **Namaz Campaigns & Leaderboard:** Community prayer challenges (e.g., 40-day Fajr Jamaat challenge) with participant registration, unique check-in codes, and a live progress leaderboard.
* **Anonymous Q&A:** Submit religious or community questions anonymously, track responses using a unique tracking code, and browse published answers.
* **Transparent Finance & Ledger:** Real-time fund balances and an open ledger of approved income (`CREDIT`) and expense (`DEBIT`) transactions.

### 🛡️ Staff & Admin Management Dashboard
* **Role-Based Access Control (RBAC):** Protected routes and endpoints using JWT authentication for `ADMIN` and `MODERATOR` roles.
* **Moderator & Admin Capabilities:**
  * Update daily and Jummah prayer schedules along with Hijri dates
  * Create and manage Jummah khutbah records
  * Publish urgent notices and community events
  * Review, draft, and publish answers to anonymous Q&A submissions
  * Launch and manage community namaz campaigns
* **Admin-Exclusive Capabilities:**
  * Record new fund ledger entries (`CREDIT` / `DEBIT`) and approve pending transactions (`APPROVE`).

---

## 🛠️ Tech Stack

### Frontend
* **Framework & Build Tool:** React, TypeScript, Vite
* **Styling & Icons:** Tailwind CSS, Lucide React
* **Routing & HTTP Client:** React Router DOM, Axios (with JWT request/response interceptors)

### Backend
* **Runtime & Framework:** Node.js, Express.js, TypeScript
* **Database:** PostgreSQL
* **Security & Validation:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, CORS

---

## 📁 Project Structure

```text
scjm-portal/
├── backend/                  # Express + TypeScript + PostgreSQL API server
│   ├── src/
│   │   ├── controllers/      # Request handlers and business logic
│   │   ├── routes/           # API route definitions (/api/v1/...)
│   │   ├── middlewares/      # JWT authentication & RBAC authorization
│   │   ├── db/               # Database connection, schema init & seed scripts
│   │   └── app.ts / server.ts
│   └── .env
│
├── frontend/                 # React + TypeScript + Vite client application
│   ├── public/
│   │   └── mosque-logo.svg   # Custom mosque SVG logo & favicon
│   ├── src/
│   │   ├── api/              # Axios instance and token interceptors
│   │   ├── components/       # Navbar and shared UI components
│   │   ├── context/          # AuthContext & LanguageContext
│   │   ├── pages/            # Home, Khutbahs, Campaigns, QnA, Finance, StaffLogin, Dashboard
│   │   └── types/            # TypeScript interfaces and data models
│   └── .env
│
└── README.md
