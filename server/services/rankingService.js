export const TIER_BANDS = [
  { tier: 'Bronze', min: 0, max: 99, divisions: true },
  { tier: 'Silver', min: 100, max: 249, divisions: true },
  { tier: 'Gold', min: 250, max: 449, divisions: true },
  { tier: 'Topaz', min: 450, max: 699, divisions: true },
  { tier: 'Diamond', min: 700, max: 999, divisions: true },
  { tier: 'Master', min: 1000, max: Infinity, divisions: false },
];

export function computeTierFromRP(rp = 0, rankIndex = null, legendCutoff = 3) {
  const safeRp = Math.max(0, Number(rp) || 0);

  if (rankIndex !== null && rankIndex < legendCutoff && safeRp >= 1000) {
    return { tier: 'Legend', division: '', label: 'Legend' };
  }

  for (const band of TIER_BANDS) {
    if (safeRp >= band.min && safeRp <= band.max) {
      if (!band.divisions) {
        return { tier: band.tier, division: '', label: band.tier };
      }
      const span = band.max - band.min + 1;
      const offset = safeRp - band.min;
      const third = span / 3;
      const division = offset < third ? 'III' : offset < third * 2 ? 'II' : 'I';
      return { tier: band.tier, division, label: `${band.tier} ${division}` };
    }
  }

  return { tier: 'Master', division: '', label: 'Master' };
}

export function getNextTierNudge(rp = 0) {
  const safeRp = Math.max(0, Number(rp) || 0);

  const milestones = [
    { label: 'Bronze II', rp: 33 },
    { label: 'Bronze I', rp: 66 },
    { label: 'Silver III', rp: 100 },
    { label: 'Silver II', rp: 150 },
    { label: 'Silver I', rp: 200 },
    { label: 'Gold III', rp: 250 },
    { label: 'Gold II', rp: 317 },
    { label: 'Gold I', rp: 383 },
    { label: 'Topaz III', rp: 450 },
    { label: 'Topaz II', rp: 533 },
    { label: 'Topaz I', rp: 616 },
    { label: 'Diamond III', rp: 700 },
    { label: 'Diamond II', rp: 800 },
    { label: 'Diamond I', rp: 900 },
    { label: 'Master', rp: 1000 },
  ];

  let prevRp = 0;
  for (const m of milestones) {
    if (safeRp < m.rp) {
      const span = Math.max(1, m.rp - prevRp);
      const progressPct = Math.min(100, Math.max(5, Math.round(((safeRp - prevRp) / span) * 100)));
      return {
        nextLabel: m.label,
        rpNeeded: m.rp - safeRp,
        progressPct,
      };
    }
    prevRp = m.rp;
  }

  return { nextLabel: 'Legend (Top 100)', rpNeeded: 0, progressPct: 100 };
}

export function getRpDeltaForPercentile(percentile) {
  if (percentile >= 99) return 40;
  if (percentile >= 90) return 25;
  if (percentile >= 75) return 15;
  if (percentile >= 50) return 5;
  if (percentile >= 25) return -5;
  return -10;
}

export function applyRankedContestResult(profile, percentile) {
  const delta = getRpDeltaForPercentile(percentile);
  const oldTier = computeTierFromRP(profile.rankPoints);
  let nextRp = Math.max(0, (profile.rankPoints || 0) + delta);
  let nextShield = profile.shieldRemaining || 0;

  const candidateTier = computeTierFromRP(nextRp);

  if (delta < 0 && nextShield > 0 && candidateTier.label !== oldTier.label) {
    // Demotion shield prevents dropping below current tier/division floor
    nextRp = profile.rankPoints;
    nextShield = Math.max(0, nextShield - 1);
  } else if (nextShield > 0) {
    nextShield = Math.max(0, nextShield - 1);
  }

  const finalTier = computeTierFromRP(nextRp);
  const promoted = finalTier.tier !== oldTier.tier || finalTier.division !== oldTier.division;
  if (promoted && delta > 0) {
    nextShield = 3;
  }

  return {
    delta,
    rankPoints: nextRp,
    tier: finalTier.tier,
    division: finalTier.division,
    placementCount: (profile.placementCount || 0) + 1,
    shieldRemaining: nextShield,
    promoted,
  };
}
