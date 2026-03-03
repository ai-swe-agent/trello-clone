import { describe, it, expect } from 'vitest';
import type { Card, List, BoardState } from './index';

describe('Card Type', () => {
  it('should accept valid card object', () => {
    const mockCard: Card = {
      id: 'card-1',
      title: 'Test Card',
      listId: 'list-1',
      position: 0,
      createdAt: '2026-03-03T12:00:00Z',
    };

    expect(mockCard).toBeTruthy();
    expect(typeof mockCard.id).toBe('string');
    expect(typeof mockCard.title).toBe('string');
    expect(typeof mockCard.listId).toBe('string');
    expect(typeof mockCard.position).toBe('number');
  });

  it('should require all mandatory fields', () => {
    const card: Card = {
      id: '1',
      title: '',
      listId: '',
      position: 0,
      createdAt: new Date().toISOString(),
    };
    expect(card).toBeDefined();
  });
});

describe('List Type', () => {
  it('should accept valid list object', () => {
    const mockList: List = {
      id: 'list-1',
      title: 'To Do',
      boardId: 'board-1',
      position: 0,
    };

    expect(typeof mockList.id).toBe('string');
    expect(mockList.title).toBe('To Do');
    expect(mockList.position).toBeGreaterThanOrEqual(0);
  });
});

describe('BoardState Type', () => {
  it('should use normalized state structure', () => {
    const state: Partial<BoardState> = {
      board: { id: 'b1', title: 'My Board' },
      lists: { l1: { id: 'l1', title: 'Todo', boardId: 'b1', position: 0 } },
      cards: {
        c1: {
          id: 'c1',
          title: 'Task',
          listId: 'l1',
          position: 0,
          createdAt: '2026-01-01T00:00:00Z',
        },
      },
      listIds: ['l1'],
      cardIdsByList: { l1: ['c1'] },
    };

    expect(state.lists!['l1']).not.toHaveProperty('cards');
    expect(state.cardIdsByList!['l1']).toContain('c1');
  });

  it('should not have nested state structures', () => {
    const hasNestedCards = (obj: Record<string, List>) =>
      Object.values(obj).some(
        (v) =>
          'cards' in v &&
          Array.isArray((v as unknown as { cards: unknown[] }).cards)
      );

    const lists: Record<string, List> = {
      l1: { id: 'l1', title: 'Todo', boardId: 'b1', position: 0 },
    };

    expect(hasNestedCards(lists)).toBe(false);
  });
});
