import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Users,
  HeartHandshake,
  Wallet,
  CloudSun,
  Images,
  Activity,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Database,
} from 'lucide-react';
import { fetchBackendHealth } from '../api/client';
import './HomePage.css';

const UPCOMING_MODULES = [
  {
    title: 'Meet Your Weekend Partner',
    path: '/partners',
    icon: Users,
    accent: 'violet',
    description:
      'Create two personality profiles covering energy, indoor vs. outdoor preference, pace, schedule, and favorite activities.',
  },
  {
    title: 'Compatibility Meter',
    path: '/compatibility',
    icon: HeartHandshake,
    accent: 'coral',
    description:
      'Calculate a real match score highlighting shared hobbies, contrasting traits, and your biggest personality difference.',
  },
  {
    title: 'Budget Blender',
    path: '/budget',
    icon: Wallet,
    accent: 'amber',
    description:
      'Combine both budgets, track estimated activity costs per person, and surface smart budget-friendly swaps.',
  },
  {
    title: 'Weather-Aware Plans',
    path: '/weather',
    icon: CloudSun,
    accent: 'teal',
    description:
      'Pull live Open-Meteo forecasts for your weekend dates and adapt indoor and outdoor plans to actual weather.',
  },
  {
    title: 'Memory Wall',
    path: '/memories',
    icon: Images,
    accent: 'violet',
    description:
      'Upload weekend photos via Cloudinary, write captions and highlights, and save your shared story.',
  },
];

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [healthState, setHealthState] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const loadHealth = useCallback(async () => {
    setHealthState('loading');
    setErrorMsg('');
    try {
      const data = await fetchBackendHealth();
      setHealth(data);
      setHealthState('online');
    } catch (err) {
      setHealth(null);
      setHealthState('offline');
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Unable to reach Express backend.'
      );
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  return (
    <div className="container home-page">
      <section className="hero-section animate-fade-up">
        <div className="hero-copy">
          <div className="hero-pill">
            <Sparkles size={15} />
            <span>Phase 1 Complete · Full-Stack Foundation Live</span>
          </div>
          <h1>
            Blend two personalities into <span>one unforgettable weekend.</span>
          </h1>
          <p className="hero-subtitle">
            Weekend Blender helps two friends, partners, or roommates align
            vibes, budgets, live weather forecasts, and shared memories in one
            modern workspace.
          </p>
          <div className="hero-actions">
            <Link to="/partners" className="btn btn-primary">
              <span>Explore Roadmap</span>
              <ArrowRight size={17} />
            </Link>
            <a href="#system-status" className="btn btn-secondary">
              <Activity size={17} />
              <span>Check API Health</span>
            </a>
          </div>
        </div>

        <aside id="system-status" className="health-card" aria-live="polite">
          <div className="health-card-header">
            <div className="health-title-group">
              <span className="health-icon-wrap">
                <Activity size={19} />
              </span>
              <div>
                <h2>Live Backend Status</h2>
                <p>GET /api/health via Axios</p>
              </div>
            </div>
            <button
              type="button"
              className="refresh-btn"
              onClick={loadHealth}
              disabled={healthState === 'loading'}
              aria-label="Refresh backend health status"
            >
              <RefreshCw
                size={16}
                className={healthState === 'loading' ? 'spin' : ''}
              />
            </button>
          </div>

          {healthState === 'loading' && (
            <div className="health-body health-loading">
              Checking Express server connection...
            </div>
          )}

          {healthState === 'online' && health && (
            <div className="health-body">
              <div className="status-badge status-online">
                <CheckCircle2 size={16} />
                <span>API Online ({health.status})</span>
              </div>

              <dl className="health-metrics">
                <div>
                  <dt>Service</dt>
                  <dd>{health.service}</dd>
                </div>
                <div>
                  <dt>
                    <Database size={13} /> Database
                  </dt>
                  <dd className="db-state">{health.database}</dd>
                </div>
                <div>
                  <dt>Uptime</dt>
                  <dd>{health.uptimeSeconds}s</dd>
                </div>
                <div>
                  <dt>Checked At</dt>
                  <dd>{new Date(health.timestamp).toLocaleTimeString()}</dd>
                </div>
              </dl>
            </div>
          )}

          {healthState === 'offline' && (
            <div className="health-body">
              <div className="status-badge status-offline">
                <AlertCircle size={16} />
                <span>Backend Unreachable</span>
              </div>
              <p className="health-error">{errorMsg}</p>
            </div>
          )}
        </aside>
      </section>

      <section className="modules-section">
        <div className="section-heading">
          <h2>What We Are Building Next</h2>
          <p>
            Each module below is wired into our navigation and ready to be built
            step-by-step once you approve Phase 1.
          </p>
        </div>

        <div className="modules-grid">
          {UPCOMING_MODULES.map((mod, index) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.path}
                to={mod.path}
                className="module-card animate-fade-up"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="module-card-top">
                  <span className={`module-icon accent-${mod.accent}`}>
                    <Icon size={21} />
                  </span>
                  <span className="module-tag">Upcoming</span>
                </div>
                <h3>{mod.title}</h3>
                <p>{mod.description}</p>
                <span className="module-link-hint">
                  Preview route <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
