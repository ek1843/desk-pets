import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AdminBanner from './AdminBanner';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
      >
        Skip to main content
      </a>
      <AdminBanner />
      <Navbar />
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-[var(--color-sky-100)] py-6 text-center text-xs text-[var(--color-ink-700)]">
        Desk Pet of the Month · Admin Mode: Ctrl+Shift+Right-click anywhere
      </footer>
    </div>
  );
}
