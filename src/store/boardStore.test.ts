import { describe, it, expect, beforeEach } from 'vitest';
import { useBoardStore } from './boardStore';

describe('Board Store - addList', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should add a new list to the store', () => {
    const { addList } = useBoardStore.getState();

    addList('To Do');

    const newState = useBoardStore.getState();
    expect(newState.listIds).toHaveLength(1);
    expect(Object.values(newState.lists)[0].title).toBe('To Do');
  });

  it('should generate unique IDs for each list', () => {
    const { addList } = useBoardStore.getState();

    addList('List 1');
    addList('List 2');

    const { listIds } = useBoardStore.getState();
    expect(listIds[0]).not.toBe(listIds[1]);
  });

  it('should initialize empty card array for new list', () => {
    const { addList } = useBoardStore.getState();

    addList('New List');

    const { listIds, cardIdsByList } = useBoardStore.getState();
    expect(cardIdsByList[listIds[0]]).toEqual([]);
  });
});

describe('Board Store - deleteList', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should remove list and its cards', () => {
    const { addList, addCard, deleteList } = useBoardStore.getState();
    addList('To Delete');
    const listId = useBoardStore.getState().listIds[0];
    addCard(listId, 'Card in list');

    deleteList(listId);

    const { lists, listIds, cards } = useBoardStore.getState();
    expect(listIds).not.toContain(listId);
    expect(lists[listId]).toBeUndefined();
    expect(Object.keys(cards)).toHaveLength(0);
  });
});

describe('Board Store - addCard', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should add card to specified list', () => {
    const { addList, addCard } = useBoardStore.getState();
    addList('My List');
    const listId = useBoardStore.getState().listIds[0];

    addCard(listId, 'New Task');

    const { cards, cardIdsByList } = useBoardStore.getState();
    expect(cardIdsByList[listId]).toHaveLength(1);
    expect(Object.values(cards)[0].title).toBe('New Task');
  });

  it('should initialize empty card array if list has no cards', () => {
    const { addList, addCard } = useBoardStore.getState();
    addList('Empty List');
    const listId = useBoardStore.getState().listIds[0];

    addCard(listId, 'First Card');

    const { cardIdsByList } = useBoardStore.getState();
    expect(cardIdsByList[listId]).toBeDefined();
    expect(cardIdsByList[listId]).toHaveLength(1);
  });
});

describe('Board Store - moveCard', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should move card from source to target list', () => {
    const { addList, addCard, moveCard } = useBoardStore.getState();
    addList('List A');
    addList('List B');
    const [listAId, listBId] = useBoardStore.getState().listIds;
    addCard(listAId, 'Card to Move');
    const cardId = useBoardStore.getState().cardIdsByList[listAId][0];

    moveCard(cardId, listBId, 0);

    const { cardIdsByList, cards } = useBoardStore.getState();
    expect(cardIdsByList[listAId]).not.toContain(cardId);
    expect(cardIdsByList[listBId]).toContain(cardId);
    expect(cards[cardId].listId).toBe(listBId);
  });
});

describe('Board Store - reorder card', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should reorder cards within same list', () => {
    const { addList, addCard, moveCard } = useBoardStore.getState();
    addList('My List');
    const listId = useBoardStore.getState().listIds[0];

    addCard(listId, 'First');
    addCard(listId, 'Second');
    addCard(listId, 'Third');

    const { cardIdsByList } = useBoardStore.getState();
    const cardIds = cardIdsByList[listId];
    const lastCardId = cardIds[2];

    moveCard(lastCardId, listId, 0);

    const newState = useBoardStore.getState();
    expect(newState.cardIdsByList[listId][0]).toBe(lastCardId);
  });
});

describe('Board Store - updateCardTitle', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should update card title', () => {
    const { addList, addCard, updateCardTitle } = useBoardStore.getState();
    addList('My List');
    const listId = useBoardStore.getState().listIds[0];
    addCard(listId, 'Old Title');
    const cardId = useBoardStore.getState().cardIdsByList[listId][0];

    updateCardTitle(cardId, 'New Title');

    const { cards } = useBoardStore.getState();
    expect(cards[cardId].title).toBe('New Title');
  });
});

describe('Board Store - updateListTitle', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should update list title', () => {
    const { addList, updateListTitle } = useBoardStore.getState();
    addList('Old Title');
    const listId = useBoardStore.getState().listIds[0];

    updateListTitle(listId, 'New Title');

    const { lists } = useBoardStore.getState();
    expect(lists[listId].title).toBe('New Title');
  });
});

describe('Board Store - deleteCard', () => {
  beforeEach(() => {
    useBoardStore.setState({
      board: { id: 'default', title: 'My Board' },
      lists: {},
      cards: {},
      listIds: [],
      cardIdsByList: {},
    });
  });

  it('should remove card from list and cards store', () => {
    const { addList, addCard, deleteCard } = useBoardStore.getState();
    addList('My List');
    const listId = useBoardStore.getState().listIds[0];
    addCard(listId, 'To Delete');
    const cardId = useBoardStore.getState().cardIdsByList[listId][0];

    deleteCard(cardId);

    const { cards, cardIdsByList } = useBoardStore.getState();
    expect(cards[cardId]).toBeUndefined();
    expect(cardIdsByList[listId]).not.toContain(cardId);
  });
});
