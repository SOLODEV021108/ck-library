import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Menu, X, BookMarked, Shield, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, signOut, hasRole } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setMobileOpen(false);
    } else {
      navigate('/search');
    }
  };

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/discover', label: 'Discover' },
    { to: '/latest', label: 'Latest' },
    { to: '/subjects', label: 'Subjects' },
    { to: '/authors', label: 'Authors' },
    { to: '/audiobooks', label: 'Audiobooks' },
  ];

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="./logo.svg"
              alt="CK Library"
              className="h-8 w-8 rounded-lg transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-none">
              <span className="text-[15px] font-semibold tracking-tight text-white">
                CK <span className="text-[#D6B36A]">Library</span>
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-[13px] font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, authors, ISBN..."
              className="w-52 md:w-64 lg:w-72 rounded-full bg-[#141418] border border-[#292930] py-1.5 pl-9 pr-4 text-[13px] text-white placeholder-[#71717A] focus:outline-none focus:border-[#D6B36A]/60 transition-colors"
            />
          </form>

          <Link
            to="/library"
            title="My Library"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#292930] bg-[#141418] px-3 py-1.5 text-[12px] font-medium text-[#E4E4E7] hover:border-[#D6B36A]/50 transition-colors"
          >
            <BookMarked className="w-3.5 h-3.5 text-[#D6B36A]" />
            <span className="hidden md:inline">Library</span>
          </Link>

          {hasRole(['admin', 'super_admin', 'moderator']) && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#D6B36A]/40 bg-[#D6B36A]/10 px-3 py-1.5 text-[12px] font-medium text-[#D6B36A] hover:bg-[#D6B36A]/20 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1C22] border border-[#292930] px-2.5 py-1 text-[12px] text-white hover:border-[#D6B36A]/50 transition-colors"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D6B36A]/20 text-[#D6B36A] font-semibold text-[11px]">
                  {user.displayName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden md:inline max-w-[100px] truncate">{user.displayName}</span>
              </Link>
              <button
                onClick={() => signOut()}
                title="Sign out"
                className="p-1.5 rounded-full text-[#A1A1AA] hover:text-white hover:bg-[#1C1C22] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#09090B] px-3.5 py-1.5 text-[12px] font-semibold hover:bg-[#E4E4E7] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#1C1C22]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#292930] bg-[#09090B] px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, authors, ISBN..."
              className="w-full rounded-full bg-[#141418] border border-[#292930] py-2 pl-9 pr-4 text-[13px] text-white"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#141418] px-3 py-2 text-[13px] text-[#E4E4E7] hover:bg-[#1C1C22]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/library"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#141418] px-3 py-2 text-[13px] text-[#D6B36A]"
            >
              My Library
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#141418] px-3 py-2 text-[13px] text-[#A1A1AA]"
            >
              Admin Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
