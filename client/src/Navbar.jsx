import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme, useAuth } from './lib.js';

export default function Navbar() {
  const [theme, toggle] = useTheme();
  const { isLoggedIn, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const go = useNavigate();

  return (
    <header className="nav">
      <Link className="logo" to="/">Ghar<span>Kaam</span></Link>
      <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
        <a href="/#services">Services</a>
        <a href="/#how">How it works</a>
        <a href="/#bookings">My bookings</a>
        {isLoggedIn ? (
          <>
            <Link to="/clients">Clients</Link>
            <button className="link" onClick={() => { logout(); go('/'); }}>Log out</button>
          </>
        ) : <Link to="/login">Log in</Link>}
      </nav>
      <button className="icon-btn" onClick={toggle} aria-label="Toggle day and night mode" title={theme === 'dark' ? 'Switch to day' : 'Switch to night'}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
      <button className="icon-btn burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
    </header>
  );
}
