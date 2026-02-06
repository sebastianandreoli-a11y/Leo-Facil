
import React from 'react';
import { User, ReadingSession } from '../types';

interface HistoryPageProps {
  user: User;
  sessions: ReadingSession[];
  onDelete: (id: string) => void;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ user, sessions, onDelete }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="flex flex-col h-full px-6 pt-4 pb-32">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-extrabold text-slate-800">Tu Progreso</h2>
        <div 
          className="size-12 rounded-full border-2 border-white shadow-md flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: user.color }}
        >
          <span className="text-lg font-bold text-white uppercase">{user.name.charAt(0)}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
        {sessions.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border-2 border-white shadow-sm">
            <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">history_edu</span>
            <p className="text-slate-500 font-medium italic">Aún no tienes lecturas guardadas. ¡Empieza una ahora!</p>
          </div>
        ) : (
          sessions.map(session => (
            <div key={session.id} className="bg-white rounded-3xl p-5 border-2 border-white shadow-sm flex flex-col gap-3 group">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{formatDate(session.date)}</span>
                  <span className="text-2xl font-bold text-slate-700">{session.wpm} PPM</span>
                </div>
                <button 
                  onClick={() => onDelete(session.id)}
                  className="size-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center active:bg-red-100 transition-colors"
                  title="Eliminar lectura"
                >
                  <span className="material-symbols-outlined text-xl">delete</span>
                </button>
              </div>

              <div className="flex gap-4 items-center">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-secondary/10 rounded-full">
                  <span className="material-symbols-outlined text-secondary text-lg">auto_stories</span>
                  <span className="text-sm font-bold text-secondary">{session.wordCount} pal.</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-accent-yellow/10 rounded-full">
                  <span className="material-symbols-outlined text-accent-yellow text-lg">schedule</span>
                  <span className="text-sm font-bold text-accent-yellow">{session.durationSeconds}s</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3">
                <p className="text-slate-600 text-sm line-clamp-2 italic">"{session.text}"</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
