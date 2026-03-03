import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card as CardType } from '../types';

interface CardProps {
  card: CardType;
  onUpdateTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function Card({ card, onUpdateTitle, onDelete }: CardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: 'card', card } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSubmit = () => {
    if (title.trim()) {
      onUpdateTitle(card.id, title.trim());
    } else {
      setTitle(card.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      setTitle(card.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="card"
      className="bg-card-bg rounded-md shadow-sm p-2 mb-2 cursor-grab active:cursor-grabbing group relative"
      {...attributes}
      {...listeners}
    >
      {isEditing ? (
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
          className="w-full p-1 border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          autoFocus
          placeholder="Enter card title"
        />
      ) : (
        <div className="flex justify-between items-start">
          <span
            onClick={() => setIsEditing(true)}
            className="text-sm text-gray-700 break-words flex-1 cursor-text"
          >
            {card.title}
          </span>
          <button
            data-testid="delete-card-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 ml-2 transition-opacity"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
