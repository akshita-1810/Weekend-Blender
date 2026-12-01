import { useState } from 'react';
import {
  User,
  MapPin,
  Wallet,
  Sparkles,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  PERSONALITY_OPTIONS,
  ENVIRONMENT_OPTIONS,
  STYLE_OPTIONS,
  TIME_OPTIONS,
  SUGGESTED_ACTIVITIES,
} from '../utils/partnerValidation';
import './ParticipantFormCard.css';

const TRAIT_GROUPS = [
  { key: 'personality', label: 'Personality', options: PERSONALITY_OPTIONS },
  {
    key: 'preferredEnvironment',
    label: 'Preferred Environment',
    options: ENVIRONMENT_OPTIONS,
  },
  { key: 'weekendStyle', label: 'Weekend Style', options: STYLE_OPTIONS },
  { key: 'preferredTime', label: 'Preferred Time', options: TIME_OPTIONS },
];

export default function ParticipantFormCard({
  title,
  accent,
  participant,
  errors,
  onChange,
}) {
  const [customActivity, setCustomActivity] = useState('');

  const updateField = (field, value) => {
    onChange({
      ...participant,
      [field]: value,
    });
  };

  const toggleActivity = (activity) => {
    const normalizedTarget = activity.trim().toLowerCase();
    const exists = participant.favouriteActivities.some(
      (item) => item.trim().toLowerCase() === normalizedTarget
    );

    const updated = exists
      ? participant.favouriteActivities.filter(
          (item) => item.trim().toLowerCase() !== normalizedTarget
        )
      : [...participant.favouriteActivities, activity];

    updateField('favouriteActivities', updated);
  };

  const handleAddCustomActivity = () => {
    const trimmed = customActivity.trim();
    if (!trimmed) return;

    const alreadyAdded = participant.favouriteActivities.some(
      (item) => item.trim().toLowerCase() === trimmed.toLowerCase()
    );

    if (!alreadyAdded) {
      updateField('favouriteActivities', [
        ...participant.favouriteActivities,
        trimmed,
      ]);
    }
    setCustomActivity('');
  };

  const handleCustomKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddCustomActivity();
    }
  };

  const customOnlyActivities = participant.favouriteActivities.filter(
    (item) =>
      !SUGGESTED_ACTIVITIES.some(
        (preset) => preset.toLowerCase() === item.trim().toLowerCase()
      )
  );

  return (
    <section className={`participant-card accent-border-${accent}`}>
      <header className="participant-card-header">
        <span className={`participant-badge badge-${accent}`}>
          <User size={17} />
        </span>
        <div>
          <h2>{title}</h2>
          <p>Enter profile details and weekend preferences</p>
        </div>
      </header>

      <div className="form-grid">
        <div className="field-group">
          <label htmlFor={`${title}-name`}>Name</label>
          <div className={`input-wrap ${errors.name ? 'input-invalid' : ''}`}>
            <User size={16} />
            <input
              id={`${title}-name`}
              type="text"
              placeholder="e.g., Alex"
              value={participant.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
          </div>
          {errors.name && (
            <span className="field-error">
              <AlertCircle size={13} /> {errors.name}
            </span>
          )}
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor={`${title}-location`}>Location</label>
            <div
              className={`input-wrap ${errors.location ? 'input-invalid' : ''}`}
            >
              <MapPin size={16} />
              <input
                id={`${title}-location`}
                type="text"
                placeholder="e.g., Bengaluru"
                value={participant.location}
                onChange={(e) => updateField('location', e.target.value)}
              />
            </div>
            {errors.location && (
              <span className="field-error">
                <AlertCircle size={13} /> {errors.location}
              </span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor={`${title}-budget`}>Weekend Budget</label>
            <div
              className={`input-wrap ${errors.budget ? 'input-invalid' : ''}`}
            >
              <Wallet size={16} />
              <input
                id={`${title}-budget`}
                type="number"
                min="0"
                step="1"
                placeholder="e.g., 1500"
                value={participant.budget}
                onChange={(e) => updateField('budget', e.target.value)}
              />
            </div>
            {errors.budget && (
              <span className="field-error">
                <AlertCircle size={13} /> {errors.budget}
              </span>
            )}
          </div>
        </div>

        {TRAIT_GROUPS.map(({ key, label, options }) => (
          <div key={key} className="field-group">
            <span className="field-label">{label}</span>
            <div
              className={`segmented-options ${errors[key] ? 'options-invalid' : ''}`}
              role="group"
              aria-label={`${title} ${label}`}
            >
              {options.map((option) => {
                const isSelected = participant[key] === option;
                return (
                  <button
                    key={option}
                    type="button"
                    className={`option-pill ${
                      isSelected ? `option-selected-${accent}` : ''
                    }`}
                    onClick={() => updateField(key, option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {errors[key] && (
              <span className="field-error">
                <AlertCircle size={13} /> {errors[key]}
              </span>
            )}
          </div>
        ))}

        <div className="field-group">
          <div className="activities-label-row">
            <span className="field-label">
              <Sparkles size={14} /> Favourite Activities
            </span>
            <span className="activity-count">
              {participant.favouriteActivities.length} selected
            </span>
          </div>

          <div className="activity-chips">
            {SUGGESTED_ACTIVITIES.map((activity) => {
              const selected = participant.favouriteActivities.some(
                (item) => item.toLowerCase() === activity.toLowerCase()
              );
              return (
                <button
                  key={activity}
                  type="button"
                  className={`activity-chip ${
                    selected ? `chip-selected-${accent}` : ''
                  }`}
                  onClick={() => toggleActivity(activity)}
                >
                  {activity}
                </button>
              );
            })}

            {customOnlyActivities.map((activity) => (
              <button
                key={activity}
                type="button"
                className={`activity-chip chip-selected-${accent}`}
                onClick={() => toggleActivity(activity)}
                title="Click to remove"
              >
                {activity} <X size={13} />
              </button>
            ))}
          </div>

          <div className="custom-activity-row">
            <input
              type="text"
              placeholder="Add custom activity (e.g., Pottery)"
              value={customActivity}
              onChange={(e) => setCustomActivity(e.target.value)}
              onKeyDown={handleCustomKeyDown}
            />
            <button
              type="button"
              className="add-activity-btn"
              onClick={handleAddCustomActivity}
            >
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>

          {errors.favouriteActivities && (
            <span className="field-error">
              <AlertCircle size={13} /> {errors.favouriteActivities}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
