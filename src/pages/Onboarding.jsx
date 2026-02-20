import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, ArrowRight, CheckSquare, Target, BookOpen, Timer } from 'lucide-react';

const steps = [
  {
    icon: Sparkles,
    title: 'Welcome to Rhythm',
    description: 'Your personal life organizer. Track tasks, build habits, journal your thoughts, and stay focused.',
  },
  {
    icon: CheckSquare,
    title: 'Organize Tasks',
    description: 'Create tasks with priorities and due dates. Stay on top of what matters most.',
  },
  {
    icon: Target,
    title: 'Build Habits',
    description: 'Track daily habits with visual streaks and calendars. Small steps lead to big changes.',
  },
  {
    icon: BookOpen,
    title: 'Reflect Daily',
    description: 'Journal your mood, gratitude, and thoughts. Build self-awareness over time.',
  },
  {
    icon: Timer,
    title: 'Stay Focused',
    description: 'Use the built-in Pomodoro timer to power through deep work sessions.',
  },
];

export default function Onboarding() {
  const { updateSettings, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  const isLastStep = step === steps.length;
  const current = steps[step];

  const handleFinish = () => {
    if (name.trim()) {
      updateSettings({ name: name.trim() });
    }
    completeOnboarding();
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div className="w-full max-w-sm text-center">
        {!isLastStep ? (
          <div className="page-enter" key={step}>
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ backgroundColor: 'var(--accent-soft)' }}
            >
              <current.icon size={28} style={{ color: 'var(--accent)' }} />
            </div>
            <h1
              className="text-2xl font-bold mb-3"
              style={{ color: 'var(--text-primary)', fontFamily: "'Libre Baskerville', serif" }}
            >
              {current.title}
            </h1>
            <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {current.description}
            </p>

            {/* Progress dots */}
            <div className="flex justify-center gap-2 mb-6">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-all"
                  style={{
                    backgroundColor: i === step ? 'var(--accent)' : 'var(--border)',
                    transform: i === step ? 'scale(1.3)' : 'scale(1)',
                  }}
                />
              ))}
            </div>

            <button
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            >
              {step === steps.length - 1 ? 'Get Started' : 'Next'} <ArrowRight size={16} />
            </button>

            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="mt-3 text-xs transition-opacity hover:opacity-70"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Back
              </button>
            )}
          </div>
        ) : (
          <div className="page-enter">
            <h1
              className="text-2xl font-bold mb-2"
              style={{ color: 'var(--text-primary)', fontFamily: "'Libre Baskerville', serif" }}
            >
              What should we call you?
            </h1>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Optional — you can always change this later.
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-sm outline-none text-center mb-4"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
            <button
              onClick={handleFinish}
              className="w-full px-6 py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            >
              Start Using Rhythm
            </button>
            <button
              onClick={() => setStep(s => s - 1)}
              className="mt-3 text-xs transition-opacity hover:opacity-70"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
