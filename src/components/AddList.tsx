import { useState } from 'react';

interface AddListProps {
  onAdd: (title: string) => void;
}

export function AddList({ onAdd }: AddListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle('');
    }
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      setTitle('');
      setIsAdding(false);
    }
  };

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="bg-white/30 hover:bg-white/40 text-white rounded-lg w-72 flex-shrink-0 p-3 text-left transition-colors"
      >
        + Add another list
      </button>
    );
  }

  return (
    <div className="bg-list-bg rounded-lg w-72 flex-shrink-0 p-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full p-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        autoFocus
        placeholder="Enter list title..."
      />
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          className="bg-trello-blue text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
        >
          Add list
        </button>
        <button
          onClick={() => {
            setTitle('');
            setIsAdding(false);
          }}
          className="text-gray-500 hover:text-gray-700"
        >
          ×
        </button>
      </div>
    </div>
  );
}
