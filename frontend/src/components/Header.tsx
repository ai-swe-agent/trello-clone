import { useState } from 'react';
import { useBoardStore } from '../store/boardStore';

export function Header() {
  const { boards, activeBoardId, updateBoard } = useBoardStore();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');

  const activeBoard = activeBoardId ? boards[activeBoardId] : null;

  const handleStartEdit = () => {
    if (activeBoard) {
      setName(activeBoard.name);
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    if (activeBoard && name.trim()) {
      updateBoard(activeBoard.id, { name: name.trim() });
    }
    setIsEditing(false);
  };

  if (!activeBoard) {
    return (
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6">
        <h2 className="text-lg text-gray-400">No board selected</h2>
      </header>
    );
  }

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {isEditing ? (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') setIsEditing(false);
            }}
            className="text-xl font-bold px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        ) : (
          <h2
            className="text-xl font-bold text-gray-800 cursor-pointer hover:text-blue-600 transition-colors"
            onClick={handleStartEdit}
          >
            {activeBoard.name}
          </h2>
        )}

        {activeBoard.description && (
          <span className="text-sm text-gray-500">
            {activeBoard.description}
          </span>
        )}
      </div>

      <div className="text-sm text-gray-400">
        Created {new Date(activeBoard.createdAt).toLocaleDateString()}
      </div>
    </header>
  );
}
