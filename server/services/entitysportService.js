const BASE_URL = 'https://restapi.entitysport.com/v2';

const listCache = { data: null, expiresAt: 0 };
const detailCache = new Map();

const LIST_TTL_MS = 60 * 1000;
const DETAIL_TTL_MS = 30 * 1000;

export function isEntitysportConfigured() {
  const token = process.env.ENTITYSPORT_API_TOKEN;
  return Boolean(token && token !== 'YOUR_ENTITYSPORT_API_TOKEN');
}

function mapEntityStatus(statusCode) {
  // EntitySport: 1 = Scheduled/Upcoming, 2 = Completed, 3 = Live, 4 = Abandoned/Canceled
  if (Number(statusCode) === 3) return 'live';
  if (Number(statusCode) === 2 || Number(statusCode) === 4) return 'completed';
  return 'upcoming';
}

function parseScoreAndOvers(teamObj, fallbackLabel) {
  if (!teamObj) return { score: fallbackLabel, overs: '' };
  if (teamObj.scores_full) {
    // Example: "186/4 (17.3 ov)"
    const m = teamObj.scores_full.match(/^([^\s(]+)\s*\(([^)]+)\)/);
    if (m) {
      return { score: m[1], overs: m[2].replace(/\s*ov/i, '').trim() };
    }
    return { score: teamObj.scores_full, overs: '' };
  }
  if (teamObj.scores) {
    return { score: String(teamObj.scores), overs: teamObj.overs ? String(teamObj.overs) : '' };
  }
  return { score: fallbackLabel, overs: '' };
}

function mapMatchBase(m) {
  const status = mapEntityStatus(m.status);
  const fallback = status === 'upcoming' ? 'Yet to bat' : '—';
  const teamAScore = parseScoreAndOvers(m.teama, fallback);
  const teamBScore = parseScoreAndOvers(m.teamb, fallback);

  const startDate = m.date_start_ist || m.date_start ? new Date(m.date_start_ist || m.date_start) : null;
  const startLabel =
    status === 'live'
      ? 'LIVE NOW'
      : startDate && !Number.isNaN(startDate.getTime())
        ? startDate.toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';

  return {
    _id: `es_${m.match_id}`,
    sport: 'Cricket',
    league: m.competition?.title || m.short_title || 'Cricket',
    status,
    isPopular: status === 'live',
    teamA: {
      name: m.teama?.name || 'Team A',
      shortName: m.teama?.short_name || 'TMA',
      color: '#004BA0',
      score: teamAScore.score,
      overs: teamAScore.overs,
    },
    teamB: {
      name: m.teamb?.name || 'Team B',
      shortName: m.teamb?.short_name || 'TMB',
      color: '#E1001A',
      score: teamBScore.score,
      overs: teamBScore.overs,
    },
    statusText: m.status_note || m.result || (status === 'upcoming' ? `Starts ${startLabel}` : m.status_str || 'Match Update'),
    venue: m.venue?.name
      ? `${m.venue.name}${m.venue.location ? `, ${m.venue.location}` : ''}`
      : 'International Venue',
    startTime: startLabel,
    prizePool: '₹25 Crores',
  };
}

async function esFetch(path) {
  const token = process.env.ENTITYSPORT_API_TOKEN;
  const sep = path.includes('?') ? '&' : '?';
  const url = `${BASE_URL}${path}${sep}token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.status === 'error') {
    throw new Error(json.response || `EntitySport API error: ${res.status}`);
  }
  return json.response;
}

export async function fetchEntitysportMatches() {
  if (!isEntitysportConfigured()) return null;

  if (listCache.data && Date.now() < listCache.expiresAt) {
    return listCache.data;
  }

  const [liveRes, upcomingRes, completedRes] = await Promise.all([
    esFetch('/matches?status=3&per_page=10').catch(() => ({ items: [] })),
    esFetch('/matches?status=1&per_page=8').catch(() => ({ items: [] })),
    esFetch('/matches?status=2&per_page=8').catch(() => ({ items: [] })),
  ]);

  const seen = new Set();
  const combined = [];

  for (const m of [
    ...(liveRes?.items || []),
    ...(upcomingRes?.items || []),
    ...(completedRes?.items || []),
  ]) {
    if (!m || seen.has(m.match_id)) continue;
    seen.add(m.match_id);
    combined.push(mapMatchBase(m));
  }

  if (combined.length > 0) {
    listCache.data = combined;
    listCache.expiresAt = Date.now() + LIST_TTL_MS;
    return combined;
  }

  return null;
}

export async function fetchEntitysportMatchDetail(matchId) {
  if (!isEntitysportConfigured()) return null;

  const cached = detailCache.get(matchId);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const scorecard = await esFetch(`/matches/${encodeURIComponent(matchId)}/scorecard`);
  if (!scorecard) return null;

  const base = mapMatchBase(scorecard);
  const inningsList = Array.isArray(scorecard.innings) ? scorecard.innings : [];
  const latestInning = inningsList[inningsList.length - 1];
  const latestInningNumber = latestInning?.number || scorecard.latest_inning_number || 1;

  let commentaryData = null;
  if (inningsList.length > 0) {
    commentaryData = await esFetch(
      `/matches/${encodeURIComponent(matchId)}/innings/${latestInningNumber}/commentary`
    ).catch(() => null);
  }

  const battingStats = [];
  const bowlingStats = [];
  const innings = [];

  for (const inn of inningsList) {
    const innBat = (inn.batsmen || []).map((b) => ({
      name: b.name || 'Batter',
      runs: String(b.runs ?? 0),
      balls: String(b.balls_faced ?? 0),
      fours: String(b.fours ?? 0),
      sixes: String(b.sixes ?? 0),
      sr: b.strike_rate !== undefined ? String(b.strike_rate) : '0.0',
      dismissal: b.how_out || (b.batting === 'true' ? 'not out' : 'out'),
    }));

    const innBowl = (inn.bowlers || []).map((bw) => ({
      name: bw.name || 'Bowler',
      overs: String(bw.overs ?? 0),
      maidens: String(bw.maidens ?? 0),
      runs: String(bw.runs_conceded ?? 0),
      wickets: String(bw.wickets ?? 0),
      econ: bw.econ !== undefined ? String(bw.econ) : '0.00',
    }));

    battingStats.push(...innBat);
    bowlingStats.push(...innBowl);

    const parsed = parseScoreAndOvers({ scores_full: inn.scores_full }, '');
    innings.push({
      name: inn.name || `Innings ${inn.number || innings.length + 1}`,
      shortName: inn.short_name || '',
      score: parsed.score || inn.scores || '',
      overs: parsed.overs || (inn.equations?.overs ? String(inn.equations.overs) : ''),
      battingStats: innBat,
      bowlingStats: innBowl,
    });
  }

  const rawCommentaries = Array.isArray(commentaryData?.commentaries)
    ? commentaryData.commentaries
    : [];

  const commentary = rawCommentaries
    .filter((c) => c.event === 'ball' || c.commentary)
    .slice(-30)
    .reverse()
    .map((c) => {
      const scoreVal = String(c.score ?? '');
      let highlight = '';
      if (c.wicket_batsman_id || scoreVal.toLowerCase() === 'w') highlight = 'W';
      else if (scoreVal === '6') highlight = '6';
      else if (scoreVal === '4') highlight = '4';
      else if (scoreVal && scoreVal !== '0') highlight = scoreVal;

      return {
        overOrTime: c.over !== undefined ? `${c.over}.${c.ball ?? 0}` : '—',
        text: c.commentary || `${c.score ?? ''} runs`,
        highlight,
      };
    });

  const mapped = {
    ...base,
    scoreboard: {
      runRate: scorecard.status_note || '',
      statColumns: { primaryTitle: 'Batting Scorecard', secondaryTitle: 'Bowling Figures' },
      innings,
      battingStats: battingStats.slice(0, 22),
      bowlingStats: bowlingStats.slice(0, 14),
      commentary,
    },
  };

  detailCache.set(matchId, { data: mapped, expiresAt: Date.now() + DETAIL_TTL_MS });
  return mapped;
}
