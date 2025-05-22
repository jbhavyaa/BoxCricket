# Cricket Scoring Application

## Overview

This is a full-stack cricket scoring application built with React, Express.js, and PostgreSQL. The application allows users to create cricket matches, manage teams and players, and record live scoring data ball-by-ball. It features a modern UI built with shadcn/ui components and provides comprehensive match management capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite for fast development and optimized builds
- **UI Components**: Radix UI primitives with custom styling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js 20
- **API Design**: RESTful API with JSON responses
- **Error Handling**: Centralized error middleware
- **Logging**: Custom request/response logging middleware

### Data Storage Solutions
- **Database**: PostgreSQL 16
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations
- **Connection**: Neon serverless PostgreSQL driver
- **Session Storage**: PostgreSQL-based session storage with connect-pg-simple

## Key Components

### Database Schema
The application uses five main tables:
1. **matches**: Core match information (teams, status, results)
2. **players**: Player roster for each match
3. **innings**: Innings-level scoring data
4. **balls**: Ball-by-ball scoring records
5. **playerStats**: Individual player performance statistics

### API Routes
- **Match Management**: CRUD operations for matches
- **Player Management**: Add and retrieve players by match
- **Innings Tracking**: Create and update innings data
- **Ball Recording**: Record individual ball events
- **Statistics**: Player performance tracking

### Frontend Components
- **MatchSetup**: Initial match configuration with team and player setup
- **LiveScoring**: Real-time ball-by-ball scoring interface
- **ScorecardTabs**: Comprehensive match statistics and scorecards
- **WicketModal**: Wicket recording with dismissal details

### Cricket-Specific Features
- Ball-by-ball scoring with runs, wickets, and extras
- Over management with proper cricket rules
- Player statistics (batting and bowling)
- Run rate and strike rate calculations
- Wicket type recording (bowled, caught, LBW, etc.)
- Extras handling (wides, no-balls, byes, leg-byes)

## Data Flow

1. **Match Creation**: Users set up teams and players through the MatchSetup component
2. **Database Initialization**: Match, player, and initial innings records are created
3. **Live Scoring**: Ball-by-ball data is recorded and immediately reflected in the UI
4. **Real-time Updates**: TanStack Query provides optimistic updates and cache management
5. **Statistics Calculation**: Player and match statistics are computed on-demand
6. **Scorecard Display**: Comprehensive match data is presented in tabbed interface

## External Dependencies

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **wouter**: Lightweight routing library
- **class-variance-authority**: Component variant management
- **tailwindcss**: Utility-first CSS framework
- **date-fns**: Date manipulation utilities

### Backend Dependencies
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **express**: Web application framework
- **connect-pg-simple**: PostgreSQL session store
- **drizzle-zod**: Schema validation integration

### Development Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Fast build tool with HMR
- **esbuild**: Fast JavaScript bundler for production
- **tsx**: TypeScript execution for development

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js modules with TypeScript execution via tsx
- **Database**: PostgreSQL 16 module in Replit
- **Hot Reload**: Vite dev server with Express middleware integration
- **Port Configuration**: Application runs on port 5000

### Production Build
- **Frontend**: Vite builds optimized static assets
- **Backend**: esbuild bundles server code with external dependencies
- **Deployment Target**: Autoscale deployment on Replit
- **Static Assets**: Served from dist/public directory

### Environment Configuration
- **Database URL**: Required environment variable for PostgreSQL connection
- **Build Process**: Separate build commands for frontend and backend
- **Start Process**: Production server serves both API and static files

The application follows a monorepo structure with shared TypeScript types and schemas, enabling type safety across the entire stack while maintaining clear separation between client and server concerns.