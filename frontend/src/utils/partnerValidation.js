export const PERSONALITY_OPTIONS = ['Introvert', 'Extrovert', 'Ambivert'];
export const ENVIRONMENT_OPTIONS = ['Indoor', 'Outdoor', 'Both'];
export const STYLE_OPTIONS = ['Relaxing', 'Adventurous', 'Both'];
export const TIME_OPTIONS = ['Morning', 'Night', 'Both'];

export const SUGGESTED_ACTIVITIES = [
  'Coffee & Cafes',
  'Hiking',
  'Board Games',
  'Movies',
  'Street Food',
  'Museums',
  'Cycling',
  'Live Music',
  'Bookstores',
  'Bowling',
  'Photography',
  'Cooking',
];

export function createEmptyParticipant() {
  return {
    name: '',
    location: '',
    budget: '',
    personality: '',
    preferredEnvironment: '',
    weekendStyle: '',
    preferredTime: '',
    favouriteActivities: [],
  };
}

export function validateParticipant(participant, label) {
  const errors = {};

  if (!participant.name.trim() || participant.name.trim().length < 2) {
    errors.name = `Enter ${label}'s name (at least 2 characters).`;
  }

  if (!participant.location.trim()) {
    errors.location = `Enter ${label}'s city or area.`;
  }

  const numericBudget = Number(participant.budget);
  if (participant.budget === '' || Number.isNaN(numericBudget) || numericBudget < 0) {
    errors.budget = 'Enter a valid budget of 0 or more.';
  }

  if (!PERSONALITY_OPTIONS.includes(participant.personality)) {
    errors.personality = 'Select a personality type.';
  }

  if (!ENVIRONMENT_OPTIONS.includes(participant.preferredEnvironment)) {
    errors.preferredEnvironment = 'Select a preferred environment.';
  }

  if (!STYLE_OPTIONS.includes(participant.weekendStyle)) {
    errors.weekendStyle = 'Select a weekend style.';
  }

  if (!TIME_OPTIONS.includes(participant.preferredTime)) {
    errors.preferredTime = 'Select a preferred time.';
  }

  if (!Array.isArray(participant.favouriteActivities) || participant.favouriteActivities.length === 0) {
    errors.favouriteActivities = 'Pick or add at least 1 favourite activity.';
  }

  return errors;
}

export function validateBothParticipants(p1, p2) {
  const p1Errors = validateParticipant(p1, 'Participant 1');
  const p2Errors = validateParticipant(p2, 'Participant 2');
  const isValid =
    Object.keys(p1Errors).length === 0 && Object.keys(p2Errors).length === 0;

  return { isValid, p1Errors, p2Errors };
}
