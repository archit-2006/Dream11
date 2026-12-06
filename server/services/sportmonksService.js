const BASE_URL = 'https://cricket.sportmonks.com/api/v2.0';

const listCache = { data: null, expiresAt: 0 };
const detailCache = new Map();

const LIST_TTL_MS = 60 * 1000;
const DETAIL_TTL_MS = 30 * 1000;

export function isSportmonksConfigured() {
  const token = process.env.SPORTMONKS_API_TOKEN;
  return Boolean(token && token !== 'YOUR_SPORTMONKS_API_TOKEN');
}

function mapStatus(fixture, fromLiveEndpoint = false) {
  const status = (fixture.status || '').toLowerCase().trim();
  if (
    status === 'finished' ||
    status === 'aban.' ||
    status === 'cancl.' ||
    status === 'completed'
  ) {
    return 'completed';
  }
  if (status === 'ns' || status === 'not started' || status === 'postp.') {
    return 'upcoming';
  }
  if (fromLiveEndpoint || status.length > 0) {
    return 'live';
  }
  return 'upcoming';
}

function formatRuns(runsArr, teamId) {
  if (!Array.isArray(runsArr)) return { score: '', overs: '' };
  const teamRuns = runsArr.filter((r) => r.team_id === teamId);
  if (teamRuns.length === 0) return { score: '', overs: '' };
  const latest = teamRuns[teamRuns.length - 1];
  const score =
    latest.score !== undefined ? `${latest.score}/${latest.wickets ?? 0}` : '';
  const overs = latest.overs !== undefined ? String(latest.overs) : '';
  return { score, overs };
}

function mapFixtureToMatch(fixture, includeDetails = false, fromLiveEndpoint = false) {
  const local = fixture.localteam || {};
  const visitor = fixture.visitorteam || {};
  const status = mapStatus(fixture, fromLiveEndpoint);

  const localScore = formatRuns(fixture.runs, local.id);
  const visitorScore = formatRuns(fixture.runs, visitor.id);

  const startDate = fixture.starting_at ? new Date(fixture.starting_at) : null;
  const startLabel =
    status === 'live'
      ? 'LIVE NOW'
      : startDate
        ? startDate.toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';

  const base = {
    _id: `sm_${fixture.id}`,
    sport: 'Cricket',
    league: fixture.league?.name || fixture.round || 'Cricket',
    status,
    isPopular: status === 'live',
    teamA: {
      name: local.name || 'Team A',
      shortName: local.code || (local.name ? local.name.slice(0, 3).toUpperCase() : 'TMA'),
      color: '#004BA0',
      score: localScore.score || (status === 'upcoming' ? 'Yet to bat' : '—'),
      overs: localScore.overs,
    },
    teamB: {
      name: visitor.name || 'Team B',
      shortName: visitor.code || (visitor.name ? visitor.name.slice(0, 3).toUpperCase() : 'TMB'),
      color: '#E1001A',
      score: visitorScore.score || (status === 'upcoming' ? 'Yet to bat' : '—'),
      overs: visitorScore.overs,
    },
    statusText:
      fixture.note ||
      (status === 'upcoming' ? `Starts ${startLabel}` : fixture.status || startLabel),
    venue: fixture.venue?.name
      ? `${fixture.venue.name}${fixture.venue.city ? `, ${fixture.venue.city}` : ''}`
      : 'International Venue',
    startTime: startLabel,
    prizePool: '₹25 Crores',
  };

  if (!includeDetails) {
    return base;
  }

  const mapBat = (b) => ({
    name: b.batsman?.fullname || b.batsman?.lastname || `Player #${b.player_id}`,
    runs: String(b.score ?? 0),
    balls: String(b.ball ?? 0),
    fours: String(b.four_x ?? 0),
    sixes: String(b.six_x ?? 0),
    sr: b.rate !== undefined ? Number(b.rate).toFixed(1) : '0.0',
    dismissal: b.active ? 'not out' : b.result?.name || 'out',
  });

  const mapBowl = (bw) => ({
    name: bw.bowler?.fullname || bw.bowler?.lastname || `Bowler #${bw.player_id}`,
    overs: String(bw.overs ?? 0),
    maidens: String(bw.medians ?? 0),
    runs: String(bw.runs ?? 0),
    wickets: String(bw.wickets ?? 0),
    econ: bw.rate !== undefined ? Number(bw.rate).toFixed(2) : '0.00',
  });

  const rawBatting = Array.isArray(fixture.batting) ? fixture.batting : [];
  const rawBowling = Array.isArray(fixture.bowling) ? fixture.bowling : [];

  const battingStats = rawBatting.slice(0, 22).map(mapBat);
  const bowlingStats = rawBowling.slice(0, 14).map(mapBowl);

  // Build teamwise innings using team_id on batting & bowling rows
  const innings = [];
  const teams = [
    { id: local.id, name: local.name || 'Team A', shortName: base.teamA.shortName, score: localScore.score, overs: localScore.overs },
    { id: visitor.id, name: visitor.name || 'Team B', shortName: base.teamB.shortName, score: visitorScore.score, overs: visitorScore.overs },
  ];
  for (const t of teams) {
    if (!t.id) continue;
    const tBat = rawBatting.filter((b) => b.team_id === t.id).map(mapBat);
    const tBowl = rawBowling.filter((bw) => bw.team_id !== t.id).map(mapBowl);
    if (tBat.length > 0 || tBowl.length > 0) {
      innings.push({
        name: `${t.name} Innings`,
        shortName: t.shortName,
        score: t.score,
        overs: t.overs,
        battingStats: tBat,
        bowlingStats: tBowl,
      });
    }
  }

  const commentary = Array.isArray(fixture.balls)
    ? [...fixture.balls]
        .slice(-30)
        .reverse()
        .map((ball) => {
          const runs = ball.score?.runs ?? 0;
          const isWicket = Boolean(ball.score?.is_wicket || ball.wicket);
          const isSix = Boolean(ball.score?.six || runs === 6);
          const isFour = Boolean(ball.score?.four || runs === 4);

          let highlight = '';
          if (isWicket) highlight = 'W';
          else if (isSix) highlight = '6';
          else if (isFour) highlight = '4';
          else if (runs > 0) highlight = String(runs);

          const bowlerName = ball.bowler?.lastname || 'Bowler';
          const batsmanName = ball.batsman?.lastname || 'Batter';
          const summary =
            ball.score?.name ||
            (isWicket
              ? 'WICKET!'
              : isSix
                ? 'SIX runs!'
                : isFour
                  ? 'FOUR runs!'
                  : `${runs} run${runs === 1 ? '' : 's'}`);

          return {
            overOrTime: ball.ball !== undefined ? String(ball.ball) : '—',
            text: `${bowlerName} to ${batsmanName}, ${summary}`,
            highlight,
          };
        })
    : [];

  return {
    ...base,
    scoreboard: {
      runRate: fixture.note || '',
      statColumns: { primaryTitle: 'Batting Scorecard', secondaryTitle: 'Bowling Figures' },
      innings,
      battingStats,
      bowlingStats,
      commentary,
    },
  };
}

async function smFetch(path) {
  const token = process.env.SPORTMONKS_API_TOKEN;
  const sep = path.includes('?') ? '&' : '?';
  const url = `${BASE_URL}${path}${sep}api_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Sportmonks API error: ${res.status} ${res.statusText}`);
  }
  const json = await res.json();
  return json.data;
}

export async function fetchSportmonksMatches() {
  if (!isSportmonksConfigured()) return null;

  if (listCache.data && Date.now() < listCache.expiresAt) {
    return listCache.data;
  }

  const now = new Date();
  const past = new Date(now.getTime() - 30 * 86400000).toISOString().slice(0, 10);
  const future = new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10);

  const [liveData, fixtureData] = await Promise.all([
    smFetch('/livescores?include=localteam,visitorteam,league,runs,venue').catch(() => []),
    smFetch(
      `/fixtures?filter[starts_between]=${past},${future}&include=localteam,visitorteam,league,runs,venue&sort=-starting_at`
    ).catch(() => []),
  ]);

  const seenIds = new Set();
  const combined = [];

  for (const fx of liveData || []) {
    if (!fx || seenIds.has(fx.id)) continue;
    seenIds.add(fx.id);
    combined.push(mapFixtureToMatch(fx, false, true));
  }

  for (const fx of (fixtureData || []).slice(0, 15)) {
    if (!fx || seenIds.has(fx.id)) continue;
    seenIds.add(fx.id);
    combined.push(mapFixtureToMatch(fx, false, false));
  }

  if (combined.length > 0) {
    listCache.data = combined;
    listCache.expiresAt = Date.now() + LIST_TTL_MS;
    return combined;
  }

  return null;
}

export async function fetchSportmonksMatchDetail(fixtureId) {
  if (!isSportmonksConfigured()) return null;

  const cached = detailCache.get(fixtureId);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const fx = await smFetch(
    `/fixtures/${encodeURIComponent(
      fixtureId
    )}?include=localteam,visitorteam,league,venue,runs,batting.batsman,bowling.bowler,balls.batsman,balls.bowler`
  );

  if (!fx) return null;

  const mapped = mapFixtureToMatch(fx, true, false);
  detailCache.set(fixtureId, { data: mapped, expiresAt: Date.now() + DETAIL_TTL_MS });
  return mapped;
}
