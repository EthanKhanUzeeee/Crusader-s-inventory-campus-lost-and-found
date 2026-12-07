import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { post } from './api.js';

const Context = createContext(null);
const SESSION_KEY = 'crusaders-inventory-session';

export function SessionProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [user, setUser] = useState(null);
  const [restoring, setRestoring] = useState(Boolean(token));
  const [sessionError, setSessionError] = useState('');

  function signOut() {
    sessionStorage.removeItem(SESSION_KEY);
    setToken('');
    setUser(null);
    setRestoring(false);
    setSessionError('');
  }

  function signIn(session) {
    sessionStorage.setItem(SESSION_KEY, session.token);
    setToken(session.token);
    setUser(session.user);
    setRestoring(false);
    setSessionError('');
  }

  useEffect(() => {
    if (!restoring || !token) return;
    const controller = new AbortController();
    post('getSession', {}, token, controller.signal).then(({ user: profile }) => {
      setUser(profile);
      setRestoring(false);
    }).catch(error => {
      if (controller.signal.aborted) return;
      signOut();
      setSessionError(error.message);
    });
    return () => controller.abort();
  }, [restoring, token]);

  async function request(action, data, signal) {
    try {
      return await post(action, data, token, signal);
    } catch (error) {
      if (error.code === 'UNAUTHENTICATED') {
        signOut();
        setSessionError(error.message);
      }
      throw error;
    }
  }

  return <Context.Provider value={{ user, restoring, signIn, signOut, request, sessionError }}>{children}</Context.Provider>;
}

export function useSession() { return useContext(Context); }

export function RequireRole({ role }) {
  const { user, restoring } = useSession();
  const location = useLocation();
  if (restoring) return <p className="page-width status-message" role="status">Restoring your session…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user.role !== role) return <Navigate to={user.role === 'OFFICE' ? '/office' : '/home'} replace />;
  return <Outlet />;
}
