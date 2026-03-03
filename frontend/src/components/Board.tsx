import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useBoardStore } from '../store/boardStore';
import { List } from './List';
import { Card } from './Card';
import type { Card as CardType, List as ListType } from '../types';

export function Board() {
  const { boards, lists, cards, activeBoardId, createList, moveCard, moveList } =
    useBoardStore();

  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [activeList, setActiveList] = useState<ListType | null>(null);

  const activeBoard = activeBoardId ? boards[activeBoardId] : null;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!activeBoard) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Select or create a board to get started
      </div>
    );
  }

  const boardLists = activeBoard.listIds
    .map((id) => lists[id])
    .filter(Boolean) as ListType[];

  const handleAddList = () => {
    if (newListName.trim() && activeBoardId) {
      createList(activeBoardId, newListName.trim());
      setNewListName('');
      setIsAddingList(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;

    if (activeData?.type === 'card') {
      setActiveCard(activeData.card);
    } else if (activeData?.type === 'list') {
      setActiveList(activeData.list);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type !== 'card') return;

    const activeCardId = active.id as string;
    const activeCard = cards[activeCardId];
    if (!activeCard) return;

    let targetListId: string | null = null;

    if (overData?.type === 'card') {
      const overCard = cards[over.id as string];
      if (overCard) {
        targetListId = overCard.listId;
      }
    } else if (overData?.type === 'list') {
      targetListId = overData.listId || (over.id as string).replace('droppable-', '');
    }

    if (targetListId && targetListId !== activeCard.listId) {
      const targetList = lists[targetListId];
      if (targetList) {
        moveCard(activeCardId, targetListId, targetList.cardIds.length);
      }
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
      const activeListId = active.id as string;
      const overListId = over.id as string;

      if (activeListId !== overListId) {
        const overListIndex = boardLists.findIndex((l) => l.id === overListId);
        if (overListIndex !== -1) {
          moveList(activeListId, overListIndex);
        }
      }
    } else if (activeData?.type === 'card') {
      const activeCardId = active.id as string;
      const activeCardData = cards[activeCardId];
      if (!activeCardData) return;

      let targetListId = activeCardData.listId;
      let targetPosition = 0;

      if (overData?.type === 'card') {
        const overCard = cards[over.id as string];
        if (overCard) {
          targetListId = overCard.listId;
          const targetList = lists[targetListId];
          if (targetList) {
            targetPosition = targetList.cardIds.indexOf(over.id as string);
            if (targetPosition === -1) {
              targetPosition = targetList.cardIds.length;
            }
          }
        }
      } else if (overData?.type === 'list') {
        targetListId = overData.listId || (over.id as string).replace('droppable-', '');
        const targetList = lists[targetListId];
        if (targetList) {
          targetPosition = targetList.cardIds.length;
        }
      }

      if (activeCardData.listId !== targetListId || activeCardData.position !== targetPosition) {
        moveCard(activeCardId, targetListId, targetPosition);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 items-start">
          <SortableContext
            items={boardLists.map((l) => l.id)}
            strategy={horizontalListSortingStrategy}
          >
            {boardLists.map((list) => {
              const listCards = list.cardIds
                .map((id) => cards[id])
                .filter(Boolean) as CardType[];
              return <List key={list.id} list={list} cards={listCards} />;
            })}
          </SortableContext>

          {isAddingList ? (
            <div className="flex-shrink-0 w-72 bg-gray-100 rounded-xl p-3">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddList();
                  if (e.key === 'Escape') {
                    setNewListName('');
                    setIsAddingList(false);
                  }
                }}
                placeholder="Enter list name..."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="mt-2 flex gap-2">
                <button
                  onClick={handleAddList}
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add List
                </button>
                <button
                  onClick={() => {
                    setNewListName('');
                    setIsAddingList(false);
                  }}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingList(true)}
              className="flex-shrink-0 w-72 py-3 bg-gray-100/50 hover:bg-gray-100 text-gray-600 rounded-xl transition-colors"
            >
              + Add another list
            </button>
          )}
        </div>
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="rotate-3">
            <Card card={activeCard} />
          </div>
        )}
        {activeList && (
          <div className="rotate-2 opacity-90">
            <div className="w-72 bg-gray-100 rounded-xl shadow-lg p-3">
              <h3 className="font-semibold text-gray-700">{activeList.name}</h3>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
