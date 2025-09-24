# Overview

This is a full-stack Exam Result Management System (ERMS) built with React, Express, and PostgreSQL. The application handles exam management, student enrollment, grading, and result publishing for educational institutions. It supports multiple user roles including administrators, teachers, class incharges, and students, each with specific permissions and dashboards.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with role-based protected routes
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **Forms**: React Hook Form with Zod schema validation
- **Theme System**: Custom theme provider supporting light/dark modes with CSS custom properties

## Backend Architecture
- **Framework**: Express.js with TypeScript running in ESM mode
- **Authentication**: Passport.js with local strategy using session-based authentication
- **Session Storage**: PostgreSQL session store with connect-pg-simple
- **Password Security**: Node.js crypto module with scrypt for password hashing
- **API Design**: RESTful endpoints with role-based authorization middleware
- **Error Handling**: Centralized error handling with structured error responses

## Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Migration System**: Drizzle Kit for schema migrations and database management
- **Schema Design**: Normalized relational structure with entities for users, teachers, students, classes, subjects, exams, and results
- **Relationships**: Foreign key constraints maintaining referential integrity across entities

## Authentication & Authorization
- **Session Management**: Express sessions with PostgreSQL storage and configurable security settings
- **Role-Based Access**: Four-tier role system (admin, teacher, class_incharge, student) with middleware guards
- **Password Security**: Salted hash storage using Node.js scrypt with timing-safe comparison
- **Route Protection**: Frontend route guards and backend middleware for API endpoint protection

## External Dependencies

- **Database**: PostgreSQL via Neon serverless with connection pooling
- **UI Components**: Radix UI primitives for accessibility-compliant components
- **Styling**: Tailwind CSS with custom design system variables
- **Build Tools**: Vite for development server and build optimization
- **Type Safety**: TypeScript throughout the stack with strict type checking
- **Schema Validation**: Zod for runtime type validation and form schemas