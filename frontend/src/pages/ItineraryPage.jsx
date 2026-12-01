import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  IndianRupee,
  Sunrise,
  Sun,
  Moon,
  RefreshCw,
  Sparkles,
  Users,
  ArrowRight,
  SlidersHorizontal,
  MapPin,
  HeartHandshake,
  Trees,
  Home,
  Wallet,
} from 'lucide-react';
import './ItineraryPage.css';

const SLOT_ICONS = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Moon,
};

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN').format(amount);
}

export default function ItineraryPage({
  partnerPair,
  itinerary,
  itineraryState,
  onEnsureItinerary,
  onUpdateItineraryState,
}) {
  const hasPartnerPair = Boolean(
    partnerPair?.participant1 && partnerPair?.participant2
  );

  useEffect(() => {
    if (hasPartnerPair && !itineraryState) {
      onEnsureItinerary();
    }
  }, [hasPartnerPair, itineraryState, onEnsureItinerary]);

  if (!hasPartnerPair) {
    return (
      <div className="container itinerary-page">
        <div className="itinerary-empty-card animate-fade-up">
          <div className="empty-icon-wrap">
            <Users size={26} />
          </div>
          <h1>Create Partner Profiles First</h1>
          <p>
            Your two-day itinerary is generated directly from both participants&apos;
            personalities, budgets, locations, and favourite activities.
          </p>
          <Link to="/partners" className="itinerary-cta-btn">
            <span>Set Up Weekend Partners</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return null;
  }

  const { participant1, participant2 } = partnerPair;

  const handleRegenerateAll = () => {
    onUpdateItineraryState((prev) => ({
      slotOverrides: {},
      globalRotation: (prev?.globalRotation || 0) + 1,
    }));
  };

  const handleSwapSlot = (slotKey) => {
    onUpdateItineraryState((prev) => {
      const base = prev || { slotOverrides: {}, globalRotation: 0 };
      const currentOverride = base.slotOverrides?.[slotKey];
      const nextValue =
        typeof currentOverride === 'number' ? currentOverride + 1 : 1;

      return {
        ...base,
        slotOverrides: {
          ...base.slotOverrides,
          [slotKey]: nextValue,
        },
      };
    });
  };

  return (
    <div className="container itinerary-page">
      <header className="itinerary-header animate-fade-up">
        <div>
          <div className="itinerary-pill">
            <CalendarDays size={15} />
            <span>Phase 3 · Weekend Itinerary Generator</span>
          </div>
          <h1>
            {participant1.name} &amp; {participant2.name}&apos;s Weekend Plan
          </h1>
          <p className="itinerary-subtitle">
            <MapPin size={15} />
            <span>
              {participant1.location} &amp; {participant2.location} · Personalized
              from your {itinerary.compatibility.percentage}% compatibility profile
            </span>
          </p>
        </div>

        <div className="itinerary-header-actions">
          <Link to="/partners" className="btn-outline">
            <SlidersHorizontal size={16} />
            <span>Edit Profiles</span>
          </Link>
          <Link to="/budget" className="btn-outline">
            <Wallet size={16} />
            <span>Open Budget Blender</span>
          </Link>
          <button
            type="button"
            className="btn-regenerate"
            onClick={handleRegenerateAll}
          >
            <RefreshCw size={16} />
            <span>Regenerate Weekend</span>
          </button>
        </div>
      </header>

      <section className="itinerary-summary-strip animate-fade-up">
        <div className="summary-tile">
          <span className="summary-icon icon-violet">
            <HeartHandshake size={18} />
          </span>
          <div>
            <small>Compatibility Match</small>
            <strong>
              {itinerary.compatibility.percentage}% ·{' '}
              {itinerary.compatibility.tier.label}
            </strong>
          </div>
        </div>

        <div className="summary-tile">
          <span className="summary-icon icon-teal">
            <Clock size={18} />
          </span>
          <div>
            <small>Planned Activity Time</small>
            <strong>{itinerary.totalHours} hours (6 slots)</strong>
          </div>
        </div>

        <div className="summary-tile">
          <span className="summary-icon icon-amber">
            <IndianRupee size={18} />
          </span>
          <div>
            <small>Estimated Total Cost</small>
            <strong>
              ₹{formatInr(itinerary.totalCostInr)}{' '}
              <span
                className={`budget-fit-tag ${
                  itinerary.withinBudget ? 'fit-ok' : 'fit-over'
                }`}
              >
                {itinerary.withinBudget
                  ? `Within ₹${formatInr(itinerary.combinedBudget)} budget`
                  : `Above ₹${formatInr(itinerary.combinedBudget)} budget`}
              </span>
            </strong>
          </div>
        </div>
      </section>

      <div className="days-grid">
        {['Saturday', 'Sunday'].map((dayName) => {
          const dayItems = itinerary.days[dayName];
          const dayCost = dayItems.reduce((sum, item) => sum + item.costInr, 0);

          return (
            <section key={dayName} className="day-column animate-fade-up">
              <div className="day-column-header">
                <div>
                  <h2>{dayName}</h2>
                  <p>Morning · Afternoon · Evening</p>
                </div>
                <span className="day-cost-pill">
                  ₹{formatInr(dayCost)} est.
                </span>
              </div>

              <div className="slots-stack">
                {dayItems.map((item) => {
                  const SlotIcon = SLOT_ICONS[item.slot] || Sun;
                  const EnvIcon = item.environment === 'Outdoor' ? Trees : Home;

                  return (
                    <article key={item.slotKey} className="activity-card">
                      <div className="activity-card-top">
                        <span className={`slot-badge slot-${item.slot.toLowerCase()}`}>
                          <SlotIcon size={14} />
                          <span>{item.slot}</span>
                        </span>

                        <div className="activity-badges">
                          <span className="meta-badge">
                            <EnvIcon size={12} />
                            <span>{item.environment}</span>
                          </span>
                          <span className="meta-badge meta-category">
                            {item.category}
                          </span>
                        </div>
                      </div>

                      <h3>{item.name}</h3>
                      <p className="activity-desc">{item.description}</p>

                      <div className="activity-metrics">
                        <span className="metric-item">
                          <Clock size={14} />
                          <span>{item.duration}</span>
                        </span>
                        <span className="metric-item metric-cost">
                          <IndianRupee size={14} />
                          <span>₹{formatInr(item.costInr)}</span>
                        </span>
                      </div>

                      <div className="activity-card-footer">
                        <span className="match-reason">
                          <Sparkles size={13} />
                          <span>{item.matchReason}</span>
                        </span>

                        {item.alternativesCount > 1 && (
                          <button
                            type="button"
                            className="swap-btn"
                            onClick={() => handleSwapSlot(item.slotKey)}
                            title="Try another personalized activity for this slot"
                          >
                            <RefreshCw size={13} />
                            <span>Swap</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
