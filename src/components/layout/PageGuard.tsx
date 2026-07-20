import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAdmin } from '../../context/AdminContext';
import type { PageId } from '../../types';

interface Props {
  pageId: PageId;
  children: ReactNode;
}

/** Guards ordinary content pages (Home/Vote/Referral/Offers/TBD). Admins may
 * preview a hidden page directly (e.g. to finish configuring TBD before
 * enabling it); regular visitors are redirected to Home. */
export default function PageGuard({ pageId, children }: Props) {
  const { appData, loading } = useData();
  const { isAdmin } = useAdmin();

  if (loading || !appData) return null;

  const page = appData.pages[pageId];
  if (!page.visible && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

/** Guards the Settings page: only reachable while Admin Mode is active,
 * regardless of URL. */
export function SettingsGuard({ children }: { children: ReactNode }) {
  const { isAdmin } = useAdmin();
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
