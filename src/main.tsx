import { lazy, Suspense } from 'react';
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { LayoutDashboard, ChartColumn, History as Clock, LogOut } from 'lucide-react';
import { useStore } from './ledger';
import Landing from './Landing';
import Dashboard from './Dashboard';
const History = lazy(() => import('./Views').then(v => ({ default: v.History })));
const Insights = lazy(() => import('./Views').then(v => ({ default: v.Insights })));
import './index.css';

const TABS = [['/', 'Dashboard', LayoutDashboard], ['/insights', 'Insights', ChartColumn], ['/history', 'History', Clock]] as const;

function App() {
  const { user, data, logout } = useStore();
  const { pathname } = useLocation();
  if (!user) return <Landing />;
  const txs = data[user] ?? [];
  return (
    <div className="mx-auto max-w-5xl p-4">
      <nav className="glass mb-5 flex flex-wrap items-center gap-2 !p-3">
        <strong className="mr-auto px-2">Student Ledger AI</strong>
        {TABS.map(([to, name, Icon]) => <NavLink key={to} to={to} end
          className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-white/15' : 'text-slate-400'}`}><Icon size={16} />{name}</NavLink>)}
        <button onClick={logout} aria-label="Sign out" className="p-2 text-slate-400"><LogOut size={18} /></button>
      </nav>
      <AnimatePresence mode="wait">
        <motion.main key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <Suspense fallback={<p className="glass">Loading…</p>}>
            <Routes location={pathname}>
              <Route path="/insights" element={<Insights txs={txs} />} />
              <Route path="/history" element={<History txs={txs} />} />
              <Route path="*" element={<Dashboard txs={txs} />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><HashRouter><App /></HashRouter></MotionConfig>);
