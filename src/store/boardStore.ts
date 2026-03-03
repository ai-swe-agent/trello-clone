import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuid } from 'uuid';
import type { BoardState } from '../types';

export const useBoardStore = create<BoardState>()(
  persist(
    immer((set) => ({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},

      addList: (title: string) =>
        set((draft) => {
          const id = uuid();
          draft.lists[id] = {
            id,
            title,
            boardId: draft.board.id,
            position: draft.listIds.length,
          };
          draft.listIds.push(id);
          draft.cardIdsByList[id] = [];
        }),

      deleteList: (id: string) =>
        set((draft) => {
          const cardIds = draft.cardIdsByList[id] || [];
          cardIds.forEach((cardId) => delete draft.cards[cardId]);
          delete draft.cardIdsByList[id];
          delete draft.lists[id];
          draft.listIds = draft.listIds.filter((listId) => listId !== id);
        }),

      updateListTitle: (id: string, title: string) =>
        set((draft) => {
          if (draft.lists[id]) {
            draft.lists[id].title = title;
          }
        }),

      moveList: (activeId: string, overId: string) =>
        set((draft) => {
          const oldIndex = draft.listIds.indexOf(activeId);
          const newIndex = draft.listIds.indexOf(overId);
          if (oldIndex !== -1 && newIndex !== -1) {
            draft.listIds.splice(oldIndex, 1);
            draft.listIds.splice(newIndex, 0, activeId);
            draft.listIds.forEach((listId, index) => {
              draft.lists[listId].position = index;
            });
          }
        }),

      addCard: (listId: string, title: string) =>
        set((draft) => {
          const id = uuid();
          draft.cards[id] = {
            id,
            title,
            listId,
            position: (draft.cardIdsByList[listId] || []).length,
            createdAt: new Date().toISOString(),
          };
          if (!draft.cardIdsByList[listId]) {
            draft.cardIdsByList[listId] = [];
          }
          draft.cardIdsByList[listId].push(id);
        }),

      deleteCard: (id: string) =>
        set((draft) => {
          const card = draft.cards[id];
          if (!card) return;
          draft.cardIdsByList[card.listId] = draft.cardIdsByList[
            card.listId
          ].filter((cardId) => cardId !== id);
          delete draft.cards[id];
        }),

      updateCardTitle: (id: string, title: string) =>
        set((draft) => {
          if (draft.cards[id]) {
            draft.cards[id].title = title;
          }
        }),

      moveCard: (cardId: string, targetListId: string, targetIndex: number) =>
        set((draft) => {
          const card = draft.cards[cardId];
          if (!card) return;

          const sourceListId = card.listId;

          draft.cardIdsByList[sourceListId] = draft.cardIdsByList[
            sourceListId
          ].filter((id) => id !== cardId);

          if (!draft.cardIdsByList[targetListId]) {
            draft.cardIdsByList[targetListId] = [];
          }

          draft.cardIdsByList[targetListId].splice(targetIndex, 0, cardId);
          card.listId = targetListId;

          draft.cardIdsByList[targetListId].forEach((id, index) => {
            draft.cards[id].position = index;
          });
          draft.cardIdsByList[sourceListId].forEach((id, index) => {
            draft.cards[id].position = index;
          });
        }),
    })),
    {
      name: 'trello-clone-storage',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({
        board: state.board,
        lists: state.lists,
        cards: state.cards,
        listIds: state.listIds,
        cardIdsByList: state.cardIdsByList,
      }),
    }
  )
);
