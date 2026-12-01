import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Blend,
  Users,
  HeartHandshake,
  CalendarDays,
  Wallet,
  CloudSun,
  Images,
  Menu,
  X,
} from 'lucide-react';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Blend, end: true },
  { to: '/partners', label: 'Partners', icon: Users },
  { to: '/compatibility', label: 'Compatibility', icon: HeartHandshake },
  { to: '/itinerary', label: 'Itinerary', icon: CalendarDays },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/weather', label: 'Weather', icon: CloudSun },
  { to: '/memories', label: 'Memory Wall', icon: Images },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar-wrapper">
      <div className="container navbar">
        <NavLink to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <span className="brand-badge">
            <Blend size={20} strokeWidth={2.3} />
          </span>
          <span className="brand-text">
            Weekend <span>Blender</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item-active' : ''}`
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
