# IyoniCorp Pipeline Website Architecture Design

## Overview
The IyoniCorp Pipeline website is a web application for managing recruitment pipelines. It consists of a backend built with Node.js, Express, MongoDB, and Nodemailer, and a frontend built with React. The system allows recruiters to create and manage pipelines for businesses, track leads, and handle authentication.

## System Architecture

```mermaid
graph TB
    A[React Frontend] --> B[Express Backend]
    B --> C[MongoDB Database]
    B --> D[Nodemailer Service]
    A --> E[Authentication Flow]
    B --> F[API Endpoints]
    F --> G[Pipeline Management]
    F --> H[User Management]
    G --> I[Leads Tracking]
```

## Backend Structure

### Components
- **Server.js**: Main entry point, sets up Express app, middleware, database connection, and routes.
- **Models**: Mongoose schemas for User and Pipeline.
- **Routes**: API endpoints for authentication and pipelines.
- **Middleware**: Authentication middleware using JWT.
- **Services**: Email service using Nodemailer for notifications and welcome emails.

### Database Schemas

#### User Schema
- name: String (required, trimmed)
- email: String (required, unique, lowercase, trimmed)
- password: String (required, minlength 6)
- createdAt: Date (default now)

Pre-save hook for password hashing.

#### Pipeline Schema
- recruiterId: ObjectId (ref User, required)
- businessName: String (required, trimmed)
- email: String (lowercase, trimmed)
- phone: String (trimmed)
- socialHandles: Object (facebook, instagram, twitter, linkedin, tiktok, other)
- status: String (enum: new, contacted, qualified, proposal_sent, negotiation, closed, lost; default new)
- notes: String (default '')
- createdAt: Date (default now)
- updatedAt: Date (default now)

**Validation**: Business name required. At least one contact detail (email, phone, or any social handle) required.

### API Endpoints

#### Authentication
- POST /api/auth/signup: Register new user (name, email, password) -> token, user
- POST /api/auth/login: Login (email, password) -> token, user
- GET /api/auth/me: Get current user info (auth required)

#### Pipelines
- POST /api/pipelines: Create new pipeline (businessName, email?, phone?, socialHandles?, notes?) -> pipeline
- GET /api/pipelines: Get all pipelines for user -> [pipelines]
- GET /api/pipelines/:id: Get specific pipeline -> pipeline
- PUT /api/pipelines/:id: Update pipeline (status?, notes?, businessName?, email?, phone?, socialHandles?) -> pipeline
- DELETE /api/pipelines/:id: Delete pipeline
- GET /api/pipelines/stats/summary: Get pipeline stats (total, by status)

#### Health Check
- GET /api/health: Backend status

## Frontend Architecture

### Structure
- **Components**: Reusable UI components (forms, tables, modals)
- **Pages**: Main views (Dashboard, Leads, PipelineCreate, PipelineEdit, Login, Signup)
- **Utils**: Helper functions (API calls, validation)
- **Styles**: CSS or styled-components for styling

### Key Components
- AuthProvider: Context for authentication state
- PipelineForm: Form for creating/editing pipelines
- PipelineList: Table/list of pipelines
- Dashboard: Overview with stats and recent pipelines
- LeadsPage: Filtered view of pipelines by status

### User Flows

#### Authentication Flow
1. User visits site
2. If not logged in, redirected to login
3. Login/Signup forms
4. On success, store token, redirect to dashboard

#### Pipeline Creation
1. User clicks "Create Pipeline"
2. Fill form: business name (required), at least one contact (email/phone/social)
3. Submit -> API call -> success message, redirect to list

#### Pipeline Management
1. View list of pipelines
2. Click to view/edit
3. Update status, notes, contacts
4. Save changes

#### Leads Page
1. Filter pipelines by status (e.g., new, contacted)
2. View leads, update status

#### Dashboard
1. Show stats: total pipelines, by status
2. Recent pipelines
3. Quick actions: create new, view leads

## Required Updates
- Update pipeline creation validation to check for at least one contact detail including social handles.
- Implement frontend with React, including routing, forms, and API integration.

## Technologies
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt, Nodemailer
- Frontend: React, Axios (for API), React Router
- Deployment: To be determined (e.g., Heroku for backend, Netlify for frontend)