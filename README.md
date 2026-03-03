# Trello Clone - Kanban Board Application

A fully functional Kanban board application built with React 18, TypeScript, and modern web technologies.

## Features

- **Create, edit, and delete lists** - Organize your work into columns
- **Create, edit, and delete cards** - Track individual tasks
- **Drag-and-drop** - Move cards between lists and reorder within lists
- **Persistent storage** - All data is saved to localStorage automatically
- **Responsive design** - Works on desktop and mobile devices

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **dnd-kit** - Drag and drop functionality
- **Zustand** - State management with immer middleware
- **Vitest** - Unit testing
- **Playwright** - E2E testing

## Getting Started

### Prerequisites

- Node.js 18+ or Bun

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run unit tests
npm test

# Run E2E tests
npm run test:e2e
```

## Project Structure

```
src/
├── components/      # React components
│   ├── Board.tsx    # Main board container with DnD context
│   ├── List.tsx     # List/column component
│   ├── Card.tsx     # Card component
│   └── AddList.tsx  # Add new list button
├── store/           # Zustand store
│   └── boardStore.ts
├── types/           # TypeScript interfaces
│   └── index.ts
├── utils/           # Utility functions
│   └── storage.ts
└── test/            # Test setup
    └── setup.ts
```

## License

MIT
