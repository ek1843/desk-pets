import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { ADMIN_SESSION_KEY } from '../data/storageKeys';
import { useToast } from './ToastContext';

interface AdminContextValue {
  isAdmin: boolean;
  enterAdminMode: () => void;
  exitAdminMode: () => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

/**
 * NOTE ON SECURITY: this is an interface convenience for the prototype only.
 * Ctrl+Shift+Right-click is NOT authentication — anyone with the app open
 * can trigger it. A production build must gate Admin Mode behind a real
 * authenticated session (see README "Production security recommendations").
 */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean>(
    () => window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true',
  );
  const { showToast } = useToast();

  const enterAdminMode = useCallback(() => {
    setIsAdmin(true);
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    showToast('Admin Mode enabled', 'info');
  }, [showToast]);

  const exitAdminMode = useCallback(() => {
    setIsAdmin(false);
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'false');
    showToast('Admin Mode disabled', 'info');
  }, [showToast]);

  useEffect(() => {
    function handleContextMenu(e: MouseEvent) {
      if (e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        setIsAdmin((prev) => {
          const next = !prev;
          window.sessionStorage.setItem(ADMIN_SESSION_KEY, String(next));
          showToast(next ? 'Admin Mode enabled' : 'Admin Mode disabled', 'info');
          return next;
        });
      }
    }
    window.addEventListener('contextmenu', handleContextMenu);
    return () => window.removeEventListener('contextmenu', handleContextMenu);
  }, [showToast]);

  return (
    <AdminContext.Provider value={{ isAdmin, enterAdminMode, exitAdminMode }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
