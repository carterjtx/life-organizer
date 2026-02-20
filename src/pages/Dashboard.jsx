import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PageWrapper from '../components/layout/PageWrapper';
import { getDailyQuote } from '../data/quotes';
import { getTimeOfDay, todayString, getLastNDays, isOverdue, isDueToday } from '../utils/dateHelpers';
import { calculateCurrentStreak, getCompletionRate } from '../utils/streakCalculator';
import { CheckSquare, Target, BookOpen, Flame, TrendingUp, ArrowRight, Sun, Moon, CloudSun } from 'lucide-react';

const greetingIcon = { morning: Sun, afternoon: CloudSun, evening: Moon };

export default function Dashboard() {
  const { settings, tasks, habits, journalEntries, getTodayFocus, setTodayFocus, getTodayFocusSessions } = useApp();
  const quote = getDailyQuote();
  const timeOfDay = getTimeOfDay();
  const today = todayString();
  const GreetIcon = greetingIcon[timeOfDay];

  const todayFocus = getTodayFocus();
  const focusSessions = getTodayFocusSessions();

  const taskStats = useMemo(() => {
    const active = tasks.filter(t => !t.completed);
    const dueToday = active.filter(t => isDueToday(t.dueDate));
    const overdue = active.filter(t => isOverdue(t.dueDate));
    const completedToday = tasks.filter(t => t.completed && t.createdAt && t.createdAt.startsWith(today));
    return { active: active.length, dueToday: dueToday.length, overdue: overdue.length, completedToday: completedToday.length };
  }, [tasks, today]);

  const habitStats = useMemo(() => {
    const last7 = getLastNDays(7);
    const todayDone = habits.filter(h => h.completions && h.completions[today]).length;
    const avgRate = habits.length > 0
      ? habits.reduce((sum, h) => {
          const r = getCompletionRate(h.completions, h.frequency, last7);
          return sum + r.rate;
        }, 0) / habits.length
      : 0;
    const bestStreak = habits.reduce((best, h) => {
      const s = calculateCurrentStreak(h.completions, h.frequency, h.createdAt);
      return s > best ? s : best;
    }, 0);
    return { total: habits.length, todayDone, avgRate: Math.round(avgRate * 100), bestStreak };
  }, [habits, today]);

  const greeting = `Good ${timeOfDay}${settings.name ? `, ${settings.name}` : ''}`;

  return (
    <PageWrapper>
      {/* Greeting */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <GreetIcon size={20} style={{ color: 'var(--accent)' }} />
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{greeting}</h1>
        </div>
        <p className="text-sm italic" style={{ color: 'var(--text-tertiary)' }}>
          "{quote.text}" — {quote.author}
        </p>
      </div>

      {/* Today's Focus */}
      <div
        className="rounded-2xl p-5 mb-6"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-tertiary)' }}>
          Today's Focus
        </label>
        <input
          type="text"
          value={todayFocus}
          onChange={(e) => setTodayFocus(e.target.value)}
          placeholder="What's your main focus today?"
          className="w-full text-lg bg-transparent outline-none placeholder:opacity-40"
          style={{ color: 'var(--text-primary)', fontFamily: "'Libre Baskerville', serif" }}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard icon={CheckSquare} label="Active Tasks" value={taskStats.active} color="var(--accent)" />
        <StatCard icon={Target} label="Habits Today" value={`${habitStats.todayDone}/${habitStats.total}`} color="var(--success)" />
        <StatCard icon={Flame} label="Best Streak" value={`${habitStats.bestStreak}d`} color="var(--warning)" />
        <StatCard icon={TrendingUp} label="Focus Sessions" value={focusSessions} color="var(--accent)" />
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Today's Tasks */}
        <QuickSection title="Due Today" linkTo="/tasks" count={taskStats.dueToday + taskStats.overdue}>
          {taskStats.overdue > 0 && (
            <p className="text-xs font-medium" style={{ color: 'var(--danger)' }}>{taskStats.overdue} overdue</p>
          )}
          {taskStats.dueToday > 0 && (
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{taskStats.dueToday} due today</p>
          )}
          {taskStats.overdue === 0 && taskStats.dueToday === 0 && (
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Nothing due — nice!</p>
          )}
        </QuickSection>

        {/* Habit Progress */}
        <QuickSection title="Habit Streak" linkTo="/habits" count={`${habitStats.avgRate}%`}>
          <div className="w-full rounded-full h-2 mt-1" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${habitStats.avgRate}%`, backgroundColor: 'var(--success)' }}
            />
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>7-day average</p>
        </QuickSection>

        {/* Recent Journal */}
        <QuickSection title="Journal" linkTo="/journal" count={journalEntries.length}>
          {journalEntries.length > 0 ? (
            <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
              Last: {journalEntries[0].date}
            </p>
          ) : (
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Start writing today</p>
          )}
        </QuickSection>

        {/* Completed today */}
        <QuickSection title="Done Today" linkTo="/tasks" count={taskStats.completedToday}>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            {taskStats.completedToday > 0 ? 'Keep it up!' : 'Get started!'}
          </p>
        </QuickSection>
      </div>
    </PageWrapper>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <Icon size={18} style={{ color, marginBottom: '8px' }} />
      <div className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{value}</div>
      <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{label}</div>
    </div>
  );
}

function QuickSection({ title, linkTo, count, children }) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <Link
          to={linkTo}
          className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-70"
          style={{ color: 'var(--accent)' }}
        >
          View <ArrowRight size={12} />
        </Link>
      </div>
      {children}
    </div>
  );
}
