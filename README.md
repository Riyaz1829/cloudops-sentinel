
# CloudOps Sentinel

### Cloud Operations & Incident Management Platform

CloudOps Sentinel is a full-stack cloud operations monitoring platform designed to monitor application availability, track health-check performance, manage incidents, and provide operational insights through a centralized dashboard.

## Overview

CloudOps Sentinel helps development and operations teams monitor their applications and identify availability issues through automated health checks and incident management.

## Features

- **Operations Dashboard** – Centralized view of application health and monitoring statistics.
- **Application Management** – Register, update, view, and delete monitored applications.
- **Automated Health Monitoring** – Periodic application health checks.
- **Health History** – Track application status, HTTP status codes, and response times.
- **Incident Management** – Automatically create incidents after consecutive health-check failures and resolve them when applications recover.
- **Analytics** – Visualize monitoring performance, response times, uptime, and incident activity.
- **Workspace Settings** – Configure monitoring intervals, request timeouts, failure thresholds, and notification preferences.

## Technology Stack

### Backend
- Python
- FastAPI
- SQLite
- APScheduler
- Pydantic

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React

### Development Tools
- Git
- GitHub
- Visual Studio Code
- PowerShell

## Project Structure

```text
cloudops-sentinel/
│
├── backend/
│   ├── routes/
│   ├── services/
│   ├── models/
│   ├── schemas/
│   ├── main.py
│   └── database.py
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── utils/
│   ├── index.html
│   └── package.json
│
├── database/
├── docker/
├── docs/
├── jenkins/
├── terraform/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd cloudops-sentinel
```

### 2. Start the Backend

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend API:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Frontend:

http://localhost:5173

### 4. Environment Configuration

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Do not commit environment files or credentials.

## Current Project Status

- Backend API development completed for the current MVP.
- Application CRUD operations implemented.
- Automated health monitoring implemented.
- Incident creation and resolution implemented.
- Dashboard and analytics integrated with backend data.
- Workspace settings integrated with persistent backend configuration.
- React frontend integrated with FastAPI.

## Future Enhancements

- Email and notification delivery integration.
- User authentication and role-based access control.
- Docker-based deployment.
- CI/CD pipeline with Jenkins.
- AWS cloud deployment.
- Terraform infrastructure automation.
- Advanced monitoring and alerting.

## Project Goal

To develop a practical cloud operations platform that combines application monitoring, incident management, analytics, and cloud automation concepts.

---

**Project:** CloudOps Sentinel
**Category:** Full-Stack Development | Cloud Operations | DevOps
