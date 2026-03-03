# Trello Clone

A Trello-like kanban board application with PostgreSQL database.

## Database Schema

### Entity Relationships

```
┌─────────────┐
│    Users    │
│─────────────│
│ id (UUID)   │
│ email       │
│ password    │
│ name        │
└──────┬──────┘
       │
       │ 1:N (owns boards, assigned to cards)
       │
┌──────▼──────┐
│   Boards    │
│─────────────│
│ id (UUID)   │
│ user_id(FK) │
│ name        │
│ description │
│ position    │
└──────┬──────┘
       │
       │ 1:N (contains lists)
       │
┌──────▼──────┐
│   Lists     │
│─────────────│
│ id (UUID)   │
│ board_id(FK)│
│ name        │
│ position    │
└──────┬──────┘
       │
       │ 1:N (contains cards)
       │
┌──────▼──────┐
│   Cards     │
│─────────────│
│ id (UUID)   │
│ list_id(FK) │
│ user_id(FK) │
│ title       │
│ description │
│ position    │
│ due_date    │
└─────────────┘
```

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 12+

### Installation

```bash
npm install
```

### Configuration

Copy the example environment file and configure your database:

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```
DATABASE_URL=postgres://username:password@localhost:5432/trello_clone
```

### Database Setup

Run migrations to create tables:

```bash
npm run db:migrate
```

Seed initial data (optional):

```bash
npm run db:seed
```

Rollback migrations if needed:

```bash
npm run db:rollback
```

### Testing Database Connection

```bash
npm run db:test
```

## Key Features

- **UUID Primary Keys**: All tables use UUID for scalability
- **DECIMAL Position Fields**: Supports drag-and-drop ordering with midpoint insertions
- **CASCADE Deletes**: Board deletion removes all child lists and cards
- **SET NULL Assignments**: Card assignments are preserved when users are deleted
- **Composite Indexes**: Optimized for sorted queries on position fields
- **JWT Authentication**: Secure authentication with access and refresh tokens

## Authentication API

### Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login with email/password | No |
| POST | `/api/auth/refresh` | Get new access token | No |
| POST | `/api/auth/logout` | Logout (invalidate tokens) | Yes |

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123", "name": "John Doe"}'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "user@example.com", "name": "John Doe" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "eyJ..."}'
```

### Protected Routes

Include the access token in the Authorization header:

```bash
curl http://localhost:3000/api/protected-route \
  -H "Authorization: Bearer eyJ..."
```

### Environment Variables

Add these to your `.env` file:

```
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

## Project Structure

```
├── app/
│   └── models/
│       ├── index.js      # Model associations
│       ├── user.js       # User model
│       ├── board.js      # Board model
│       ├── list.js       # List model
│       └── card.js       # Card model
├── database/
│   ├── config.js         # Sequelize configuration
│   ├── knexfile.js       # Knex configuration
│   ├── migrations/       # Database migrations
│   └── seeds/            # Seed data
├── scripts/
│   └── test-db-connection.js
├── .env.example
└── package.json
```
