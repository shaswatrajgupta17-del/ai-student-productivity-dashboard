import React from 'react';
import { LayoutDashboard, KanbanSquare, Settings } from 'lucide-react';

export type ViewState = 'board' | 'analytics';

interface SidebarProps {
  activeView: ViewState;
  onViewChange: (view: ViewState) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, isMobileOpen, onCloseMobile }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div className="sidebar-backdrop" onClick={onCloseMobile} />
      )}
      
      <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">🎓</div>
          <div className="sidebar-brand">StudentOS</div>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeView === 'analytics' ? 'active' : ''}`}
            onClick={() => { onViewChange('analytics'); onCloseMobile(); }}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          
          <button 
            className={`nav-item ${activeView === 'board' ? 'active' : ''}`}
            onClick={() => { onViewChange('board'); onCloseMobile(); }}
          >
            <KanbanSquare size={20} />
            <span>Kanban Board</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item">
            <Settings size={20} />
            <span>Settings</span>
          </button>
        </div>
      </aside>
    </>
  );
};
