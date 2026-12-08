import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AuthPage } from './auth-pages.jsx';
import { OfficeDashboard, StudentDashboard } from './dashboards.jsx';
import { Home } from './feed.jsx';
import { ItemPage, ReportPage } from './reports.jsx';
import { RequireRole, SessionProvider, useSession } from './session.jsx';
import { Nav, PageHeading, Status } from './ui.jsx';
import './styles.css';

function Start() {
  const { user, restoring } = useSession();
  if (restoring) return <Status>Restoring your session…</Status>;
  return <Navigate replace to={user ? user.role === 'OFFICE' ? '/office' : '/home' : '/login'} />;
}

function Shell() { return <><Nav /><Outlet /></>; }

function ScrollReset() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}

function ItemRoute() {
  const { itemId } = useParams();
  return <ItemPage key={itemId} />;
}

function About() {
  const { user } = useSession();
  return <main className="page-width page-content">
    <PageHeading title="About us" />
    <section className="panel about-panel">
      <p>The Campus Lost & Found is the central hub for reporting misplaced belongings, logging turned-in items, and verifying ownership safely through the campus office. Built with privacy-first verification, every claim requires unique identifying details before an item is released—keeping campus property secure and honest.
         Developed as a CSCC 20 Object-Oriented Programming (OOP) Finals Project.</p>
      <Link className="button" to={user?.role === 'OFFICE' ? '/office' : '/home'}>Done</Link>
    </section>
  </main>;
}

function App() {
  return <BrowserRouter><SessionProvider>
    <ScrollReset />
    <Routes>
      <Route index element={<Start />} />
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage register key="register" />} />
      <Route element={<Shell />}>
        <Route path="/home" element={<Home />} />
        <Route path="/items/:itemId" element={<ItemRoute />} />
        <Route path="/about" element={<About />} />
        <Route element={<RequireRole role="STUDENT" />}>
          <Route path="/report/found" element={<ReportPage found key="found" />} />
          <Route path="/report/lost" element={<ReportPage key="lost" />} />
          <Route path="/profile" element={<StudentDashboard />} />
        </Route>
        <Route element={<RequireRole role="OFFICE" />}>
          <Route path="/office" element={<OfficeDashboard />} />
        </Route>
        <Route path="*" element={<main className="page-width page-content">
          <PageHeading title="Page not found" />
          <Link to="/home" className="button">Browse campus items</Link>
        </main>} />
      </Route>
    </Routes>
  </SessionProvider></BrowserRouter>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
