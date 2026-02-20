import { useState } from 'react';
import { useApp } from '../context/AppContext';
import PageWrapper from '../components/layout/PageWrapper';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DarkModeToggle from '../components/ui/DarkModeToggle';
import SliderInput from '../components/ui/SliderInput';
import { exportAllData, importAllData, clearAllData } from '../utils/storage';
import { Settings as SettingsIcon, User, Clock, Download, Upload, Trash2, Palette } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings, showToast } = useApp();
  const [clearConfirm, setClearConfirm] = useState(false);

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rhythm-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported', 'success');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          importAllData(data);
          showToast('Data imported — please refresh', 'success');
        } catch {
          showToast('Invalid file format', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClear = () => {
    clearAllData();
    showToast('All data cleared — please refresh', 'info');
    setClearConfirm(false);
  };

  return (
    <PageWrapper>
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Settings</h1>

      {/* Profile */}
      <SettingsSection icon={User} title="Profile">
        <SettingsField label="Your Name">
          <input
            type="text"
            value={settings.name || ''}
            onChange={(e) => updateSettings({ name: e.target.value })}
            placeholder="Enter your name"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
        </SettingsField>
      </SettingsSection>

      {/* Appearance */}
      <SettingsSection icon={Palette} title="Appearance">
        <SettingsField label="Theme">
          <DarkModeToggle />
        </SettingsField>
      </SettingsSection>

      {/* Focus Timer */}
      <SettingsSection icon={Clock} title="Focus Timer">
        <SettingsField label="Focus Duration (minutes)">
          <SliderInput
            value={settings.focusDuration || 25}
            onChange={(v) => updateSettings({ focusDuration: v })}
            min={5}
            max={60}
          />
        </SettingsField>
        <SettingsField label="Break Duration (minutes)">
          <SliderInput
            value={settings.breakDuration || 5}
            onChange={(v) => updateSettings({ breakDuration: v })}
            min={1}
            max={30}
          />
        </SettingsField>
      </SettingsSection>

      {/* Data */}
      <SettingsSection icon={Download} title="Data">
        <div className="flex flex-col gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 w-full"
            style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          >
            <Download size={16} /> Export Data
          </button>
          <button
            onClick={handleImport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 w-full"
            style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          >
            <Upload size={16} /> Import Data
          </button>
          <button
            onClick={() => setClearConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 w-full"
            style={{ backgroundColor: 'rgba(199,92,92,0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' }}
          >
            <Trash2 size={16} /> Clear All Data
          </button>
        </div>
      </SettingsSection>

      <ConfirmDialog
        isOpen={clearConfirm}
        onClose={() => setClearConfirm(false)}
        onConfirm={handleClear}
        title="Clear All Data"
        message="This will permanently delete all your tasks, habits, journal entries, and settings. This cannot be undone."
        confirmLabel="Clear Everything"
        danger
        requireType="DELETE"
      />
    </PageWrapper>
  );
}

function SettingsSection({ icon: Icon, title, children }) {
  return (
    <div
      className="rounded-2xl p-5 mb-4"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon size={16} style={{ color: 'var(--accent)' }} />
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      </div>
      {children}
    </div>
  );
}

function SettingsField({ label, children }) {
  return (
    <div className="mb-3 last:mb-0">
      <label className="text-xs font-medium block mb-1.5" style={{ color: 'var(--text-tertiary)' }}>{label}</label>
      {children}
    </div>
  );
}
