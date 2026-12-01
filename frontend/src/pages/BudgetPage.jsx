import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  IndianRupee,
  Users,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Utensils,
  Car,
  Percent,
  ArrowDownRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  calculateBudgetSummary,
  DEFAULT_ADDITIONAL_EXPENSES,
  DEFAULT_CUSTOM_SPLIT,
} from '../utils/budgetBlender';
import './BudgetPage.css';

const EXTRAS_STORAGE_KEY = 'weekend_blender_budget_extras';
const SPLIT_STORAGE_KEY = 'weekend_blender_budget_split';

function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function formatInr(amount) {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('en-IN').format(abs);
  return amount < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export default function BudgetPage({
  partnerPair,
  itinerary,
  itineraryState,
  onReplaceActivity,
  onResetItineraryOverrides,
}) {
  const [additionalExpenses, setAdditionalExpenses] = useState(() =>
    loadSaved(EXTRAS_STORAGE_KEY, DEFAULT_ADDITIONAL_EXPENSES)
  );
  const [splitConfig, setSplitConfig] = useState(() =>
    loadSaved(SPLIT_STORAGE_KEY, {
      mode: 'equal',
      customSplit: DEFAULT_CUSTOM_SPLIT,
    })
  );
  const [recentReplacementMsg, setRecentReplacementMsg] = useState('');

  const hasPartnerPair = Boolean(
    partnerPair?.participant1 && partnerPair?.participant2
  );

  const summary = useMemo(() => {
    if (!hasPartnerPair || !itinerary) return null;
    return calculateBudgetSummary({
      partnerPair,
      itinerary,
      additionalExpenses,
      splitMode: splitConfig.mode,
      customSplit: splitConfig.customSplit,
    });
  }, [hasPartnerPair, partnerPair, itinerary, additionalExpenses, splitConfig]);

  if (!hasPartnerPair) {
    return (
      <div className="container budget-page">
        <div className="budget-empty-card animate-fade-up">
          <div className="empty-icon-wrap">
            <Users size={26} />
          </div>
          <h1>Create Partner Profiles First</h1>
          <p>
            Budget Blender uses both participants&apos; individual budgets and your
            generated weekend itinerary to calculate splits and savings in INR.
          </p>
          <Link to="/partners" className="budget-cta-btn">
            <span>Set Up Weekend Partners</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  if (!itinerary || !summary) {
    return (
      <div className="container budget-page">
        <div className="budget-empty-card animate-fade-up">
          <div className="empty-icon-wrap">
            <CalendarDays size={26} />
          </div>
          <h1>Generate Your Weekend Itinerary First</h1>
          <p>
            Partner profiles are ready for{' '}
            <strong>{partnerPair.participant1.name}</strong> and{' '}
            <strong>{partnerPair.participant2.name}</strong>. Generate your
            Saturday &amp; Sunday itinerary next so we can calculate real activity
            costs.
          </p>
          <Link to="/itinerary" className="budget-cta-btn">
            <span>Generate Weekend Itinerary</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  const { participant1, participant2 } = partnerPair;
  const { budgets, expenses, status, splitting, optimizer } = summary;
  const hasOverrides =
    Object.keys(itineraryState?.slotOverrides || {}).length > 0;

  const handleExpenseChange = (field, rawValue) => {
    const cleaned = rawValue === '' ? 0 : Math.max(0, Number(rawValue) || 0);
    const next = { ...additionalExpenses, [field]: cleaned };
    setAdditionalExpenses(next);
    saveToStorage(EXTRAS_STORAGE_KEY, next);
  };

  const handleSplitModeChange = (mode) => {
    const next = { ...splitConfig, mode };
    setSplitConfig(next);
    saveToStorage(SPLIT_STORAGE_KEY, next);
  };

  const handleCustomPercentChange = (field, rawValue) => {
    const next = {
      ...splitConfig,
      mode: 'custom',
      customSplit: {
        ...splitConfig.customSplit,
        [field]: rawValue === '' ? '' : Number(rawValue),
      },
    };
    setSplitConfig(next);
    saveToStorage(SPLIT_STORAGE_KEY, next);
  };

  const handleBalancePercent = () => {
    const p1 = Math.min(100, Math.max(0, Number(splitConfig.customSplit.p1Percent) || 0));
    const next = {
      ...splitConfig,
      mode: 'custom',
      customSplit: {
        p1Percent: p1,
        p2Percent: Number((100 - p1).toFixed(2)),
      },
    };
    setSplitConfig(next);
    saveToStorage(SPLIT_STORAGE_KEY, next);
  };

  const handleApplyAlternative = (slotKey, alt) => {
    onReplaceActivity(slotKey, alt.id);
    setRecentReplacementMsg(
      `Replaced ${slotKey.replace('-', ' ')} with "${alt.name}" (saved ₹${new Intl.NumberFormat('en-IN').format(alt.savingsInr)}).`
    );
  };

  const handleResetBudget = () => {
    setAdditionalExpenses(DEFAULT_ADDITIONAL_EXPENSES);
    saveToStorage(EXTRAS_STORAGE_KEY, DEFAULT_ADDITIONAL_EXPENSES);
    const defaultSplit = { mode: 'equal', customSplit: DEFAULT_CUSTOM_SPLIT };
    setSplitConfig(defaultSplit);
    saveToStorage(SPLIT_STORAGE_KEY, defaultSplit);
    setRecentReplacementMsg('');
    if (hasOverrides) {
      onResetItineraryOverrides();
    }
  };

  const totalForBar = Math.max(1, expenses.totalEstimatedExpenses);
  const satPct = (expenses.saturdayCostInr / totalForBar) * 100;
  const sunPct = (expenses.sundayCostInr / totalForBar) * 100;
  const foodPct = (expenses.foodRefreshmentsInr / totalForBar) * 100;
  const travelPct = (expenses.transportationInr / totalForBar) * 100;

  return (
    <div className="container budget-page">
      <header className="budget-header animate-fade-up">
        <div>
          <div className="budget-pill">
            <Wallet size={15} />
            <span>Phase 4 · Budget Blender</span>
          </div>
          <h1>
            {participant1.name} &amp; {participant2.name}&apos;s Weekend Budget
          </h1>
          <p className="budget-subtitle">
            Live INR calculations synced directly with your partner budgets and
            weekend itinerary.
          </p>
        </div>

        <div className="budget-header-actions">
          <Link to="/itinerary" className="btn-outline">
            <CalendarDays size={16} />
            <span>View Itinerary</span>
          </Link>
          <button
            type="button"
            className="btn-outline"
            onClick={handleResetBudget}
          >
            <RotateCcw size={16} />
            <span>Reset Calculations</span>
          </button>
        </div>
      </header>

      {status.isOverBudget ? (
        <div className="status-banner banner-warning animate-fade-up" role="alert">
          <AlertTriangle size={20} />
          <div>
            <strong>
              Overspending Alert: Exceeds combined budget by{' '}
              {formatInr(status.overspendAmount)}
            </strong>
            <p>
              Use the Smart Budget Optimizer below to swap expensive activities
              for cheaper or free alternatives, or trim additional expenses.
            </p>
          </div>
        </div>
      ) : (
        <div className="status-banner banner-success animate-fade-up">
          <CheckCircle2 size={20} />
          <div>
            <strong>
              Within Budget: You have {formatInr(status.remainingBudget)}{' '}
              remaining
            </strong>
            <p>
              Your planned itinerary and estimated extras fit comfortably inside
              your combined {formatInr(budgets.combinedBudget)} weekend budget.
            </p>
          </div>
        </div>
      )}

      {recentReplacementMsg && (
        <div className="replacement-toast" role="status">
          <Sparkles size={16} />
          <span>{recentReplacementMsg}</span>
        </div>
      )}

      <section className="dashboard-grid animate-fade-up">
        <div className="stat-card">
          <small>{participant1.name}&apos;s Budget</small>
          <strong>{formatInr(budgets.p1Budget)}</strong>
          <span>Individual limit</span>
        </div>

        <div className="stat-card">
          <small>{participant2.name}&apos;s Budget</small>
          <strong>{formatInr(budgets.p2Budget)}</strong>
          <span>Individual limit</span>
        </div>

        <div className="stat-card stat-highlight">
          <small>Combined Available Budget</small>
          <strong>{formatInr(budgets.combinedBudget)}</strong>
          <span>{participant1.name} + {participant2.name}</span>
        </div>

        <div className="stat-card">
          <small>Itinerary Activity Cost</small>
          <strong>{formatInr(expenses.itineraryActivityTotal)}</strong>
          <span>6 scheduled weekend activities</span>
        </div>

        <div className="stat-card">
          <small>Total Estimated Expenses</small>
          <strong>{formatInr(expenses.totalEstimatedExpenses)}</strong>
          <span>
            Activities + {formatInr(expenses.additionalExpensesTotal)} extras
          </span>
        </div>

        <div className={`stat-card ${status.isOverBudget ? 'stat-danger' : 'stat-safe'}`}>
          <small>Remaining Budget</small>
          <strong>{formatInr(status.remainingBudget)}</strong>
          <span>{status.utilizationPercent}% of combined budget used</span>
        </div>
      </section>

      <section className="utilization-card animate-fade-up">
        <div className="utilization-head">
          <div>
            <h2>Budget Utilization</h2>
            <p>
              {formatInr(expenses.totalEstimatedExpenses)} estimated out of{' '}
              {formatInr(budgets.combinedBudget)} combined budget
            </p>
          </div>
          <span
            className={`util-badge ${
              status.isOverBudget
                ? 'util-over'
                : status.utilizationPercent >= 85
                  ? 'util-near'
                  : 'util-good'
            }`}
          >
            {status.utilizationPercent}% Used
          </span>
        </div>

        <div className="util-track" role="progressbar" aria-valuenow={status.utilizationPercent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`util-fill ${
              status.isOverBudget
                ? 'fill-danger'
                : status.utilizationPercent >= 85
                  ? 'fill-warn'
                  : 'fill-ok'
            }`}
            style={{ width: `${status.progressBarPercent}%` }}
          />
        </div>
      </section>

      <div className="budget-main-grid">
        <section className="panel-card animate-fade-up">
          <div className="panel-header">
            <span className="panel-icon icon-violet">
              <IndianRupee size={18} />
            </span>
            <div>
              <h2>Expense Breakdown</h2>
              <p>
                Itinerary activity costs and additional expenses are tracked
                separately so nothing is double-counted.
              </p>
            </div>
          </div>

          <div className="proportion-block">
            <div className="proportion-bar" aria-label="Expense breakdown visualization">
              <div style={{ width: `${satPct}%` }} className="seg-sat" title="Saturday Activities" />
              <div style={{ width: `${sunPct}%` }} className="seg-sun" title="Sunday Activities" />
              <div style={{ width: `${foodPct}%` }} className="seg-food" title="Food & Refreshments" />
              <div style={{ width: `${travelPct}%` }} className="seg-travel" title="Transportation" />
            </div>
            <div className="proportion-legend">
              <span><i className="dot dot-sat" /> Saturday ({formatInr(expenses.saturdayCostInr)})</span>
              <span><i className="dot dot-sun" /> Sunday ({formatInr(expenses.sundayCostInr)})</span>
              <span><i className="dot dot-food" /> Food &amp; Snacks ({formatInr(expenses.foodRefreshmentsInr)})</span>
              <span><i className="dot dot-travel" /> Travel ({formatInr(expenses.transportationInr)})</span>
            </div>
          </div>

          <div className="day-breakdown-pair">
            {[
              { title: 'Saturday Activities', items: expenses.saturdayActivities, total: expenses.saturdayCostInr },
              { title: 'Sunday Activities', items: expenses.sundayActivities, total: expenses.sundayCostInr },
            ].map((group) => (
              <div key={group.title} className="day-expense-box">
                <div className="day-expense-head">
                  <h3>{group.title}</h3>
                  <strong>{formatInr(group.total)}</strong>
                </div>
                <ul className="activity-cost-list">
                  {group.items.map((act) => (
                    <li key={act.slotKey}>
                      <div>
                        <span className="slot-tag">{act.slot}</span>
                        <span className="act-name">{act.name}</span>
                      </div>
                      <span className="act-price">
                        {act.costInr === 0 ? 'Free (₹0)' : formatInr(act.costInr)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="extras-editor">
            <div className="extras-head">
              <h3>Additional Estimated Expenses (Outside Activities)</h3>
              <span>Added separately to avoid double counting</span>
            </div>

            <div className="extras-inputs">
              <label className="extra-field">
                <span>
                  <Utensils size={14} /> Food &amp; Refreshments (₹)
                </span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={additionalExpenses.foodRefreshmentsInr}
                  onChange={(e) =>
                    handleExpenseChange('foodRefreshmentsInr', e.target.value)
                  }
                />
              </label>

              <label className="extra-field">
                <span>
                  <Car size={14} /> Transportation (₹)
                </span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={additionalExpenses.transportationInr}
                  onChange={(e) =>
                    handleExpenseChange('transportationInr', e.target.value)
                  }
                />
              </label>
            </div>
          </div>

          <div className="totals-footer-box">
            <div>
              <span>Itinerary Activities Subtotal</span>
              <strong>{formatInr(expenses.itineraryActivityTotal)}</strong>
            </div>
            <div>
              <span>Additional Expenses Subtotal</span>
              <strong>{formatInr(expenses.additionalExpensesTotal)}</strong>
            </div>
            <div className="grand-total-row">
              <span>Total Estimated Expenses</span>
              <strong>{formatInr(expenses.totalEstimatedExpenses)}</strong>
            </div>
          </div>
        </section>

        <section className="panel-card animate-fade-up">
          <div className="panel-header">
            <span className="panel-icon icon-coral">
              <Percent size={18} />
            </span>
            <div>
              <h2>Expense Splitting</h2>
              <p>Split total estimated expenses equally or set custom percentages.</p>
            </div>
          </div>

          <div className="split-mode-toggle" role="group" aria-label="Split mode">
            <button
              type="button"
              className={`split-tab ${splitConfig.mode === 'equal' ? 'split-tab-active' : ''}`}
              onClick={() => handleSplitModeChange('equal')}
            >
              Equal Split (50% / 50%)
            </button>
            <button
              type="button"
              className={`split-tab ${splitConfig.mode === 'custom' ? 'split-tab-active' : ''}`}
              onClick={() => handleSplitModeChange('custom')}
            >
              Custom Split (%)
            </button>
          </div>

          {splitConfig.mode === 'custom' && (
            <div className="custom-split-box">
              <div className="custom-split-inputs">
                <label className="extra-field">
                  <span>{participant1.name} Share (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={splitConfig.customSplit.p1Percent}
                    onChange={(e) =>
                      handleCustomPercentChange('p1Percent', e.target.value)
                    }
                  />
                </label>

                <label className="extra-field">
                  <span>{participant2.name} Share (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={splitConfig.customSplit.p2Percent}
                    onChange={(e) =>
                      handleCustomPercentChange('p2Percent', e.target.value)
                    }
                  />
                </label>
              </div>

              {!splitting.isValid && (
                <div className="split-error-row" role="alert">
                  <span>{splitting.error}</span>
                  <button
                    type="button"
                    className="auto-balance-btn"
                    onClick={handleBalancePercent}
                  >
                    Auto-balance to 100%
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="contributions-grid">
            {[
              {
                name: participant1.name,
                percent: splitting.p1Percent,
                share: splitting.p1ShareInr,
                budget: budgets.p1Budget,
                remaining: splitting.p1RemainingInr,
                within: splitting.p1WithinBudget,
                accent: 'violet',
              },
              {
                name: participant2.name,
                percent: splitting.p2Percent,
                share: splitting.p2ShareInr,
                budget: budgets.p2Budget,
                remaining: splitting.p2RemainingInr,
                within: splitting.p2WithinBudget,
                accent: 'coral',
              },
            ].map((person) => (
              <div
                key={person.name}
                className={`contribution-card contrib-${person.accent}`}
              >
                <div className="contrib-top">
                  <h3>{person.name}</h3>
                  <span className="contrib-pct">{person.percent}%</span>
                </div>
                <div className="contrib-amount">{formatInr(person.share)}</div>
                <p className="contrib-meta">
                  Personal budget: {formatInr(person.budget)}
                </p>
                <div
                  className={`contrib-remaining ${
                    person.within ? 'rem-ok' : 'rem-over'
                  }`}
                >
                  {person.within
                    ? `${formatInr(person.remaining)} left`
                    : `${formatInr(Math.abs(person.remaining))} over personal budget`}
                </div>
              </div>
            ))}
          </div>

          <div className="split-note">
            <SlidersHorizontal size={15} />
            <span>
              Want to adjust individual spending limits?{' '}
              <Link to="/partners">Edit partner budgets</Link>.
            </span>
          </div>
        </section>
      </div>

      <section
        className={`optimizer-card animate-fade-up ${
          status.isOverBudget ? 'optimizer-urgent' : ''
        }`}
      >
        <div className="optimizer-header">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <span className="panel-icon icon-amber">
              <Sparkles size={18} />
            </span>
            <div>
              <h2>
                Smart Budget Optimizer{' '}
                {status.isOverBudget ? '· Recommended Swaps' : '· Optional Savings'}
              </h2>
              <p>
                {status.isOverBudget
                  ? `Your plan is ${formatInr(status.overspendAmount)} over budget. Replace expensive slots with matching cheaper or free options below.`
                  : 'You are within budget, and you can still swap any expensive slot for a cheaper or free match anytime.'}
              </p>
            </div>
          </div>
        </div>

        {optimizer.hasSuggestions ? (
          <div className="optimizer-list">
            {optimizer.candidates.map(({ activity, alternatives }) => (
              <div key={activity.slotKey} className="optimizer-slot-block">
                <div className="current-expensive-row">
                  <div>
                    <span className="slot-pill">
                      {activity.day} · {activity.slot}
                    </span>
                    <h4>{activity.name}</h4>
                  </div>
                  <span className="current-cost-badge">
                    Current: {formatInr(activity.costInr)}
                  </span>
                </div>

                <div className="alternatives-grid">
                  {alternatives.map((alt) => (
                    <div key={alt.id} className="alt-card">
                      <div className="alt-card-top">
                        <span className={`alt-price-tag ${alt.isFree ? 'tag-free' : ''}`}>
                          {alt.isFree ? 'FREE (₹0)' : formatInr(alt.costInr)}
                        </span>
                        <span className="alt-save-tag">
                          <ArrowDownRight size={13} /> Save {formatInr(alt.savingsInr)}
                        </span>
                      </div>

                      <h5>{alt.name}</h5>
                      <p className="alt-reason">{alt.matchReason}</p>

                      <button
                        type="button"
                        className="apply-alt-btn"
                        onClick={() => handleApplyAlternative(activity.slotKey, alt)}
                      >
                        Replace Activity
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-optimizer-note">
            All current itinerary slots are already at their lowest-cost or free
            matching options.
          </p>
        )}
      </section>
    </div>
  );
}
