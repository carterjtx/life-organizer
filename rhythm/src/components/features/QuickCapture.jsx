import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../ui/Modal';
import useKeyboardShortcut from '../../hooks/useKeyboardShortcut';
import { Zap } from 'lucide-react';

export default function QuickCapture() {
  const { addTask, showToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');

  useKeyboardShortcut('q', () => setIsOpen(true));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), priority: 'low' });
    showToast('Task captured!', 'success');
    setTitle('');
    setIsOpen(false);
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={() => { setIsOpen(false); setTitle(''); }} title="Quick Capture" size="sm">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
            className="w-full px-3 py-3 rounded-xl text-sm outline-none mb-3"
            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-tertiary)' }}>Press Q to open</span>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            >
              <Zap size={14} /> Capture
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
