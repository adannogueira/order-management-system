# Order Management System API

Backend API for order management system with Node.js, TypeScript, Express, Zod, Kysely, Biome, and DDD architecture.

## Features

- **TypeScript** + **Express 5** - Type-safe web framework
- **Zod** - Schema validation with auto-generated OpenAPI/Swagger docs
- **Kysely** - Type-safe SQL query builder for PostgreSQL
- **JWT Authentication** - Secure token-based auth
- **Security** - Helmet, CORS, rate limiting
- **DDD Architecture** - Domain/Application/Infrastructure/Presentation layers
- **Testing** - Vitest with unit and integration test configs
- **Git Hooks** - Husky pre-commit (lint/format) and pre-push (tests)
- **Logging** - Winston structured logging
- **Biome** - Fast linting and formatting

## Quick Start

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.example .env

# Start database and app with Docker Compose
docker-compose up -d

API runs at `http://localhost:3000` | Docs at `http://localhost:3000/api-docs`

## Scripts

```bash
pnpm run dev              # Start dev server with hot reload
pnpm run build            # Build for production
pnpm start                # Start production server
pnpm run lint:fix         # Lint and fix issues
pnpm run format           # Format code
pnpm run test:unit        # Run unit tests (*.spec.ts)
pnpm run test:integration # Run integration tests (*.test.ts)
pnpm run db:migrate       # Run database migrations
```

## API Documentation

- **Swagger UI**: `http://localhost:3000/api-docs`

## Testing

**Unit Tests** (domain logic):
```bash
pnpm run test:unit
```

**Integration Tests** (API endpoints):
```bash
pnpm run test:integration
```

Integration tests use `.env.test`.

## Git Hooks

- **pre-commit**: Runs lint:fix and format on staged files
- **pre-push**: Runs unit and integration tests before pushing

## Environment Variables

Create `.env` for development:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/app_db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
LOG_LEVEL=info
PORT=3000
NODE_ENV=development
```

## Security Features

- Helmet for security headers
- CORS with environment-aware origin checking
- Rate limiting (general + auth-specific)
- JWT token authentication
