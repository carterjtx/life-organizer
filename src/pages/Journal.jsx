import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageWrapper from '../components/layout/PageWrapper';
import EmptyState from '../components/ui/EmptyState';
import { todayString, formatDisplayDate } from '../utils/dateHelpers';
import { BookOpen, Search, Plus, ChevronDown, ChevronUp } from 'lucide-react';

const moodOptions = [
  { emoji: '😊', label: 'Great' },
  { emoji: '🙂', label: 'Good' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '😔', label: 'Low' },
  { emoji: '😢', label: 'Rough' },
];

export default function Journal() {
  const { journalEntries, saveJournalEntry, showToast } = useApp();
  const today = todayString();
  const [search, setSearch] = useState('');
  const [expandedEntry, setExpandedEntry] = useState(null);

  const todayEntry = journalEntries.find(e => e.date === today);
  const [mood, setMood] = useState(todayEntry?.mood || '');
  const [gratitude, setGratitude] = useState(todayEntry?.gratitude || '');
  const [note, setNote] = useState(todayEntry?.note || '');
  const [showEditor, setShowEditor] = useState(!todayEntry);

  const filtered = useMemo(() => {
    if (!search) return journalEntries;
    const q = search.toLowerCase();
    return journalEntries.filter(e =>
      (e.note && e.note.toLowerCase().includes(q)) ||
      (e.gratitude && e.gratitude.toLowerCase().includes(q)) ||
      (e.date && e.date.includes(q))
    );
  }, [journalEntries, search]);

  const handleSave = () => {
    saveJournalEntry({ date: today, mood, gratitude: gratitude.trim(), note: note.trim() });
    showToast('Journal saved', 'success');
    setShowEditor(false);
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Journal</h1>
        {todayEntry && !showEditor && (
          <button
            onClick={() => setShowEditor(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
            style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
          >
            Edit Today
          </button>
        )}
      </div>

      {/* Today's Entry Editor */}
      {showEditor && (
        <div
          className="rounded-2xl p-5 mb-6"
          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            {formatDisplayDate(today)}
          </h2>

          {/* Mood */}
          <div className="mb-4">
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>How are you feeling?</label>
            <div className="flex gap-2">
              {moodOptions.map(m => (
                <button
                  key={m.label}
                  onClick={() => setMood(m.label)}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1"
                  style={{
                    backgroundColor: mood === m.label ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                    border: mood === m.label ? '1px solid var(--accent)' : '1px solid var(--border)',
                  }}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span className="text-[10px]" style={{ color: mood === m.label ? 'var(--accent)' : 'var(--text-tertiary)' }}>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Gratitude */}
          <div className="mb-4">
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>What are you grateful for?</label>
            <textarea
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="I'm grateful for..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>

          {/* Note */}
          <div className="mb-4">
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-tertiary)' }}>Daily note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reflect on your day..."
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="flex gap-3 justify-end">
            {todayEntry && (
              <button
                onClick={() => setShowEditor(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Cancel
              </button>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            >
              Save Entry
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      {journalEntries.length > 0 && (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl mb-4"
          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries..."
            className="bg-transparent outline-none text-sm flex-1"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
      )}

      {/* Past Entries */}
      {filtered.length === 0 && !showEditor ? (
        <EmptyState
          icon={BookOpen}
          title="No journal entries"
          description="Start reflecting on your day"
          actionLabel="Write Today"
          onAction={() => setShowEditor(true)}
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(entry => (
            <JournalEntryCard
              key={entry.date}
              entry={entry}
              isExpanded={expandedEntry === entry.date}
              onToggle={() => setExpandedEntry(expandedEntry === entry.date ? null : entry.date)}
              isToday={entry.date === today}
            />
          ))}
        </div>
      )}
    </PageWrapper>
  );
}

function JournalEntryCard({ entry, isExpanded, onToggle, isToday }) {
  const moodEmoji = moodOptions.find(m => m.label === entry.mood)?.emoji || '';

  return (
    <div
      className="rounded-2xl p-4 transition-all"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <button onClick={onToggle} className="w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          {moodEmoji && <span className="text-lg">{moodEmoji}</span>}
          <div className="text-left">
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {isToday ? 'Today' : formatDisplayDate(entry.date)}
            </p>
            {entry.note && (
              <p className="text-xs truncate max-w-[200px]" style={{ color: 'var(--text-tertiary)' }}>
                {entry.note}
              </p>
            )}
          </div>
        </div>
        {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-tertiary)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-tertiary)' }} />}
      </button>

      {isExpanded && (
        <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
          {entry.mood && (
            <div className="mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>Mood: </span>
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{entry.mood}</span>
            </div>
          )}
          {entry.gratitude && (
            <div className="mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>Grateful for: </span>
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{entry.gratitude}</span>
            </div>
          )}
          {entry.note && (
            <div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>Note: </span>
              <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>{entry.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
