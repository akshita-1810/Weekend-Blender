import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Sparkles,
  GitCompareArrows,
  Users,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  MapPin,
  CalendarDays,
} from 'lucide-react';
import { calculateCompatibility } from '../utils/compatibility';
import './CompatibilityPage.css';

const GAUGE_RADIUS = 70;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

export default function CompatibilityPage({ partnerPair }) {
  if (!partnerPair?.participant1 || !partnerPair?.participant2) {
    return (
      <div className="container compat-page">
        <div className="compat-empty-card animate-fade-up">
          <div className="empty-icon-wrap">
            <Users size={26} />
          </div>
          <h1>No Partner Profiles Yet</h1>
          <p>
            Submit details for Participant 1 and Participant 2 first so we can
            calculate your real compatibility percentage, shared interests, and
            personality differences.
          </p>
          <Link to="/partners" className="btn btn-primary">
            <span>Set Up Weekend Partners</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  const { participant1, participant2 } = partnerPair;
  const result = calculateCompatibility(participant1, participant2);
  const strokeOffset =
    GAUGE_CIRCUMFERENCE * (1 - result.percentage / 100);

  return (
    <div className="container compat-page">
      <header className="compat-top-bar animate-fade-up">
        <div>
          <div className="compat-pill">
            <HeartHandshake size={15} />
            <span>Feature 2 · Compatibility Meter</span>
          </div>
          <h1>
            {participant1.name} &amp; {participant2.name}
          </h1>
          <p className="pair-locations">
            <MapPin size={15} />
            <span>
              {participant1.location} · {participant2.location}
            </span>
          </p>
        </div>

        <div className="compat-top-actions">
          <Link to="/partners" className="edit-profiles-btn">
            <SlidersHorizontal size={16} />
            <span>Edit Profiles</span>
          </Link>
          <Link to="/itinerary" className="generate-itinerary-btn">
            <CalendarDays size={16} />
            <span>Generate Weekend Itinerary</span>
          </Link>
        </div>
      </header>

      <section className="score-hero-card animate-fade-up">
        <div className="gauge-box">
          <svg
            className="gauge-svg"
            viewBox="0 0 180 180"
            role="img"
            aria-label={`Compatibility score ${result.percentage} percent`}
          >
            <defs>
              <linearGradient
                id="compatGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#6c47ff" />
                <stop offset="55%" stopColor="#c048ff" />
                <stop offset="100%" stopColor="#ff6b6b" />
              </linearGradient>
            </defs>
            <circle
              className="gauge-track"
              cx="90"
              cy="90"
              r={GAUGE_RADIUS}
              strokeWidth="14"
            />
            <circle
              className="gauge-progress"
              cx="90"
              cy="90"
              r={GAUGE_RADIUS}
              strokeWidth="14"
              strokeDasharray={GAUGE_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="gauge-center">
            <span className="gauge-percent">{result.percentage}%</span>
            <span className="gauge-caption">Match Score</span>
          </div>
        </div>

        <div className="score-summary">
          <span className={`tier-badge tier-${result.tier.badgeColor}`}>
            {result.tier.label}
          </span>
          <h2>Your Weekend Compatibility</h2>
          <p className="score-explanation">{result.explanation}</p>

          <div className="quick-stats-row">
            <div className="quick-stat">
              <strong>{result.sharedInterests.activities.length}</strong>
              <span>Shared Activities</span>
            </div>
            <div className="quick-stat">
              <strong>{result.sharedInterests.traits.length}</strong>
              <span>Exact Trait Matches</span>
            </div>
            <div className="quick-stat">
              <strong>{result.differences.traitDifferences.length}</strong>
              <span>Trait Contrasts</span>
            </div>
          </div>
        </div>
      </section>

      <div className="compat-details-grid">
        <section className="detail-card animate-fade-up">
          <div className="detail-card-head">
            <span className="detail-icon icon-teal">
              <Sparkles size={18} />
            </span>
            <div>
              <h3>Shared Interests &amp; Matches</h3>
              <p>Where you naturally click right away</p>
            </div>
          </div>

          <div className="sub-block">
            <h4>Common Favourite Activities</h4>
            {result.sharedInterests.activities.length > 0 ? (
              <div className="tag-list">
                {result.sharedInterests.activities.map((activity) => (
                  <span key={activity} className="tag-chip tag-shared">
                    <CheckCircle2 size={13} />
                    {activity}
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted-note">
                No overlapping favourite activities selected yet.
              </p>
            )}
          </div>

          <div className="sub-block">
            <h4>Matching Preferences</h4>
            {result.sharedInterests.traits.length > 0 ? (
              <div className="trait-match-list">
                {result.sharedInterests.traits.map((trait) => (
                  <div key={trait.label} className="trait-match-item">
                    <span>{trait.label}</span>
                    <strong>{trait.value}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-note">
                No exact categorical trait matches—your blend relies on
                flexibility and shared activities.
              </p>
            )}
          </div>
        </section>

        <section className="detail-card animate-fade-up">
          <div className="detail-card-head">
            <span className="detail-icon icon-coral">
              <GitCompareArrows size={18} />
            </span>
            <div>
              <h3>Differences &amp; Highlights</h3>
              <p>Where you balance each other out</p>
            </div>
          </div>

          {result.differences.biggestDifference ? (
            <div className="biggest-diff-box">
              <span className="biggest-diff-label">
                Biggest Difference · {result.differences.biggestDifference.label}
              </span>
              <p>
                <strong>{participant1.name}</strong> prefers{' '}
                <strong>{result.differences.biggestDifference.p1Value}</strong>{' '}
                while <strong>{participant2.name}</strong> prefers{' '}
                <strong>{result.differences.biggestDifference.p2Value}</strong>.{' '}
                {result.differences.biggestDifference.note}
              </p>
            </div>
          ) : (
            <div className="no-diff-box">
              All four preference traits match cleanly—zero trait friction!
            </div>
          )}

          {result.differences.traitDifferences.length > 0 && (
            <div className="sub-block">
              <h4>All Preference Differences</h4>
              <ul className="diff-list">
                {result.differences.traitDifferences.map((diff) => (
                  <li key={diff.key} className="diff-item">
                    <div className="diff-item-top">
                      <strong>{diff.label}</strong>
                      <span className={`diff-status status-${diff.status}`}>
                        {diff.status === 'partial'
                          ? 'Flexible Bridge'
                          : 'Contrast'}
                      </span>
                    </div>
                    <span>
                      {participant1.name}: <b>{diff.p1Value}</b> vs.{' '}
                      {participant2.name}: <b>{diff.p2Value}</b>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(result.differences.uniqueToP1.length > 0 ||
            result.differences.uniqueToP2.length > 0) && (
            <div className="sub-block unique-activities-grid">
              <div>
                <h4>Only {participant1.name}</h4>
                <div className="tag-list">
                  {result.differences.uniqueToP1.length > 0 ? (
                    result.differences.uniqueToP1.map((item) => (
                      <span key={item} className="tag-chip tag-p1">
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="muted-note">None</span>
                  )}
                </div>
              </div>
              <div>
                <h4>Only {participant2.name}</h4>
                <div className="tag-list">
                  {result.differences.uniqueToP2.length > 0 ? (
                    result.differences.uniqueToP2.map((item) => (
                      <span key={item} className="tag-chip tag-p2">
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="muted-note">None</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="breakdown-card animate-fade-up">
        <div className="breakdown-header">
          <div>
            <h3>How Your {result.percentage}% Score Was Calculated</h3>
            <p>
              Transparent point breakdown across all 5 weighted categories
              (100 points total)
            </p>
          </div>
        </div>

        <div className="breakdown-list">
          {result.breakdown.map((row) => {
            const fillPercent = Math.round((row.earned / row.weight) * 100);
            return (
              <div key={row.key} className="breakdown-row">
                <div className="breakdown-row-head">
                  <div>
                    <strong>{row.label}</strong>
                    <span className="breakdown-note"> · {row.note}</span>
                  </div>
                  <span className="breakdown-points">
                    {row.earned} / {row.weight} pts
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill fill-${row.status}`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
