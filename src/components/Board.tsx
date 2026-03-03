import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { List } from './List';
import { AddList } from './AddList';
import { useBoardStore } from '../store/boardStore';
import type { Card, List as ListType } from '../types';

export function Board() {
  const {
    board,
    lists,
    cards,
    listIds,
    cardIdsByList,
    addList,
    deleteList,
    updateListTitle,
    moveList,
    addCard,
    deleteCard,
    updateCardTitle,
    moveCard,
  } = useBoardStore();

  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeList, setActiveList] = useState<ListType | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;

    if (activeData?.type === 'card') {
      setActiveCard(activeData.card as Card);
    } else if (activeData?.type === 'list') {
      setActiveList(activeData.list as ListType);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type !== 'card') return;

    const activeCard = activeData.card as Card;
    let targetListId: string;

    if (overData?.type === 'card') {
      targetListId = (overData.card as Card).listId;
    } else if (overData?.type === 'list') {
      targetListId = (overData.list as ListType).id;
    } else {
      return;
    }

    if (activeCard.listId !== targetListId) {
      const overCardIds = cardIdsByList[targetListId] || [];
      let targetIndex = overCardIds.length;

      if (overData?.type === 'card') {
        const overCard = overData.card as Card;
        targetIndex = overCardIds.indexOf(overCard.id);
      }

      moveCard(activeCard.id, targetListId, targetIndex);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    setActiveCard(null);
    setActiveList(null);

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'list' && overData?.type === 'list') {
      if (active.id !== over.id) {
        moveList(active.id as string, over.id as string);
      }
    } else if (activeData?.type === 'card') {
      const activeCard = activeData.card as Card;
      let targetListId: string;
      let targetIndex: number;

      if (overData?.type === 'card') {
        const overCard = overData.card as Card;
        targetListId = overCard.listId;
        const cardIds = cardIdsByList[targetListId] || [];
        targetIndex = cardIds.indexOf(overCard.id);
      } else if (overData?.type === 'list') {
        targetListId = (overData.list as ListType).id;
        targetIndex = (cardIdsByList[targetListId] || []).length;
      } else {
        return;
      }

      if (
        activeCard.listId !== targetListId ||
        (cardIdsByList[activeCard.listId] || []).indexOf(activeCard.id) !==
          targetIndex
      ) {
        moveCard(activeCard.id, targetListId, targetIndex);
      }
    }
  };

  const getCardsForList = (listId: string): Card[] => {
    const cardIds = cardIdsByList[listId] || [];
    return cardIds.map((id) => cards[id]).filter(Boolean);
  };

  return (
    <div className="min-h-screen bg-board-bg">
      <header className="bg-trello-blue/70 text-white p-4">
        <h1 className="text-xl font-bold">{board.title}</h1>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="board-container flex gap-4 p-4 overflow-x-auto h-[calc(100vh-64px)]">
          <SortableContext
            items={listIds}
            strategy={horizontalListSortingStrategy}
          >
            {listIds.map((listId) => {
              const list = lists[listId];
              if (!list) return null;
              return (
                <List
                  key={list.id}
                  list={list}
                  cards={getCardsForList(list.id)}
                  onUpdateTitle={updateListTitle}
                  onDelete={deleteList}
                  onAddCard={addCard}
                  onUpdateCardTitle={updateCardTitle}
                  onDeleteCard={deleteCard}
                />
              );
            })}
          </SortableContext>

          <AddList onAdd={addList} />
        </div>

        <DragOverlay>
          {activeCard ? (
            <div className="bg-card-bg rounded-md shadow-lg p-2 w-64 rotate-3">
              <span className="text-sm text-gray-700">{activeCard.title}</span>
            </div>
          ) : null}
          {activeList ? (
            <div className="bg-list-bg rounded-lg w-72 p-2 shadow-lg rotate-3">
              <span className="font-semibold text-gray-700">
                {activeList.title}
              </span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
