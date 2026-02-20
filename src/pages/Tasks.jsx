import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageWrapper from '../components/layout/PageWrapper';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { isOverdue, isDueToday, formatShortDate } from '../utils/dateHelpers';
import { Plus, CheckSquare, Circle, CheckCircle, Trash2, Edit3, Calendar, Flag, Search, Filter } from 'lucide-react';

const priorityColors = { high: 'var(--danger)', medium: 'var(--warning)', low: 'var(--text-tertiary)' };
const priorityLabels = { high: 'High', medium: 'Medium', low: 'Low' };
const filterOptions = ['all', 'active', 'completed', 'overdue', 'today'];

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask, showToast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let result = [...tasks];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q)));
    }
    switch (filter) {
      case 'active': result = result.filter(t => !t.completed); break;
      case 'completed': result = result.filter(t => t.completed); break;
      case 'overdue': result = result.filter(t => !t.completed && isOverdue(t.dueDate)); break;
      case 'today': result = result.filter(t => !t.completed && isDueToday(t.dueDate)); break;
    }
    result.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const p = { high: 0, medium: 1, low: 2 };
      if (p[a.priority] !== p[b.priority]) return p[a.priority] - p[b.priority];
      return (b.order || 0) - (a.order || 0);
    });
    return result;
  }, [tasks, filter, search]);

  const handleSave = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      showToast('Task updated', 'success');
    } else {
      addTask(data);
      showToast('Task added', 'success');
    }
    setShowForm(false);
    setEditingTask(null);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    deleteTask(id);
    showToast('Task deleted', 'info');
    setDeleteConfirm(null);
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Tasks</h1>
        <button
          onClick={() => { setEditingTask(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
        >
          <Plus size={16} /> Add Task
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div
          className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl"
          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="bg-transparent outline-none text-sm flex-1"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {filterOptions.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                backgroundColor: filter === f ? 'var(--accent-soft)' : 'transparent',
                color: filter === f ? 'var(--accent)' : 'var(--text-tertiary)',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={search ? 'No matches' : 'No tasks yet'}
          description={search ? 'Try a different search' : 'Add your first task to get started'}
          actionLabel={!search ? 'Add Task' : undefined}
          onAction={!search ? () => setShowForm(true) : undefined}
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task.id)}
              onEdit={() => handleEdit(task)}
              onDelete={() => setDeleteConfirm(task.id)}
            />
          ))}
        </div>
      )}

      {/* Task Form Modal */}
      <TaskFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingTask(null); }}
        onSave={handleSave}
        task={editingTask}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm)}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        confirmLabel="Delete"
        danger
      />
    </PageWrapper>
  );
}

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = !task.completed && isOverdue(task.dueDate);
  const dueToday = !task.completed && isDueToday(task.dueDate);

  return (
    <div
      className="flex items-start gap-3 p-4 rounded-2xl group transition-all"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        opacity: task.completed ? 0.6 : 1,
      }}
    >
      <button onClick={onToggle} className="mt-0.5 flex-shrink-0 transition-transform active:scale-90">
        {task.completed ? (
          <CheckCircle size={20} style={{ color: 'var(--success)' }} className="check-pop" />
        ) : (
          <Circle size={20} style={{ color: 'var(--border)' }} />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium ${task.completed ? 'line-through' : ''}`}
          style={{ color: 'var(--text-primary)' }}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-tertiary)' }}>{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {task.priority && task.priority !== 'low' && (
            <span className="flex items-center gap-1 text-[10px] font-medium" style={{ color: priorityColors[task.priority] }}>
              <Flag size={10} /> {priorityLabels[task.priority]}
            </span>
          )}
          {task.dueDate && (
            <span
              className="flex items-center gap-1 text-[10px] font-medium"
              style={{ color: overdue ? 'var(--danger)' : dueToday ? 'var(--accent)' : 'var(--text-tertiary)' }}
            >
              <Calendar size={10} /> {overdue ? 'Overdue' : dueToday ? 'Today' : formatShortDate(task.dueDate)}
            </span>
          )}
          {task.category && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-tertiary)' }}>
              {task.category}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-tertiary)' }}>
          <Edit3 size={14} />
        </button>
        <button onClick={onDelete} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-tertiary)' }}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function TaskFormModal({ isOpen, onClose, onSave, task }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('low');
  const [category, setCategory] = useState('');

  const resetForm = () => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setDueDate(task.dueDate || '');
      setPriority(task.priority || 'low');
      setCategory(task.category || '');
    } else {
      setTitle(''); setDescription(''); setDueDate(''); setPriority('low'); setCategory('');
    }
  };

  // Reset when modal opens
  useState(() => { resetForm(); });

  // Also reset when task changes
  const prevTaskRef = useState(task);
  if (prevTaskRef[0] !== task) {
    prevTaskRef[0] = task;
    if (isOpen) resetForm();
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), description: description.trim(), dueDate: dueDate || null, priority, category: category.trim() });
    setTitle(''); setDescription(''); setDueDate(''); setPriority('low'); setCategory('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Task' : 'New Task'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          autoFocus
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-tertiary)' }}>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-tertiary)' }}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category (optional)"
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="w-full py-2.5 rounded-xl text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
        >
          {task ? 'Update Task' : 'Add Task'}
        </button>
      </form>
    </Modal>
  );
}
