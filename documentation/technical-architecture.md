# TMPay Technical Architecture

This document provides an in-depth overview of the technical architecture of the TMPay Transaction Manager system.

## System Architecture

TMPay is built on a modern, scalable architecture using TypeScript for both frontend and backend development. The system follows a client-server model with a RESTful API communication layer.

### High-Level Architecture Diagram

```
+----------------+      +-----------------+      +-------------------+
|                |      |                 |      |                   |
|  React Client  +------+  Express API    +------+  PostgreSQL       |
|  (TypeScript)  |      |  (TypeScript)   |      |  Database         |
|                |      |                 |      |                   |
+----------------+      +-----------------+      +-------------------+
                               |
                               |
                       +-------+-------+
                       |               |
                       |  Casino API   |
                       |  Integration  |
                       |               |
                       +---------------+
```

## Frontend Architecture

The frontend is built using React with TypeScript, providing a type-safe and robust user interface.

### Key Technologies

- **React**: For building the user interface components
- **TypeScript**: For type-safe code
- **TanStack Query**: For data fetching, caching, and state management
- **Tailwind CSS**: For styling and responsive design
- **Shadcn UI**: For consistent and accessible UI components
- **React Hook Form**: For form validation and handling
- **Wouter**: For lightweight client-side routing

### Component Structure

The frontend is organized into the following structure:

```
client/
├── src/
│   ├── assets/            # Static assets like images and icons
│   ├── components/
│   │   ├── banking/       # Banking-related components
│   │   ├── transactions/  # Transaction-related components
│   │   ├── ui/            # Reusable UI components
│   │   └── ...
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions and helpers
│   ├── pages/             # Page components for routing
│   ├── App.tsx            # Main application component
│   ├── index.css          # Global CSS
│   └── main.tsx           # Application entry point
└── index.html             # HTML template
```

## Backend Architecture

The backend is built with Node.js and Express, using TypeScript for type safety.

### Key Technologies

- **Node.js**: Runtime environment
- **Express**: Web server framework
- **TypeScript**: For type-safe code
- **Drizzle ORM**: For database access with type safety
- **PostgreSQL**: Primary database
- **Passport.js**: For authentication
- **Multer**: For file uploads

### API Structure

The backend follows a modular structure:

```
server/
├── auth.ts                # Authentication logic
├── casino-api.ts          # Integration with casino platform
├── db.ts                  # Database connection
├── hierarchy-utils.ts     # Organizational hierarchy utilities
├── index.ts               # Server entry point
├── routes.ts              # API routes
├── storage.ts             # Data access layer
├── upload-handler.ts      # File upload processing
└── vite.ts                # Vite development server integration
```

### Database Schema

The database schema is defined in `shared/schema.ts` using Drizzle ORM. Key entities include:

- Users
- Transactions
- Bank Accounts
- Rebates
- Shifts

## Shared Code

Code shared between frontend and backend:

```
shared/
├── schema.ts              # Database schema definitions
├── filipino-translations.ts # Localization
├── ph-payment-methods.ts  # Philippine payment methods
└── philippine-config.ts   # Market-specific configuration
```

## Authentication Flow

TMPay uses a session-based authentication system:

1. User submits credentials (username/password)
2. Server validates credentials against stored hash
3. If valid, session is created and user is authenticated
4. Session cookie is sent to the client
5. Subsequent requests include the session cookie for authentication

## Transaction Processing Flow

1. User initiates transaction (deposit or withdrawal)
2. Transaction details are validated
3. Rebate calculations are performed
4. Transaction is sent to casino API
5. Transaction is recorded in database
6. Receipt uploads are processed (if applicable)
7. Notifications are sent to relevant parties

## Deployment Architecture

TMPay can be deployed in various configurations:

### Standard Deployment

```
+----------------+      +-----------------+      +-------------------+
|                |      |                 |      |                   |
|  React Client  +------+  Express API    +------+  PostgreSQL       |
|  Static Files  |      |  Node.js        |      |  Database         |
|                |      |                 |      |                   |
+----------------+      +-----------------+      +-------------------+
```

### Scalable Deployment

```
+----------------+      +------------------+      +-------------------+
|                |      |                  |      |                   |
|  React Client  +------+  Load Balancer   +------+  API Cluster      |
|  CDN           |      |                  |      |                   |
|                |      +------------------+      +-------------------+
                                                          |
                                                          |
                                                  +-------+-------+
                                                  |               |
                                                  |  Database     |
                                                  |  Cluster      |
                                                  |               |
                                                  +---------------+
```

## Security Architecture

TMPay implements multiple layers of security:

1. **Authentication**: Session-based authentication with secure password hashing
2. **Authorization**: Role-based access control for different user types
3. **Input Validation**: Strict validation of all input data
4. **SQL Injection Prevention**: ORM-based queries prevent SQL injection
5. **CSRF Protection**: Token-based CSRF protection
6. **XSS Prevention**: Content Security Policy and output escaping
7. **Rate Limiting**: API rate limiting to prevent abuse
8. **Secure File Uploads**: Validation and sanitization of uploaded files

## Monitoring and Logging

The system includes comprehensive monitoring and logging:

1. Server-side logging of all API requests and errors
2. Transaction audit logs
3. User activity tracking
4. Performance metrics
5. Error reporting and alerting

## Development Workflow

TMPay follows a structured development workflow:

1. Type-safe schema definitions in `shared/schema.ts`
2. Storage interface implementation in `server/storage.ts`
3. API implementation in `server/routes.ts`
4. Frontend components and pages in `client/src`
5. Integration testing and deployment