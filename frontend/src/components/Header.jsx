import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-logo" onClick={() => navTo('/')}>
          <div className="logo-icon">BL</div>
          <div className="logo-text">
            <span className="logo-main">BloodLink</span>
            <span className="logo-sub">Donor Registry</span>
          </div>
        </div>

        <nav className="header-nav">
          {!user && (
            <>
              <button className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => navTo('/')}>
                Home
              </button>
              <button className={`nav-link ${isActive('/login') ? 'active' : ''}`} onClick={() => navTo('/login')}>
                Login
              </button>
              <button className="btn btn-primary nav-cta" onClick={() => navTo('/register')}>
                Register
              </button>
            </>
          )}

          {user && user.role === 'user' && (
            <>
              <button className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => navTo('/dashboard')}>
                Dashboard
              </button>
              <div className="nav-user">
                <div className="nav-avatar">{user.full_name?.charAt(0)}</div>
                <span className="nav-username">{user.full_name}</span>
              </div>
              <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <button className={`nav-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => navTo('/admin')}>
                Admin Panel
              </button>
              <div className="nav-user">
                <div className="nav-avatar admin-avatar">{user.full_name?.charAt(0)}</div>
                <span className="nav-username">Admin</span>
              </div>
              <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>

        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span><span></span><span></span>
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {!user && (
            <>
              <button onClick={() => navTo('/')}>Home</button>
              <button onClick={() => navTo('/login')}>Login</button>
              <button onClick={() => navTo('/register')}>Register</button>
            </>
          )}
          {user && user.role === 'user' && (
            <>
              <button onClick={() => navTo('/dashboard')}>Dashboard</button>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
          {user && user.role === 'admin' && (
            <>
              <button onClick={() => navTo('/admin')}>Admin Panel</button>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
