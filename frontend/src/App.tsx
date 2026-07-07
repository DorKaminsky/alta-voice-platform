import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { DashboardPage } from './pages/DashboardPage';
import { AgentBuilderPage } from './pages/AgentBuilderPage';
import { LeadsPage } from './pages/LeadsPage';
import { MeetingsPage } from './pages/MeetingsPage';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="layout">
          <Sidebar />
          <main className="main">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/builder" element={<AgentBuilderPage />} />
              <Route path="/leads" element={<LeadsPage />} />
              <Route path="/meetings" element={<MeetingsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

const NAV = [
  { path: '/',         icon: '⊞', label: 'Dashboard' },
  { path: '/builder',  icon: '🤖', label: 'Agent Builder' },
  { path: '/leads',    icon: '👥', label: 'Leads' },
  { path: '/meetings', icon: '📅', label: 'Meetings' },
];

function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">Alta</div>
        <div className="logo-sub">Voice AI Platform</div>
      </div>
      <nav className="sidebar-nav">
        {NAV.map(item => (
          <button
            key={item.path}
            className={`nav-item ${pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-dim)' }}>
        Powered by Claude + Vapi
      </div>
    </aside>
  );
}
