
import React, { useState, useEffect } from 'react';
import { User, ReadingSession, AppTab } from './types';
import DictationPage from './components/DictationPage';
import HistoryPage from './components/HistoryPage';
import ProfilesPage from './components/ProfilesPage';
import Navbar from './components/Navbar';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DICTATION);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const pastelColors = [
    '#FFB7B2', // Rosa suave
    '#FFDAC1', // Durazno
    '#E2F0CB', // Verde lima suave
    '#B5EAD7', // Menta
    '#C7CEEA', // Lavanda
    '#F3E5F5', // Lila
    '#A0E7E5', // Turquesa suave
    '#B4F8C8', // Verde pastel
    '#FBE7C6'  // Crema
  ];

  useEffect(() => {
    const savedUsers = localStorage.getItem('reading_users');
    if (savedUsers) {
      const parsedUsers = JSON.parse(savedUsers);
      setUsers(parsedUsers);
      
      const savedUser = localStorage.getItem('current_user');
      if (savedUser) {
        const parsedCurrentUser = JSON.parse(savedUser);
        if (parsedUsers.some((u: User) => u.id === parsedCurrentUser.id)) {
          setCurrentUser(parsedCurrentUser);
        }
      }
    }

    const savedSessions = localStorage.getItem('reading_sessions');
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('reading_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('reading_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const handleAddUser = (name: string) => {
    const color = pastelColors[users.length % pastelColors.length];
    const newUser: User = {
      id: Date.now().toString(),
      name,
      color
    };
    setUsers(prev => [...prev, newUser]);
    handleSwitchUser(newUser);
  };

  const handleDeleteUser = (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar este perfil? Se borrará también su historial.')) {
      setUsers(prev => prev.filter(u => u.id !== id));
      setSessions(prev => prev.filter(s => s.userId !== id));
      if (currentUser?.id === id) {
        setCurrentUser(null);
        localStorage.removeItem('current_user');
      }
    }
  };

  const handleAddSession = (session: ReadingSession) => {
    setSessions(prev => [session, ...prev]);
  };

  const handleDeleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  const handleSwitchUser = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('current_user', JSON.stringify(user));
    setActiveTab(AppTab.DICTATION);
  };

  const renderContent = () => {
    if (!currentUser || activeTab === AppTab.PROFILE) {
      return (
        <ProfilesPage 
          users={users} 
          onSelect={handleSwitchUser} 
          onAdd={handleAddUser}
          onDelete={handleDeleteUser}
        />
      );
    }

    switch (activeTab) {
      case AppTab.DICTATION:
        return (
          <DictationPage 
            user={currentUser} 
            onSaveSession={handleAddSession} 
          />
        );
      case AppTab.HISTORY:
        return (
          <HistoryPage 
            user={currentUser} 
            sessions={sessions.filter(s => s.userId === currentUser.id)} 
            onDelete={handleDeleteSession}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <span className="material-symbols-outlined text-6xl mb-4">construction</span>
            <p className="text-xl font-bold">¡Próximamente!</p>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex flex-col bg-soft-bg relative overflow-hidden">
      <div className="h-10 px-8 flex justify-between items-center shrink-0">
        <span className="text-sm font-bold">9:41</span>
        <div className="flex gap-1.5 items-center">
          <span className="material-symbols-outlined text-[18px]">signal_cellular_4_bar</span>
          <span className="material-symbols-outlined text-[18px]">wifi</span>
          <span className="material-symbols-outlined text-[18px]">battery_full</span>
        </div>
      </div>

      <main className="flex-1 relative">
        {renderContent()}
      </main>

      {currentUser && <Navbar activeTab={activeTab} onTabChange={setActiveTab} />}
    </div>
  );
};

export default App;
