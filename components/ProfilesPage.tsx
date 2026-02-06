
import React, { useState } from 'react';
import { User } from '../types';

interface ProfilesPageProps {
  users: User[];
  onSelect: (user: User) => void;
  onAdd: (name: string) => void;
  onDelete: (id: string) => void;
}

const ProfilesPage: React.FC<ProfilesPageProps> = ({ users, onSelect, onAdd, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAdd(newName.trim());
      setNewName('');
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col h-full px-6 pt-12 items-center overflow-y-auto custom-scrollbar pb-32">
      <h2 className="text-4xl font-extrabold text-slate-800 mb-2 text-center drop-shadow-sm">¿Quién lee hoy?</h2>
      <p className="text-slate-500 mb-12 text-center text-lg">Elegí tu perfil para empezar a practicar</p>

      <div className="grid grid-cols-2 gap-8 w-full max-w-md">
        {users.map(user => (
          <div key={user.id} className="flex flex-col items-center gap-4 group relative">
            <button 
              onClick={() => onSelect(user)}
              className="relative w-full flex flex-col items-center"
            >
              <div 
                className="size-32 rounded-full border-4 border-white shadow-xl flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform duration-300 ring-4 ring-transparent group-hover:ring-primary/20"
                style={{ backgroundColor: user.color }}
              >
                <span className="text-5xl font-extrabold text-white uppercase drop-shadow-sm">
                  {user.name.charAt(0)}
                </span>
              </div>
              <span className="text-2xl font-bold text-slate-700 mt-3 group-hover:text-primary transition-colors">{user.name}</span>
            </button>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(user.id);
              }}
              className="absolute -top-2 -right-2 z-20 size-10 bg-white text-red-400 rounded-full flex items-center justify-center shadow-lg border border-red-50 active:scale-90 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        ))}

        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex flex-col items-center gap-4 group"
          >
            <div className="size-32 rounded-full border-4 border-white border-dashed bg-white/50 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-primary transition-all duration-300 group-hover:scale-105 shadow-sm">
              <span className="material-symbols-outlined text-6xl">add</span>
            </div>
            <span className="text-2xl font-bold text-slate-500 group-hover:text-primary transition-colors">Nuevo</span>
          </button>
        ) : (
          <div className="col-span-2 bg-white rounded-5xl p-8 shadow-2xl border-2 border-primary/10 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-extrabold text-primary mb-6 text-center">¡Nuevo Lector!</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <input 
                autoFocus
                type="text" 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Escribí tu nombre..."
                className="w-full h-16 px-6 bg-slate-50 border-2 border-slate-100 rounded-3xl text-xl font-bold text-slate-700 focus:outline-none focus:border-primary/30 transition-colors placeholder:text-slate-300"
              />
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 h-16 bg-slate-100 text-slate-500 rounded-3xl font-extrabold text-lg active:scale-95 transition-transform"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={!newName.trim()}
                  className="flex-1 h-16 bg-primary text-white rounded-3xl font-extrabold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50"
                >
                  ¡Listo!
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilesPage;
