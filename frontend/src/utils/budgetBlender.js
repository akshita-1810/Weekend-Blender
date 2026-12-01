import { getCheaperAlternativesForSlot } from './itineraryGenerator.js';

export const DEFAULT_ADDITIONAL_EXPENSES = {
  foodRefreshmentsInr: 600,
  transportationInr: 400,
};

export const DEFAULT_CUSTOM_SPLIT = {
  p1Percent: 50,
  p2Percent: 50,
};

/**
 * Validates custom split percentages so both participants always sum to 100%.
 */
export function validateCustomSplit(p1Raw, p2Raw) {
  const p1 = Number(p1Raw);
  const p2 = Number(p2Raw);

  if (
    p1Raw === '' ||
    p2Raw === '' ||
    Number.isNaN(p1) ||
    Number.isNaN(p2) ||
    p1 < 0 ||
    p2 < 0 ||
    p1 > 100 ||
    p2 > 100
  ) {
    return {
      isValid: false,
      p1Percent: p1,
      p2Percent: p2,
      error: 'Both percentages must be numbers between 0 and 100.',
    };
  }

  const sum = Number((p1 + p2).toFixed(2));
  if (Math.abs(sum - 100) > 0.01) {
    return {
      isValid: false,
      p1Percent: p1,
      p2Percent: p2,
      error: `Percentages currently total ${sum}%. They must equal 100%.`,
    };
  }

  return {
    isValid: true,
    p1Percent: p1,
    p2Percent: p2,
    error: '',
  };
}

/**
 * Computes full Budget Blender metrics from real partnerPair and itinerary data,
 * keeping itinerary activity costs separate from additional expenses.
 */
export function calculateBudgetSummary({
  partnerPair,
  itinerary,
  additionalExpenses = DEFAULT_ADDITIONAL_EXPENSES,
  splitMode = 'equal',
  customSplit = DEFAULT_CUSTOM_SPLIT,
}) {
  const { participant1, participant2 } = partnerPair;

  const p1Budget = Math.max(0, Number(participant1.budget) || 0);
  const p2Budget = Math.max(0, Number(participant2.budget) || 0);
  const combinedBudget = p1Budget + p2Budget;

  const saturdayActivities = itinerary.days?.Saturday || [];
  const sundayActivities = itinerary.days?.Sunday || [];

  const saturdayCostInr = saturdayActivities.reduce(
    (sum, item) => sum + (Number(item.costInr) || 0),
    0
  );
  const sundayCostInr = sundayActivities.reduce(
    (sum, item) => sum + (Number(item.costInr) || 0),
    0
  );
  const itineraryActivityTotal = saturdayCostInr + sundayCostInr;

  const foodRefreshmentsInr = Math.max(
    0,
    Number(additionalExpenses.foodRefreshmentsInr) || 0
  );
  const transportationInr = Math.max(
    0,
    Number(additionalExpenses.transportationInr) || 0
  );
  const additionalExpensesTotal = foodRefreshmentsInr + transportationInr;

  const totalEstimatedExpenses = itineraryActivityTotal + additionalExpensesTotal;
  const remainingBudget = combinedBudget - totalEstimatedExpenses;
  const isOverBudget = totalEstimatedExpenses > combinedBudget;
  const overspendAmount = Math.max(0, totalEstimatedExpenses - combinedBudget);

  const utilizationPercent =
    combinedBudget > 0
      ? Math.round((totalEstimatedExpenses / combinedBudget) * 100)
      : totalEstimatedExpenses > 0
        ? 100
        : 0;

  const splitValidation =
    splitMode === 'equal'
      ? { isValid: true, p1Percent: 50, p2Percent: 50, error: '' }
      : validateCustomSplit(customSplit.p1Percent, customSplit.p2Percent);

  const effectiveP1Percent = splitValidation.isValid
    ? splitValidation.p1Percent
    : 50;
  const effectiveP2Percent = splitValidation.isValid
    ? splitValidation.p2Percent
    : 50;

  const p1ShareInr = Math.round(
    (totalEstimatedExpenses * effectiveP1Percent) / 100
  );
  const p2ShareInr = totalEstimatedExpenses - p1ShareInr;

  const p1RemainingInr = p1Budget - p1ShareInr;
  const p2RemainingInr = p2Budget - p2ShareInr;

  const allActivities = [...saturdayActivities, ...sundayActivities];
  const optimizationCandidates = allActivities
    .filter((item) => item.costInr > 0)
    .sort((a, b) => b.costInr - a.costInr)
    .map((activity) => ({
      activity,
      alternatives: getCheaperAlternativesForSlot(
        partnerPair,
        itinerary,
        activity.slotKey
      ).slice(0, 3),
    }))
    .filter((entry) => entry.alternatives.length > 0);

  return {
    budgets: {
      p1Budget,
      p2Budget,
      combinedBudget,
    },
    expenses: {
      saturdayActivities,
      sundayActivities,
      saturdayCostInr,
      sundayCostInr,
      itineraryActivityTotal,
      foodRefreshmentsInr,
      transportationInr,
      additionalExpensesTotal,
      totalEstimatedExpenses,
    },
    status: {
      remainingBudget,
      utilizationPercent,
      progressBarPercent: Math.min(100, Math.max(0, utilizationPercent)),
      isOverBudget,
      overspendAmount,
    },
    splitting: {
      mode: splitMode,
      isValid: splitValidation.isValid,
      error: splitValidation.error,
      p1Percent: effectiveP1Percent,
      p2Percent: effectiveP2Percent,
      p1ShareInr,
      p2ShareInr,
      p1RemainingInr,
      p2RemainingInr,
      p1WithinBudget: p1RemainingInr >= 0,
      p2WithinBudget: p2RemainingInr >= 0,
    },
    optimizer: {
      hasSuggestions: optimizationCandidates.length > 0,
      candidates: optimizationCandidates,
    },
  };
}
