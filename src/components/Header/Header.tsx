import React from 'react';
import { Search, Moon, Sun, Undo2, Redo2 } from 'lucide-react';
import { useStore } from 'zustand';
import { useTaskStore } from '../../store/useTaskStore';
import type { SortOption } from '../../types';

interface HeaderProps {
  mobileMenuButton?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ mobileMenuButton }) => {
  const { theme, searchQuery, setSearchQuery, sortOption, setSortOption, toggleTheme } = useTaskStore();
  
  const { undo, redo } = useTaskStore.temporal.getState();
  const pastStates = useStore(useTaskStore.temporal, (state) => state.pastStates);
  const futureStates = useStore(useTaskStore.temporal, (state) => state.futureStates);

  const canUndo = pastStates.length > 0;
  const canRedo = futureStates.length > 0;

  return (
    <header className="header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
      <div className="header-left">
        {mobileMenuButton}
        <div className="header-title">
          <div style={{ width: '2rem', height: '2rem', background: 'var(--primary-brand)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            🎓
          </div>
          StudentOS
        </div>
      </div>

      <div className="search-bar" style={{ flex: '1 1 300px' }}>
        <Search size={18} color="var(--text-secondary)" />
        <input
          type="text"
          className="search-input"
          placeholder="Search assignments, subjects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="header-actions">
        <select 
          className="form-select" 
          style={{ width: 'auto', padding: '0.5rem' }}
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value as SortOption)}
        >
          <option value="None">Default Sorting</option>
          <option value="Deadline">Sort by Deadline</option>
          <option value="Priority">Sort by Priority</option>
        </select>

        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 0.5rem' }} />

        <button className="icon-button" onClick={() => undo()} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <Undo2 size={20} />
        </button>
        <button className="icon-button" onClick={() => redo()} disabled={!canRedo} title="Redo (Ctrl+Y)">
          <Redo2 size={20} />
        </button>
        
        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 0.5rem' }} />

        <button className="icon-button" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
};
