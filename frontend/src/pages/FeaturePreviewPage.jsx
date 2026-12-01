import { Link } from 'react-router-dom';
import { ArrowLeft, Wrench } from 'lucide-react';

export default function FeaturePreviewPage({ title, description }) {
  return (
    <div className="container" style={{ paddingTop: '3rem' }}>
      <div
        className="animate-fade-up"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 'var(--radius-lg)',
          padding: '2.2rem',
          boxShadow: 'var(--shadow-md)',
          maxWidth: '680px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.38rem 0.85rem',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--gradient-soft)',
            color: 'var(--brand-violet)',
            fontSize: '0.84rem',
            fontWeight: 700,
            marginBottom: '1rem',
          }}
        >
          <Wrench size={15} />
          <span>Queued for Feature Implementation</span>
        </div>

        <h1
          style={{
            margin: '0 0 0.75rem',
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
          }}
        >
          {title}
        </h1>
        <p style={{ margin: '0 0 1.6rem', color: 'var(--text-secondary)' }}>
          {description}
        </p>

        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.72rem 1.2rem',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--gradient-hero)',
            color: '#ffffff',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Homepage</span>
        </Link>
      </div>
    </div>
  );
}
