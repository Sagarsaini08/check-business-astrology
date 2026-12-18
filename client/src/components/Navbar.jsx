import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sparkles, LayoutDashboard, LogOut } from 'lucide-react';
import CelestiaLogo from './CelestiaLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <CelestiaLogo size={34} />
        </Link>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          {isLanding ? (
            <>
              <a href="#features" className="nav-link" onClick={closeMenu}>
                Features
              </a>
              <a href="#how-it-works" className="nav-link" onClick={closeMenu}>
                How It Works
              </a>
              <a href="#sample-reading" className="nav-link" onClick={closeMenu}>
                Sample Reading
              </a>
              <a href="#faq" className="nav-link" onClick={closeMenu}>
                FAQ
              </a>
            </>
          ) : (
            <Link to="/" className="nav-link" onClick={closeMenu}>
              Home
            </Link>
          )}

          {isAuthenticated ? (
            <div className="navbar-actions">
              <Link to="/dashboard" className="nav-link nav-link-icon" onClick={closeMenu}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              <Link to="/consultation/new" className="btn btn-primary btn-sm" onClick={closeMenu}>
                <Sparkles size={15} />
                <span>New Reading</span>
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                title={`Sign out (${user?.name})`}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="navbar-actions">
              <Link to="/login" className="nav-link" onClick={closeMenu}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                <Sparkles size={15} />
                <span>Get Your Reading</span>
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
