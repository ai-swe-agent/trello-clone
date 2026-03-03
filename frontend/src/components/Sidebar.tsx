import { useState } from 'react';
import { useBoardStore } from '../store/boardStore';

export function Sidebar() {
  const { boards, activeBoardId, createBoard, setActiveBoard, deleteBoard } =
    useBoardStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');

  const boardList = Object.values(boards).sort((a, b) => a.position - b.position);

  const handleCreateBoard = () => {
    if (newBoardName.trim()) {
      const board = createBoard(newBoardName.trim());
      setActiveBoard(board.id);
      setNewBoardName('');
      setIsCreating(false);
    }
  };

  return (
    <aside className="w-64 bg-slate-800 text-white flex flex-col">
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-xl font-bold">Trello Clone</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase">
            Your Boards
          </h2>
          <button
            onClick={() => setIsCreating(true)}
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Create new board"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {isCreating && (
          <div className="mb-3 p-2 bg-slate-700 rounded-lg">
            <input
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateBoard();
                if (e.key === 'Escape') {
                  setNewBoardName('');
                  setIsCreating(false);
                }
              }}
              placeholder="Board name..."
              className="w-full px-3 py-2 text-sm bg-slate-600 border border-slate-500 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={handleCreateBoard}
                className="flex-1 px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setNewBoardName('');
                  setIsCreating(false);
                }}
                className="px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <nav className="space-y-1">
          {boardList.map((board) => (
            <div
              key={board.id}
              className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activeBoardId === board.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
              onClick={() => setActiveBoard(board.id)}
            >
              <span className="truncate">{board.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteBoard(board.id);
                }}
                className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                  activeBoardId === board.id
                    ? 'text-white/70 hover:text-white'
                    : 'text-slate-400 hover:text-red-400'
                }`}
                aria-label="Delete board"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}

          {boardList.length === 0 && !isCreating && (
            <p className="text-sm text-slate-500 text-center py-4">
              No boards yet. Create one to get started!
            </p>
          )}
        </nav>
      </div>
    </aside>
  );
}
