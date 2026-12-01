/**
 * Adjustable scoring weights for each compatibility dimension (total = 100).
 * Change these numbers to tune how much each factor matters.
 */
export const SCORING_WEIGHTS = {
  personality: 20,
  preferredEnvironment: 20,
  weekendStyle: 20,
  preferredTime: 15,
  favouriteActivities: 25,
};

const TRAIT_CONFIG = [
  {
    key: 'personality',
    label: 'Personality',
    flexibleValue: 'Ambivert',
  },
  {
    key: 'preferredEnvironment',
    label: 'Environment',
    flexibleValue: 'Both',
  },
  {
    key: 'weekendStyle',
    label: 'Weekend Style',
    flexibleValue: 'Both',
  },
  {
    key: 'preferredTime',
    label: 'Preferred Time',
    flexibleValue: 'Both',
  },
];

/**
 * Compares a single categorical preference between two participants.
 * - Exact match: 1.0 (100% of category weight)
 * - Flexible middle option ('Ambivert' or 'Both') paired with a specific choice: 0.6
 * - Direct opposite: 0.0
 */
function scoreTrait(value1, value2, flexibleValue) {
  if (value1 === value2) {
    return {
      ratio: 1,
      status: 'match',
      note: `Both prefer ${value1}.`,
    };
  }

  if (value1 === flexibleValue || value2 === flexibleValue) {
    const specific = value1 === flexibleValue ? value2 : value1;
    return {
      ratio: 0.6,
      status: 'partial',
      note: `${flexibleValue} adapts smoothly with ${specific}.`,
    };
  }

  return {
    ratio: 0,
    status: 'difference',
    note: `${value1} vs. ${value2} brings contrasting energy.`,
  };
}

/**
 * Compares favourite activities using Jaccard similarity (shared / total unique).
 */
function scoreActivities(activities1 = [], activities2 = []) {
  const map1 = new Map();
  const map2 = new Map();

  for (const item of activities1) {
    const key = item.trim().toLowerCase();
    if (key && !map1.has(key)) map1.set(key, item.trim());
  }

  for (const item of activities2) {
    const key = item.trim().toLowerCase();
    if (key && !map2.has(key)) map2.set(key, item.trim());
  }

  const shared = [];
  const uniqueToP1 = [];
  const uniqueToP2 = [];

  for (const [key, label] of map1.entries()) {
    if (map2.has(key)) {
      shared.push(label);
    } else {
      uniqueToP1.push(label);
    }
  }

  for (const [key, label] of map2.entries()) {
    if (!map1.has(key)) {
      uniqueToP2.push(label);
    }
  }

  const totalUnique = map1.size + map2.size - shared.length;
  const ratio = totalUnique === 0 ? 0 : shared.length / totalUnique;

  return {
    ratio,
    shared,
    uniqueToP1,
    uniqueToP2,
    totalUnique,
  };
}

function getCompatibilityTier(score) {
  if (score >= 80) {
    return {
      label: 'Natural Weekend Match',
      badgeColor: 'teal',
    };
  }
  if (score >= 60) {
    return {
      label: 'Great Blend Potential',
      badgeColor: 'violet',
    };
  }
  if (score >= 40) {
    return {
      label: 'Balanced Opposites',
      badgeColor: 'amber',
    };
  }
  return {
    label: 'Creative Compromise Needed',
    badgeColor: 'coral',
  };
}

function buildExplanation(p1Name, p2Name, score, matchingTraits, sharedActivities, biggestDifference) {
  const parts = [];

  if (score >= 75) {
    parts.push(`${p1Name} and ${p2Name} align strongly across most weekend habits.`);
  } else if (score >= 50) {
    parts.push(`${p1Name} and ${p2Name} share solid common ground with a few fun contrasts to balance.`);
  } else {
    parts.push(`${p1Name} and ${p2Name} bring noticeably different weekend styles to the table.`);
  }

  if (sharedActivities.length > 0) {
    const preview = sharedActivities.slice(0, 3).join(', ');
    parts.push(`You both enjoy ${preview}, which gives you an easy starting point.`);
  } else if (matchingTraits.length > 0) {
    parts.push(`Your strongest overlap is ${matchingTraits[0].label.toLowerCase()} (${matchingTraits[0].value}).`);
  } else {
    parts.push('Picking one shared activity will anchor your weekend plan nicely.');
  }

  if (biggestDifference) {
    parts.push(
      `Your biggest gap is in ${biggestDifference.label.toLowerCase()} (${biggestDifference.p1Value} vs. ${biggestDifference.p2Value}), so plan a flexible compromise there.`
    );
  } else {
    parts.push('You have no major trait clashes—planning together should feel effortless.');
  }

  return parts.join(' ');
}

/**
 * Calculates real compatibility metrics from two submitted participant profiles.
 */
export function calculateCompatibility(participant1, participant2) {
  const p1Name = participant1.name.trim() || 'Participant 1';
  const p2Name = participant2.name.trim() || 'Participant 2';

  const breakdown = [];
  const matchingTraits = [];
  const traitDifferences = [];

  for (const trait of TRAIT_CONFIG) {
    const p1Value = participant1[trait.key];
    const p2Value = participant2[trait.key];
    const weight = SCORING_WEIGHTS[trait.key];
    const result = scoreTrait(p1Value, p2Value, trait.flexibleValue);
    const earned = Number((weight * result.ratio).toFixed(1));
    const impactPoints = Number((weight - earned).toFixed(1));

    breakdown.push({
      key: trait.key,
      label: trait.label,
      weight,
      earned,
      ratio: result.ratio,
      status: result.status,
      p1Value,
      p2Value,
      note: result.note,
    });

    if (result.status === 'match') {
      matchingTraits.push({ label: trait.label, value: p1Value });
    } else {
      traitDifferences.push({
        key: trait.key,
        label: trait.label,
        p1Value,
        p2Value,
        status: result.status,
        impactPoints,
        note: result.note,
      });
    }
  }

  const activityResult = scoreActivities(
    participant1.favouriteActivities,
    participant2.favouriteActivities
  );
  const activityWeight = SCORING_WEIGHTS.favouriteActivities;
  const activityEarned = Number((activityWeight * activityResult.ratio).toFixed(1));

  breakdown.push({
    key: 'favouriteActivities',
    label: 'Favourite Activities',
    weight: activityWeight,
    earned: activityEarned,
    ratio: activityResult.ratio,
    status:
      activityResult.ratio >= 0.5
        ? 'match'
        : activityResult.shared.length > 0
          ? 'partial'
          : 'difference',
    p1Value: `${participant1.favouriteActivities.length} selected`,
    p2Value: `${participant2.favouriteActivities.length} selected`,
    note:
      activityResult.shared.length > 0
        ? `${activityResult.shared.length} shared out of ${activityResult.totalUnique} unique activities.`
        : 'No overlapping favourite activities yet.',
  });

  const rawScore = breakdown.reduce((sum, item) => sum + item.earned, 0);
  const percentage = Math.max(0, Math.min(100, Math.round(rawScore)));

  // Sort differences so the biggest point gap appears first
  traitDifferences.sort((a, b) => b.impactPoints - a.impactPoints);
  const biggestDifference = traitDifferences.length > 0 ? traitDifferences[0] : null;

  const tier = getCompatibilityTier(percentage);
  const explanation = buildExplanation(
    p1Name,
    p2Name,
    percentage,
    matchingTraits,
    activityResult.shared,
    biggestDifference
  );

  return {
    percentage,
    tier,
    explanation,
    breakdown,
    sharedInterests: {
      activities: activityResult.shared,
      traits: matchingTraits,
    },
    differences: {
      traitDifferences,
      biggestDifference,
      uniqueToP1: activityResult.uniqueToP1,
      uniqueToP2: activityResult.uniqueToP2,
    },
  };
}
