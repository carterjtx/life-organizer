import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { Timer, Play, Pause, RotateCcw, X } from 'lucide-react';

export default function PomodoroFAB() {
  const { settings, incrementFocusSessions, showToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.focusDuration * 60);
  const intervalRef = useRef(null);

  const totalTime = isBreak ? settings.breakDuration * 60 : settings.focusDuration * 60;

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(settings.focusDuration * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [settings.focusDuration]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            if (!isBreak) {
              incrementFocusSessions();
              showToast('Focus session complete! Take a break.', 'success');
              setIsBreak(true);
              return settings.breakDuration * 60;
            } else {
              showToast('Break over! Ready to focus?', 'info');
              setIsBreak(false);
              return settings.focusDuration * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, isBreak, settings, incrementFocusSessions, showToast]);

  const toggleRunning = () => setIsRunning(prev => !prev);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = 1 - timeLeft / totalTime;

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 md:bottom-6 right-4 z-50 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 hover:scale-105"
        style={{ backgroundColor: isRunning ? 'var(--success)' : 'var(--accent)', color: '#fff' }}
      >
        {isRunning ? (
          <span className="text-xs font-mono font-bold">{formatTime(timeLeft)}</span>
        ) : (
          <Timer size={20} />
        )}
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 z-50 w-64 rounded-2xl p-5 shadow-xl slide-up"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {isBreak ? 'Break Time' : 'Focus Timer'}
        </h3>
        <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg" style={{ color: 'var(--text-tertiary)' }}>
          <X size={16} />
        </button>
      </div>

      {/* Timer Display */}
      <div className="text-center mb-4">
        <div
          className="text-4xl font-mono font-bold mb-2"
          style={{ color: isBreak ? 'var(--success)' : 'var(--accent)' }}
        >
          {formatTime(timeLeft)}
        </div>
        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-1000"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: isBreak ? 'var(--success)' : 'var(--accent)',
            }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={reset}
          className="p-2.5 rounded-xl transition-all active:scale-90"
          style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-tertiary)' }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          onClick={toggleRunning}
          className="p-3 rounded-xl transition-all active:scale-90"
          style={{ backgroundColor: isBreak ? 'var(--success)' : 'var(--accent)', color: '#fff' }}
        >
          {isRunning ? <Pause size={20} /> : <Play size={20} />}
        </button>
      </div>
    </div>
  );
}
