# Overview

This is a full-stack installment tracking application built with React (Vite) on the frontend and Express.js on the backend. The application helps users manage and track their installment payments across different banks and services. It features a comprehensive dashboard with payment tracking, progress visualization, insights, and CRUD operations for installment management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Component Structure**: Modular component architecture with dedicated UI component library

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with ES modules
- **Development Server**: Custom Vite integration for hot reloading in development
- **API Design**: RESTful API with structured error handling
- **Request Logging**: Custom middleware for API request logging and performance monitoring

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Development Storage**: In-memory storage implementation with sample data for development
- **Data Validation**: Zod schemas for runtime type checking and validation

## Authentication and Authorization
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **Security**: Currently implements basic session handling (authentication features can be extended)

## Key Features and Design Patterns
- **Shared Schema**: Common TypeScript types and Zod schemas shared between frontend and backend
- **Responsive Design**: Mobile-first design with adaptive layouts
- **Progressive Enhancement**: Works across different screen sizes with mobile menu support
- **Real-time Updates**: Optimistic updates with React Query for smooth user experience
- **Data Visualization**: Progress bars, charts, and financial metrics dashboard
- **Bulk Operations**: Multi-select functionality for batch operations on installments
- **Form Validation**: Client and server-side validation using Zod schemas
- **Error Handling**: Comprehensive error boundaries and user feedback

# External Dependencies

## Database and ORM
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express

## UI and Styling
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **shadcn/ui**: Pre-built component library
- **class-variance-authority**: Utility for managing CSS class variants

## Development and Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment integration with runtime error overlay

## Third-party Services
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Wouter**: Lightweight routing library
- **date-fns**: Date manipulation utilities