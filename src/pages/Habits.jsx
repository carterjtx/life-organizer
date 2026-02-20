import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { todayString, getLastNDays, getDaysInMonth, formatShortDate } from '../utils/dateHelpers';
import { calculateCurrentStreak, calculateLongestStreak, getCompletionRate } from '../utils/streakCalculator';
import { Plus, Target, Flame, Trophy, TrendingUp, Trash2, Edit3, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { format, parseISO, getDay } from 'date-fns';

const habitColors = {
  terracotta: '#E07A5F',
  sage: '#6B9F71',
  ocean: '#5B8DB8',
  lavender: '#9B8EC4',
  gold: '#D4A843',
  rose: '#C75C5C',
};

const emojiOptions = ['✨', '💪', '📚', '🏃', '🧘', '💧', '🎯', '🌱', '💤', '🍎', '✍️', '🎵'];

export default function Habits() {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitDay, showToast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const today = todayString();
  const last7 = useMemo(() => getLastNDays(7), []);

  const handleSave = (data) => {
    if (editingHabit) {
      updateHabit(editingHabit.id, data);
      showToast('Habit updated', 'success');
    } else {
      addHabit(data);
      showToast('Habit created', 'success');
    }
    setShowForm(false);
    setEditingHabit(null);
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Habits</h1>
        <button
          onClick={() => { setEditingHabit(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
        >
          <Plus size={16} /> New Habit
        </button>
      </div>

      {habits.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No habits yet"
          description="Start building positive habits"
          actionLabel="Add Habit"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <>
          {/* Weekly Overview Header */}
          <div className="flex items-center gap-1 mb-2 pl-[52px]">
            {last7.map(d => (
              <div key={d} className="flex-1 text-center text-[10px] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                {format(parseISO(d), 'EEE')}
              </div>
            ))}
          </div>

          {/* Habit Cards */}
          <div className="flex flex-col gap-2">
            {habits.map(habit => (
              <HabitRow
                key={habit.id}
                habit={habit}
                days={last7}
                today={today}
                onToggle={(date) => toggleHabitDay(habit.id, date)}
                onSelect={() => setSelectedHabit(habit)}
                onEdit={() => { setEditingHabit(habit); setShowForm(true); }}
                onDelete={() => setDeleteConfirm(habit.id)}
              />
            ))}
          </div>
        </>
      )}

      {/* Habit Detail Modal */}
      {selectedHabit && (
        <HabitDetailModal
          habit={selectedHabit}
          onClose={() => setSelectedHabit(null)}
          onToggle={(date) => toggleHabitDay(selectedHabit.id, date)}
        />
      )}

      {/* Form Modal */}
      <HabitFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingHabit(null); }}
        onSave={handleSave}
        habit={editingHabit}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => { deleteHabit(deleteConfirm); setDeleteConfirm(null); showToast('Habit deleted', 'info'); }}
        title="Delete Habit"
        message="This will delete the habit and all its history. This cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </PageWrapper>
  );
}

function HabitRow({ habit, days, today, onToggle, onSelect, onEdit, onDelete }) {
  const streak = calculateCurrentStreak(habit.completions, habit.frequency, habit.createdAt);
  const color = habitColors[habit.color] || habitColors.terracotta;

  return (
    <div
      className="flex items-center gap-2 p-3 rounded-2xl group"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <button onClick={onSelect} className="flex items-center gap-2 min-w-[44px]">
        <span className="text-lg">{habit.icon}</span>
        <div className="hidden sm:block">
          <p className="text-xs font-medium truncate max-w-[80px]" style={{ color: 'var(--text-primary)' }}>{habit.name}</p>
          {streak > 0 && (
            <span className="text-[10px] flex items-center gap-0.5" style={{ color: 'var(--warning)' }}>
              <Flame size={9} /> {streak}
            </span>
          )}
        </div>
      </button>

      <div className="flex items-center gap-1 flex-1">
        {days.map(d => {
          const done = habit.completions && habit.completions[d];
          const isToday = d === today;
          return (
            <button
              key={d}
              onClick={() => onToggle(d)}
              className="flex-1 aspect-square max-w-[36px] rounded-lg flex items-center justify-center transition-all active:scale-90"
              style={{
                backgroundColor: done ? color : isToday ? 'var(--bg-secondary)' : 'transparent',
                border: isToday && !done ? `1px dashed ${color}` : done ? 'none' : '1px solid var(--border)',
                opacity: done ? 1 : 0.5,
              }}
            >
              {done && <Check size={14} style={{ color: '#fff' }} />}
            </button>
          );
        })}
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-1 rounded-lg" style={{ color: 'var(--text-tertiary)' }}><Edit3 size={13} /></button>
        <button onClick={onDelete} className="p-1 rounded-lg" style={{ color: 'var(--text-tertiary)' }}><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

function HabitDetailModal({ habit, onClose, onToggle }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const now = new Date();
  const viewDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const days = getDaysInMonth(year, month);
  const firstDayOfWeek = (getDay(new Date(year, month, 1)) + 6) % 7; // Monday = 0

  const streak = calculateCurrentStreak(habit.completions, habit.frequency, habit.createdAt);
  const longest = calculateLongestStreak(habit.completions, habit.frequency);
  const last30 = getLastNDays(30);
  const rate = getCompletionRate(habit.completions, habit.frequency, last30);
  const color = habitColors[habit.color] || habitColors.terracotta;

  return (
    <Modal isOpen={true} onClose={onClose} title={`${habit.icon} ${habit.name}`} size="lg">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <Flame size={16} style={{ color: 'var(--warning)', margin: '0 auto 4px' }} />
          <div className="text-lg font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{streak}</div>
          <div className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>Current</div>
        </div>
        <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <Trophy size={16} style={{ color: 'var(--accent)', margin: '0 auto 4px' }} />
          <div className="text-lg font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{longest}</div>
          <div className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>Longest</div>
        </div>
        <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <TrendingUp size={16} style={{ color: 'var(--success)', margin: '0 auto 4px' }} />
          <div className="text-lg font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{Math.round(rate.rate * 100)}%</div>
          <div className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>30-day</div>
        </div>
      </div>

      {/* Calendar */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setMonthOffset(m => m - 1)} className="p-1 rounded-lg" style={{ color: 'var(--text-tertiary)' }}>
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {format(viewDate, 'MMMM yyyy')}
        </span>
        <button
          onClick={() => setMonthOffset(m => m + 1)}
          disabled={monthOffset >= 0}
          className="p-1 rounded-lg disabled:opacity-30"
          style={{ color: 'var(--text-tertiary)' }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-medium py-1" style={{ color: 'var(--text-tertiary)' }}>{d}</div>
        ))}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e-${i}`} />)}
        {days.map(d => {
          const done = habit.completions && habit.completions[d];
          const isToday = d === todayString();
          return (
            <button
              key={d}
              onClick={() => onToggle(d)}
              className="aspect-square rounded-lg flex items-center justify-center text-[11px] font-medium transition-all active:scale-90"
              style={{
                backgroundColor: done ? color : 'transparent',
                color: done ? '#fff' : 'var(--text-secondary)',
                border: isToday && !done ? `1px solid ${color}` : 'none',
              }}
            >
              {parseInt(d.split('-')[2])}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function HabitFormModal({ isOpen, onClose, onSave, habit }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('✨');
  const [color, setColor] = useState('terracotta');
  const [frequency, setFrequency] = useState('daily');

  const prevRef = useState(habit);
  if (prevRef[0] !== habit) {
    prevRef[0] = habit;
    if (habit) {
      setName(habit.name || '');
      setIcon(habit.icon || '✨');
      setColor(habit.color || 'terracotta');
      setFrequency(habit.frequency || 'daily');
    } else {
      setName(''); setIcon('✨'); setColor('terracotta'); setFrequency('daily');
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), icon, color, frequency });
    setName(''); setIcon('✨'); setColor('terracotta'); setFrequency('daily');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={habit ? 'Edit Habit' : 'New Habit'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Habit name"
          autoFocus
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        />

        <div>
          <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>Icon</label>
          <div className="flex gap-2 flex-wrap">
            {emojiOptions.map(e => (
              <button
                key={e}
                type="button"
                onClick={() => setIcon(e)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all"
                style={{
                  backgroundColor: icon === e ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                  border: icon === e ? '2px solid var(--accent)' : '1px solid var(--border)',
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>Color</label>
          <div className="flex gap-2">
            {Object.entries(habitColors).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                className="w-8 h-8 rounded-full transition-all"
                style={{
                  backgroundColor: val,
                  border: color === key ? '3px solid var(--text-primary)' : '2px solid transparent',
                  transform: color === key ? 'scale(1.15)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>Frequency</label>
          <div className="flex gap-2">
            {['daily', 'weekdays'].map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                style={{
                  backgroundColor: frequency === f ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                  color: frequency === f ? 'var(--accent)' : 'var(--text-tertiary)',
                  border: frequency === f ? '1px solid var(--accent)' : '1px solid var(--border)',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full py-2.5 rounded-xl text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
        >
          {habit ? 'Update Habit' : 'Create Habit'}
        </button>
      </form>
    </Modal>
  );
}
