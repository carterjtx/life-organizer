import { Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function DarkModeToggle({ showLabel = true }) {
  const { theme, toggleTheme } = useApp();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all active:scale-95 w-full"
      style={{ color: 'var(--text-secondary)' }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <span className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        <Sun
          size={18}
          className="absolute transition-all duration-300"
          style={{
            transform: isDark ? 'rotate(90deg) scale(0)' : 'rotate(0deg) scale(1)',
            opacity: isDark ? 0 : 1,
          }}
        />
        <Moon
          size={18}
          className="absolute transition-all duration-300"
          style={{
            transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0)',
            opacity: isDark ? 1 : 0,
          }}
        />
      </span>
      {showLabel && <span className="text-sm">{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}
