import { useState } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from './Card';
import type { List as ListType, Card as CardType } from '../types';

interface ListProps {
  list: ListType;
  cards: CardType[];
  onUpdateTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onAddCard: (listId: string, title: string) => void;
  onUpdateCardTitle: (id: string, title: string) => void;
  onDeleteCard: (id: string) => void;
}

export function List({
  list,
  cards,
  onUpdateTitle,
  onDelete,
  onAddCard,
  onUpdateCardTitle,
  onDeleteCard,
}: ListProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [title, setTitle] = useState(list.title);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id, data: { type: 'list', list } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleTitleSubmit = () => {
    if (title.trim()) {
      onUpdateTitle(list.id, title.trim());
    } else {
      setTitle(list.title);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSubmit();
    } else if (e.key === 'Escape') {
      setTitle(list.title);
      setIsEditingTitle(false);
    }
  };

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list.id, newCardTitle.trim());
      setNewCardTitle('');
    }
    setIsAddingCard(false);
  };

  const handleAddCardKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    } else if (e.key === 'Escape') {
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  const cardIds = cards.map((card) => card.id);

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="list"
      className="bg-list-bg rounded-lg w-72 flex-shrink-0 flex flex-col max-h-[calc(100vh-120px)]"
    >
      <div
        data-testid="list-header"
        className="p-2 font-semibold cursor-grab active:cursor-grabbing group relative"
        {...attributes}
        {...listeners}
      >
        {isEditingTitle ? (
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
            className="w-full p-1 border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            autoFocus
            placeholder="Enter list title"
          />
        ) : (
          <div className="flex justify-between items-center">
            <span
              onClick={() => setIsEditingTitle(true)}
              className="text-gray-700 cursor-text"
            >
              {list.title}
            </span>
            <button
              data-testid="delete-list-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(list.id);
              }}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
            >
              ×
            </button>
          </div>
        )}
      </div>

      <div className="px-2 pb-2 flex-1 overflow-y-auto min-h-[1px]">
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <Card
              key={card.id}
              card={card}
              onUpdateTitle={onUpdateCardTitle}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
      </div>

      <div className="p-2">
        {isAddingCard ? (
          <div>
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onBlur={handleAddCard}
              onKeyDown={handleAddCardKeyDown}
              className="w-full p-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
              placeholder="Enter a title for this card..."
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddCard}
                className="bg-trello-blue text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
              >
                Add card
              </button>
              <button
                onClick={() => {
                  setNewCardTitle('');
                  setIsAddingCard(false);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="w-full text-left text-gray-600 hover:bg-gray-200 p-2 rounded transition-colors"
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}
