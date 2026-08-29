# 🌱 HabitFlow - Full-Stack Habit Tracker SaaS

A modern, full-stack habit tracking SaaS web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Node.js SQLite Database**, **JWT & bcrypt Authentication**, **Recharts**, and **Lucide Icons**.

---

## ✨ Features

- **🔐 Self-Contained Authentication & Sessions**:
  - Secure Email/Password registration with bcrypt password hashing.
  - Signed HTTP-only JWT session cookies (`jose`) with 30-day persistence.
  - Next.js Proxy/Middleware route protection ensuring all dashboard routes require authentication.

- **⚡ Daily Habit Tracking & Strikethrough UX**:
  - **Yes/No Habits** (single checkmark completion with text strikethrough & "Done ✓" indicator).
  - **Quantity Habits** (track incremental numeric progress e.g. 8 glasses of water, 10,000 steps).
  - Flexible scheduling: Daily, Weekdays, Weekends, or Custom selected days of the week.
  - Reminders, categories, custom color themes, and 30+ Lucide icons.

- **🔥 Accurate Streak & Consistency Engine**:
  - Real-time **Current Streak**, **Longest Streak**, and **Completion Rate %** calculations.
  - Off-day awareness: scheduled days are accurately evaluated without penalizing unassigned days.

- **📅 Interactive Habit Calendar**:
  - Full monthly grid with visual indicators for 100% Perfect Days, Partial completion, and Missed days.
  - Day Inspector modal to inspect scheduled tasks and toggle completions for any date.

- **📊 Comprehensive Analytics (Recharts)**:
  - Completion trend area chart over time (7 Days, 30 Days, 3 Months, 1 Year).
  - Day-of-week consistency bar charts (Mon–Sun).
  - Category breakdown distribution chart.
  - Habit leaderboard ranking consistency across all active habits.

- **🎨 Modern Design & Dark/Light Themes**:
  - Crisp porcelain Light Mode and deep obsidian Dark Mode with 1-click theme switching.
  - Transparent frosted glass notification toasts.
  - Responsive desktop sidebar and mobile bottom navigation.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) & React 19 |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 & Lucide Icons |
| **Database** | Node.js SQLite (`node:sqlite`) with WAL mode & Foreign Keys |
| **Auth & Security** | `bcryptjs` (Password hashing) & `jose` (JWT Session Cookies) |
| **Charts** | Recharts |
| **Notifications** | Sonner (Frosted glass toasts) |

---

## 📁 Project Structure

```text
habit-tracker/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── habits/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── edit/page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── settings/page.tsx
│   │   └── onboarding/page.tsx
│   ├── api/
│   │   ├── auth/ (signup, login, logout, me)
│   │   ├── habits/ (CRUD & onboarding)
│   │   ├── completions/ (logging & toggle)
│   │   ├── profile/ (updates & delete)
│   │   └── settings/ (preferences)
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── dashboard/
│   ├── habits/
│   ├── landing/
│   ├── navigation/
│   ├── providers/
│   └── ui/
├── lib/
│   ├── auth/jwt.ts
│   ├── db/index.ts
│   ├── api-client.ts
│   ├── streaks.ts
│   └── constants.ts
├── data/ (SQLite database storage)
└── middleware.ts
```

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/your-username/habit-tracker.git
cd habit-tracker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables (Optional)
```bash
cp .env.example .env.local
```

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Production Build

```bash
npm run build
npm start
```

---

## 📄 License
MIT License.
