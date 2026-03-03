# Trello Clone

A Trello-like kanban board application with PostgreSQL database.

## Database Schema

### Entity Relationships

```
┌───────────────┐                 ┌─────────────────┐
│    Users      │                 │  BoardMembers   │
│───────────────│                 │─────────────────│
│ id (UUID)     │◄───────────────►│ id (UUID)       │
│ email         │   N:M (via      │ board_id (FK)   │
│ password      │ BoardMembers)   │ user_id (FK)    │
│ name          │                 │ role            │
│ avatar_url    │                 │ invited_at      │
└──────┬────────┘                 │ joined_at       │
       │                          └────────┬────────┘
       │ 1:N (owns boards)                 │
       │                                   │
┌──────▼────────┐                          │
│    Boards     │◄─────────────────────────┘
│───────────────│
│ id (UUID)     │
│ user_id (FK)  │ (owner)
│ name          │
│ description   │
│ position      │
│ visibility    │ (private/workspace/public)
│ is_archived   │
│ background_*  │
└──────┬────────┘
       │
       │ 1:N (contains lists)
       │
┌──────▼────────┐
│    Lists      │
│───────────────│
│ id (UUID)     │
│ board_id (FK) │
│ name          │
│ position      │
│ is_archived   │
└──────┬────────┘
       │
       │ 1:N (contains cards)
       │
┌──────▼────────┐
│    Cards      │
│───────────────│
│ id (UUID)     │
│ list_id (FK)  │
│ user_id (FK)  │ (assignee)
│ title         │
│ description   │
│ position      │
│ due_date      │
│ is_archived   │
│ cover_image   │
└───────────────┘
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
- **CASCADE Deletes**: Board deletion removes all child lists, cards, and memberships
- **SET NULL Assignments**: Card assignments are preserved when users are deleted
- **Composite Indexes**: Optimized for sorted queries on position fields
- **Board Collaboration**: Multi-user boards with role-based access (admin/member/observer)
- **Soft Archive**: Boards, lists, and cards can be archived without deletion
- **Board Visibility**: Private, workspace, or public board access control
- **Visual Customization**: Board backgrounds and card cover images

## Project Structure

```
├── app/
│   └── models/
│       ├── index.js          # Model associations
│       ├── user.js           # User model
│       ├── board.js          # Board model
│       ├── board-member.js   # Board member model
│       ├── list.js           # List model
│       └── card.js           # Card model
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
