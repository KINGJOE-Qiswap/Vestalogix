import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const landingNavLinks = [
  { name: 'Home', hash: '#hero' },
  { name: 'Services', hash: '#services' },
  { name: 'About', hash: '#about' },
  { name: 'Contact', hash: '#contact' },
];

const appLinks = [
  { name: 'Dashboard', to: '/dashboard' },
  { name: 'Shipments', to: '/shipper' },
  { name: 'Tracking', to: '/tracking' },
  { name: 'Documents', to: '/documents' },
  { name: 'Wallet', to: '/wallet' },
  { name: 'Profile', to: '/profile' },
  { name: 'Contact', to: '/contact' },
];

const logo = (
  <Link
    to="/"
    className="flex items-center gap-2 text-white font-bold text-xl tracking-tight"
  >
    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/30">
      V
    </div>
    <span>Vestalogix</span>
  </Link>
);

const mobileToggle = (isOpen, onToggle) => (
  <button
    className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
    onClick={onToggle}
    aria-label="Toggle navigation menu"
    aria-expanded={isOpen}
  >
    {isOpen ? (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ) : (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    )}
  </button>
);

const desktopLinks = (links, closeMenu, pathname) => (
  <div className="hidden md:flex items-center gap-8">
    {links.map((link) => {
      const isActive = link.to
        ? pathname === link.to
        : window.location.hash === link.hash;
      return (
        <Link
          key={link.name}
          to={link.to || link.hash}
          className={`text-sm font-medium transition-colors ${
            isActive ? 'text-blue-400' : 'text-slate-300 hover:text-white'
          }`}
          onClick={closeMenu}
        >
          {link.name}
        </Link>
      );
    })}
  </div>
);

const mobileLinks = (links, closeMenu) => (
  <div className="md:hidden bg-slate-950 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2">
      {links.map((link) => (
        <Link
          key={link.name}
          to={link.to || link.hash}
          className="block px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors"
          onClick={closeMenu}
        >
          {link.name}
        </Link>
      ))}
    </div>
  </div>
);

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/auth', { replace: true });
    closeMenu();
  };

  // While auth state is still loading, render nothing to avoid a flash of the wrong menu.
  if (loading) return null;

  // ---------- Logged-out: original landing navigation (design unchanged) ----------
  if (!user) {
    return (
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-slate-950/90 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {logo}
            {desktopLinks(landingNavLinks, closeMenu, pathname)}
            <Link
              to="/auth"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40"
              onClick={closeMenu}
            >
              Get Started
            </Link>
            {mobileToggle(isOpen, () => setIsOpen((prev) => !prev))}
          </div>
        </div>

        {isOpen && (
          <>
            {mobileLinks(landingNavLinks, closeMenu)}
            <Link
              to="/auth"
              className="block px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg text-center transition-colors shadow-lg shadow-blue-600/20"
              onClick={closeMenu}
            >
              Get Started
            </Link>
          </>
        )}
      </nav>
    );
  }

  // ---------- Logged-in: full feature navigation ----------
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {logo}
          {desktopLinks(appLinks, closeMenu, pathname)}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-xs text-slate-300">@{user?.user_metadata?.username || "Pi User"}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40"
            >
              Logout
            </button>
          </div>
          {mobileToggle(isOpen, () => setIsOpen((prev) => !prev))}
        </div>
      </div>

      {isOpen && (
        <>
          {mobileLinks(appLinks, closeMenu)}
          <button
            onClick={handleLogout}
            className="block w-full px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg text-center transition-colors shadow-lg shadow-blue-600/20"
          >
            Logout
          </button>
        </>
      )}
    </nav>
  );
}
