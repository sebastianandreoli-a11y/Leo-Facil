
import React, { useState, useEffect, useRef } from 'react';
import { User, ReadingSession } from '../types';

interface DictationPageProps {
  user: User;
  onSaveSession: (session: ReadingSession) => void;
}

const DictationPage: React.FC<DictationPageProps> = ({ user, onSaveSession }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcription, setTranscription] = useState('');
  const [wordCount, setWordCount] = useState(0);
  
  // Imagen por defecto clara
  const defaultBg = "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=2040&auto=format&fit=crop";
  const [backgroundImage, setBackgroundImage] = useState<string>(defaultBg);
  
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedBg = localStorage.getItem(`custom_bg_${user.id}`);
    if (savedBg) {
      setBackgroundImage(savedBg);
    } else {
      setBackgroundImage(defaultBg);
    }
  }, [user.id]);

  const hapticFeedback = (intensity = 40) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(intensity);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setBackgroundImage(base64String);
        localStorage.setItem(`custom_bg_${user.id}`, base64String);
        hapticFeedback(60);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-ES';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscription(prev => (prev + ' ' + finalTranscript).trim());
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Error:', event.error);
        if (event.error === 'not-allowed') {
          alert('Activa el micrófono en Chrome para que funcione el dictado.');
        }
        stopRecording();
      };
    }
  }, []);

  useEffect(() => {
    const words = transcription.split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  }, [transcription]);

  const startRecording = () => {
    hapticFeedback(50);
    if (isPaused) {
      setIsPaused(false);
    } else {
      setTranscription('');
      setSeconds(0);
    }
    
    setIsRecording(true);
    try {
      recognitionRef.current?.start();
    } catch (e) {
      console.warn("Speech recognition already started");
    }

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
  };

  const pauseRecording = () => {
    hapticFeedback(30);
    setIsRecording(false);
    setIsPaused(true);
    recognitionRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const stopRecording = () => {
    hapticFeedback(70);
    const wasActive = isRecording || isPaused;
    
    setIsRecording(false);
    setIsPaused(false);
    recognitionRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);

    if (wasActive && wordCount > 0) {
      const wpm = Math.round((wordCount / (seconds || 1)) * 60);
      onSaveSession({
        id: Date.now().toString(),
        userId: user.id,
        date: new Date().toISOString(),
        durationSeconds: seconds,
        wordCount,
        wpm,
        text: transcription
      });
      // No bloqueamos con alert en móvil para mejor UX, pero lo mantenemos por ahora
      setTimeout(() => alert(`¡Increíble! Leíste ${wordCount} palabras. Tu velocidad: ${wpm} PPM`), 100);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-32 safe-area-bottom overflow-hidden">
      {/* Marcadores Superiores */}
      <div className="flex gap-3 mb-4 shrink-0">
        <div className="flex-1 bg-white/90 backdrop-blur-md rounded-3xl py-3 px-4 flex items-center gap-2 border border-white shadow-sm">
          <div className="size-10 bg-secondary rounded-full flex items-center justify-center text-white shrink-0">
            <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-secondary uppercase leading-none mb-1">Tiempo</span>
            <span className="text-lg font-bold text-slate-700 leading-none">{formatTime(seconds)}</span>
          </div>
        </div>

        <div className="flex-1 bg-white/90 backdrop-blur-md rounded-3xl py-3 px-4 flex items-center gap-2 border border-white shadow-sm">
          <div className="size-10 bg-accent-green rounded-full flex items-center justify-center text-white shrink-0">
            <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-accent-green uppercase leading-none mb-1">Palabras</span>
            <span className="text-lg font-bold text-slate-700 leading-none">{wordCount}</span>
          </div>
        </div>
      </div>

      {/* Cuadro Principal de Dictado */}
      <div className="flex-1 relative bg-white rounded-4xl border-2 border-slate-50 shadow-2xl overflow-hidden mb-4 group">
        {/* Fondo de imagen del usuario */}
        <div 
          className="absolute inset-0 z-0 opacity-40 pointer-events-none transition-opacity"
          style={{ 
            backgroundImage: `url('${backgroundImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        ></div>
        
        {/* Capa de suavizado blanca para legibilidad */}
        <div className="absolute inset-0 z-0 bg-white/20 pointer-events-none"></div>

        <div className="relative z-10 h-full p-6 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h2 className="text-primary font-extrabold text-xl bg-white/80 px-4 py-1.5 rounded-full border border-primary/20 shadow-sm">
              ¡Hola, {user.name}!
            </h2>
            
            {/* Botón para cambiar imagen de fondo */}
            <button 
              onClick={() => { hapticFeedback(30); fileInputRef.current?.click(); }}
              className="size-12 bg-white/90 rounded-full flex items-center justify-center text-primary shadow-lg active:scale-90 transition-transform border-2 border-primary/10"
              title="Cambiar fondo"
            >
              <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
            {transcription ? (
              <p className="text-3xl font-bold text-slate-800 leading-relaxed drop-shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                {transcription}
              </p>
            ) : (
              <p className="text-2xl font-bold text-slate-400/80 leading-relaxed italic text-center mt-12">
                {isRecording ? "¡Sigue leyendo, te escucho!" : "Toca el micrófono rosa para empezar..."}
              </p>
            )}
          </div>
        </div>

        {/* Mascotita flotante */}
        <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
          <div className={`size-16 bg-mascot-body rounded-3xl shadow-xl border-4 border-white flex flex-col items-center justify-center transition-all ${isRecording ? 'animate-bounce' : ''}`}>
            <div className="flex gap-2 mb-1">
              <div className="size-2 bg-slate-900 rounded-full animate-pulse"></div>
              <div className="size-2 bg-slate-900 rounded-full animate-pulse"></div>
            </div>
            <div className="w-6 h-1 bg-slate-900 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Controles Inferiores */}
      <div className="flex flex-col items-center gap-4 shrink-0 pb-2">
        {isRecording && (
          <div className="flex items-end justify-center gap-1.5 h-10 mb-2">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i} 
                className="w-1.5 bg-primary rounded-full animated-wave" 
                style={{ 
                  height: `${30 + Math.random() * 70}%`, 
                  animationDelay: `${i * 0.1}s` 
                }}
              ></div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-8">
          {/* Botón de Pausa */}
          {(isRecording || isPaused) && (
            <button 
              onClick={pauseRecording}
              className={`size-14 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all ${isPaused ? 'bg-slate-300 text-slate-500' : 'bg-accent-yellow text-white'}`}
            >
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
            </button>
          )}

          {/* Botón Micrófono Principal */}
          <button 
            onClick={isRecording ? stopRecording : startRecording}
            className={`size-24 rounded-full mic-shadow border-4 border-white flex items-center justify-center transition-all active:scale-95 ${isRecording ? 'bg-slate-800' : 'bg-primary'}`}
          >
            <span className="material-symbols-outlined text-5xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
              {isRecording ? 'stop' : 'mic'}
            </span>
          </button>

          {/* Botón Guardar / Finalizar */}
          {(isRecording || isPaused) && (
            <button 
              onClick={stopRecording}
              className="size-14 bg-accent-green text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all"
            >
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DictationPage;
