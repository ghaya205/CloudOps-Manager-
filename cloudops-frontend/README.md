# CloudOps Manager – Frontend

A modern cloud infrastructure monitoring and management dashboard built with **Next.js, React, TypeScript, and Tailwind CSS**.

The frontend provides a centralized interface for monitoring infrastructure, reviewing incidents, managing alerts, and accessing CloudOps tools through a role-aware dashboard.

## Overview

CloudOps Manager is designed to simplify infrastructure operations through a clean, interactive, and responsive web interface.

The application includes dedicated pages for infrastructure management, resource monitoring, incidents, alerts, and application settings. It also provides a floating AI CloudOps Assistant interface for DevOps and Viewer users.

## Features

### 1. Authentication and Role-Based Interface

- Login interface.
- Protected dashboard navigation.
- User profile information.
- Role-based interface visibility.
- Sign-out functionality.
- Local session handling through the frontend authentication provider.

Supported roles:

| Role | Description |
|---|---|
| Admin | Administrative access and account settings |
| DevOps | Infrastructure operations and monitoring |
| Viewer | Monitoring and read-oriented dashboard access |

**Role-based interface rules:**

- Admin users can access Account Settings.
- DevOps and Viewer users can access the AI CloudOps Assistant.
- The chatbot is hidden from Admin users in the current frontend configuration.

> Note: These visibility rules are currently implemented in the frontend. They must be complemented by backend authorization to provide secure access control.

### 2. Dashboard Overview


![CloudOps Manager Dashboard - Dashboard](docs/diagrams/front_page1.png)

![CloudOps Manager Dashboard - admin_interface](docs/diagrams/admin_interface.png)

![CloudOps Manager Dashboard - devops_interface](docs/diagrams/devops-interface.png)



The main dashboard provides a centralized view of cloud operations.

- Infrastructure overview.
- Monitoring summaries.
- Resource status indicators.
- Recent incidents.
- Alert information.
- Navigation to the main application modules.

### 3. Infrastructure Management

The Infrastructure page provides an interface for viewing and managing infrastructure resources.

- Infrastructure overview.
- Server-related information.
- Resource status visualization.
- Access to infrastructure details.

### 4. Monitoring

The Monitoring module provides visual monitoring interfaces for infrastructure resources.

- CPU utilization.
- Memory utilization.
- Storage utilization.
- Availability indicators.
- Resource performance charts.
- Time-range and metric selection.
- Server monitoring information.

Charts are implemented using Recharts.

### 5. Incident Management

The Incidents module provides an interface for tracking infrastructure incidents.

- Incident overview.
- Incident creation interface.
- Incident details.
- Status management.
- Incident filtering and search.
- Incident deletion.

### 6. Alert Management

The Alerts module provides an interface for reviewing and managing infrastructure alerts.

- Alert overview.
- Severity indicators.
- Alert filtering and search.
- Acknowledge and resolve actions.
- Alert status visualization.

### 7. Notifications Center

The dashboard header includes an interactive notification center.

- Notification counter.
- Critical, warning, and informational notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Direct navigation to related dashboard pages.

### 8. Global Search

The header includes a search interface for quickly navigating between dashboard modules.

Available destinations include:

- Overview
- Infrastructure
- Monitoring
- Incidents
- Alerts
- Settings

### 9. Light and Dark Themes

The interface supports two visual themes.

- Light mode.
- Dark mode.
- Theme switching from the dashboard header.
- Theme persistence through the frontend theme provider.

### 10. AI CloudOps Assistant

The frontend includes a floating chatbot interface named **AI CloudOps Assistant**.

It is designed to provide a conversational entry point for CloudOps-related questions and troubleshooting guidance.

Current interface capabilities:

- Floating chat button.
- Expandable chat window.
- Welcome message.
- Suggested questions.
- Message input and submission.
- Simulated assistant responses.
- Typing indicator.
- Conversation clearing.
- Light and dark theme compatibility.

**Role visibility:**

| User role | AI Assistant |
|---|---|
| Admin | Hidden |
| DevOps | Visible |
| Viewer | Visible |

**Current implementation status:**

The chatbot currently uses predefined demonstration responses. It is not yet connected to an AI provider or a dedicated backend API.

Planned development:

1. Create a dedicated NestJS chatbot API.
2. Integrate an AI provider.
3. Provide relevant CloudOps infrastructure context.
4. Enforce authentication and role-based authorization on the backend.
5. Test and improve assistant responses.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React application framework |
| React 19 | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS 4 | Styling and responsive design |
| Lucide React | Interface icons |
| Recharts | Monitoring charts |

## Project Structure

```text
cloudops-frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── login/
│   │   ├── infrastructure/
│   │   ├── monitoring/
│   │   ├── incidents/
│   │   ├── alerts/
│   │   ├── settings/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── chatbot/
│   │   ├── dashboard-layout.tsx
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   ├── charts.tsx
│   │   ├── statCard.tsx
│   │   └── themeProvider.tsx
│   │
│   └── ...
│
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Navigate to the frontend directory

```bash
cd cloudops-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

### 4. Open the application

```text
http://localhost:3000
```

### 5. Check TypeScript

```bash
npx tsc --noEmit
```

## Backend Integration

The frontend is maintained separately from the NestJS backend.

The current frontend contains demonstration data and local interface state in several modules. Backend integration is a separate development step.

The planned integration will connect the frontend to backend services for:

- Authentication and user profiles.
- Infrastructure resources.
- Monitoring metrics.
- Incidents.
- Alerts.
- Dashboard statistics.
- AI CloudOps Assistant.

## Development Roadmap

- [x] Dashboard layout and navigation.
- [x] Light and dark themes.
- [x] Authentication interface.
- [x] Role-aware frontend interface.
- [x] Infrastructure page.
- [x] Monitoring interface and charts.
- [x] Incident management interface.
- [x] Alert management interface.
- [x] Notification center.
- [x] Global page search.
- [x] AI CloudOps Assistant interface.
- [ ] Connect all frontend modules to backend APIs.
- [ ] Integrate the AI provider.
- [ ] Add backend-enforced permissions.
- [ ] Complete end-to-end testing.

## Related Documentation

For the complete project architecture, backend documentation, and deployment information, see the main project README.

---

**CloudOps Manager – Frontend**  
Cloud infrastructure management and monitoring interface.