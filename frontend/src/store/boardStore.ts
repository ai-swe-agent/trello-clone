import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { BoardStore, Board, List, Card } from '../types';

const STORAGE_KEY = 'trello-clone-storage';

export const useBoardStore = create<BoardStore>()(
  persist(
    (set, get) => ({
      boards: {},
      lists: {},
      cards: {},
      activeBoardId: null,

      createBoard: (name: string, description?: string): Board => {
        const id = uuidv4();
        const board: Board = {
          id,
          name,
          description,
          position: Object.keys(get().boards).length,
          listIds: [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          boards: { ...state.boards, [id]: board },
          activeBoardId: state.activeBoardId ?? id,
        }));
        return board;
      },

      updateBoard: (id: string, updates: Partial<Omit<Board, 'id'>>) => {
        set((state) => {
          const board = state.boards[id];
          if (!board) return state;
          return {
            boards: { ...state.boards, [id]: { ...board, ...updates } },
          };
        });
      },

      deleteBoard: (id: string) => {
        set((state) => {
          const board = state.boards[id];
          if (!board) return state;

          const newBoards = { ...state.boards };
          delete newBoards[id];

          const newLists = { ...state.lists };
          const newCards = { ...state.cards };

          board.listIds.forEach((listId) => {
            const list = state.lists[listId];
            if (list) {
              list.cardIds.forEach((cardId) => {
                delete newCards[cardId];
              });
              delete newLists[listId];
            }
          });

          const newActiveBoardId =
            state.activeBoardId === id
              ? Object.keys(newBoards)[0] ?? null
              : state.activeBoardId;

          return {
            boards: newBoards,
            lists: newLists,
            cards: newCards,
            activeBoardId: newActiveBoardId,
          };
        });
      },

      setActiveBoard: (id: string | null) => {
        set({ activeBoardId: id });
      },

      createList: (boardId: string, name: string): List => {
        const id = uuidv4();
        const board = get().boards[boardId];
        if (!board) throw new Error('Board not found');

        const list: List = {
          id,
          name,
          position: board.listIds.length,
          boardId,
          cardIds: [],
        };

        set((state) => ({
          lists: { ...state.lists, [id]: list },
          boards: {
            ...state.boards,
            [boardId]: {
              ...state.boards[boardId],
              listIds: [...state.boards[boardId].listIds, id],
            },
          },
        }));
        return list;
      },

      updateList: (id: string, updates: Partial<Omit<List, 'id'>>) => {
        set((state) => {
          const list = state.lists[id];
          if (!list) return state;
          return {
            lists: { ...state.lists, [id]: { ...list, ...updates } },
          };
        });
      },

      deleteList: (id: string) => {
        set((state) => {
          const list = state.lists[id];
          if (!list) return state;

          const newLists = { ...state.lists };
          delete newLists[id];

          const newCards = { ...state.cards };
          list.cardIds.forEach((cardId) => {
            delete newCards[cardId];
          });

          const board = state.boards[list.boardId];
          const newBoards = board
            ? {
                ...state.boards,
                [list.boardId]: {
                  ...board,
                  listIds: board.listIds.filter((lid) => lid !== id),
                },
              }
            : state.boards;

          return { lists: newLists, cards: newCards, boards: newBoards };
        });
      },

      moveList: (listId: string, newPosition: number) => {
        set((state) => {
          const list = state.lists[listId];
          if (!list) return state;

          const board = state.boards[list.boardId];
          if (!board) return state;

          const listIds = [...board.listIds];
          const oldIndex = listIds.indexOf(listId);
          if (oldIndex === -1) return state;

          listIds.splice(oldIndex, 1);
          listIds.splice(newPosition, 0, listId);

          const newLists = { ...state.lists };
          listIds.forEach((lid, index) => {
            if (newLists[lid]) {
              newLists[lid] = { ...newLists[lid], position: index };
            }
          });

          return {
            boards: {
              ...state.boards,
              [list.boardId]: { ...board, listIds },
            },
            lists: newLists,
          };
        });
      },

      createCard: (listId: string, title: string, description?: string): Card => {
        const id = uuidv4();
        const list = get().lists[listId];
        if (!list) throw new Error('List not found');

        const card: Card = {
          id,
          title,
          description,
          position: list.cardIds.length,
          listId,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          cards: { ...state.cards, [id]: card },
          lists: {
            ...state.lists,
            [listId]: {
              ...state.lists[listId],
              cardIds: [...state.lists[listId].cardIds, id],
            },
          },
        }));
        return card;
      },

      updateCard: (id: string, updates: Partial<Omit<Card, 'id'>>) => {
        set((state) => {
          const card = state.cards[id];
          if (!card) return state;
          return {
            cards: { ...state.cards, [id]: { ...card, ...updates } },
          };
        });
      },

      deleteCard: (id: string) => {
        set((state) => {
          const card = state.cards[id];
          if (!card) return state;

          const newCards = { ...state.cards };
          delete newCards[id];

          const list = state.lists[card.listId];
          const newLists = list
            ? {
                ...state.lists,
                [card.listId]: {
                  ...list,
                  cardIds: list.cardIds.filter((cid) => cid !== id),
                },
              }
            : state.lists;

          return { cards: newCards, lists: newLists };
        });
      },

      moveCard: (cardId: string, targetListId: string, newPosition: number) => {
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;

          const sourceList = state.lists[card.listId];
          const targetList = state.lists[targetListId];
          if (!sourceList || !targetList) return state;

          const sourceCardIds = sourceList.cardIds.filter((id) => id !== cardId);
          const targetCardIds =
            card.listId === targetListId
              ? sourceCardIds
              : [...targetList.cardIds];

          targetCardIds.splice(newPosition, 0, cardId);

          const newCards = { ...state.cards };
          newCards[cardId] = { ...card, listId: targetListId, position: newPosition };

          targetCardIds.forEach((cid, index) => {
            if (newCards[cid]) {
              newCards[cid] = { ...newCards[cid], position: index };
            }
          });

          if (card.listId !== targetListId) {
            sourceCardIds.forEach((cid, index) => {
              if (newCards[cid]) {
                newCards[cid] = { ...newCards[cid], position: index };
              }
            });
          }

          const newLists = { ...state.lists };
          newLists[sourceList.id] = { ...sourceList, cardIds: sourceCardIds };
          newLists[targetList.id] = { ...targetList, cardIds: targetCardIds };

          return { cards: newCards, lists: newLists };
        });
      },

      clearAll: () => {
        set({ boards: {}, lists: {}, cards: {}, activeBoardId: null });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
