export interface Card {
  id: string;
  title: string;
  listId: string;
  position: number;
  createdAt: string;
}

export interface List {
  id: string;
  title: string;
  boardId: string;
  position: number;
}

export interface Board {
  id: string;
  title: string;
}

export interface BoardState {
  board: Board;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  listIds: string[];
  cardIdsByList: Record<string, string[]>;
  addList: (title: string) => void;
  deleteList: (id: string) => void;
  updateListTitle: (id: string, title: string) => void;
  moveList: (activeId: string, overId: string) => void;
  addCard: (listId: string, title: string) => void;
  deleteCard: (id: string) => void;
  updateCardTitle: (id: string, title: string) => void;
  moveCard: (cardId: string, targetListId: string, targetIndex: number) => void;
}
