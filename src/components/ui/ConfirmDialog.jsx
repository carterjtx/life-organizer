import { useState } from 'react';
import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, requireType = null }) {
  const [typed, setTyped] = useState('');

  const handleConfirm = () => {
    if (requireType && typed !== requireType) return;
    onConfirm();
    setTyped('');
    onClose();
  };

  const handleClose = () => {
    setTyped('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="sm">
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{message}</p>
      {requireType && (
        <input
          type="text"
          placeholder={`Type "${requireType}" to confirm`}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="w-full px-3 py-2 rounded-xl text-sm mb-4 outline-none"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
          }}
        />
      )}
      <div className="flex gap-3 justify-end">
        <button
          onClick={handleClose}
          className="px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
          style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={requireType && typed !== requireType}
          className="px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 disabled:opacity-40"
          style={{
            backgroundColor: danger ? 'var(--danger)' : 'var(--accent)',
            color: '#fff',
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
