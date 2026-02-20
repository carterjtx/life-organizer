import { Routes, Route } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Sidebar from './components/layout/Sidebar';
import MobileNav from './components/layout/MobileNav';
import ToastContainer from './components/ui/Toast';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Habits from './pages/Habits';
import Journal from './pages/Journal';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import PomodoroFAB from './components/features/PomodoroFAB';
import QuickCapture from './components/features/QuickCapture';

export default function App() {
  const { onboardingComplete } = useApp();

  if (!onboardingComplete) {
    return <Onboarding />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Sidebar />
      <MobileNav />
      <main className="md:ml-[240px]">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <PomodoroFAB />
      <QuickCapture />
      <ToastContainer />
    </div>
  );
}
