import { calculateCompatibility } from './compatibility.js';

/**
 * Curated weekend activity catalog used to assemble personalized
 * Saturday and Sunday schedules based on both partners' real profiles.
 */
const ACTIVITY_CATALOG = [
  // MORNING ACTIVITIES
  {
    id: 'cafe-breakfast',
    name: 'Specialty Coffee & Slow Brunch',
    description:
      'Start the day at a cosy neighbourhood cafe with artisanal brews, fresh bakes, and unhurried conversation.',
    slot: 'Morning',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Food & Cafes',
    duration: '1.5 hours',
    durationHours: 1.5,
    costInr: 700,
    tags: ['coffee & cafes', 'street food', 'cooking'],
  },
  {
    id: 'sunrise-trail',
    name: 'Scenic Morning Trail Walk',
    description:
      'Head out early for a refreshing nature walk or light hill trek with scenic viewpoints and photo stops.',
    slot: 'Morning',
    environment: 'Outdoor',
    style: 'Adventurous',
    energy: 'Ambivert',
    category: 'Outdoors & Fitness',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 200,
    tags: ['hiking', 'photography', 'cycling'],
  },
  {
    id: 'free-morning-park-walk',
    name: 'Morning Park Walk & Sunrise Stretch',
    description:
      'Enjoy a refreshing zero-cost morning walk at a local lakeside or city park with light stretching and conversation.',
    slot: 'Morning',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Free & Outdoors',
    duration: '1.5 hours',
    durationHours: 1.5,
    costInr: 0,
    tags: ['hiking', 'photography', 'coffee & cafes'],
  },
  {
    id: 'cycling-breakfast',
    name: 'Morning Cycling Loop & Local Breakfast',
    description:
      'Rent cycles or ride along quieter morning streets, wrapping up with a hearty local breakfast stop.',
    slot: 'Morning',
    environment: 'Outdoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Active Exploration',
    duration: '2 hours',
    durationHours: 2,
    costInr: 550,
    tags: ['cycling', 'street food', 'hiking'],
  },
  {
    id: 'bookstore-browse',
    name: 'Independent Bookstore & Tea Corner',
    description:
      'Browse curated shelves, pick a weekend read for each other, and relax with warm chai or matcha.',
    slot: 'Morning',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Calm & Creative',
    duration: '1.5 hours',
    durationHours: 1.5,
    costInr: 500,
    tags: ['bookstores', 'coffee & cafes'],
  },
  {
    id: 'photo-heritage-walk',
    name: 'Old-Town Heritage & Photo Walk',
    description:
      'Explore colourful streets, architecture, and local markets while capturing candid weekend shots.',
    slot: 'Morning',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Ambivert',
    category: 'Culture & Sightseeing',
    duration: '2 hours',
    durationHours: 2,
    costInr: 300,
    tags: ['photography', 'museums', 'street food'],
  },
  {
    id: 'home-cook-brunch',
    name: 'Market Run & Cook-Together Brunch',
    description:
      'Pick up fresh ingredients together and team up in the kitchen to whip up a signature weekend brunch.',
    slot: 'Morning',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Hands-On & Cozy',
    duration: '2 hours',
    durationHours: 2,
    costInr: 450,
    tags: ['cooking', 'coffee & cafes'],
  },

  // AFTERNOON ACTIVITIES
  {
    id: 'museum-gallery',
    name: 'Museum or Art Gallery Visit',
    description:
      'Spend an unhurried afternoon discovering exhibits, local history, and interactive installations.',
    slot: 'Afternoon',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Arts & Culture',
    duration: '2 hours',
    durationHours: 2,
    costInr: 400,
    tags: ['museums', 'photography', 'bookstores'],
  },
  {
    id: 'board-game-lounge',
    name: 'Board Game Cafe Session',
    description:
      'Challenge each other to strategy classics, quick party card games, and playful co-op rounds over snacks.',
    slot: 'Afternoon',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Ambivert',
    category: 'Games & Social',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 800,
    tags: ['board games', 'coffee & cafes'],
  },
  {
    id: 'bowling-arcade',
    name: 'Bowling & Arcade Face-Off',
    description:
      'Keep the weekend energy high with a friendly bowling match followed by retro arcade games.',
    slot: 'Afternoon',
    environment: 'Indoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Active & Playful',
    duration: '2 hours',
    durationHours: 2,
    costInr: 1100,
    tags: ['bowling', 'board games'],
  },
  {
    id: 'botanical-picnic',
    name: 'Botanical Park & Sunset Picnic',
    description:
      'Spread a mat under shady trees with snacks, music, and relaxed downtime outdoors.',
    slot: 'Afternoon',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Nature & Chill',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 450,
    tags: ['photography', 'bookstores', 'hiking'],
  },
  {
    id: 'outdoor-adventure-park',
    name: 'Kayaking, Rock Climbing or Park Trail',
    description:
      'Get your adrenaline moving with an outdoor adventure session tailored for energetic weekend explorers.',
    slot: 'Afternoon',
    environment: 'Outdoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Outdoor Adventure',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 1300,
    tags: ['hiking', 'cycling'],
  },
  {
    id: 'matinee-cinema',
    name: 'Matinee Movie & Popcorn Break',
    description:
      'Catch a much-awaited film in comfortable seats and debate your favourite scenes afterwards.',
    slot: 'Afternoon',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Entertainment',
    duration: '3 hours',
    durationHours: 3,
    costInr: 900,
    tags: ['movies'],
  },
  {
    id: 'free-heritage-courtyard',
    name: 'Free Public Gallery & Courtyard Walk',
    description:
      'Explore open-access public art spaces, civic gardens, or heritage courtyards without spending a rupee.',
    slot: 'Afternoon',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Ambivert',
    category: 'Free & Culture',
    duration: '2 hours',
    durationHours: 2,
    costInr: 0,
    tags: ['museums', 'photography', 'bookstores'],
  },
  {
    id: 'lowcost-home-games',
    name: 'Home Board Games & Tea Afternoon',
    description:
      'Host a cozy indoor games marathon at home with homemade snacks, music playlists, and friendly rivalry.',
    slot: 'Afternoon',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Low-Cost Indoor',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 150,
    tags: ['board games', 'cooking', 'movies'],
  },

  // EVENING ACTIVITIES
  {
    id: 'street-food-crawl',
    name: 'Evening Street Food Trail',
    description:
      'Hop across lively food stalls and local favourites to share small plates, chaat, and desserts.',
    slot: 'Evening',
    environment: 'Outdoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Food & Local Culture',
    duration: '2 hours',
    durationHours: 2,
    costInr: 600,
    tags: ['street food', 'photography'],
  },
  {
    id: 'live-music-night',
    name: 'Acoustic Live Music & Dinner',
    description:
      'Wind down the evening at an intimate live-music venue or open-mic night with good food and great vibes.',
    slot: 'Evening',
    environment: 'Indoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Music & Nightlife',
    duration: '2.5 hours',
    durationHours: 2.5,
    costInr: 1400,
    tags: ['live music', 'street food'],
  },
  {
    id: 'stargazing-rooftop',
    name: 'Rooftop Chai & Evening Stroll',
    description:
      'Take in city lights or quiet skies over warm drinks and an easy, unhurried evening walk.',
    slot: 'Evening',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Calm Evening',
    duration: '1.5 hours',
    durationHours: 1.5,
    costInr: 400,
    tags: ['coffee & cafes', 'photography'],
  },
  {
    id: 'home-cook-movie-night',
    name: 'DIY Dinner & Cozy Movie Night',
    description:
      'Cook a comforting meal together and queue up a double-feature watchlist with homemade snacks.',
    slot: 'Evening',
    environment: 'Indoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Cozy Night In',
    duration: '3 hours',
    durationHours: 3,
    costInr: 550,
    tags: ['cooking', 'movies', 'board games'],
  },
  {
    id: 'night-market-walk',
    name: 'Weekend Night Market & Dessert Stop',
    description:
      'Browse pop-up artisan stalls, grab ice cream or waffles, and soak in the weekend buzz.',
    slot: 'Evening',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Ambivert',
    category: 'Social & Browse',
    duration: '2 hours',
    durationHours: 2,
    costInr: 650,
    tags: ['street food', 'live music', 'photography'],
  },
  {
    id: 'late-bowling-bites',
    name: 'Evening Games Lounge & Comfort Bites',
    description:
      'Pair casual late-evening games or pool with shareable platters before wrapping up the night.',
    slot: 'Evening',
    environment: 'Indoor',
    style: 'Adventurous',
    energy: 'Extrovert',
    category: 'Games & Dining',
    duration: '2 hours',
    durationHours: 2,
    costInr: 1000,
    tags: ['bowling', 'board games', 'live music'],
  },
  {
    id: 'free-sunset-walk',
    name: 'Sunset Promenade & Acoustic Playlist Walk',
    description:
      'Take an unhurried golden-hour walk along a promenade or lakefront while sharing your favourite music.',
    slot: 'Evening',
    environment: 'Outdoor',
    style: 'Relaxing',
    energy: 'Introvert',
    category: 'Free Evening',
    duration: '1.5 hours',
    durationHours: 1.5,
    costInr: 0,
    tags: ['live music', 'photography', 'hiking'],
  },
];

const WEEKEND_SLOTS = [
  { day: 'Saturday', slot: 'Morning' },
  { day: 'Saturday', slot: 'Afternoon' },
  { day: 'Saturday', slot: 'Evening' },
  { day: 'Sunday', slot: 'Morning' },
  { day: 'Sunday', slot: 'Afternoon' },
  { day: 'Sunday', slot: 'Evening' },
];

function normalizeList(items = []) {
  return items.map((item) => item.trim().toLowerCase()).filter(Boolean);
}

/**
 * Turns any custom activity not covered by preset tags into a real candidate
 * so custom participant inputs appear in their personalized weekend schedule.
 */
function buildCustomCandidates(p1, p2) {
  const knownTags = new Set(ACTIVITY_CATALOG.flatMap((item) => item.tags));
  const combined = [
    ...p1.favouriteActivities.map((a) => ({ label: a.trim(), owner: p1.name })),
    ...p2.favouriteActivities.map((a) => ({ label: a.trim(), owner: p2.name })),
  ];

  const customSeen = new Set();
  const customCards = [];

  for (const entry of combined) {
    const key = entry.label.toLowerCase();
    if (!key || knownTags.has(key) || customSeen.has(key)) continue;
    customSeen.add(key);

    customCards.push({
      id: `custom-${key.replace(/[^a-z0-9]+/g, '-')}`,
      name: `${entry.label} Session`,
      description: `A dedicated weekend session built around ${entry.owner}'s interest in ${entry.label}.`,
      slot: 'Afternoon',
      environment:
        p1.preferredEnvironment === 'Outdoor' && p2.preferredEnvironment === 'Outdoor'
          ? 'Outdoor'
          : 'Indoor',
      style:
        p1.weekendStyle === 'Adventurous' || p2.weekendStyle === 'Adventurous'
          ? 'Adventurous'
          : 'Relaxing',
      energy: 'Ambivert',
      category: 'Custom Interest',
      duration: '2 hours',
      durationHours: 2,
      costInr: 600,
      tags: [key],
      isCustom: true,
    });
  }

  return customCards;
}

function scoreTraitFit(candidateValue, p1Value, p2Value, bridgeValue) {
  let points = 0;
  if (p1Value === candidateValue) points += 2;
  else if (p1Value === bridgeValue) points += 1;

  if (p2Value === candidateValue) points += 2;
  else if (p2Value === bridgeValue) points += 1;

  return points;
}

function scoreCandidateForPair(candidate, p1, p2, sharedSet, unique1Set, unique2Set, combinedBudget, day) {
  let score = 0;
  const reasons = [];

  const matchedShared = candidate.tags.filter((tag) => sharedSet.has(tag));
  const matchedP1 = candidate.tags.filter((tag) => unique1Set.has(tag));
  const matchedP2 = candidate.tags.filter((tag) => unique2Set.has(tag));

  if (matchedShared.length > 0) {
    score += 12 * matchedShared.length;
    reasons.push(`Shared interest in ${matchedShared[0]}`);
  }
  if (matchedP1.length > 0) {
    score += day === 'Saturday' ? 7 : 5;
    reasons.push(`Fits ${p1.name}'s pick (${matchedP1[0]})`);
  }
  if (matchedP2.length > 0) {
    score += day === 'Sunday' ? 7 : 5;
    reasons.push(`Fits ${p2.name}'s pick (${matchedP2[0]})`);
  }

  const envScore = scoreTraitFit(
    candidate.environment,
    p1.preferredEnvironment,
    p2.preferredEnvironment,
    'Both'
  );
  score += envScore * 2;
  if (envScore >= 3) {
    reasons.push(`${candidate.environment} setting suits both`);
  }

  const styleScore = scoreTraitFit(
    candidate.style,
    p1.weekendStyle,
    p2.weekendStyle,
    'Both'
  );
  score += styleScore * 2;
  if (styleScore >= 3 && reasons.length < 2) {
    reasons.push(`${candidate.style} pace aligns`);
  }

  const energyScore = scoreTraitFit(
    candidate.energy,
    p1.personality,
    p2.personality,
    'Ambivert'
  );
  score += energyScore;

  // Prefer activities at the pair's favourite time of day
  if (
    (candidate.slot === 'Morning' &&
      (p1.preferredTime === 'Morning' || p2.preferredTime === 'Morning')) ||
    (candidate.slot === 'Evening' &&
      (p1.preferredTime === 'Night' || p2.preferredTime === 'Night'))
  ) {
    score += 3;
  }

  // Soft budget awareness per slot (~1/6th of combined weekend budget)
  const targetSlotBudget = combinedBudget / 6;
  if (combinedBudget > 0 && candidate.costInr > targetSlotBudget * 1.6) {
    score -= 4;
  }

  const matchReason =
    reasons.length > 0
      ? reasons.slice(0, 2).join(' · ')
      : `Balanced ${candidate.environment.toLowerCase()} ${candidate.style.toLowerCase()} option for both partners`;

  return { score, matchReason };
}

function personalizeDescription(candidate, p1, p2) {
  const city =
    p1.location.toLowerCase() === p2.location.toLowerCase()
      ? p1.location
      : `${p1.location} / ${p2.location}`;
  return `${candidate.description} Great fit for your weekend in ${city}.`;
}

/**
 * Generates a personalized 2-day (Saturday + Sunday) itinerary with
 * Morning, Afternoon, and Evening slots and ranked swap alternatives.
 */
export function generateWeekendItinerary(partnerPair, slotOverrides = {}, globalRotation = 0) {
  const { participant1, participant2 } = partnerPair;
  const compatibility = calculateCompatibility(participant1, participant2);

  const combinedBudget =
    (Number(participant1.budget) || 0) + (Number(participant2.budget) || 0);

  const sharedSet = new Set(normalizeList(compatibility.sharedInterests.activities));
  const unique1Set = new Set(normalizeList(compatibility.differences.uniqueToP1));
  const unique2Set = new Set(normalizeList(compatibility.differences.uniqueToP2));

  const fullCatalog = [
    ...buildCustomCandidates(participant1, participant2),
    ...ACTIVITY_CATALOG,
  ];

  const usedIds = new Set();
  const schedule = [];

  for (const { day, slot } of WEEKEND_SLOTS) {
    const slotKey = `${day}-${slot}`;

    // Candidates matching this time slot (or custom afternoon/flexible activities)
    const slotPool = fullCatalog.filter(
      (item) => item.slot === slot || (item.isCustom && slot === 'Afternoon')
    );

    const ranked = slotPool
      .map((candidate) => {
        const { score, matchReason } = scoreCandidateForPair(
          candidate,
          participant1,
          participant2,
          sharedSet,
          unique1Set,
          unique2Set,
          combinedBudget,
          day
        );
        return {
          ...candidate,
          score,
          matchReason,
          description: personalizeDescription(candidate, participant1, participant2),
        };
      })
      .sort((a, b) => b.score - a.score);

    const availableRanked = ranked.filter((item) => !usedIds.has(item.id));
    const poolToPick = availableRanked.length > 0 ? availableRanked : ranked;

    const override = slotOverrides[slotKey];
    const overrideIndex = typeof override === 'number' ? override : 0;
    const chosenIndex = (overrideIndex + globalRotation) % poolToPick.length;
    const baseChosen = poolToPick[chosenIndex];

    // Keep base selection reserved so overriding one slot never shifts other slots
    usedIds.add(baseChosen.id);

    const chosen =
      typeof override === 'string'
        ? ranked.find((item) => item.id === override) || baseChosen
        : baseChosen;

    schedule.push({
      id: chosen.id,
      slotKey,
      day,
      slot,
      name: chosen.name,
      description: chosen.description,
      duration: chosen.duration,
      durationHours: chosen.durationHours,
      costInr: chosen.costInr,
      environment: chosen.environment,
      style: chosen.style,
      category: chosen.category,
      matchReason: chosen.matchReason,
      alternativesCount: poolToPick.length,
    });
  }

  const totalCostInr = schedule.reduce((sum, item) => sum + item.costInr, 0);
  const totalHours = Number(
    schedule.reduce((sum, item) => sum + item.durationHours, 0).toFixed(1)
  );

  return {
    compatibility,
    combinedBudget,
    totalCostInr,
    totalHours,
    withinBudget: totalCostInr <= combinedBudget,
    days: {
      Saturday: schedule.filter((item) => item.day === 'Saturday'),
      Sunday: schedule.filter((item) => item.day === 'Sunday'),
    },
  };
}

/**
 * Recommends cheaper (including free and low-cost) alternatives for a specific
 * itinerary slot using the exact same preference scoring engine.
 */
export function getCheaperAlternativesForSlot(partnerPair, currentItinerary, slotKey) {
  if (!partnerPair?.participant1 || !partnerPair?.participant2 || !currentItinerary) {
    return [];
  }

  const { participant1, participant2 } = partnerPair;
  const allScheduled = [
    ...(currentItinerary.days?.Saturday || []),
    ...(currentItinerary.days?.Sunday || []),
  ];
  const currentItem = allScheduled.find((item) => item.slotKey === slotKey);
  if (!currentItem) return [];

  const otherUsedIds = new Set(
    allScheduled.filter((item) => item.slotKey !== slotKey).map((item) => item.id)
  );

  const compatibility = calculateCompatibility(participant1, participant2);
  const combinedBudget =
    (Number(participant1.budget) || 0) + (Number(participant2.budget) || 0);

  const sharedSet = new Set(normalizeList(compatibility.sharedInterests.activities));
  const unique1Set = new Set(normalizeList(compatibility.differences.uniqueToP1));
  const unique2Set = new Set(normalizeList(compatibility.differences.uniqueToP2));

  const fullCatalog = [
    ...buildCustomCandidates(participant1, participant2),
    ...ACTIVITY_CATALOG,
  ];

  const candidates = fullCatalog.filter(
    (item) =>
      (item.slot === currentItem.slot || (item.isCustom && currentItem.slot === 'Afternoon')) &&
      item.id !== currentItem.id &&
      item.costInr < currentItem.costInr &&
      !otherUsedIds.has(item.id)
  );

  return candidates
    .map((candidate) => {
      const { score, matchReason } = scoreCandidateForPair(
        candidate,
        participant1,
        participant2,
        sharedSet,
        unique1Set,
        unique2Set,
        combinedBudget,
        currentItem.day
      );

      // Boost preference score slightly for free/low-cost options so strong matches stay on top
      const savingsInr = currentItem.costInr - candidate.costInr;
      const priorityScore = score + (candidate.costInr === 0 ? 3 : 0);

      return {
        id: candidate.id,
        name: candidate.name,
        description: personalizeDescription(candidate, participant1, participant2),
        duration: candidate.duration,
        costInr: candidate.costInr,
        savingsInr,
        environment: candidate.environment,
        style: candidate.style,
        category: candidate.category,
        matchReason,
        isFree: candidate.costInr === 0,
        priorityScore,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore || a.costInr - b.costInr);
}

/**
 * Recommends Indoor or Outdoor alternatives for an itinerary slot based on weather forecasts.
 */
export function getWeatherAlternativesForSlot(
  partnerPair,
  currentItinerary,
  slotKey,
  targetEnvironment
) {
  if (!partnerPair?.participant1 || !partnerPair?.participant2 || !currentItinerary) {
    return [];
  }

  const { participant1, participant2 } = partnerPair;
  const allScheduled = [
    ...(currentItinerary.days?.Saturday || []),
    ...(currentItinerary.days?.Sunday || []),
  ];
  const currentItem = allScheduled.find((item) => item.slotKey === slotKey);
  if (!currentItem) return [];

  const otherUsedIds = new Set(
    allScheduled.filter((item) => item.slotKey !== slotKey).map((item) => item.id)
  );

  const compatibility = calculateCompatibility(participant1, participant2);
  const combinedBudget =
    (Number(participant1.budget) || 0) + (Number(participant2.budget) || 0);

  const sharedSet = new Set(normalizeList(compatibility.sharedInterests.activities));
  const unique1Set = new Set(normalizeList(compatibility.differences.uniqueToP1));
  const unique2Set = new Set(normalizeList(compatibility.differences.uniqueToP2));

  const fullCatalog = [
    ...buildCustomCandidates(participant1, participant2),
    ...ACTIVITY_CATALOG,
  ];

  const candidates = fullCatalog.filter(
    (item) =>
      (item.slot === currentItem.slot || (item.isCustom && currentItem.slot === 'Afternoon')) &&
      item.id !== currentItem.id &&
      item.environment === targetEnvironment &&
      !otherUsedIds.has(item.id)
  );

  return candidates
    .map((candidate) => {
      const { score, matchReason } = scoreCandidateForPair(
        candidate,
        participant1,
        participant2,
        sharedSet,
        unique1Set,
        unique2Set,
        combinedBudget,
        currentItem.day
      );

      return {
        id: candidate.id,
        name: candidate.name,
        description: personalizeDescription(candidate, participant1, participant2),
        duration: candidate.duration,
        costInr: candidate.costInr,
        environment: candidate.environment,
        style: candidate.style,
        category: candidate.category,
        matchReason,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}
