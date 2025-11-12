import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { 
  LayoutDashboard, 
  Target, 
  TrendingUp, 
  Calendar, 
  FolderKanban, 
  FileText, 
  Dumbbell, 
  BarChart3, 
  Settings as SettingsIcon,
  Menu,
  X,
  Sparkles,
  Trophy,
  User
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, loading } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', testId: 'nav-dashboard' },
    { path: '/quests', icon: Target, label: 'Quêtes', testId: 'nav-quests' },
    { path: '/habits', icon: TrendingUp, label: 'Habitudes', testId: 'nav-habits' },
    { path: '/agenda', icon: Calendar, label: 'Agenda', testId: 'nav-agenda' },
    { path: '/projects', icon: FolderKanban, label: 'Projets', testId: 'nav-projects' },
    { path: '/notes', icon: FileText, label: 'Notes', testId: 'nav-notes' },
    { path: '/training', icon: Dumbbell, label: 'Training', testId: 'nav-training' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics', testId: 'nav-analytics' },
  // ...existing code...
    { path: '/settings', icon: SettingsIcon, label: 'Paramètres', testId: 'nav-settings' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-screen">
        <div className="animate-pulse text-2xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="app-container" data-testid="app-layout">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-background border-r border-foreground/10 transition-all duration-300 z-40 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
        data-testid="sidebar"
      >
        {/* Header */}
        <div className="p-4 border-b border-foreground/10 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-2 animate-fade-in">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                INITIUM
              </span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-foreground/5 rounded-lg transition-colors"
            data-testid="sidebar-toggle"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* User info */}
        {user && (
          <div className="p-4 border-b border-foreground/10">
            {sidebarOpen ? (
              <div className="animate-fade-in" data-testid="user-info-expanded">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profil" className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      user.username ? user.username[0] : user.email ? user.email[0] : '?'
                    )}
                  </div>
                  <div>
                    <p className="font-semibold" data-testid="user-name">{user.username || user.email || 'Utilisateur'}</p>
                    <p className="text-sm text-foreground/60">Niveau {user.level || 1}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground/60">XP</span>
                    <span className="font-semibold" data-testid="user-xp">
                      {user.xp || 0} / {user.xpToNextLevel || 100}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${((user.xp || 0) / (user.xpToNextLevel || 100)) * 100}%` }}
                      data-testid="xp-progress-bar"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center" data-testid="user-info-collapsed">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profil" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    user.username ? user.username[0] : user.email ? user.email[0] : '?'
                  )}
                </div>
                <span className="text-xs mt-2">{user.level || 1}</span>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="p-2 space-y-1" data-testid="navigation-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={item.testId}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-lg'
                    : 'hover:bg-foreground/5 text-foreground/70 hover:text-foreground'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <span className="font-medium animate-fade-in">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
        data-testid="main-content"
      >
        <div className="min-h-screen p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
