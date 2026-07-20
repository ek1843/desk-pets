import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAdmin } from '../../context/AdminContext';
import { ALL_PAGE_IDS } from '../../data/pageDefinitions';

export default function Navbar() {
  const { appData } = useData();
  const { isAdmin } = useAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!appData) return null;

  const navItems = ALL_PAGE_IDS.map((id) => appData.pages[id])
    .filter((page) => {
      if (page.id === 'settings') return isAdmin;
      return page.visible || isAdmin;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[var(--color-sky-100)]">
      <nav aria-label="Primary" className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-xl bg-[var(--color-ink-900)] flex items-center justify-center text-white font-display font-bold"
            >
              DP
            </span>
            <span className="font-display font-bold text-[var(--color-ink-900)] text-lg">
              Desk Pet
            </span>
          </div>

          <ul className="hidden md:flex items-center gap-1">
            {navItems.map((page) => (
              <li key={page.id}>
                <NavLink
                  to={page.route}
                  end={page.route === '/'}
                  className={({ isActive }) =>
                    'px-3 py-2 rounded-lg text-sm font-semibold transition-colors ' +
                    (isActive
                      ? 'bg-[var(--color-sky-100)] text-[var(--color-ink-900)]'
                      : 'text-[var(--color-ink-800)] hover:bg-[var(--color-cloud-50)]') +
                    (page.id === 'settings' ? ' flex items-center gap-1' : '')
                  }
                >
                  {page.id === 'settings' && <span aria-hidden="true">⚙</span>}
                  {page.menuLabel}
                  {!page.visible && isAdmin && (
                    <span className="ml-1 text-[10px] uppercase tracking-wide text-[var(--color-danger-600)]">
                      hidden
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[var(--color-cloud-50)]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span aria-hidden="true" className="text-xl">
              {mobileOpen ? '✕' : '☰'}
            </span>
          </button>
        </div>

        {mobileOpen && (
          <ul id="mobile-nav" className="md:hidden pb-4 flex flex-col gap-1">
            {navItems.map((page) => (
              <li key={page.id}>
                <NavLink
                  to={page.route}
                  end={page.route === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    'block px-3 py-2.5 rounded-lg text-sm font-semibold ' +
                    (isActive
                      ? 'bg-[var(--color-sky-100)] text-[var(--color-ink-900)]'
                      : 'text-[var(--color-ink-800)] hover:bg-[var(--color-cloud-50)]')
                  }
                >
                  {page.menuLabel}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
