export interface Card {
  id: string;
  title: string;
  description?: string;
  position: number;
  listId: string;
  createdAt: string;
  dueDate?: string;
}

export interface List {
  id: string;
  name: string;
  position: number;
  boardId: string;
  cardIds: string[];
}

export interface Board {
  id: string;
  name: string;
  description?: string;
  position: number;
  listIds: string[];
  createdAt: string;
}

export interface BoardState {
  boards: Record<string, Board>;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  activeBoardId: string | null;
}

export interface BoardActions {
  createBoard: (name: string, description?: string) => Board;
  updateBoard: (id: string, updates: Partial<Omit<Board, 'id'>>) => void;
  deleteBoard: (id: string) => void;
  setActiveBoard: (id: string | null) => void;

  createList: (boardId: string, name: string) => List;
  updateList: (id: string, updates: Partial<Omit<List, 'id'>>) => void;
  deleteList: (id: string) => void;
  moveList: (listId: string, newPosition: number) => void;

  createCard: (listId: string, title: string, description?: string) => Card;
  updateCard: (id: string, updates: Partial<Omit<Card, 'id'>>) => void;
  deleteCard: (id: string) => void;
  moveCard: (cardId: string, targetListId: string, newPosition: number) => void;

  clearAll: () => void;
}

export type BoardStore = BoardState & BoardActions;
