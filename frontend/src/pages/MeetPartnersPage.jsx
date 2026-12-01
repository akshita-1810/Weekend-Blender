import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, HeartHandshake, RotateCcw, AlertTriangle } from 'lucide-react';
import ParticipantFormCard from '../components/ParticipantFormCard';
import {
  createEmptyParticipant,
  validateBothParticipants,
} from '../utils/partnerValidation';
import './MeetPartnersPage.css';

export default function MeetPartnersPage({ partnerPair, onSavePartners }) {
  const navigate = useNavigate();

  const [participant1, setParticipant1] = useState(
    () => partnerPair?.participant1 || createEmptyParticipant()
  );
  const [participant2, setParticipant2] = useState(
    () => partnerPair?.participant2 || createEmptyParticipant()
  );
  const [errors, setErrors] = useState({ p1: {}, p2: {} });
  const [formBannerError, setFormBannerError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validateBothParticipants(participant1, participant2);

    if (!result.isValid) {
      setErrors({ p1: result.p1Errors, p2: result.p2Errors });
      setFormBannerError(
        'Please complete all highlighted fields for both participants before blending.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const cleanedPair = {
      participant1: {
        ...participant1,
        name: participant1.name.trim(),
        location: participant1.location.trim(),
        budget: Number(participant1.budget),
      },
      participant2: {
        ...participant2,
        name: participant2.name.trim(),
        location: participant2.location.trim(),
        budget: Number(participant2.budget),
      },
    };

    setErrors({ p1: {}, p2: {} });
    setFormBannerError('');
    onSavePartners(cleanedPair);
    navigate('/compatibility');
  };

  const handleReset = () => {
    setParticipant1(createEmptyParticipant());
    setParticipant2(createEmptyParticipant());
    setErrors({ p1: {}, p2: {} });
    setFormBannerError('');
    onSavePartners(null);
  };

  return (
    <div className="container partners-page">
      <header className="partners-header animate-fade-up">
        <div className="partners-pill">
          <Users size={15} />
          <span>Feature 1 · Meet Your Weekend Partner</span>
        </div>
        <h1>Tell us about both weekend partners</h1>
        <p>
          Fill out profiles for Participant 1 and Participant 2 so we can
          calculate your real compatibility score from your preferences and
          favourite activities.
        </p>
      </header>

      {formBannerError && (
        <div className="form-banner-error" role="alert">
          <AlertTriangle size={18} />
          <span>{formBannerError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="partners-grid">
          <ParticipantFormCard
            title="Participant 1"
            accent="violet"
            participant={participant1}
            errors={errors.p1}
            onChange={(updated) => {
              setParticipant1(updated);
              if (Object.keys(errors.p1).length > 0) {
                setErrors((prev) => ({ ...prev, p1: {} }));
              }
            }}
          />

          <ParticipantFormCard
            title="Participant 2"
            accent="coral"
            participant={participant2}
            errors={errors.p2}
            onChange={(updated) => {
              setParticipant2(updated);
              if (Object.keys(errors.p2).length > 0) {
                setErrors((prev) => ({ ...prev, p2: {} }));
              }
            }}
          />
        </div>

        <div className="partners-actions">
          <button
            type="button"
            className="btn-reset"
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            <span>Clear Profiles</span>
          </button>

          <button type="submit" className="btn-blend">
            <HeartHandshake size={18} />
            <span>Calculate Compatibility</span>
          </button>
        </div>
      </form>
    </div>
  );
}
