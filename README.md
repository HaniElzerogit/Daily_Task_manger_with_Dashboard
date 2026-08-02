# 📊 Daily Task Manager with Dashboard

A web-based **Daily Task Management System** tailored for software development companies and teams. It streamlines internal workflows by allowing managers to assign tasks and track developer progress in real-time from a central dashboard.

---

## 🎯 Key Features

### 👨‍💼 Manager Portal

- **Secure Authentication:** Role-based login system.
- **Employee Onboarding:** Register and manage team members.
- **Task Management:** Create, assign, and prioritize tasks.
- **Live Analytics Dashboard:** Track active tasks categorized by status (_Assigned_, _In Progress_, _Completed_).

### 💻 Employee Portal

- **Instant Notifications:** Real-time alerts upon new task assignments.
- **Task Lifecycle Tracking:** Automatic status updates from start to completion.
- **Automated Time Tracking:** Logs precision finish dates and calculates execution duration.
- **Daily Performance Reports:** Summarizes completed assignments and time spent.

---

## 🛠️ Technology Stack

- **Frontend:** React.js
- **Backend API:** NestJS (TypeScript Framework)
- **Database:** MongoDB

---

## 🗄️ Database Architecture (ERD)

The system relies on a relational schema comprising 5 core collections/tables:

1. **users:** Handles credentials, roles (`admin`, `employee`), and timezone settings.
2. **tasks:** Manages metadata, creators, priority metrics, and current resolution status.
3. **task_assignments:** Intermediary tracker mapping specific developers to tasks along with precise timestamps and elapsed minutes.
4. **notifications:** Controls transactional alert dispatches and read receipts.
5. **daily_reports:** Compiles end-of-day analytics per employee for administrative tracking.

---

## 🚀 Local Development Setup

Follow these steps to deploy and run the project locally.

### Step 1: Install Dependencies

Run npm installations in both frontend and backend directories:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Seed Database

Inject an initial admin account credential directly into your MongoDB environment to obtain initial management onboarding access.

### Step 3: Launch Services

#### Start Backend Server

```bash
cd backend
npm run start:dev
```

#### Start Frontend Server

```bash
cd frontend
npm run dev
```

Open your local browser to the address provided by the frontend development server and use your seeded Admin credentials to log in.
