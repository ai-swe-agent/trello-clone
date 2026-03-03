import { describe, it, expect, beforeEach } from 'vitest';
import { useBoardStore } from './boardStore';

describe('boardStore', () => {
  beforeEach(() => {
    useBoardStore.getState().clearAll();
  });

  describe('boards', () => {
    it('creates a board with correct properties', () => {
      const board = useBoardStore.getState().createBoard('Test Board', 'Description');

      expect(board.name).toBe('Test Board');
      expect(board.description).toBe('Description');
      expect(board.listIds).toEqual([]);
      expect(board.id).toBeDefined();
    });

    it('sets first created board as active', () => {
      const board = useBoardStore.getState().createBoard('First Board');

      expect(useBoardStore.getState().activeBoardId).toBe(board.id);
    });

    it('updates board properties', () => {
      const board = useBoardStore.getState().createBoard('Original');
      useBoardStore.getState().updateBoard(board.id, { name: 'Updated' });

      expect(useBoardStore.getState().boards[board.id].name).toBe('Updated');
    });

    it('deletes board and associated lists and cards', () => {
      const board = useBoardStore.getState().createBoard('Test');
      const list = useBoardStore.getState().createList(board.id, 'List 1');
      useBoardStore.getState().createCard(list.id, 'Card 1');

      useBoardStore.getState().deleteBoard(board.id);

      expect(useBoardStore.getState().boards[board.id]).toBeUndefined();
      expect(useBoardStore.getState().lists[list.id]).toBeUndefined();
      expect(Object.keys(useBoardStore.getState().cards)).toHaveLength(0);
    });
  });

  describe('lists', () => {
    it('creates a list in a board', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list = useBoardStore.getState().createList(board.id, 'List 1');

      expect(list.name).toBe('List 1');
      expect(list.boardId).toBe(board.id);
      expect(useBoardStore.getState().boards[board.id].listIds).toContain(list.id);
    });

    it('moves list to new position', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list1 = useBoardStore.getState().createList(board.id, 'List 1');
      const list2 = useBoardStore.getState().createList(board.id, 'List 2');
      const list3 = useBoardStore.getState().createList(board.id, 'List 3');

      useBoardStore.getState().moveList(list1.id, 2);

      const listIds = useBoardStore.getState().boards[board.id].listIds;
      expect(listIds).toEqual([list2.id, list3.id, list1.id]);
    });

    it('deletes list and its cards', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list = useBoardStore.getState().createList(board.id, 'List');
      const card = useBoardStore.getState().createCard(list.id, 'Card');

      useBoardStore.getState().deleteList(list.id);

      expect(useBoardStore.getState().lists[list.id]).toBeUndefined();
      expect(useBoardStore.getState().cards[card.id]).toBeUndefined();
      expect(useBoardStore.getState().boards[board.id].listIds).not.toContain(list.id);
    });
  });

  describe('cards', () => {
    it('creates a card in a list', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list = useBoardStore.getState().createList(board.id, 'List');
      const card = useBoardStore.getState().createCard(list.id, 'Card 1', 'Description');

      expect(card.title).toBe('Card 1');
      expect(card.description).toBe('Description');
      expect(card.listId).toBe(list.id);
      expect(useBoardStore.getState().lists[list.id].cardIds).toContain(card.id);
    });

    it('moves card between lists', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list1 = useBoardStore.getState().createList(board.id, 'List 1');
      const list2 = useBoardStore.getState().createList(board.id, 'List 2');
      const card = useBoardStore.getState().createCard(list1.id, 'Card');

      useBoardStore.getState().moveCard(card.id, list2.id, 0);

      expect(useBoardStore.getState().cards[card.id].listId).toBe(list2.id);
      expect(useBoardStore.getState().lists[list1.id].cardIds).not.toContain(card.id);
      expect(useBoardStore.getState().lists[list2.id].cardIds).toContain(card.id);
    });

    it('moves card within same list', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list = useBoardStore.getState().createList(board.id, 'List');
      const card1 = useBoardStore.getState().createCard(list.id, 'Card 1');
      const card2 = useBoardStore.getState().createCard(list.id, 'Card 2');
      const card3 = useBoardStore.getState().createCard(list.id, 'Card 3');

      useBoardStore.getState().moveCard(card3.id, list.id, 0);

      const cardIds = useBoardStore.getState().lists[list.id].cardIds;
      expect(cardIds[0]).toBe(card3.id);
      expect(cardIds[1]).toBe(card1.id);
      expect(cardIds[2]).toBe(card2.id);
    });

    it('deletes card from list', () => {
      const board = useBoardStore.getState().createBoard('Board');
      const list = useBoardStore.getState().createList(board.id, 'List');
      const card = useBoardStore.getState().createCard(list.id, 'Card');

      useBoardStore.getState().deleteCard(card.id);

      expect(useBoardStore.getState().cards[card.id]).toBeUndefined();
      expect(useBoardStore.getState().lists[list.id].cardIds).not.toContain(card.id);
    });
  });
});
